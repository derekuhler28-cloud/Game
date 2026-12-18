// 14 The Walking Streets — the town's streets move every night. They walk with Lily, and one summer the whole town follows her to the beach.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, building, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, umbrella, backpack, map, waves } = L;

  const NIGHT = { top: '#0c1440', mid: '#2a3a8a', bot: '#4a3a7a', stars: 1, sun: { color: '#b9c6ff', i: .9, dir: [-.4, 1, .7] }, hemi: { sky: '#7f8ce0', ground: '#2b2a52', i: 1.0 }, fog: ['#2a3a8a', 30, 130], exposure: 1.35, fill: .35 };
  const MORNING = { top: '#6ab8ff', mid: '#ffd8e8', bot: '#fff0d0', sun: { color: '#ffe8c8', i: 2.2, dir: [.8, .7, .5] }, hemi: { sky: '#fff0f4', ground: '#b8a890', i: 1.1 }, fog: ['#ffe4ee', 30, 150] };
  const DAY = { top: '#4aa8ff', mid: '#c8e8ff', bot: '#fff4e0', sun: { color: '#fff4dc', i: 2.5, dir: [.3, 1, .5] }, hemi: { sky: '#ffffff', ground: '#b8c890', i: 1.1 }, fog: ['#d8eeff', 35, 170] };
  const BEACH = { top: '#2f9cff', mid: '#a8e4ff', bot: '#fff4cc', sun: { color: '#fff0c8', i: 2.7, dir: [.3, 1, -.4] }, hemi: { sky: '#fffbe8', ground: '#e8d0a0', i: 1.2 }, fog: ['#cdefff', 40, 180], exposure: 1.05 };
  S.palette = NIGHT;

  const LILY = S.cast('lily', { age: 'kid', girl: true, skin: '#f2c6a0', hair: { style: 'bob', color: '#d9622b' }, top: { type: 'dress', color: '#ff6fb5' }, pants: '#ff6fb5', shoes: '#ffffff', speaker: 'lily' });
  const MAIL = S.cast('mailman', { age: 'adult', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14', beard: true }, hat: 'cap', hatColor: '#3a5fb0', top: { type: 'jacket', color: '#3a5fb0', shirt: '#ffffff' }, pants: '#2f3f6a', shoes: '#222', speaker: 'mailman' });
  const TEACH = S.cast('teacher', { age: 'adult', girl: true, skin: '#8d5a3c', hair: { style: 'bun', color: '#1b1b22' }, top: { type: 'sweater', color: '#5fd068' }, pants: '#3b3b46', shoes: '#ffffff' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#f2c6a0', hair: { style: 'long', color: '#d9622b' }, top: { type: 'tshirt', color: '#ffd23f' }, pants: '#5a8ad8', shoes: '#ffffff' });
  const DAD = S.cast('dad', { age: 'adult', skin: '#f2c6a0', hair: { style: 'short', color: '#8a4a2a' }, hat: 'cap', hatColor: '#ff6fb5', top: { type: 'stripes', color: '#3fa7ff', stripe: '#ffffff' }, pants: '#3b3b46', shoes: '#ffffff' });
  const PINK = '#ff6fb5';
  const BLD = {
    bakery: { color: '#ffe0b2', sign: 'BAKERY', signFg: '#c0602a', roofColor: '#e57373' },
    fire: { color: '#e53935', sign: 'FIRE STATION', signFg: '#e53935', roofColor: '#9a2020', doorColor: '#ffd23f' },
    library: { color: '#b39ddb', sign: 'LIBRARY', signFg: '#5e35b1', roofColor: '#7e57c2' },
    ice: { color: '#ffd6e8', sign: 'ICE CREAM', signFg: PINK, roofColor: PINK },
    school: { color: '#fff59d', sign: 'SCHOOL', signFg: '#3f7be0', roofColor: '#e57373' },
    home: { color: '#c8e6c9', roofColor: '#4db6ac', door: true },
  };

  // ---------- helpers ----------
  // a building on four stubby legs that can walk
  const LEG = .5;
  let wid = 0;
  const walker = (k, kind, x, z, o = {}) => {
    const g = group(k.world, x, 0, z); g.rotation.y = o.face ?? 0;
    const w = o.w ?? 5, d = o.d ?? 4, h = o.h ?? 4, nm = 'bld' + (wid++);
    const b = building({ w, d, h, ...BLD[kind] }); b.position.y = LEG; g.add(b);
    const legs = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = block(.55, LEG, .55, '#5a5a66', { parent: g, x: sx * (w / 2 - .7), z: sz * (d / 2 - .7), r: .08 }); legs.push([l, sx * sz > 0 ? 0 : 1]); }
    g.traverse(m => { if (m.isMesh) collider(m, nm, true); });
    g.step = (T, on = true) => {
      const ph = on ? Math.sin(T * 9 + x) : 0;
      legs.forEach(([l, p]) => { l.position.y = LEG / 2 + Math.max(0, p ? ph : -ph) * .16; });
      b.position.y = LEG + Math.abs(ph) * .16; b.rotation.z = ph * .02;
    };
    g.w = w; g.d = d;
    return g;
  };
  const label = (k, str, c, x, y, z, s = .5, ry = 0) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); obj.position.y += o.dy ?? 0; obj.rotation.y = p.root.rotation.y + (o.ry ?? 0); };
  };
  const town = (k, P, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: o.r0 ?? 30 };
    ground(k, o.color || '#8fd46e', { tile: 3 });
    if (o.road !== false) { const r = block(60, .02, 3.2, '#c9c4b8', { y: -.016, z: o.roadZ ?? 1.2, r: 0 }); r.userData.fx = true; k.add(r); }
  };
  const beach = (k, o = {}) => {
    k.palette(BEACH);
    k.backdropOpts = { r0: 40, houses: o.houses ?? 8 };
    ground(k, '#f4dca0', { tile: 3 });
    const sea = block(120, .06, 40, '#3fb6e8', { z: o.seaZ ?? -26, r: 0, m: { rough: .15, metal: .1, emissive: '#1f7ab8', ei: .15 } }); sea.userData.fx = true; k.add(sea);
    const foam = block(120, .07, .6, '#ffffff', { z: (o.seaZ ?? -26) + 20, r: 0 }); foam.userData.fx = true; k.add(foam);
    return foam;
  };
  // an open-top car (a tub on wheels) someone can stand in
  const openCar = (k, x, z, c = PINK) => {
    const g = group(k.world, x, 0, z);
    block(2.6, .12, 1.4, c, { parent: g, y: .28, r: .03 });
    for (const sz of [-1, 1]) block(2.6, .5, .1, c, { parent: g, y: .4, z: sz * .65, r: .03 });
    for (const sx of [-1, 1]) block(.1, .5, 1.4, c, { parent: g, x: sx * 1.25, y: .4, r: .03 });
    block(.5, .3, 1.2, '#ffffff', { parent: g, x: .85, y: .4, r: .03 });
    box(.06, .35, 1.1, '#9fd3ff', { parent: g, x: .55, y: 1.05, r: 0 });
    const wheels = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheels.push(box(.48, .48, .2, '#222', { parent: g, x: sx * .8, y: .24, z: sz * .76, r: .06 }));
    g.traverse(m => { if (m.isMesh) collider(m, 'car', true); });
    g.spin = T => wheels.forEach(w => w.rotation.z = -T * 8);
    return g;
  };
  const castle = (k, x, z) => {
    const g = group(k.world, x, 0, z);
    block(.9, .35, .9, '#e8c07a', { parent: g, r: .04 }); block(.5, .3, .5, '#e8c07a', { parent: g, y: .35, r: .04 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.18, .5, .18, '#e8c07a', { parent: g, x: sx * .4, z: sz * .4, r: .03 });
    box(.04, .3, .04, '#666', { parent: g, y: .8, r: 0 }); box(.18, .12, .02, PINK, { parent: g, x: .1, y: .88, r: 0 });
    g.traverse(m => { if (m.isMesh) collider(m, 'castle', false); });
    return g;
  };

  // ================= SHOTS =================

  // 0. In my town, the streets move every night. You go to bed next to the bakery,
  S.shot('In my town', k => {
    town(k, NIGHT, { color: '#4f8f5e', roadZ: 2.4 });
    const home = house({ w: 4.5, d: 4, h: 3.2, wall: '#c8e6c9', roof: '#4db6ac', lit: 1.2 }); home.position.set(-3.6, 0, -3.2); k.add(home, { col: 'home' });
    const bak = walker(k, 'bakery', 10, -3.2);
    const far = walker(k, 'library', 6, -11, { face: -PI / 2 });
    const lily = k.person('lily', { x: -.3, z: 1.6, face: .5 });
    const tB = k.at('bakery');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [1.2, 1.5, 7.0], look: [1.0, 1.6, -3], fov: 60 }, { t: 1, pos: [1.0, 1.5, 6.6], look: [.9, 1.6, -3], fov: 60 }]);
    return t => {
      const u = span(t, 0, tB + .2);
      bak.position.x = lerp(10, 2.6, u); bak.step(k.T, u < 1);
      far.position.x = 6 - t * 1.6; far.step(k.T);
      lily.set(k.T, merge(t > tB ? pose.point('L', .1) : {}, { head: { yaw: .5 }, face: { mouth: t > tB ? 'grin' : 'o', eyes: t > tB ? 'happy' : 'wide' } }));
    };
  });

  // 1. and you wake up next to the fire station. Everybody gets a new map every morning.
  S.shot('and you wake', k => {
    town(k, MORNING, { roadZ: 2.4 });
    const home = house({ w: 4.5, d: 4, h: 3.2, wall: '#c8e6c9', roof: '#4db6ac' }); home.position.set(-3.6, 0, -3.2); k.add(home, { col: 'home' });
    const fire = walker(k, 'fire', 3.0, -3.4);
    const lily = k.person('lily', { x: -.3, z: 1.0, face: .3 });
    const mp = holdFx(k, lily, map(), { dy: .1, ry: 0 });
    const folk = [[2.4, 1.0], [3.6, 1.8]].map(([x, z], i) => { const p = k.person(townsperson(1401 + i, { age: 'adult' }), { x, z, face: -.6 }); return [p, holdFx(k, p, map(), { dy: .1 })]; });
    const tW = k.at('wake up'), tF = k.at('fire station'), tM = k.at('new map');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.8, 1.5, 6.8], look: [.8, 1.5, -2], fov: 60 }, { t: 1, pos: [.9, 1.4, 6.2], look: [.9, 1.3, -1], fov: 60 }]);
    return t => {
      fire.step(k.T, false);
      const st = t > tW && t < tF + .3;
      lily.set(k.T, merge(st ? { armL: { out: 2.7 }, armR: { out: 2.7 } } : t > tM ? { armR: { fwd: 1.1 }, armL: { fwd: 1.1 } } : {}, { head: { yaw: t > tF && t < tM ? .7 : 0 }, face: st ? { mouth: 'o', eyes: 'closed' } : t > tF ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      mp.call(); k.world.children;
      folk.forEach(([p, f]) => { p.set(k.T, merge({ armR: { fwd: 1.1 }, armL: { fwd: 1.1 } }, { head: { pitch: .3 }, face: { mouth: 'flat', brows: 'down' } })); f(); });
      mp();
    };
  });

  // 2. Everybody gets lost. The mailman has been lost since Thursday.
  S.shot('Everybody gets lost', k => {
    town(k, DAY, { roadZ: 2.4 });
    [['bakery', -6, -6], ['school', 0, -7], ['library', 6.2, -6]].forEach(([kd, x, z]) => walker(k, kd, x, z).step(0, false));
    const folk = [[-2.6, -1.0, .6], [3.3, -2.1, -.8], [-.8, -2.6, .2]].map(([x, z, f], i) => { const p = k.person(townsperson(1411 + i, { age: i === 2 ? 'kid' : 'adult' }), { x, z, face: f }); return [p, holdFx(k, p, map(), { dy: .1 })]; });
    const mail = k.person('mailman', { x: 1.4, z: .2, face: 0 });
    const bag = block(.35, .4, .15, '#8a5a3b', { r: .04 }); bag.userData.fx = true; k.add(bag);
    const lily = k.person('lily', { x: -.4, z: 2.0, face: .3 });
    const tT = k.at('Thursday');
    const th = label(k, 'LOST SINCE THURSDAY', '#3a5fb0', .8, 2.7, .2, .26);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.2, 1.6, 6.8], look: [.2, 1.3, -1], fov: 58 }, { t: 1, pos: [.1, 1.5, 6.0], look: [.3, 1.3, -.4], fov: 56 }]);
    const v = new THREE.Vector3();
    return t => {
      folk.forEach(([p, f], i) => { p.root.rotation.y += 0; p.set(k.T, merge({ armR: { fwd: 1.1 }, armL: { fwd: 1.1 } }, { head: { yaw: Math.sin(k.T * 2 + i * 2) * .6 }, face: { mouth: 'o', brows: 'up' } })); f(); });
      const a = k.T * .9; mail.root.position.set(1.4 + Math.sin(a) * .9, 0, .2 + Math.cos(a) * .6 - .6); mail.root.rotation.y = a + PI / 2;
      mail.set(k.T, merge(pose.walk(k.T * 6, .35), { head: { yaw: Math.sin(k.T * 3) * .4 }, face: { mouth: 'frown', brows: 'sad' } }));
      mail.root.updateMatrixWorld(true); mail.torso.localToWorld(v.set(mail.d.torW / 2 + .12, mail.d.torH * .3, 0)); bag.position.copy(v); bag.rotation.y = mail.root.rotation.y;
      pop(th, t, tT);
      lily.set(k.T, { head: { yaw: .3 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 3. Except me. I never get lost. Because wherever I walk, the streets walk with me.
  S.shot('Except me', k => {
    town(k, DAY, { roadZ: 0 });
    const tW = k.at('wherever'), tS = k.at('the streets walk');
    const bs = [['bakery', -5.5, -4.2], ['home', 0, -4.2], ['library', 5.5, -4.2]].map(([kd, x, z]) => walker(k, kd, x, z, { w: 4.6 }));
    const lily = k.person('lily', { x: -1.4, z: .4, face: .3 });
    k.shadow(0, 0, -1, 16);
    const sp = .7, X = t => t < tW ? 0 : (t - tW) * sp;
    k.camFunc(t => { const x = X(t); return { pos: [-1.0 + x, 1.5, 5.6], look: [-.6 + x, 1.4, -1.5], fov: 58 }; });
    return t => {
      const x = X(t), walking = t > tW;
      lily.root.position.x = -1.4 + x; lily.root.rotation.y = walking ? PI / 2 - .5 : .3;
      lily.set(k.T, merge(walking ? pose.walk(k.T * 6, .4) : t < .6 ? {} : { armL: { out: .3, fwd: .2 }, armR: { fwd: .3 } }, { head: { yaw: walking ? .5 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
      const bx = t < tS - .2 ? 0 : (t - tS + .2) * sp;
      bs.forEach((b, i) => { b.position.x = [-5.5, 0, 5.5][i] + Math.min(bx, x); b.step(k.T + i, t > tS - .2); });
    };
  });

  // 4. If I want the library, the library slides over.
  S.shot('If I want the library', k => {
    town(k, DAY, { roadZ: 1.2 });
    const lib = walker(k, 'library', 11, -3.6);
    const bak = walker(k, 'bakery', -6.2, -4.0); bak.step(0, false);
    const lily = k.person('lily', { x: .2, z: 1.0, face: .2 });
    const tS = k.at('slides over');
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [.6, 1.4, 6.6], look: [.8, 1.7, -2.5], fov: 58 }, { t: 1, pos: [.4, 1.4, 6.2], look: [.6, 1.7, -2.5], fov: 58 }]);
    return t => {
      const u = span(t, tS - .9, tS + .5);
      lib.position.x = lerp(11, 1.2, u); lib.step(k.T, u > 0 && u < 1);
      lily.set(k.T, merge(t < tS ? pose.point('L', .3) : pose.cheer(k.T), { head: { yaw: .4 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 5. If I want ice cream, the ice cream shop scoots right up to my feet.
  S.shot('If I want ice', k => {
    town(k, DAY, { roadZ: 2.6 });
    const shop = walker(k, 'ice', 0, -16);
    const lily = k.person('lily', { x: .6, z: 1.1, face: -.3 });
    const tS = k.at('scoots'), tF = k.at('feet');
    k.shadow(0, 0, -2, 16);
    k.cam([{ t: 0, pos: [2.6, 1.3, 5.6], look: [-.2, 1.8, -5], fov: 58 }, { t: 1, pos: [2.8, 1.2, 5.0], look: [0, 1.6, -2], fov: 58 }]);
    return t => {
      const u = span(t, tS - .4, tF + .2);
      shop.position.z = lerp(-16, -2.1, u); shop.step(k.T * 1.4, u > 0 && u < 1);
      lily.set(k.T, merge(t > tF ? pose.cheer(k.T) : { armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { yaw: -.2 }, face: { mouth: t > tF ? 'grin' : 'smile', eyes: 'happy' } }));
    };
  });

  // 6. My teacher says I'm the only kid who has never been late. Not once.
  S.shot('My teacher', k => {
    town(k, DAY, { roadZ: 2.6 });
    const sch = walker(k, 'school', 0, -3.6, { w: 6 }); sch.step(0, false);
    const tea = k.person('teacher', { x: -1.0, z: .3, face: .6 });
    const lily = k.person('lily', { x: .6, z: .7, face: -.3 });
    const tN = k.at('never been'), tO = k.at('Not once');
    const nl = label(k, 'NEVER LATE', PINK, -.2, 2.35, .6, .26);
    const star = group(k.world, 0, 0, 0); block(.22, .22, .04, '#ffd23f', { parent: star, r: .05, m: { emissive: '#ffd23f', ei: .8 } }); star.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.2, 1.5, 4.8], look: [-.2, 1.4, -.5], fov: 54 }, { t: 1, pos: [-.2, 1.4, 4.2], look: [-.2, 1.3, -.3], fov: 54 }]);
    return t => {
      pop(nl, t, tN);
      tea.set(k.T, merge(t > tO ? { armL: { out: .3 } } : pose.point('R', .1), { head: { yaw: .3 }, face: { mouth: 'grin', eyes: 'happy' } }));
      lily.root.updateMatrixWorld(true); lily.torso.localToWorld(v.set(.13, lily.d.torH * .72, lily.d.torD / 2 + .025)); star.position.copy(v); star.rotation.y = lily.root.rotation.y; star.visible = t > tN;
      lily.set(k.T, merge(t > tO ? pose.cheer(k.T) : {}, { head: { yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 7. Then last summer, my family drove five hours to the beach.
  S.shot('Then last summer', k => {
    k.palette(BEACH);
    k.backdropOpts = { r0: 30 };
    ground(k, '#9fd46e', { tile: 3 });
    const rd = block(80, .02, 3.6, '#7a7a86', { y: -.016, z: 0, r: 0 }); rd.userData.fx = true; k.add(rd);
    for (let i = 0; i < 12; i++) { const s = block(1.2, .025, .14, '#ffffff', { x: -30 + i * 5, y: -.01, z: 0, r: 0 }); s.userData.fx = true; k.add(s); }
    const car = openCar(k, -6, -.1);
    const lily = k.person('lily', { x: -6.3, z: -.1, face: .2, floor: .41 });
    const tF = k.at('five hours'), tB = k.at('beach');
    const fh = label(k, '5 HOURS', PINK, 0, 2.8, -.4, .42);
    k.shadow(0, 0, 0, 16);
    const X = t => -6 + t * 1.9;
    k.camFunc(t => { const x = X(t); return { pos: [x + .6, 1.6, 5.0], look: [x, 1.2, 0], fov: 54 }; });
    return t => {
      const x = X(t);
      car.position.x = x;
      lily.root.position.set(x - .3, 0, -.1);
      lily.set(k.T, merge(pose.wave(k.T, 'R', 7), { face: { mouth: 'grin', eyes: 'happy' }, floor: .41 }));
      fh.position.x = x; pop(fh, t, tF);
    };
  });

  // 8. We set up our umbrella. We built a sandcastle.
  S.shot('We set up', k => {
    beach(k);
    const um = umbrella(PINK, true); um.scale.setScalar(2.2); um.position.set(-1.8, 0, -1.6); k.add(um, { col: 'umb' });
    const cs = castle(k, .55, -.2);
    const mom = k.person('mom', { x: -2.9, z: -.6, face: .6 });
    const dad = k.person('dad', { x: -.9, z: -2.4, face: .2 });
    const lily = k.person('lily', { x: 1.25, z: .5, face: -1.3 });
    const tU = k.at('umbrella'), tC = k.at('sandcastle');
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.6, 5.6], look: [-.2, 1.2, -1], fov: 58 }, { t: 1, pos: [1.0, 1.3, 4.3], look: [.9, .8, -.4], fov: 56 }]);
    return t => {
      { const q = Math.max(.05, ease.out(span(t, 0, tU + .3, x => clamp(x)))); um.scale.set(2.2 * q, 2.7, 2.2 * q); }
      cs.scale.setScalar(Math.max(.01, span(t, tC - 1.0, tC + .3)));
      mom.set(k.T, { face: { mouth: 'smile', eyes: 'happy' } });
      dad.set(k.T, merge({ armL: { fwd: 2.5 }, armR: { fwd: 2.5 } }, { face: { mouth: 'grin' } }));
      lily.set(k.T, merge(t < tC + .3 ? { armL: { fwd: 1.0 + Math.sin(k.T * 8) * .15 }, armR: { fwd: 1.0 - Math.sin(k.T * 8) * .15 } } : pose.cheer(k.T), { torso: { lean: t < tC + .3 ? .15 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 9. And when I turned around, my whole town was right behind me.
  // camera looks from the sea side (-z) toward the land (+z); buildings face -z
  S.shot('And when I turned', k => {
    beach(k, { seaZ: -30, houses: 0 });
    const cs = castle(k, .9, -1.6);
    const bs = [['bakery', -6.0, 8.5], ['school', 0, 9.5], ['fire', 6.0, 8.5]].map(([kd, x, z]) => { const b = walker(k, kd, x, z, { face: PI }); b.step(0, false); return b; });
    const lily = k.person('lily', { x: 0, z: -.6, face: PI });
    const tT = k.at('turned around'), tB = k.at('behind me');
    k.shadow(0, 0, 3, 16);
    k.cam([{ t: 0, pos: [.4, 1.3, -4.4], look: [0, 1.1, -.4], fov: 52 }, { t: (tT + .4) / k.dur, pos: [.6, 1.4, -4.8], look: [0, 1.3, 1], fov: 54 }, { t: 1, pos: [.8, 1.6, -6.2], look: [0, 2.2, 5], fov: 60 }]);
    return t => {
      const u = span(t, tT, tT + .6);
      lily.root.rotation.y = lerp(PI, .35, u);
      lily.set(k.T, merge(t > tB ? { armL: { out: .9, fwd: .4 }, armR: { out: .9, fwd: .4 } } : {}, { head: { yaw: -.6 * u }, face: t > tT + .3 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 10. The bakery. The school. The fire station. And the mailman. He said,
  S.shot('The bakery', k => {
    beach(k, { seaZ: -30, houses: 0 });
    const xs = { bakery: -6.0, school: 0, fire: 6.0 };
    Object.entries(xs).forEach(([kd, x]) => walker(k, kd, x, kd === 'school' ? 9.5 : 8.5, { face: PI }).step(0, false));
    const mail = k.person('mailman', { x: 4.6, z: 5.4, face: PI });
    const lily = k.person('lily', { x: -4.6, z: 1.6, face: PI - .4 });
    const tS = k.at('The school'), tF = k.at('fire station'), tM = k.at('the mailman');
    k.shadow(0, 0, 4, 18);
    // camera on the sea side; +x is screen-left
    const X = t => t < tS - .2 ? -5.5 : t < tF - .2 ? -.5 : 4.8;
    const LX = t => lerp(-4.6, 2.6, span(t, 0, k.dur - .3));
    k.camFunc(t => { const cx = LX(t) + .7; return { pos: [cx, 1.6, -3.4], look: [cx, 1.8, 6], fov: 58 }; });
    return t => {
      const lx = LX(t);
      lily.root.position.x = lx; lily.root.rotation.y = -PI / 2 - .5;
      lily.set(k.T, merge(pose.walk(k.T * 6, .35), { head: { yaw: -.5 }, face: { mouth: 'grin', eyes: 'happy' } }));
      const mu = span(t, tM - .6, tM + .4);
      mail.root.position.z = lerp(5.4, 3.4, mu);
      mail.set(k.T, merge(mu > 0 && mu < 1 ? pose.walk(k.T * 6, .4) : pose.wave(k.T, 'R', 6), { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 11. "Oh, thank goodness." So now, my town is a beach town.
  S.shot('Oh, thank', k => {
    beach(k, { seaZ: -30, houses: 0 });
    [['bakery', -6.0, 8.5], ['school', 0, 9.5], ['fire', 6.0, 8.5]].forEach(([kd, x, z]) => walker(k, kd, x, z, { face: PI }).step(0, false));
    const ums = [[-2.6, 4.5, '#ffd23f'], [2.8, 4.5, '#3fa7ff'], [-.2, 5.6, PINK]].map(([x, z, c], i) => { const u = umbrella(c, true); u.scale.setScalar(2); u.position.set(x, 0, z); k.add(u, { col: 'bum' + i }); return u; });
    const mail = k.person('mailman', { x: 1.0, z: 1.6, face: PI + .5 });
    const lily = k.person('lily', { x: -.4, z: .6, face: PI - .5 });
    const tN = k.at('So now'), tB = k.at('beach town');
    const bt = label(k, 'BEACH TOWN', PINK, 0, 4.4, 4.0, .6, PI);
    k.shadow(0, 0, 2, 14);
    k.cam([{ t: 0, pos: [.5, 1.5, -2.6], look: [.3, 1.5, 1.2], fov: 54 }, { t: (tN) / k.dur, pos: [.5, 1.5, -3.0], look: [.3, 1.6, 1.4], fov: 56 }, { t: 1, pos: [.4, 1.5, -5.4], look: [.2, 2.4, 4], fov: 60 }]);
    return t => {
      ums.forEach((u, i) => u.scale.setScalar(2 * Math.max(.01, ease.back(span(t, tN + i * .25, tN + .4 + i * .25, x => clamp(x))))));
      pop(bt, t, tB);
      mail.set(k.T, merge(t < tN ? { armL: { fwd: 1.6, out: .3, twist: .4 }, armR: { fwd: 1.6, out: .3, twist: -.4 }, torso: { lean: -.1 } } : pose.wave(k.T, 'L', 5), { head: { pitch: t < tN ? -.2 : 0 }, face: { mouth: t < tN ? 'grin' : 'smile', eyes: 'happy' } }));
      lily.set(k.T, merge(t > tB ? pose.cheer(k.T) : {}, { head: { yaw: t < tN ? .4 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 12. Next summer, we're going camping. The town is already packing.
  S.shot("we're going", k => {
    beach(k, { seaZ: -30, houses: 0 });
    const bs = [['bakery', -6.0, 8.5], ['school', 0, 9.5], ['fire', 6.0, 8.5]].map(([kd, x, z]) => walker(k, kd, x, z, { face: PI }));
    const packs = bs.map((b, i) => { const p = backpack(['#ff7043', '#5fd068', '#3fa7ff'][i]); p.scale.setScalar(4); p.traverse(m => m.userData.fx = true); k.add(p); return p; });
    const tent = group(k.world, -1.2, 0, 1.6); const tA = block(1.6, .1, 1.8, '#5fd068', { parent: tent, r: .02 }); for (const sx of [-1, 1]) { const s = box(1.15, .06, 1.8, '#5fd068', { parent: tent, x: sx * .4, y: .55, r: .01 }); s.rotation.z = sx * .95; } tent.traverse(m => { if (m.isMesh) collider(m, 'tent', false); });
    const lily = k.person('lily', { x: .6, z: .8, face: PI - .3 });
    const tP = k.at('packing'), tT = k.at('The town is');
    k.shadow(0, 0, 3, 18);
    k.cam([{ t: 0, pos: [.6, 1.4, -3.0], look: [0, 1.3, 1.2], fov: 54 }, { t: (tT) / k.dur, pos: [.6, 1.5, -3.6], look: [0, 1.9, 3], fov: 58 }, { t: 1, pos: [.6, 1.6, -5.2], look: [0, 2.6, 6], fov: 62 }]);
    return t => {
      bs.forEach((b, i) => { b.step(k.T + i, t > tT); b.updateMatrixWorld(true); const p = packs[i]; b.localToWorld(p.position.set(0, LEG + (i === 1 ? 4 : 4) + .95 + (b.children[0].position.y - LEG), 0)); p.rotation.y = PI; p.visible = t > tT - .3 + i * .25; });
      lily.set(k.T, merge(t < tT ? pose.point('L', .2) : pose.cheer(k.T), { head: { yaw: t > tT ? -.4 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'magic' }, { at: 'and you wake', mood: 'bouncy' }, { at: 'Except me', mood: 'adventure' }, { at: 'Then last summer', mood: 'party' }, { at: 'And when I turned', mood: 'comedy' }, { at: 'Oh, thank', mood: 'warm' }]);
  S.sfx('step', 'move every', { gain: .5 }); S.sfx('ding', 'bakery'); S.sfx('bell', 'fire station', { gain: .4 }); S.sfx('paper', 'new map', { gain: .5 });
  S.sfx('honk', 'Thursday', { gain: .3 }); S.sfx('step', 'streets walk', { gain: .6 }); S.sfx('slide', 'slides over'); S.sfx('swoosh', 'scoots');
  S.sfx('schoolbell', 'never been', { gain: .4 }); S.sfx('honk', 'five hours', { gain: .4 }); S.sfx('waves', 'beach', { gain: .5 });
  S.sfx('pop', 'sandcastle', { gain: .4 }); S.sfx('gasp', 'turned around', { gain: .5 }); S.sfx('ding', 'the mailman', { gain: .5 });
  S.sfx('tada', 'beach town', { gain: .5 }); S.sfx('step', 'packing', { gain: .6 });
}
