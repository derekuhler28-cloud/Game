// 16 The Pet Cloud — every kid gets a little cloud. Mia's cloud, Puff, rains everything but water,
// until a hot summer, when it rains lemonade on the whole town.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, flower, fence, cloud, precip, zzz, podium, building, bush } = L;

  const DAY = { top: '#3fa0ff', mid: '#c4e6ff', bot: '#fff2dc', sun: { color: '#fff4dc', i: 2.5, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#b8d090', i: 1.1 }, fog: ['#dceeff', 40, 180] };
  const HOT = { top: '#ff9a3c', mid: '#ffd27a', bot: '#fff0b8', sun: { color: '#fff0c0', i: 3.0, dir: [.2, 1, .4] }, hemi: { sky: '#fff4d0', ground: '#c8a060', i: 1.15 }, fog: ['#ffe0a0', 30, 150], exposure: 1.05 };
  const LEMON = { top: '#5ab0ff', mid: '#fff0a0', bot: '#fff8d8', sun: { color: '#fff8d0', i: 2.5, dir: [.3, 1, .5] }, hemi: { sky: '#fffbe0', ground: '#c8d080', i: 1.15 }, fog: ['#fff4c8', 35, 170] };
  S.palette = DAY;

  S.cast('mia', { age: 'kid', girl: true, skin: '#e8b48a', hair: { style: 'bob', color: '#2b1d14' }, top: { type: 'dress', color: '#3fb6e8' }, pants: '#3fb6e8', shoes: '#ff6fb5', speaker: 'mia' });
  S.cast('teacher', { age: 'adult', girl: true, skin: '#f5cfae', hair: { style: 'bun', color: '#b0703a' }, top: { type: 'sweater', color: '#7c5cff' }, pants: '#3b3b46', shoes: '#222' });
  S.cast('mayor', { age: 'adult', skin: '#c98d63', hair: { style: 'short', color: '#e8e8ee', mustache: true }, hat: 'tophat', hatColor: '#2b2b36', top: { type: 'suit', color: '#2f4f8f', shirt: '#ffffff' }, pants: '#2b2b36', shoes: '#222' });
  const BLUE = '#3fb6e8', LEMONC = '#ffe14a';

  // ---------- helpers ----------
  // Puff: a little cloud with a face. mood: happy, sad, sleepy, wow
  const puff = (k, s = .55, seed = 4) => {
    const g = group(k.world); const c = cloud(s, '#ffffff', seed); g.add(c);
    const f = group(g, 0, .15 * s, .66 * s);
    const eyeM = { m: { rough: .4 } };
    const eyes = [-1, 1].map(sx => box(.13 * s, .2 * s, .04, '#222', { parent: f, x: sx * .3 * s, y: .08 * s, r: 0, cast: false, ...eyeM }));
    const shine = [-1, 1].map(sx => box(.05 * s, .06 * s, .02, '#fff', { parent: f, x: sx * .3 * s + .03 * s, y: .14 * s, z: .02, r: 0, cast: false }));
    const mouth = box(.26 * s, .07 * s, .04, '#c0405a', { parent: f, y: -.2 * s, r: 0, cast: false });
    const cheeks = [-1, 1].map(sx => box(.14 * s, .07 * s, .02, '#ffb0c0', { parent: f, x: sx * .55 * s, y: -.08 * s, r: 0, cast: false }));
    g.traverse(m => m.userData.fx = true);
    g.mood = (T, m = 'happy') => {
      const blink = (T % 3.3) < .12;
      eyes.forEach(e => { e.scale.y = blink || m === 'sleepy' ? .2 : m === 'wow' ? 1.3 : 1; });
      shine.forEach(e => e.visible = !blink && m !== 'sleepy');
      mouth.scale.set(m === 'wow' ? .6 : m === 'sad' ? .8 : 1, m === 'wow' ? 2.6 : 1, 1);
      mouth.position.y = (m === 'sad' ? -.26 : -.2) * s;
      g.rotation.z = m === 'sad' ? Math.sin(T * 1.2) * .03 : Math.sin(T * 2) * .05;
    };
    return g;
  };
  // rain below a cloud: a precip column whose group sits on the ground
  const rainCol = (k, o) => { const r = precip({ n: o.n ?? 60, area: o.area || [1.2, o.h ?? 2.4, .9], color: o.color, size: o.size ?? .06, speed: o.speed ?? 2.6, kind: o.kind ?? 'rain', glow: o.glow, seed: o.seed ?? 3 }); r.position.set(o.x, o.y ?? 0, o.z); k.add(r); return r; };
  const label = (k, str, c, x, y, z, s = .4, ry = 0) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); obj.position.y += o.dy ?? 0; obj.rotation.y = p.root.rotation.y; };
  };
  const cup = (c = '#ff6fb5') => { const g = group(); box(.12, .16, .12, c, { parent: g, y: .08, r: .02 }); box(.1, .01, .1, LEMONC, { parent: g, y: .16, r: 0 }); return g; };
  const town = (k, P, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: o.r0 ?? 26, ...(o.bd || {}) };
    ground(k, o.color || '#8fd46e', { tile: 3 });
    if (o.road !== false) { const r = block(60, .02, 3.0, '#c9c4b8', { y: -.016, z: o.roadZ ?? 2.6, r: 0 }); r.userData.fx = true; k.add(r); }
  };
  // a garden bed of flowers; brown = dried up
  const bed = (k, x, z, w = 3, o = {}) => {
    const g = group(k.world, x, 0, z);
    const soil = block(w, .14, 1.2, o.dry ? '#a07848' : '#6a4a2a', { parent: g, r: .04 }); soil.userData.fx = true;
    const cols = o.dry ? ['#9a7a4a', '#8a6a3a'] : ['#ff6b9a', '#ffd23f', '#ff8a3d', '#c77dff'];
    const fl = [];
    for (let i = 0; i < Math.round(w / .4); i++) for (let j = 0; j < 2; j++) {
      const f = flower(cols[(i + j) % cols.length]); f.position.set(-w / 2 + .25 + i * .4, .14, -.25 + j * .5); if (o.dry) { f.rotation.z = .5 * ((i + j) % 2 ? 1 : -1); } g.add(f); f.traverse(m => m.userData.fx = true); fl.push(f);
    }
    g.fl = fl; return g;
  };
  const bees = (k, x, y, z, n = 6) => {
    const g = group(k.world, x, y, z); const R = rng(9); const bs = [];
    for (let i = 0; i < n; i++) { const b = group(g); box(.12, .09, .09, '#ffd23f', { parent: b, r: .02, cast: false }); box(.04, .1, .1, '#222', { parent: b, r: 0, cast: false }); box(.06, .02, .08, '#ffffff', { parent: b, y: .07, r: 0, cast: false }); bs.push([b, R.range(0, 6), R.range(.5, 1.1)]); }
    g.traverse(m => m.userData.fx = true);
    g.update = T => bs.forEach(([b, p, r]) => b.position.set(Math.cos(T * 2.4 + p) * r, Math.sin(T * 3.1 + p) * .3, Math.sin(T * 2.4 + p) * r * .6));
    return g;
  };
  const MIA_SPOT = { x: 0, z: 0 };
  const stdCam = (k, o = {}) => k.cam([{ t: 0, pos: [o.x0 ?? 1.4, 1.7, 5.2], look: [0, 1.55, 0], fov: 54 }, { t: 1, pos: [o.x1 ?? .9, 1.6, 4.6], look: [0, 1.5, 0], fov: 54 }]);

  // ================= SHOTS =================

  // 0. In my town, every kid gets a cloud. A little one, that follows you around.
  S.shot('In my town', k => {
    town(k, DAY);
    street(k, { n: 4, z: -8, spacing: 7.5, seed: 161 });
    const mia = k.person('mia', { x: -1.6, z: .6, face: PI / 2 });
    const pf = puff(k);
    const kid = k.person(townsperson(1601, { age: 'kid' }), { x: 2.8, z: -1.6, face: -PI / 2 });
    const kc = puff(k, .4, 7);
    const tF = k.at('follows');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.4, 1.5, 5.8], look: [0, 1.6, 0], fov: 56 }, { t: 1, pos: [.6, 1.5, 5.0], look: [.2, 1.6, 0], fov: 56 }]);
    return t => {
      const x = lerp(-.9, .5, clamp(t / k.dur));
      mia.root.position.x = x;
      mia.set(k.T, merge(pose.walk(k.T * 5, .35), { head: { yaw: -.9, pitch: -.3 }, face: { mouth: 'smile', eyes: 'happy' } }));
      pf.position.set(x - .3 + Math.sin(k.T * 1.3) * .1, 2.55 + Math.sin(k.T * 2) * .08, .6); pf.mood(k.T, t > tF ? 'happy' : 'happy');
      const kx = lerp(2.8, 1.8, clamp(t / k.dur));
      kid.root.position.x = kx; kid.set(k.T, merge(pose.walk(k.T * 5 + 1, .3), { face: { mouth: 'smile' } }));
      kc.position.set(kx + .2, 2.2 + Math.sin(k.T * 2 + 1) * .08, -1.6); kc.mood(k.T + 1, 'happy');
    };
  });

  // 1. Most clouds rain on gardens, to help the flowers grow.
  S.shot('Most clouds', k => {
    town(k, DAY, { roadZ: 4 });
    const beds = [[-2.6, -1.8], [1.2, -2.2], [4.2, -1.2]].map(([x, z], i) => bed(k, x, z, 2.4));
    const clouds = beds.map((b, i) => { const c = puff(k, .5, 10 + i); c.position.set(b.position.x, 2.6 + i * .15, b.position.z); return c; });
    const rains = beds.map((b, i) => rainCol(k, { x: b.position.x, z: b.position.z, color: '#7fd0ff', h: 2.4 + i * .15, seed: 20 + i }));
    const mia = k.person('mia', { x: -.6, z: 1.0, face: .3 });
    const pf = puff(k);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.2, 1.7, 5.6], look: [.2, 1.4, -.6], fov: 58 }, { t: 1, pos: [.3, 1.6, 5.0], look: [.3, 1.4, -.6], fov: 58 }]);
    return t => {
      clouds.forEach((c, i) => c.mood(k.T + i, 'happy')); rains.forEach(r => r.update(k.T));
      beds.forEach((b, i) => b.fl.forEach((f, j) => f.scale.setScalar(1 + .15 * Math.sin(k.T * 3 + j))));
      pf.position.set(-.9, 2.5 + Math.sin(k.T * 2) * .08, 1.0); pf.mood(k.T, 'happy');
      mia.set(k.T, { head: { yaw: -.3 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 2. My cloud, Puff, didn't rain. Not water, anyway.
  S.shot('My cloud, Puff', k => {
    town(k, DAY);
    bed(k, 1.6, -1.6, 2.4);
    street(k, { n: 3, z: -9, spacing: 8, seed: 162 });
    const mia = k.person('mia', MIA_SPOT);
    const pf = puff(k, .65);
    const nm = label(k, 'PUFF', BLUE, .3, 3.45, 0, .3);
    const tN = k.at('Not water');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.8, 1.55, 4.8], look: [0, 1.75, 0], fov: 58 }, { t: 1, pos: [.6, 1.5, 4.3], look: [0, 1.75, 0], fov: 58 }]);
    return t => {
      pop(nm, t, .5);
      pf.position.set(-.1, 2.6 + Math.sin(k.T * 2) * .06, .2); pf.mood(k.T, t > tN ? 'wow' : 'happy');
      mia.set(k.T, merge(t > tN ? pose.shrug() : {}, { head: { pitch: -.35, yaw: -.2 }, face: { mouth: t > tN ? 'flat' : 'smile', eyes: t > tN ? 'squint' : 'happy' } }));
    };
  });

  // 3. On Monday, it rained soup. On Tuesday, it rained glitter.
  S.shot('On Monday', k => {
    town(k, DAY);
    street(k, { n: 3, z: -9, spacing: 8, seed: 163 });
    const mia = k.person('mia', MIA_SPOT);
    const pf = puff(k, .6);
    const soup = rainCol(k, { x: 0, z: .1, color: '#e6a23c', h: 2.5, size: .07, seed: 31 });
    const gl = [['#ff6fb5', 32], ['#7c5cff', 33], ['#ffd23f', 34]].map(([c, s]) => rainCol(k, { x: 0, z: .1, color: c, h: 2.5, size: .05, n: 30, kind: 'snow', glow: true, speed: 1.2, seed: s }));
    const puddle = box(1.2, .02, 1.0, '#e6a23c', { y: .01, r: 0, m: { rough: .2 } }); puddle.userData.fx = true; k.add(puddle);
    const tT = k.at('Tuesday');
    const mon = label(k, 'MONDAY', '#e6a23c', 0, 3.35, 0, .24), tue = label(k, 'TUESDAY', '#ff6fb5', 0, 3.35, 0, .24);
    k.shadow(0, 0, 0, 10);
    stdCam(k);
    return t => {
      const glit = t > tT;
      soup.visible = !glit; gl.forEach(g => g.visible = glit);
      soup.update(k.T); gl.forEach(g => g.update(k.T));
      puddle.material.color.set(glit ? '#ffb8e0' : '#e6a23c');
      pop(mon, t, .2, tT); pop(tue, t, tT);
      pf.position.set(0, 2.55 + Math.sin(k.T * 2) * .06, .1); pf.mood(k.T, glit ? 'happy' : 'wow');
      mia.set(k.T, merge(glit ? pose.cheer(k.T) : { armL: { fwd: 2.6, out: .4 }, armR: { fwd: 2.6, out: .4 } }, { face: glit ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'frown', eyes: 'squint' } }));
    };
  });

  // 4. On Wednesday, it rained tiny rubber ducks. My teacher was not happy about the glitter.
  S.shot('On Wednesday', k => {
    town(k, DAY, { roadZ: 4 });
    const sch = building({ w: 9, d: 5, h: 4.5, color: '#fff59d', sign: 'SCHOOL', signFg: '#3f7be0', roofColor: '#e57373' }); sch.position.set(0, 0, -6); k.add(sch, { col: 'school' });
    const mia = k.person('mia', { x: -.7, z: .4, face: .4 });
    const tea = k.person('teacher', { x: 1.2, z: -.4, face: -.5 });
    const pf = puff(k, .55);
    const ducks = rainCol(k, { x: -.7, z: .4, color: LEMONC, h: 2.4, size: .12, n: 24, kind: 'snow', speed: 1.4, seed: 41 });
    // glitter stuck on the teacher
    const R = rng(5); const sp = group(tea.torso);
    for (let i = 0; i < 26; i++) { const c = ['#ff6fb5', '#7c5cff', '#ffd23f', '#3fb6e8'][i % 4]; box(.04, .04, .02, c, { parent: sp, x: R.range(-.28, .28), y: R.range(-.25, .3), z: .17 + (i % 3) * .001, r: 0, cast: false, m: { emissive: c, ei: .8 } }); }
    sp.traverse(m => m.userData.fx = true);
    const sh = glow('#ffd6f0', 2.2, .35); tea.root.add(sh); sh.position.y = 1.3;
    const tT = k.at('teacher');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.4, 1.6, 4.8], look: [.1, 1.5, 0], fov: 58 }, { t: 1, pos: [-.1, 1.6, 4.4], look: [.2, 1.5, 0], fov: 58 }]);
    return t => {
      ducks.update(k.T); ducks.visible = t < tT + .4;
      pf.position.set(-.8, 2.6 + Math.sin(k.T * 2) * .06, .4); pf.mood(k.T, t > tT ? 'sad' : 'happy');
      mia.set(k.T, merge(t < tT ? pose.cheer(k.T) : {}, { head: { yaw: t > tT ? .6 : 0 }, face: t > tT ? { mouth: 'flat', eyes: 'open', brows: 'sad' } : { mouth: 'grin', eyes: 'happy' } }));
      tea.set(k.T, merge({ armL: { fwd: .2, out: .5 }, armR: { fwd: .2, out: .5 } }, { head: { yaw: .5 }, face: { mouth: 'frown', eyes: 'squint', brows: 'down' } }));
    };
  });

  // 5. Then came the hottest summer ever. No rain for weeks.
  S.shot('Then came', k => {
    town(k, HOT, { color: '#c8c070' });
    street(k, { n: 4, z: -8, spacing: 7.5, seed: 165 });
    const mia = k.person('mia', MIA_SPOT);
    const pf = puff(k, .5);
    const sun = glow('#fff2a0', 9, .9); sun.position.set(4, 8, -12); k.add(sun);
    const th = label(k, 'NO RAIN', '#e53935', 0, 3.3, 0, .28);
    const tN = k.at('No rain');
    k.shadow(0, 0, 0, 10);
    stdCam(k);
    return t => {
      pop(th, t, tN);
      sun.scale.setScalar(9 + Math.sin(k.T * 3) * .6);
      pf.position.set(-.1, 2.4 + Math.sin(k.T * 1.5) * .05, .1); pf.mood(k.T, 'sad'); pf.scale.setScalar(.85);
      mia.set(k.T, merge({ armR: { fwd: 2.4, out: .3, twist: Math.sin(k.T * 14) * .4 } }, { torso: { lean: .05 }, face: { mouth: 'o', eyes: 'squint', brows: 'sad' } }));
    };
  });

  // 6. Every garden in town turned brown. Even the mayor's roses.
  S.shot('Every garden', k => {
    town(k, HOT, { color: '#c8c070', roadZ: 4.2 });
    const h = house({ wall: '#ffffff', roof: '#2f4f8f' }); h.position.set(1.4, 0, -6.5); k.add(h, { col: 'house' });
    const beds = [bed(k, -2.4, -1.8, 2.4, { dry: true }), bed(k, 2.2, -2.2, 2.8, { dry: true })];
    const fn = fence(7, '#ffffff'); fn.position.set(0, 0, -3.3); k.add(fn, { col: 'fence' });
    const mia = k.person('mia', { x: -.5, z: .8, face: .5 });
    const may = k.person('mayor', { x: 1.6, z: -.6, face: -.4 });
    const pf = puff(k, .5);
    const tM = k.at("mayor's");
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.6, 1.7, 5.2], look: [.2, 1.4, -.6], fov: 58 }, { t: 1, pos: [-.2, 1.7, 4.6], look: [.3, 1.4, -.6], fov: 58 }]);
    return t => {
      pf.position.set(-.7, 2.45 + Math.sin(k.T * 1.5) * .05, .8); pf.mood(k.T, 'sad');
      mia.set(k.T, { head: { yaw: t > tM ? .5 : -.3 }, face: { mouth: 'frown', brows: 'sad' } });
      may.set(k.T, merge(t > tM ? { armL: { fwd: 1.6, out: .2 }, armR: { fwd: 1.6, out: .2 } } : {}, { torso: { lean: .1 }, head: { pitch: .3, yaw: .3 }, face: { mouth: 'frown', eyes: 'squint', brows: 'sad' } }));
    };
  });

  // 7. All the other clouds were too tired to rain.
  S.shot('All the other', k => {
    town(k, HOT, { color: '#c8c070' });
    street(k, { n: 4, z: -8, spacing: 7.5, seed: 167 });
    const tired = [[-1.7, .9, -1.2], [1.8, .8, -1.5], [3.4, 1.2, -3.6], [-3.4, 1.3, -3.8]].map(([x, y, z], i) => { const c = puff(k, .5, 20 + i); c.position.set(x, y, z); c.scale.y = .7; const zz = zzz('#ffffff'); zz.position.set(x + .4, y + .5, z); k.add(zz); c.zz = zz; return c; });
    const mia = k.person('mia', { x: 0, z: .6, face: 0 });
    const pf = puff(k, .5);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.2, 1.6, 5.4], look: [0, 1.3, -.8], fov: 60 }, { t: 1, pos: [.1, 1.6, 4.9], look: [0, 1.3, -.8], fov: 60 }]);
    return t => {
      tired.forEach((c, i) => { c.mood(k.T + i, 'sleepy'); c.zz.update(k.T + i); });
      pf.position.set(.2, 2.45 + Math.sin(k.T * 1.5) * .05, .6); pf.mood(k.T, 'sad');
      mia.set(k.T, { head: { yaw: Math.sin(k.T * .9) * .6 }, face: { mouth: 'flat', brows: 'sad' } });
    };
  });

  // 8. The mayor said, if anybody has an idea, now is the time. I looked up at Puff. Puff looked down at me.
  S.shot('if anybody', k => {
    town(k, HOT, { color: '#c8c070', roadZ: 4.5 });
    const hall = building({ w: 10, d: 5, h: 5, color: '#e8e0d0', sign: 'TOWN HALL', signFg: '#2f4f8f', roofColor: '#8a6a4a' }); hall.position.set(0, 0, -7.5); k.add(hall, { col: 'hall' });
    const pd = podium('#2f4f8f', { seal: true }); pd.position.set(2.2, 0, -2.2); k.add(pd, { col: 'podium' });
    const may = k.person('mayor', { x: 2.2, z: -2.95, face: 0 });
    const crowdP = [[-2.8, -.8], [-3.8, .2], [3.9, .6]].map(([x, z], i) => k.person(townsperson(1610 + i, { age: i === 2 ? 'kid' : 'adult' }), { x, z, face: x < 0 ? .7 : -.6 }));
    const mia = k.person('mia', { x: -.4, z: .9, face: .3 });
    const pf = puff(k, .55);
    const tL = k.at('looked up'), tD = k.at('looked down');
    const qm = label(k, '?', '#2f4f8f', 2.2, 3.3, -2.6, .6);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.2, 1.7, 5.6], look: [.6, 1.6, -1], fov: 58 }, { t: (tL - .1) / k.dur, pos: [.1, 1.6, 4.9], look: [.5, 1.6, -1], fov: 58 },
           { t: 1, pos: [.5, 1.45, 3.9], look: [-.3, 1.95, .6], fov: 56 }]);
    return t => {
      pop(qm, t, .4, tL);
      may.set(k.T, merge(t < tL ? { armL: { fwd: .5, out: 1.0 }, armR: { fwd: .5, out: 1.0 } } : {}, { face: { mouth: t < tL ? 'o' : 'flat', brows: 'up' } }));
      crowdP.forEach((p, i) => p.set(k.T, { head: { yaw: Math.sin(k.T + i) * .3 }, face: { mouth: 'flat', brows: 'sad' } }));
      pf.position.set(-.55, 2.55 + Math.sin(k.T * 2) * .05, 1.0); pf.mood(k.T, t > tD ? 'wow' : 'sad'); pf.rotation.x = t > tD ? .25 : 0;
      mia.set(k.T, { head: { pitch: t > tL ? -.45 : 0, yaw: t > tL ? -.1 : .6 }, face: { mouth: t > tD ? 'smile' : 'flat', eyes: 'open', brows: 'up' } });
    };
  });

  // 9. So Puff floated over the town, puffed up really big, and rained lemonade.
  S.shot('So Puff floated', k => {
    town(k, LEMON, { color: '#b8c870', roadZ: 2 });
    street(k, { n: 5, z: -9, spacing: 7.5, seed: 169 });
    const mia = k.person('mia', { x: 0, z: 1.2, face: PI - .3 });
    const pf = puff(k, .55);
    const lem = rainCol(k, { x: 0, z: -6, color: LEMONC, area: [16, 9, 6], h: 9, n: 260, size: .09, speed: 5, seed: 51 });
    const tB = k.at('puffed up'), tL = k.at('rained lemonade');
    const lb = label(k, 'LEMONADE!', '#ffb000', -.2, 5.6, -4, .55);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [1.6, 1.0, 5.6], look: [-.2, 2.6, -2], fov: 62 }, { t: 1, pos: [1.4, 1.0, 5.0], look: [-.2, 3.0, -2.5], fov: 64 }]);
    return t => {
      const up = span(t, 0, tB, ease.inOut), big = span(t, tB, tB + 1.0, ease.out);
      pf.position.set(lerp(.2, 0, up), lerp(2.6, 8.0, up), lerp(1.0, -6, up)); pf.scale.setScalar(1 + big * 5); pf.mood(k.T, t > tL ? 'happy' : 'wow');
      lem.visible = t > tL; lem.update(k.T);
      pop(lb, t, tL + .2);
      mia.set(k.T, merge(t > tL ? pose.cheer(k.T) : { armR: { fwd: 2.8, out: .2 } }, { head: { pitch: -.5 }, face: { mouth: t > tL ? 'grin' : 'o', eyes: t > tL ? 'happy' : 'wide' } }));
    };
  });

  // 10. Everybody ran outside with cups. The flowers loved it. The bees loved it even more.
  S.shot('Everybody ran', k => {
    town(k, LEMON, { color: '#9ad26e', roadZ: 4.4 });
    street(k, { n: 4, z: -8.5, spacing: 7.5, seed: 170 });
    const bd = bed(k, .6, -2.2, 3.2);
    const lem = rainCol(k, { x: 0, z: -1, color: LEMONC, area: [12, 7, 8], h: 7, n: 220, size: .07, speed: 5, seed: 52 });
    const mia = k.person('mia', { x: -.9, z: .7, face: .3 });
    const folk = [[2.4, .2, -.5], [-3.2, -.8, .6], [3.6, -1.6, -.8]].map(([x, z, f], i) => k.person(townsperson(1620 + i, { age: i === 0 ? 'kid' : 'adult' }), { x, z, face: f }));
    const cups = [mia, ...folk].map((p, i) => holdFx(k, p, cup(['#ff6fb5', '#3fb6e8', '#7c5cff', '#ff8a3d'][i]), { arm: 1 }));
    const bz = bees(k, .6, .9, -2.2, 7);
    const tF = k.at('flowers loved');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [0, 1.6, 5.4], look: [.2, 1.3, -.6], fov: 60 }, { t: (tF - .1) / k.dur, pos: [.1, 1.5, 5.0], look: [.2, 1.3, -.6], fov: 60 },
           { t: 1, pos: [-1.0, 1.35, 3.6], look: [.2, .95, -1.4], fov: 58 }]);
    const hold = { armR: { fwd: 2.7, out: .2 } };
    return t => {
      lem.update(k.T); bz.update(k.T);
      bd.fl.forEach((f, j) => f.scale.setScalar(1 + .2 * clamp((t - tF) * 2) + .1 * Math.sin(k.T * 4 + j)));
      mia.set(k.T, merge(hold, { head: { pitch: -.3, yaw: t > tF ? -.6 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
      folk.forEach((p, i) => p.set(k.T, merge(hold, { face: { mouth: 'grin', eyes: 'happy' }, head: { pitch: -.3 } })));
      cups.forEach(c => c());
    };
  });

  // 11. Now Puff is the most famous cloud in town.
  S.shot('Now Puff', k => {
    town(k, DAY, { roadZ: 4 });
    street(k, { n: 4, z: -9, spacing: 7.5, seed: 171 });
    const mia = k.person('mia', MIA_SPOT);
    const pf = puff(k, .6);
    const st = group(k.world, -.1, 3.15, .1); for (let i = 0; i < 5; i++) { const s = box(.14, .14, .02, '#ffd23f', { parent: st, x: Math.cos(i * 1.26) * .75, y: Math.sin(i * 1.26) * .35, r: 0, cast: false, m: { emissive: '#ffd23f', ei: 1 } }); s.rotation.z = .78; } st.traverse(m => m.userData.fx = true); k.add(st);
    const fans = [[-2.6, -1.4], [2.4, -1.2], [3.4, -2.8]].map(([x, z], i) => k.person(townsperson(1630 + i, { age: i === 1 ? 'kid' : 'adult' }), { x, z, face: x < 0 ? .7 : -.7 }));
    const fl = glow('#ffffff', 3, .0); fl.position.set(-.1, 2.6, .5); k.add(fl);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.2, 1.8, 5.2], look: [0, 1.8, 0], fov: 56 }, { t: 1, pos: [.4, 1.75, 4.5], look: [0, 1.8, 0], fov: 56 }]);
    return t => {
      st.rotation.y = k.T * 1.5;
      fl.material.opacity = (k.T * 2.3 % 1) < .12 ? .8 : 0;
      pf.position.set(-.1, 2.6 + Math.sin(k.T * 2) * .06, .1); pf.mood(k.T, 'happy');
      fans.forEach((p, i) => p.set(k.T, merge(i === 1 ? pose.cheer(k.T) : { armR: { fwd: 2.2, out: .1 } }, { head: { pitch: -.3 }, face: { mouth: 'grin', eyes: 'happy' } })));
      mia.set(k.T, merge({ torso: { lean: -.05 } }, { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 12. The only problem? My whole town is very, very sticky.
  S.shot('problem?', k => {
    town(k, DAY, { roadZ: 4, color: '#a8d070' });
    street(k, { n: 4, z: -9, spacing: 7.5, seed: 172 });
    const pud = [[0, .2, 1.6, 1.2], [-2.4, -1.4, 1.4, 1.0], [2.6, -1.2, 1.6, 1.1]].map(([x, z, w, d]) => { const p = box(w, .02, d, '#ffd84a', { x, y: .012, z, r: 0, m: { rough: .1, emissive: '#ffb000', ei: .15 } }); p.userData.fx = true; k.add(p); return p; });
    const mia = k.person('mia', MIA_SPOT);
    const dog = L.quadruped('dog', { name: 'dog' }); dog.place(2.4, -1.2, -.6); k.add(dog.root);
    const man = k.person(townsperson(1640, { age: 'adult' }), { x: -2.4, z: -1.4, face: .5 });
    const pf = puff(k, .55);
    const tS = k.at('sticky'), tW = k.at('whole town');
    const sl = label(k, 'STICKY!', '#ffb000', -.1, 3.4, -.2, .42);
    const fz = bees(k, .1, 1.8, .2, 3);
    k.shadow(0, 0, 0, 12);
    stdCam(k, { x0: 1.0, x1: .6 });
    return t => {
      pop(sl, t, tS);
      fz.update(k.T);
      pf.position.set(-.1, 2.6 + Math.sin(k.T * 2) * .06, .1); pf.mood(k.T, t > tS ? 'wow' : 'happy');
      // Mia tries to lift a stuck foot
      const tug = t > tW ? Math.max(0, Math.sin((t - tW) * 6)) : 0;
      mia.set(k.T, merge({ legR: { fwd: tug * .35 }, armL: { out: .6 }, armR: { out: .6 } }, { torso: { lean: -.05 - tug * .05 }, face: { mouth: t > tS ? 'grin' : 'flat', eyes: t > tS ? 'happy' : 'squint', brows: 'up' } }));
      dog.set(k.T, { wag: 8, yaw: Math.sin(k.T * 2) * .3 });
      man.set(k.T, merge({ legL: { fwd: Math.max(0, Math.sin(k.T * 5)) * .3 } }, { face: { mouth: 'o', brows: 'up' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'My cloud, Puff', mood: 'comedy' }, { at: 'Then came', mood: 'sad' }, { at: 'if anybody', mood: 'tense' }, { at: 'So Puff floated', mood: 'heroic' }, { at: 'Everybody ran', mood: 'party' }, { at: 'problem?', mood: 'comedy' }]);
  S.sfx('pop', 'gets a cloud', { gain: .4 }); S.sfx('waves', 'rain on gardens', { gain: .3 });
  S.sfx('splat', 'soup', { gain: .5 }); S.sfx('chime', 'glitter', { gain: .5 }); S.sfx('pop', 'rubber ducks', { gain: .5 });
  S.sfx('aww', 'not happy', { gain: .4 }); S.sfx('wind', 'hottest summer', { gain: .4 });
  S.sfx('whoosh', 'floated', { gain: .5 }); S.sfx('swoosh', 'puffed up'); S.sfx('splash', 'rained lemonade');
  S.sfx('tada', 'Everybody ran', { gain: .4 }); S.sfx('chime2', 'most famous', { gain: .4 }); S.sfx('splat', 'sticky', { gain: .5 });
}
