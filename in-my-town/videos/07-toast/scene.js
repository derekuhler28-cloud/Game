// 07 Toast — Finn's superpower can says TOAST. Power level: the sun.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, text3D, sign,
    glow, burst, pointLight, townsperson, crowd, street, vendingMachine, can, whale, toast, bread, table, precip, car, collider, rng } = L;

  const DAY = { top: '#58b4ff', mid: '#c9ecff', bot: '#fff3d9', sun: { color: '#fff2d6', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d6efff', 35, 170] };
  const COLD = { top: '#7fa8d8', mid: '#d6e6f7', bot: '#f4f8ff', sun: { color: '#eaf2ff', i: 2.0, dir: [-.5, 1, .6] }, hemi: { sky: '#eef4ff', ground: '#c8d6e8', i: 1.15 }, fog: ['#dbe7f5', 24, 120] };
  const NIGHTCOLD = { top: '#0a1033', mid: '#2a3a78', bot: '#4a5a9a', stars: 1, sun: { color: '#b9c8ff', i: .9, dir: [-.5, 1, .6] }, hemi: { sky: '#8a9ae8', ground: '#4a5a8a', i: 1.0 }, fog: ['#2a3a78', 24, 100], exposure: 1.3, fill: .35 };
  const SUNRISE = { top: '#6d8ee8', mid: '#ffc9a8', bot: '#ffe8c4', sun: { color: '#ffcf8a', i: 2.4, dir: [-.9, .45, .4] }, hemi: { sky: '#ffe8d8', ground: '#b09a8a', i: 1.1 }, fog: ['#ffd8c0', 30, 150] };
  S.palette = DAY;

  const FINN = S.cast('finn', { age: 'teen', skin: '#e0a47a', hair: { style: 'messy', color: '#f2b53a' }, top: { type: 'hoodie', color: '#ff8a1f' }, pants: '#3b3b46', shoes: '#ffffff', speaker: 'finn' });
  const SIS = S.cast('sis', { age: 'teen', girl: true, skin: '#e0a47a', hair: { style: 'ponytail', color: '#f2b53a' }, top: { type: 'jacket', color: '#7e57c2', shirt: '#ffd23f' }, pants: '#2f3542', shoes: '#ffd23f' });
  const BUD = S.cast('bud', { age: 'teen', skin: '#8d5a3c', hair: { style: 'short', color: '#1d1410' }, top: { type: 'tshirt', color: '#e53935' }, pants: '#34446b', shoes: '#222' });
  const WK = S.cast('wk', { age: 'kid', skin: '#f5cfae', hair: { style: 'curly', color: '#c0602b' }, top: { type: 'stripes', color: '#3fa7ff', stripe: '#ffffff' }, pants: '#3b3b46' });
  const ice = (spec, nm) => ({ ...spec, name: nm, look: 'ice', speaker: undefined });
  const ORANGE = '#ffb347';
  const CANF = PI - .2; // can rotation that turns its label to face +z

  // ---------- helpers ----------
  const square = (k, o = {}) => {
    ground(k, o.snow ? '#f2f6fb' : '#86cf6e', { tile: 3 });
    { const pz = block(14, .02, 9, o.snow ? '#e4ecf6' : '#d8cfc0', { y: -.016, z: -1, r: 0 }); pz.userData.fx = true; pz.castShadow = false; k.add(pz); }
    street(k, { n: 4, z: -9, spacing: 7.5, lit: o.lit ?? 0 });
    const vm = vendingMachine({ label: 'POWERS', glow: o.vmGlow ?? .35 }); vm.position.set(0, 0, -3.6); k.add(vm, { col: 'vm' });
    return vm;
  };
  const hands = (k, p, o = {}) => {
    const gs = [0, 1].map(i => { const g = glow('#ffb347', .7, .0); p.arms[i].userData.hold.add(g); g.position.y = .02; return g; });
    const pl = pointLight('#ffb347', 0, 4); k.light(pl);
    return u => { gs.forEach(g => { g.material.opacity = .6 * u; g.scale.setScalar(.6 + .8 * u); }); const v = new THREE.Vector3(); p.arms[1].userData.hold.getWorldPosition(v); pl.position.copy(v).add(new THREE.Vector3(0, .2, .4)); pl.intensity = 4 * u; };
  };
  // keep a held object upright, gripped from the side by the hand (call after p.set each frame)
  const heldUp = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3(), c = new THREE.Vector3();
    return () => {
      p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v);
      p.root.worldToLocal(v); const off = o.off ?? .26;
      v.x -= Math.sign(v.x) * off; v.y += (o.dy ?? -.18); v.z += (o.dz ?? 0);
      p.root.localToWorld(v); obj.position.copy(v);
      obj.rotation.set(0, (o.ry ?? 0) + p.root.rotation.y, 0);
    };
  };
  const snowfall =(k, o = {}) => { const s = precip({ n: o.n ?? 160, area: [16, 9, 14], kind: 'snow', color: '#ffffff', size: .07, speed: .9, seed: 4 }); s.position.set(0, 0, o.z ?? 0); k.add(s); s.traverse(m => m.userData.fx = true); k.tick(t => s.update(t)); return s; };
  // swap an ice copy for the real person when melted
  const pair = (k, spec, nm, at) => { const a = k.person(spec, at), b = k.person(ice(spec, nm + '_ice'), at); return { live: a, ice: b }; };

  // ================= SHOTS =================

  // 0. In my town, you get your superpower from a vending machine.
  S.shot('In my town', k => {
    k.palette(DAY);
    const vm = square(k);
    const finn = k.person('finn', { x: -2.4, z: 3.2, face: PI * .85 });
    const folk = crowd(k, 5, { x: [-4, 4], z: [-1.6, 1.6], gap: 1.7, seed: 71, look: [0, -3.6], avoid: [[-2.4, 3.2, 1.6], [0, -2.4, 1.8]] });
    const beam = L.beam('#ffd23f', 9, 1.8, .1); beam.position.set(0, 0, -3.6); k.add(beam);
    k.shadow(0, 0, -1, 14);
    k.cam([{ pos: [0, 5.5, 12], look: [0, 2.2, -2.5], fov: 54 }, { pos: [-1.5, 2.0, 5.6], look: [-.9, 1.6, -1.2], fov: 52 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, merge(i % 2 ? pose.point('R', .3) : {}, { face: { mouth: 'grin', eyes: 'happy' } })));
      const w = walkPath(finn, [[-2.4, 3.2], [-1.4, 1.6]], t, 0, k.dur, { stride: 1.2 });
      finn.set(k.T, merge(pose.walk(w.phase, .4), { face: { mouth: 'smile', brows: 'up' } }));
    };
  });

  // 1. You turn thirteen, you put in one coin, and out comes a can.
  S.shot('You turn thirteen', k => {
    k.palette(DAY);
    const vm = square(k);
    const kid = k.person(townsperson(711, { age: 'teen' }), { x: .1, z: -2.35, face: PI });
    const finn = k.person('finn', { x: -1.3, z: -1.4, face: 2.6 });
    const c13 = text3D('13', .7, ORANGE, { ei: .6 }); c13.position.set(-1.6, 3.2, -3.2); k.add(c13); c13.traverse(m => m.userData.fx = true);
    const coin = group(); box(.12, .12, .02, '#ffd23f', { parent: coin, r: .01, m: { metal: .8, rough: .2, emissive: '#ffb300', ei: .3 } }); kid.arms[1].userData.hold.add(coin); coin.position.set(0, -.04, .04); coin.traverse(m => m.userData.fx = true);
    const cn = can('FLYING', '#7e57c2'); cn.rotation.y = PI * .8; cn.position.set(-.45, .3, -2.82); k.add(cn); cn.traverse(m => m.userData.fx = true);
    const tC = k.at('one coin'), tO = k.at('out comes');
    k.shadow(0, 0, -3, 8);
    k.cam([{ t: 0, pos: [.3, 1.9, 3.6], look: [-.3, 1.3, -2.4], fov: 52 }, { t: 1, pos: [.2, 1.6, 2.8], look: [-.3, 1.0, -2.2], fov: 52 }]);
    return t => {
      const reach = ease.inOut(span(t, tC - .6, tC));
      kid.set(k.T, merge({ armR: { fwd: 1.4 * reach, out: .05 } }, { face: { mouth: t > tO ? 'grin' : 'smile', eyes: 'happy' } }));
      coin.visible = t < tC + .1;
      c13.visible = t < tC; c13.scale.setScalar(Math.max(.01, ease.back(clamp(t / .3))));
      cn.visible = t > tO; cn.position.y = .3 * (1 - ease.in(clamp((t - tO) / .3)));
      finn.set(k.T, { head: { pitch: .1 }, face: { mouth: t > tO ? 'o' : 'smile', eyes: 'wide', brows: 'up' } });
    };
  });

  // 2. Whatever it says on the can, that's your power. Forever.
  S.shot('Whatever it says', k => {
    k.palette(DAY);
    square(k);
    const kids = [['FLYING', '#7e57c2'], ['LASERS', '#e53935'], ['INVISIBLE', '#26a69a']].map(([lab, c], i) => {
      const p = k.person(townsperson(720 + i, { age: 'teen' }), { x: -1.3 + i * 1.3, z: .4, face: 0 });
      const cn = can(lab, c); cn.scale.setScalar(.9); p.hold = heldUp(k, p, cn, { ry: CANF });
      return p;
    });
    const finn = k.person('finn', { x: 2.0, z: 1.2, face: -2.0 });
    const tF = k.at('Forever');
    const fv = text3D('FOREVER', .55, '#ff3b3b', { ei: .7 }); fv.position.set(0, 3.0, -.2); fv.rotation.z = -.12; k.add(fv); fv.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [.35, 1.8, 8.6], look: [.35, 1.6, .4], fov: 58 }, { pos: [.35, 1.9, 8.0], look: [.35, 1.7, .4], fov: 58 }]);
    return t => {
      kids.forEach((p, i) => { p.set(k.T, merge({ armR: { fwd: 1.45, out: 0 } }, { face: { mouth: 'grin', eyes: 'happy' } })); p.hold(); });
      finn.set(k.T, { face: { mouth: 'smile' } });
      fv.visible = t > tF; fv.scale.setScalar(Math.max(.01, ease.back(clamp((t - tF) / .25))));
    };
  });

  // 3. My sister got flying. My best friend got super strength.
  S.shot('My sister got flying', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { n: 3, z: -7, spacing: 7.5 });
    const finn = k.person('finn', { x: -1.0, z: 2.2, face: .2 });
    const sis = k.person('sis', { x: -.6, z: -1.6, face: PI / 2 });
    const bud = k.person('bud', { x: .45, z: .3, face: 1.35 });
    const cr = car('#3fa7ff'); cr.scale.setScalar(1.3); k.add(cr, { col: 'car', dyn: true });
    const tB = k.at('My best friend');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-1.4, 1.2, 6.8], look: [-.6, 3.0, -1], fov: 56 }, { t: (tB - .2) / k.dur, pos: [-1.0, 1.4, 6.8], look: [-.2, 2.6, -1], fov: 56 }, { t: 1, pos: [.3, 1.9, 7.8], look: [.45, 1.8, .6], fov: 58 }]);
    return t => {
      const fx = lerp(-4, 4, clamp(t / k.dur));
      sis.root.position.set(fx, 0, -1.6);
      sis.set(k.T, merge({ armL: { out: 2.9 }, armR: { out: 2.9 }, legL: { fwd: -.2 }, legR: { fwd: -.3 }, torso: { lean: .2 } }, { y: 3.4 + Math.sin(k.T * 2) * .15, ground: true, face: { mouth: 'grin', eyes: 'happy' } }));
      const up = ease.out(span(t, tB, tB + .6));
      const arm = { fwd: 1.45 + .15 * up + Math.sin(k.T * 3) * .03 * up, out: 0 };
      bud.set(k.T, merge({ armL: arm, armR: arm }, { face: { mouth: 'grin', brows: 'up' } }));
      // the car rests on his forearms, held out in front of him (wheels hang clear of his arms)
      bud.root.updateMatrixWorld(true);
      const h = new THREE.Vector3(); bud.arms[1].userData.hold.getWorldPosition(h); bud.root.worldToLocal(h);
      const cp = new THREE.Vector3(0, h.y + .17 - .325, h.z + .6); bud.root.localToWorld(cp);
      cr.visible = t > tB - .05; cr.position.copy(cp); cr.rotation.y = bud.root.rotation.y;
      finn.set(k.T, { head: { pitch: t < tB ? -.4 : 0, yaw: t < tB ? 0 : -.4 }, face: { mouth: 'o', eyes: 'wide', look: t < tB ? [0, 1] : [1, 0] } });
    };
  });

  // 4. The kid next door can talk to whales. We don't live near the ocean.
  S.shot('The kid next door', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    const hs = house({ w: 5, d: 4.5, h: 3, wall: '#d6ecff', roof: '#4d7fd6' }); hs.position.set(1.5, 0, -6); k.add(hs, { col: 'nhouse' });
    k.add(L.fence(9, '#ffffff'), { col: 'fence' }).position.set(-4.5, 0, -2.9);
    const wk = k.person('wk', { x: .45, z: -1.1, face: -1.45 });
    const finn = k.person('finn', { x: .95, z: 1.5, face: -.4 });
    const tO = k.at("We don't live");
    const bub = [0, 1, 2].map(i => { const b = box(.12, .12, .12, '#bfe8ff', { r: .05, m: { emissive: '#9fdcff', ei: .4 } }); b.userData.fx = true; k.add(b); return b; });
    const sea = text3D('NO OCEAN', .35, '#3fa7ff', { ei: .6 }); sea.position.set(-.3, 2.6, -2.2); k.add(sea); sea.traverse(m => m.userData.fx = true);
    // a kiddie pool: four low walls and a floor, with a small whale floating inside
    const PX = -.95, PZ = -1.2;
    const tub = group(k.world, PX, 0, PZ);
    block(2.2, .08, 1.8, '#ffffff', { parent: tub, r: .02 });
    block(2.2, .45, .12, '#ff7eb6', { parent: tub, z: .84, r: .04 }); block(2.2, .45, .12, '#ff7eb6', { parent: tub, z: -.84, r: .04 });
    block(.12, .45, 1.56, '#ff7eb6', { parent: tub, x: 1.04, r: .04 }); block(.12, .45, 1.56, '#ff7eb6', { parent: tub, x: -1.04, r: .04 });
    tub.traverse(m => { if (m.isMesh) collider(m, 'tub', false); });
    const wtr = box(1.96, .02, 1.56, '#3fb8ff', { x: PX, y: .36, z: PZ, r: 0, cast: false, m: { emissive: '#1a8fd8', ei: .25, rough: .05 } }); wtr.userData.fx = true; k.add(wtr);
    const wh = whale(); wh.root.scale.setScalar(.3); wh.root.position.set(PX, .15, PZ); wh.root.rotation.y = -PI / 2; k.world.add(wh.root);
    wh.root.traverse(m => { if (m.isMesh) collider(m, 'whale', true); });
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 2.5, 6.2], look: [-.1, .9, -.8], fov: 56 }, { t: 1, pos: [-.1, 2.3, 5.8], look: [-.1, 1.0, -.6], fov: 56 }]);
    return t => {
      wk.set(k.T, merge({ armL: { fwd: 1.0, out: .4 }, armR: { fwd: 2.2 + Math.sin(k.T * 6) * .2, out: .3 } }, { head: { pitch: -.2 }, face: { mouth: Math.sin(k.T * 12) > 0 ? 'o' : 'grin', brows: 'up' } }));
      finn.set(k.T, merge(t > tO ? pose.shrug() : {}, { face: { mouth: 'flat', brows: 'up' } }));
      bub.forEach((b, i) => { const ph = (k.T * .9 + i / 3) % 1; b.position.set(-.1 - .4 * ph, 1.5 + ph * 1.0, -1.0); b.scale.setScalar(.5 + ph); });
      sea.visible = t > tO; sea.scale.setScalar(Math.max(.01, ease.back(clamp((t - tO) / .3))));
      wh.set(k.T, { y: 0 }); wh.root.position.y = .15 + Math.sin(k.T * 2) * .03;
    };
  });

  // 5. So I put in my coin. The machine shook. It sparked.
  S.shot('So I put in my coin', k => {
    k.palette(DAY);
    const vm = square(k);
    const finn = k.person('finn', { x: .1, z: -2.3, face: PI });
    const coin = group(); box(.12, .12, .02, '#ffd23f', { parent: coin, r: .01, m: { metal: .8, rough: .2, emissive: '#ffb300', ei: .3 } }); finn.arms[1].userData.hold.add(coin); coin.position.set(0, -.04, .04); coin.traverse(m => m.userData.fx = true);
    const tC = k.at('put in my coin'), tS = k.at('machine shook'), tP = k.at('It sparked');
    const sp = burst({ n: 40, colors: ['#ffd23f', '#ffffff', '#6bd5ff'], glow: true, speed: 3, gravity: 4, life: .9, seed: 5 }); sp.position.set(.6, 2.2, -3.0); k.add(sp);
    const sp2 = burst({ n: 30, colors: ['#ffd23f', '#ff8a1f'], glow: true, speed: 2.5, gravity: 4, life: .8, seed: 6 }); sp2.position.set(-.6, 2.6, -3.0); k.add(sp2);
    k.shake(tS, 1.2, .06);
    k.shadow(0, 0, -3, 8);
    k.cam([{ pos: [2.6, 1.8, 1.4], look: [-.2, 1.6, -3.2], fov: 52 }, { pos: [2.3, 1.7, .6], look: [-.2, 1.7, -3.2], fov: 52 }]);
    return t => {
      const reach = ease.inOut(span(t, .1, .7));
      finn.set(k.T, merge({ armR: { fwd: 1.3 * reach * (t > tS ? 0 : 1), out: .05 } }, { face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', brows: 'focus' } }));
      coin.visible = t < tC + .5;
      const sh = t > tS ? Math.sin(k.T * 50) * .03 : 0; vm.position.x = sh; vm.rotation.z = sh * .4;
      sp.update(t - tP); sp2.update(t - tP - .25);
    };
  });

  // 6. It made a sound it had never made before.
  S.shot('It made a sound', k => {
    k.palette(DAY);
    const vm = square(k);
    const finn = k.person('finn', { x: .2, z: -.9, face: .25 });
    const folk = crowd(k, 6, { x: [-3.6, 3.6], z: [-2.2, .2], gap: 1.5, seed: 76, look: [0, -3.6], avoid: [[.2, -.9, 1.4], [0, -3.6, 1.6]] });
    const lights = [];
    for (let i = 0; i < 4; i++) { const pl = pointLight(['#ff3b6b', '#6bd5ff', '#8cff7a', '#ffd23f'][i], 0, 7); pl.position.set(-1.5 + i, 2.5, -2.4); k.light(pl); lights.push(pl); }
    const notes = [0, 1, 2, 3].map(i => { const n = text3D(['?', '!', '?', '~'][i], .4, ['#ff3b6b', '#6bd5ff', '#8cff7a', '#ffd23f'][i], { ei: .8 }); n.traverse(m => m.userData.fx = true); k.add(n); return n; });
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [.2, 1.9, 5.6], look: [.1, 1.7, -2.0], fov: 56 }, { pos: [.2, 1.8, 4.8], look: [.1, 1.6, -1.8], fov: 56 }]);
    return t => {
      lights.forEach((l, i) => l.intensity = ((k.T * 6 + i) % 4) < 1 ? 6 : 0);
      notes.forEach((n, i) => { const ph = (t * .6 + i * .25) % 1; n.position.set(-1.2 + i * .8, 3.0 + ph * 1.4, -3.0); n.scale.setScalar(Math.max(.01, Math.sin(ph * PI))); });
      vm.position.x = Math.sin(k.T * 30) * .015;
      finn.set(k.T, merge(pose.scared(), { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      folk.forEach(p => p.set(k.T, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 7. And out came a can that just said, Toast. My power is toast.
  S.shot('And out came a can', k => {
    k.palette(DAY);
    square(k);
    const finn = k.person('finn', { x: 0, z: -1.2, face: 0 });
    const tT = k.at('said, Toast'), tP = k.at('My power is');
    const cn = can('TOAST', '#ff8a1f'); cn.rotation.y = CANF; cn.traverse(m => m.userData.fx = true); k.add(cn);
    const held = can('TOAST', '#ff8a1f'); held.scale.setScalar(.9); const hu = heldUp(k, finn, held, { ry: CANF });
    k.shadow(0, 0, -2, 8);
    k.cam([{ t: 0, pos: [-2.7, 1.3, -2.0], look: [.35, .65, -2.6], fov: 50 }, { t: (tP - .02) / k.dur, pos: [-2.4, 1.2, -2.05], look: [.35, .6, -2.6], fov: 48 }, { t: tP / k.dur, pos: [.2, 1.6, 2.4], look: [0, 1.4, -1.2], fov: 46 }, { t: 1, pos: [.2, 1.6, 2.2], look: [0, 1.4, -1.2], fov: 46 }]);
    return t => {
      const drop = ease.out(clamp((t - tT + .7) / .4));
      cn.position.set(-.1, .3 * (1 - drop), -2.8); cn.visible = t < tP;
      held.visible = t >= tP;
      if (t < tP) { finn.root.position.set(.85, 0, -2.2); finn.root.rotation.y = -2.05; finn.set(k.T, { head: { pitch: .35 }, face: { mouth: 'o', eyes: 'wide', brows: 'up', look: [0, -1] } }); }
      else { finn.root.position.set(0, 0, -1.2); finn.root.rotation.y = 0; finn.set(k.T, merge({ armR: { fwd: 1.35, out: 0 } }, { face: { mouth: 'flat', brows: 'down', eyes: 'squint' } })); hu(); }
    };
  });

  // 8. I touch bread, and it becomes toast. That's it. That's the whole thing.
  S.shot('I touch bread', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    const hs = house({ w: 5, d: 4.5, h: 3, wall: '#ffe2b8', roof: '#e0604f' }); hs.position.set(0, 0, -5.5); k.add(hs, { col: 'home' });
    const tb = table(1.4, .8, .75, '#b9784a'); tb.position.set(0, 0, -.6); k.add(tb, { col: 'table' });
    const finn = k.person('finn', { x: 0, z: .35, face: PI });
    const tB = k.at('touch bread'), tC = k.at('becomes toast'), tI = k.at("That's it");
    const br = bread(); br.position.set(0, .75, -.75); br.rotation.x = -PI / 2; br.position.y = .78; k.add(br, { col: 'bread' });
    const ts = toast(); ts.position.copy(br.position); ts.rotation.copy(br.rotation); k.add(ts, { col: 'toast' });
    const steam = burst({ n: 14, colors: ['#ffffff', '#f0f0f0'], speed: .6, gravity: -.8, life: 1.4, size: .06, seed: 3 }); steam.position.set(0, .9, -.75); k.add(steam);
    const hg = hands(k, finn);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.8, 1.6, -2.2], look: [0, 1.0, -.4], fov: 50 }, { t: (tI - .2) / k.dur, pos: [.7, 1.5, -2.0], look: [0, 1.0, -.4], fov: 46 }, { t: 1, pos: [.4, 1.7, -2.8], look: [0, 1.4, 0], fov: 50 }]);
    return t => {
      const reach = ease.inOut(span(t, tB - .2, tB + .3)) * (1 - ease.inOut(span(t, tC + .3, tC + .7)));
      finn.set(k.T, merge({ armR: { fwd: 1.05 * reach, out: -.02 } }, { torso: { lean: .15 * reach }, face: t > tI ? { mouth: 'flat', brows: 'sad' } : { mouth: 'smile', brows: 'up', look: [0, -1] } }));
      const done = t > tC; br.visible = !done; ts.visible = done;
      steam.update(t - tC); hg(t > tB && t < tC + .3 ? .6 : 0);
    };
  });

  // 9. Everyone laughed for about a year.
  S.shot('Everyone laughed', k => {
    k.palette(DAY);
    square(k);
    const finn = k.person('finn', { x: 0, z: .4, face: 0 });
    const ts = toast(); finn.arms[1].userData.hold.add(ts); ts.position.set(0, -.18, .12); ts.traverse(m => { if (m.isMesh) collider(m, 'htoast', true); }); k.allow('htoast', finn.id + ':arm*');
    const folk = crowd(k, 7, { x: [-3.4, 3.4], z: [-2.6, -.6], gap: 1.4, seed: 79, look: [0, .4] });
    const ha = [0, 1, 2, 3, 4].map(i => { const h = text3D('HA', .3, '#ffffff', { ei: .5 }); h.traverse(m => m.userData.fx = true); k.add(h); return h; });
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [0, 1.7, 5.4], look: [0, 1.5, -.6], fov: 54 }, { pos: [0, 1.6, 4.6], look: [0, 1.5, -.6], fov: 52 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, merge(i % 2 ? pose.point('R', .1) : { torso: { lean: .15 * Math.sin(k.T * 9 + i) } }, { face: { mouth: 'grin', eyes: 'happy' } })));
      finn.set(k.T, merge({ armR: { fwd: 1.2 } }, { face: { mouth: 'frown', brows: 'sad' } }));
      ha.forEach((h, i) => { const ph = (t * .8 + i / 5) % 1; h.position.set(-2.4 + i * 1.2, 2.4 + ph * 1.2, -1.6); h.scale.setScalar(Math.max(.01, Math.sin(ph * PI))); });
    };
  });

  // 10. Then came the Big Freeze. Ice covered the whole town in one night.
  S.shot('Then came the Big Freeze', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    const hs = street(k, { n: 5, z: -7, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    const tI = k.at('Ice covered');
    const finn = k.person('finn', { x: 0, z: 2.2, face: 0 });
    snowfall(k);
    const icicles = []; hs.forEach((h, i) => { for (let j = 0; j < 6; j++) { const ic = box(.08, .5, .08, '#dff4ff', { x: h.position.x - 2 + j * .8, y: 2.75, z: h.position.z + 2.35, r: .02, m: { opacity: .85, rough: .1 } }); ic.userData.fx = true; k.add(ic); icicles.push(ic); } });
    const sheet = box(30, .02, 18, '#dff4ff', { y: .012, z: -2, r: 0, cast: false, m: { opacity: .6, rough: .05, metal: .1 } }); sheet.userData.fx = true; k.add(sheet);
    k.shadow(0, 0, -1, 14);
    k.cam([{ pos: [0, 6, 12], look: [0, 2, -4], fov: 56 }, { pos: [0, 3.4, 8.6], look: [0, 2, -2], fov: 54 }]);
    return t => {
      const u = ease.inOut(span(t, tI, tI + 2));
      icicles.forEach((ic, i) => { ic.scale.y = Math.max(.01, u); ic.position.y = 3.0 - .25 * u; });
      sheet.scale.set(Math.max(.01, u), 1, Math.max(.01, u));
      finn.set(k.T, merge({ armL: { out: .3 }, armR: { out: .3 } }, { head: { yaw: Math.sin(t) * .3 }, face: { mouth: 'o', eyes: 'wide' } }));
    };
  });

  // 11. The flyers froze. The strong kids froze. Whale kid, also frozen.
  S.shot('The flyers froze', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    street(k, { n: 4, z: -8, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    snowfall(k);
    const tS = k.at('strong kids'), tW = k.at('Whale kid');
    const sis = k.person(ice(SIS, 'sis_ice'), { x: -1.5, z: -.4, face: .3 });
    const bud = k.person(ice(BUD, 'bud_ice'), { x: .2, z: -1.0, face: 0 });
    const wk = k.person(ice(WK, 'wk_ice'), { x: 1.7, z: -.2, face: -.3 });
    const finn = k.person('finn', { x: -2.4, z: 1.0, face: PI / 2 });
    const fx = t => lerp(-2.3, 1.2, clamp(t / k.dur));
    k.shadow(0, 0, 0, 10);
    k.camFunc(t => { const x = fx(t); return { pos: [x + .2, 1.7, 4.4], look: [x + .45, 1.3, -.4], fov: 54 }; });
    return t => {
      sis.set(0, merge({ armL: { out: 2.8 }, armR: { out: 2.8 } }, { face: { mouth: 'o', eyes: 'wide' } }));
      bud.set(0, merge({ armL: { out: 1.3, fwd: .4 }, armR: { out: 1.3, fwd: .4 } }, { face: { mouth: 'scream', eyes: 'wide' } }));
      wk.set(0, merge({ armR: { fwd: 2.0, out: .3 } }, { face: { mouth: 'o', eyes: 'wide' } }));
      const w = walkPath(finn, [[-2.3, 1.0], [1.2, 1.0]], t, 0, k.dur, { stride: 1.1 });
      finn.set(k.T, merge(pose.walk(w.phase, .35), { head: { yaw: -.5 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 12. And I was just standing there in the snow, completely fine.
  S.shot('And I was just standing', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    street(k, { n: 4, z: -8, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    snowfall(k);
    const finn = k.person('finn', { x: 0, z: 0, face: 0 });
    const fz = [[-2.2, -1.6], [2.0, -1.2], [-1.0, -3.4], [1.4, -3.8]].map(([x, z], i) => k.person(ice(townsperson(740 + i, { age: i % 2 ? 'adult' : 'teen' }), 'ice' + i), { x, z, face: R0(i) }));
    function R0(i) { return [.4, -.5, .2, -.2][i]; }
    const melt = group(k.world, 0, .015, 0); const mp = box(1.3, .02, 1.3, '#9fc7e8', { parent: melt, r: 0, cast: false, m: { rough: .05, metal: .2 } }); mp.userData.fx = true;
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [0, 1.7, 5.2], look: [0, 1.3, -.8], fov: 50 }, { pos: [0, 1.6, 4.2], look: [0, 1.3, -.6], fov: 48 }]);
    return t => {
      fz.forEach(p => p.set(0, { face: { mouth: 'o', eyes: 'wide' } }));
      finn.set(k.T, merge(pose.shrug(), { face: { mouth: 'smile', brows: 'up' } }));
    };
  });

  // 13. Because my hands were warm. They're always warm.
  S.shot('Because my hands', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    street(k, { n: 3, z: -8, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    snowfall(k);
    const finn = k.person('finn', { x: 0, z: 0, face: 0 });
    const hg = hands(k, finn);
    const steams = [0, 1].map(i => { const b = burst({ n: 10, colors: ['#ffffff'], speed: .25, gravity: -.35, life: 1.2, size: .04, seed: 13 + i, elMin: 1.2, elMax: 1.5 }); k.add(b); return b; });
    k.shadow(0, 0, 0, 8);
    k.cam([{ pos: [0, 1.35, 3.2], look: [0, 1.2, 0], fov: 46 }, { pos: [0, 1.3, 2.8], look: [0, 1.2, 0], fov: 46 }]);
    return t => {
      finn.set(k.T, merge({ armL: { fwd: 1.4, out: -.1 }, armR: { fwd: 1.4, out: -.1 } }, { head: { pitch: .3 }, face: { mouth: 'grin', eyes: 'happy', look: [0, -1] } }));
      finn.root.updateMatrixWorld(true);
      hg(.7 + .3 * Math.sin(k.T * 4));
      const v = new THREE.Vector3(); steams.forEach((b, i) => { finn.arms[i].userData.hold.getWorldPosition(v); b.position.set(v.x, v.y + .08, v.z + .06); b.update((t + i * .6) % 1.2); });
    };
  });

  // 14. So I put one hand on my sister, and the ice just melted.
  S.shot('So I put one hand', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    street(k, { n: 3, z: -8, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    snowfall(k);
    const finn = k.person('finn', { x: .75, z: .3, face: -PI / 2 });
    const sp = pair(k, SIS, 'sis', { x: -.45, z: .3, face: PI / 2 });
    const hg = hands(k, finn);
    const tM = k.at('just melted');
    const drip = burst({ n: 30, colors: ['#bfe8ff', '#ffffff'], speed: 1.2, gravity: 5, life: .8, size: .06, seed: 14, floor: .02 }); drip.position.set(-.45, 1.2, .3); k.add(drip);
    k.shadow(0, 0, 0, 8);
    k.cam([{ pos: [.15, 1.5, 5.0], look: [.15, 1.2, .3], fov: 50 }, { pos: [.15, 1.45, 4.6], look: [.15, 1.2, .3], fov: 50 }]);
    return t => {
      const reach = ease.inOut(span(t, .1, .8));
      finn.set(k.T, merge({ armR: { fwd: 1.3 * reach, out: -.05 } }, { face: { mouth: 'smile', brows: 'focus' } }));
      const melted = t > tM;
      sp.ice.root.visible = !melted; sp.live.root.visible = melted;
      sp.ice.set(0, merge({ armL: { out: 2.8 }, armR: { out: 2.8 } }, { face: { mouth: 'o', eyes: 'wide' } }));
      sp.live.set(k.T, merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      drip.update(t - tM); hg(.4 + .6 * reach);
    };
  });

  // 15. Then my best friend. Then the next house, and the next street.
  S.shot('Then my best friend', k => {
    k.palette(COLD);
    ground(k, '#f2f6fb', { tile: 3 });
    const hs = street(k, { n: 5, z: -7, spacing: 7, walls: ['#d6e6f7', '#e0ecf8'], roofs: ['#ffffff', '#eef4fa'], trees: false });
    snowfall(k);
    const finn = k.person('finn', { x: -2.4, z: .8, face: PI / 2 });
    const bp = pair(k, BUD, 'bud', { x: -1.25, z: .8, face: -PI / 2 });
    const hg = hands(k, finn);
    const tH = k.at('next house'), tS = k.at('next street');
    // the snow roofs melt house by house (white roof caps shrink)
    const caps = hs.map(h => { const c = block(5.6, .25, 5, '#ffffff', { x: h.position.x, y: 3.05, z: h.position.z, r: .05 }); c.userData.fx = true; k.add(c); return c; });
    const thawT = caps.map((c, i) => tH + Math.abs(c.position.x) * .12);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [-1.8, 1.5, 5.4], look: [-1.8, 1.2, .8], fov: 50 }, { t: (tH - .2) / k.dur, pos: [-1.7, 1.6, 5.6], look: [-1.6, 1.3, .6], fov: 50 }, { t: 1, pos: [-1.0, 3.2, 9.8], look: [0, 2.0, -4], fov: 56 }]);
    return t => {
      const reach = ease.inOut(span(t, 0, .5));
      finn.set(k.T, merge({ armR: { fwd: 1.3 * reach * (t > tH ? 0 : 1), out: -.05 } }, { face: { mouth: 'smile', brows: 'focus' } }));
      const m = t > .9; bp.ice.root.visible = !m; bp.live.root.visible = m;
      bp.ice.set(0, merge({ armL: { out: 1.3, fwd: .4 }, armR: { out: 1.3, fwd: .4 } }, { face: { mouth: 'scream', eyes: 'wide' } }));
      bp.live.set(k.T, merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      caps.forEach((c, i) => { const u = clamp((t - thawT[i]) / .6); c.scale.y = Math.max(.01, 1 - u); c.visible = u < 1; });
      hg(.6);
    };
  });

  // 16. It took me all night. By sunrise, I'd thawed out the entire town.
  S.shot('It took me all night', k => {
    const tS = k.at('By sunrise');
    k.palette(NIGHTCOLD);
    ground(k, '#dfe8f5', { tile: 3 });
    street(k, { n: 5, z: -7, spacing: 7, trees: false, lit: 1.4 });
    const finn = k.person('finn', { x: 0, z: 1.0, face: 0 });
    const hg = hands(k, finn);
    const sun = group(k.world, 0, 0, -40); block(5, 5, .5, '#ffd23f', { parent: sun, m: { emissive: '#ffb300', ei: 1.4 } }); sun.add(glow('#ffd86b', 16, .5)); sun.traverse(m => m.userData.fx = true);
    const sky = pointLight('#ffcf8a', 0, 60); sky.position.set(0, 8, -10); k.light(sky);
    const walkLen = tS;
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [0, 2.0, 6.6], look: [0, 1.6, 0], fov: 52 }, { t: 1, pos: [0, 2.4, 8.4], look: [0, 3.0, -6], fov: 56 }]);
    return t => {
      const u = ease.inOut(clamp((t - tS) / 1.6));
      sun.position.y = lerp(-6, 4, u);
      sky.intensity = 20 * u;
      k.stage.renderer.toneMappingExposure = lerp(1.3, 1.5, u);
      finn.set(k.T, merge(t > tS ? pose.cheer(k.T) : { armL: { out: .4 }, armR: { out: .4 } }, { torso: { lean: t > tS ? 0 : .1 }, face: t > tS ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'flat', eyes: 'squint' } }));
      hg(.5);
    };
  });

  // 17. Then I made everybody breakfast.
  S.shot('Then I made everybody', k => {
    k.palette(SUNRISE);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { n: 4, z: -9, spacing: 7.5 });
    const tbs = [-1.6, 1.6].map((x, i) => { const tb = table(2.6, 1.0, .75, '#b9784a'); tb.position.set(x, 0, -1.6); k.add(tb, { col: 'tb' + i }); return tb; });
    for (let i = 0; i < 6; i++) { const st = group(k.world, -2.6 + i * 1.04 + (i > 2 ? .2 : 0), .75, -1.6); for (let j = 0; j < 4; j++) { const ts = toast(); ts.rotation.x = -PI / 2; ts.position.y = .03 + j * .065; ts.rotation.z = j * .3; st.add(ts); } st.traverse(m => { if (m.isMesh) collider(m, 'stack' + i, false); }); }
    const folk = [[-2.4, -.6], [-.9, -.6], [.9, -.6], [2.4, -.6], [-1.6, -2.7], [1.6, -2.7]].map(([x, z], i) => k.person(i === 1 ? 'sis' : i === 2 ? 'bud' : townsperson(760 + i, { age: i % 2 ? 'adult' : 'teen' }), { x, z, face: z > -1.6 ? PI : 0 }));
    const finn = k.person('finn', { x: 0, z: 1.3, face: 0 });
    const plate = toast(); finn.arms[1].userData.hold.add(plate); plate.position.set(0, -.18, .12); plate.traverse(m => { if (m.isMesh) collider(m, 'ftoast', true); }); k.allow('ftoast', finn.id + ':arm*');
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [0, 2.6, 6.0], look: [0, 1.0, -1.6], fov: 54 }, { pos: [0, 2.3, 5.2], look: [0, 1.0, -1.4], fov: 54 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, merge({ armL: { fwd: 1.0 + Math.sin(k.T * 4 + i) * .2 } }, { face: { mouth: Math.sin(k.T * 8 + i) > 0 ? 'grin' : 'o', eyes: 'happy' } })));
      finn.set(k.T, merge({ armR: { fwd: 1.2 } }, pose.wave(k.T, 'L', 5), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 18. And that's when I finally read the back of the can.
  S.shot("And that's when", k => {
    k.palette(SUNRISE);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { n: 4, z: -9, spacing: 7.5 });
    const finn = k.person('finn', { x: 0, z: 0, face: 0 });
    const cn = can('TOAST', '#ff8a1f'); cn.scale.setScalar(.9);
    const tB = k.at('back of the can');
    let spin = CANF; const hu = heldUp(k, finn, cn, { get ry() { return spin; } });
    k.shadow(0, 0, 0, 8);
    k.cam([{ pos: [.4, 1.6, 3.2], look: [0, 1.4, 0], fov: 46 }, { pos: [.3, 1.5, 2.4], look: [0, 1.3, 0], fov: 44 }]);
    return t => {
      spin = CANF + PI * ease.inOut(clamp((t - tB) / .5));
      finn.set(k.T, merge({ armR: { fwd: 1.3, out: 0 } }, { head: { pitch: .25 }, face: { mouth: 'flat', brows: 'up', look: [0, -1] } })); hu();
    };
  });

  // 19. In really tiny letters, it said, Toast. Power level, the sun.
  S.shot('In really tiny letters', k => {
    k.palette(SUNRISE);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { n: 4, z: -9, spacing: 7.5 });
    const finn = k.person('finn', { x: 0, z: 0, face: 0 });
    const tP = k.at('Power level'), tSun = k.at('the sun');
    const label = group(k.world, 0, 3.05, .2);
    const l1 = text3D('TOAST', .2, '#c0392b', { ei: .5 }); label.add(l1);
    const l2 = text3D('POWER LEVEL:', .12, '#333333', { ei: .3 }); l2.position.y = -.22; label.add(l2);
    const l3 = text3D('THE SUN', .26, '#ff8a1f', { ei: 1 }); l3.position.y = -.55; label.add(l3);
    const plate = block(1.5, 1.05, .04, '#ffffff', { y: -.85, z: -.06, r: .1, m: { opacity: .92 } }); label.add(plate);
    label.traverse(m => m.userData.fx = true);
    const sun = group(k.world, 0, 0, -30); block(4, 4, .4, '#ffd23f', { parent: sun, m: { emissive: '#ffb300', ei: 1.5 } }); sun.add(glow('#ffd86b', 14, .55)); sun.traverse(m => m.userData.fx = true);
    const hg = hands(k, finn);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [0, 2.2, 3.6], look: [0, 2.2, 0], fov: 52 }, { t: (tSun) / k.dur, pos: [0, 2.0, 4.4], look: [0, 2.2, 0], fov: 54 }, { t: 1, pos: [0, 1.8, 5.6], look: [0, 2.5, -2], fov: 56 }]);
    return t => {
      l2.visible = t > tP - .2; l3.visible = t > tSun - .1; l3.scale.setScalar(Math.max(.01, ease.back(clamp((t - tSun + .1) / .4))));
      label.scale.setScalar(.8 + .2 * ease.out(clamp(t / .5)));
      sun.position.y = lerp(1, 9, ease.inOut(clamp((t - tSun) / 1.4)));
      finn.set(k.T, merge(t > tSun ? { armL: { out: 2.7 }, armR: { out: 2.7 } } : { armR: { fwd: .3 } }, { face: t > tSun ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      hg(t > tSun ? 1 : .3);
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'So I put in my coin', mood: 'tense' }, { at: 'I touch bread', mood: 'comedy' }, { at: 'Then came the Big Freeze', mood: 'sad' }, { at: 'So I put one hand', mood: 'heroic' }, { at: 'Then I made everybody', mood: 'warm' }]);
  S.sfx('machine', 'vending machine', { gain: .5 });
  S.sfx('coin', 'one coin'); S.sfx('clunk', 'out comes a can');
  S.sfx('ding', 'Forever', { gain: .6 });
  S.sfx('whoosh', 'sister got flying'); S.sfx('rumble', 'super strength', { gain: .4 });
  S.sfx('waves', 'talk to whales', { gain: .5 });
  S.sfx('coin', 'put in my coin'); S.sfx('rumble', 'machine shook'); S.sfx('zap', 'It sparked');
  S.sfx('machine', 'never made before'); S.sfx('slidedown', 'never made before', { at: .4, gain: .5 });
  S.sfx('clunk', 'said, Toast');
  S.sfx('sizzle', 'becomes toast'); S.sfx('ding', 'becomes toast', { at: .3 });
  S.sfx('aww', 'whole thing', { gain: .4 });
  S.sfx('freeze', 'Big Freeze'); S.sfx('wind', 'Ice covered', { gain: .6 });
  S.sfx('ice', 'flyers froze'); S.sfx('ice', 'strong kids froze'); S.sfx('ice', 'also frozen');
  S.sfx('sizzle', 'hands were warm', { gain: .6 });
  S.sfx('splash', 'just melted', { gain: .6 }); S.sfx('chime', 'just melted', { at: .2, gain: .5 });
  S.sfx('splash', 'my best friend', { at: .5, gain: .5 });
  S.sfx('chime2', 'By sunrise');
  S.sfx('sizzle', 'everybody breakfast', { gain: .5 });
  S.sfx('paper', 'back of the can');
  S.sfx('tada', 'the sun', { gain: .6 });
}
