// 08 The Frozen Hour — time stops every midnight; Zoe keeps moving. So does the new kid.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, text3D, sign,
    glow, burst, pointLight, townsperson, crowd, street, streetlight, precip, bird, quadruped, comic, marker, mirror, crate,
    room, roomAir, podium, table, collider, rng } = L;

  const NIGHT = { top: '#0a0d33', mid: '#2a2f7a', bot: '#4a3a7a', stars: 1, sun: { color: '#b4b8ff', i: .95, dir: [-.5, 1, .6] }, hemi: { sky: '#8a8ff0', ground: '#3a3352', i: 1.0 }, fog: ['#2a2f7a', 26, 110], exposure: 1.35, fill: .35 };
  const INDOOR = { top: '#0a0d33', mid: '#2a2f7a', bot: '#4a3a7a', sun: { color: '#fff0d8', i: 1.2, dir: [.4, 1, .8] }, hemi: { sky: '#fff2e0', ground: '#8a7a70', i: 1.1 }, fog: ['#2a2f7a', 30, 120], exposure: 1.2 };
  const DAY = { top: '#6fbcff', mid: '#d0ecff', bot: '#fff3dc', sun: { color: '#fff1d8', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d2ecff', 35, 170] };
  S.palette = NIGHT;

  const ZOE = S.cast('zoe', { age: 'kid', girl: true, skin: '#c68a5e', hair: { style: 'braids', color: '#2b1d14' }, top: { type: 'hoodie', color: '#4fc3a1' }, pants: '#3b3b46', shoes: '#ff6b9a', speaker: 'zoe' });
  const NEW = S.cast('newkid', { age: 'kid', skin: '#f2c6a0', hair: { style: 'bowl', color: '#e0b25a' }, top: { type: 'stripes', color: '#ffb347', stripe: '#ffffff' }, pants: '#34446b', shoes: '#3fa7ff', speaker: 'newkid' });
  const MAYOR = S.cast('mayor', { age: 'big', skin: '#f0c8a0', hair: { style: 'balding', color: '#d8d8d8' }, hat: 'tophat', hatColor: '#222', top: { type: 'jacket', color: '#2f3b6b', shirt: '#ffffff' }, pants: '#2f3b6b', shoes: '#222' });
  const COP = S.cast('cop', { age: 'adult', skin: '#8d5a3c', hair: { style: 'short', color: '#1d1410' }, hat: 'police', top: { type: 'jacket', color: '#2b4a8a', shirt: '#dfe8ff' }, pants: '#1e2a4a', shoes: '#111' });
  const PURPLE = '#9b4dff';

  // ---------- helpers ----------
  // a curly marker mustache drawn on a face
  const stache = (p, c = PURPLE) => {
    const d = p.d, g = group(p.limbs.head.p, 0, d.headH * .36, d.headD / 2 + .012);
    box(.22, .05, .02, c, { parent: g, r: 0, cast: false });
    for (const s of [-1, 1]) { box(.07, .05, .02, c, { parent: g, x: s * .135, y: .02, r: 0, cast: false }); box(.045, .045, .02, c, { parent: g, x: s * .18, y: .055, r: 0, cast: false }); }
    g.traverse(m => m.userData.fx = true); return g;
  };
  const brows = (p, c = PURPLE) => p.faceParts.brows.map(bg => { const b = box(.18, .06, .02, c, { parent: bg, z: .006, r: 0, cast: false }); b.userData.fx = true; return b; });
  const clockTower = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z);
    block(2.2, 6.2, 2.2, '#b7a08a', { parent: g, r: .05 });
    block(2.6, .3, 2.6, '#8a7462', { parent: g, y: 6.2, r: .04 });
    block(1.8, 1.2, 1.8, '#5a3e6a', { parent: g, y: 6.5, r: .05 }); block(1.0, .8, 1.0, '#5a3e6a', { parent: g, y: 7.7, r: .05 });
    box(1.5, 1.5, .08, '#fff6dc', { parent: g, y: 4.6, z: 1.12, r: .2, m: { emissive: '#fff0c0', ei: .9 } });
    g.traverse(m => { if (m.isMesh) collider(m, 'tower', false); });
    const hands = [[.06, .5], [.08, .62]].map(([w, h]) => { const hp = group(g, 0, 4.6, 1.2); box(w, h, .03, '#2a1e30', { parent: hp, y: h / 2 - .04, r: 0 }); hp.traverse(m => m.userData.fx = true); return hp; });
    const gl = glow('#fff0c0', 3.5, .35); gl.position.set(0, 4.6, 1.3); g.add(gl);
    g.setTime = (hr, min) => { hands[0].rotation.z = -(hr % 12 + min / 60) / 12 * PI * 2; hands[1].rotation.z = -min / 60 * PI * 2; };
    return g;
  };
  const lamp = (k, x, z, rot = 0, name = 'lamp') => {
    const sl = streetlight({ on: true }); sl.position.set(x, 0, z); sl.rotation.y = rot; k.add(sl, { col: name });
    const pl = pointLight('#ffe2a0', 7, 9); const v = sl.userData.lampPos.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot); pl.position.set(x + v.x, v.y - .2, z + v.z); k.light(pl);
    const gl = glow('#ffe9a8', 1.6, .55); gl.position.set(x + v.x, v.y, z + v.z); k.add(gl);
    return sl;
  };
  const night = (k, o = {}) => {
    k.palette(NIGHT); ground(k, '#4f7a5a', { tile: 3 });
    street(k, { n: o.n ?? 4, z: o.z ?? -8, spacing: 7, lit: 1.2, x: o.x ?? 0 });
  };
  // a frozen townsperson stuck mid-step
  const frozen = (k, seed, x, z, face, ph = 1.2) => { const p = k.person(townsperson(seed, { age: 'adult' }), { x, z, face }); p.ph = ph; return p; };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); if (o.dy) obj.position.y += o.dy; };
  };

  // ================= SHOTS =================

  // 0. In my town, time stops every night at midnight. For one whole hour, everybody freezes.
  S.shot('In my town', k => {
    night(k, { z: -14 });
    const tw = clockTower(k, 0, -7.5);
    lamp(k, -3.6, -.2, 0, 'l1'); lamp(k, 3.6, -2.6, PI, 'l2');
    const tM = k.at('midnight'), tH = k.at('For one whole'), tF = k.at('freezes');
    const folk = [[-2.2, -1.4, .9], [1.4, -2.2, -2.4], [2.6, .4, -1.2], [-1.6, 1.2, 2.2], [.6, -4.4, 1.6]].map(([x, z, f], i) => frozen(k, 801 + i, x, z, f, .9 + i * .4));
    const dog = quadruped('dog'); dog.place(-2.9, .2, 1.4); k.add(dog.root);
    const zoe = k.person('zoe', { x: .2, z: 2.6, face: PI });
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 1.6, 7.6], look: [0, 5.0, -7.5], fov: 54 }, { t: (tH - .2) / k.dur, pos: [.2, 1.8, 7.4], look: [0, 4.0, -6], fov: 54 }, { t: 1, pos: [.4, 2.0, 6.8], look: [0, 1.2, -1], fov: 56 }]);
    return t => {
      tw.setTime(11, t < tM ? lerp(58, 59.9, t / tM) : 60);
      const live = t < tF; const TT = live ? k.T : k.t0 + tF;
      folk.forEach((p, i) => {
        p.base = p.base || p.root.position.clone(); const f = p.root.rotation.y, dd = Math.min(0, t - tF) * .9;
        p.root.position.set(p.base.x + Math.sin(f) * dd, 0, p.base.z + Math.cos(f) * dd);
        p.set(TT, merge(pose.walk(live ? (t - tF) * 6 + p.ph : p.ph, .45), { face: live ? { mouth: 'smile' } : { mouth: 'o', eyes: 'open' }, noBlink: !live }));
      });
      dog.set(TT, { walk: live ? k.T * 8 : .8 });
      const w = walkPath(zoe, [[.2, 2.6], [.2, 1.3]], t, tH, k.dur, { stride: .9 });
      zoe.set(k.T, merge(t > tH ? pose.walk(w.phase, .4) : {}, { head: { pitch: t < tH ? -.26 : 0 }, face: t < tF ? { mouth: 'o', eyes: 'wide', look: [0, 1] } : { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 2. Birds stop in the air. Rain just hangs there. You can poke it.
  S.shot('Birds stop in the air', k => {
    night(k);
    lamp(k, 2.6, -1.6, PI, 'l1');
    const birds = [[-1.4, 3.4, -1.5], [.3, 3.9, -2.4], [1.6, 3.2, -1.2], [-.4, 2.8, -.6]].map(([x, y, z], i) => { const b = bird('bird', { color: ['#4fa3ff', '#ff8a3d', '#ffd23f', '#8cff7a'][i] }); b.place(x, z, .6 + i); b.y = y; k.add(b.root); return b; });
    const rain = precip({ n: 220, area: [7, 4.2, 5], kind: 'rain', color: '#bfe3ff', size: .035, speed: 0, seed: 8 }); rain.position.set(0, 0, -1); rain.traverse(m => m.userData.fx = true); k.add(rain); rain.update(0);
    const zoe = k.person('zoe', { x: -.4, z: .8, face: .3 });
    const drop = box(.09, .16, .09, '#cfeaff', { r: .04, m: { emissive: '#9fd3ff', ei: .6, opacity: .9, rough: .05 } }); drop.userData.fx = true; k.add(drop);
    const tP = k.at('poke');
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.6, 5.6], look: [0, 3.0, -1.6], fov: 58 }, { t: (tP - .4) / k.dur, pos: [.2, 1.5, 4.8], look: [0, 2.0, -.6], fov: 56 }, { t: 1, pos: [.4, 1.3, 3.0], look: [-.2, 1.1, .6], fov: 50 }]);
    return t => {
      birds.forEach(b => b.set(0, { wings: .9, ground: false, y: b.y }));
      const reach = ease.inOut(span(t, tP - .35, tP + .1));
      zoe.set(k.T, merge({ armR: { fwd: 1.35 * reach, out: .05 } }, { head: { pitch: reach * .1 }, face: { mouth: t > tP ? 'grin' : 'smile', eyes: t > tP ? 'happy' : 'open', brows: 'up' } }));
      zoe.root.updateMatrixWorld(true);
      const v = new THREE.Vector3(); zoe.arms[1].userData.hold.getWorldPosition(v);
      const fwd = new THREE.Vector3(Math.sin(.3), 0, Math.cos(.3));
      const jig = t > tP ? Math.sin((t - tP) * 30) * Math.exp(-(t - tP) * 4) * .3 : 0;
      drop.position.set(-.4 + Math.sin(.3) * .62 + fwd.x * .0, 1.0, .8 + Math.cos(.3) * .62);
      if (reach > .8) drop.position.copy(v).addScaledVector(fwd, .13);
      drop.scale.set(1 + jig, 1 - jig, 1 + jig);
    };
  });

  // 3. But I don't freeze. I'm the only one who keeps moving.
  S.shot("But I don't freeze", k => {
    night(k);
    lamp(k, -3.4, -2, 0, 'l1'); lamp(k, 3.4, -2, PI, 'l2');
    const folk = [[-2.0, -1.0, .6], [1.9, -1.4, -.8], [-.8, -3.2, .2], [1.2, -3.6, -.3], [2.8, .8, -1.6]].map(([x, z, f], i) => frozen(k, 811 + i, x, z, f, .4 + i * .7));
    const zoe = k.person('zoe', { x: 0, z: .6, face: 0 });
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [-.6, 1.5, 5.0], look: [0, 1.2, -.6], fov: 54 }, { pos: [.6, 1.5, 4.4], look: [0, 1.2, -.6], fov: 54 }]);
    return t => {
      folk.forEach((p, i) => p.set(0, merge(pose.walk(p.ph, .4), { face: { mouth: i % 2 ? 'o' : 'smile' }, noBlink: true })));
      zoe.root.rotation.y = Math.sin(t * 2.2) * 1.2;
      zoe.set(k.T, merge(pose.cheer(k.T), { y: pose.jumpHeight((t % .9), .6, .35), face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 4. I found out when I was six, and for years it was the best secret in the world.
  S.shot('I found out', k => {
    k.palette(INDOOR);
    room(k, { w: 8, d: 6, h: 3.4, wall: '#d9c8ef', floor: '#b48a64', window: [1.8, 1.9], night: true });
    roomAir(k, { w: 7, d: 5 });
    const tb = table(1.6, .9, .75, '#9a6a44'); tb.position.set(-.6, 0, -1.4); k.add(tb, { col: 'table' });
    const mom = k.person({ name: 'mom', age: 'adult', girl: true, skin: '#c68a5e', hair: { style: 'long', color: '#2b1d14' }, top: { type: 'sweater', color: '#ff8a65' }, pants: '#3b3b46', shoes: '#ffffff' }, { x: -1.75, z: -1.4, face: PI / 2 });
    const dad = k.person({ name: 'dad', age: 'adult', skin: '#c68a5e', hair: { style: 'short', color: '#2b1d14', beard: true }, top: { type: 'tshirt', color: '#5c6bc0' }, pants: '#34446b', shoes: '#222' }, { x: .55, z: -1.4, face: -PI / 2 });
    const little = k.person('zoe', { x: 1.0, z: .75, face: -.5, as: { age: 'small' } });
    const tS = k.at('best secret');
    const shh = text3D('SHH!', .32, '#ffd23f', { ei: .8 }); shh.position.set(1.4, 1.45, .5); k.add(shh); shh.traverse(m => m.userData.fx = true);
    const cl = pointLight('#ffe8c0', 4, 8); cl.position.set(0, 3.0, 0); k.light(cl);
    k.shadow(0, 0, -1, 8);
    k.cam([{ pos: [.4, 1.6, 4.4], look: [-.1, 1.0, -.8], fov: 56 }, { pos: [.9, 1.4, 3.8], look: [.4, .9, -.4], fov: 56 }]);
    return t => {
      mom.set(0, merge({ armL: { fwd: .9 }, armR: { fwd: 1.2 } }, { face: { mouth: 'o' }, noBlink: true }));
      dad.set(0, merge({ armR: { fwd: 1.0 }, armL: { fwd: 1.15 } }, { head: { pitch: -.2 }, face: { mouth: 'grin' }, noBlink: true }));
      const s = t > tS;
      little.set(k.T, merge(s ? pose.point('L', .7) : pose.wave(k.T, 'R', 7), { face: s ? { mouth: 'smile', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      shh.visible = s; shh.scale.setScalar(Math.max(.01, ease.back(clamp((t - tS) / .3))));
    };
  });

  // 5. I read every comic in the store. I petted the police dog.
  S.shot('I read every comic', k => {
    night(k);
    lamp(k, -3.4, -1.6, 0, 'l1');
    const stand = table(2.2, .9, .8, '#c0504d'); stand.position.set(-1.2, 0, -1.3); k.add(stand, { col: 'stand' });
    const cs = [];
    for (let i = 0; i < 6; i++) { const c = comic(['#ff5252', '#3fa7ff', '#8cff7a', '#ffd23f', '#ff8af2', '#b98cff'][i]); c.rotation.x = -PI / 2; c.position.set(-2.0 + (i % 3) * .55, .8 + Math.floor(i / 3) * .035, -1.55 + Math.floor(i / 3) * .5); k.add(c, { col: 'comic' + i }); cs.push(c); }
    const shop = k.person(townsperson(840, { age: 'adult' }), { x: -1.2, z: -2.4, face: 0 });
    const cop = k.person('cop', { x: 2.0, z: -1.6, face: -.4 });
    const dog = quadruped('dog', { color: '#3a2a1e', color2: '#c98d5a' }); dog.place(1.55, -.4, -.9); k.add(dog.root);
    const zoe = k.person('zoe', { x: -.9, z: -.25, face: PI });
    const bk = comic('#ffd23f'); const hb = holdFx(k, zoe, bk, { dy: -.05 });
    const tD = k.at('petted');
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [0, 2.0, 5.4], look: [-.2, 1.0, -1.2], fov: 56 }, { pos: [.4, 1.8, 4.8], look: [.3, 1.0, -1.0], fov: 56 }]);
    return t => {
      shop.set(0, merge({ armL: { fwd: .5 } }, { face: { mouth: 'o' }, noBlink: true }));
      cop.set(0, merge({ armR: { fwd: .9 } }, { face: { mouth: 'flat' }, noBlink: true }));
      dog.set(0, { walk: null, yaw: 0, wag: 0, wagAmp: 0 });
      if (t < tD - .6) {
        zoe.root.position.set(-.9, 0, -.25); zoe.root.rotation.y = PI;
        zoe.set(k.T, merge({ armR: { fwd: .9 }, armL: { fwd: .9 } }, { head: { pitch: .3 }, face: { mouth: 'grin', eyes: 'happy', look: [0, -1] } }));
        hb(); bk.visible = true; bk.rotation.set(-.9, PI, 0);
      } else {
        bk.visible = false;
        const w = walkPath(zoe, [[-.9, -.25], [.35, .15]], t, tD - .6, tD + .2, { stride: .8 });
        const pet = ease.inOut(span(t, tD + .2, tD + .6));
        if (t > tD + .2) zoe.root.rotation.y = -PI / 2 - .2;
        zoe.set(k.T, merge(t < tD + .2 ? pose.walk(w.phase, .4) : { armR: { fwd: .75 * pet + Math.sin(k.T * 8) * .08 * pet, out: .05 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      }
    };
  });

  // 6. I drew a mustache on the mayor, every single night, for a month. He blamed the raccoons.
  S.shot('I drew a mustache', k => {
    night(k);
    lamp(k, 2.8, -1.8, PI, 'l1');
    const pd = block(2.6, .3, 1.8, '#8b5a3c', { z: -.2, r: .04 }); k.add(pd, { col: 'stage' });
    const MF = .5, fw = [Math.sin(MF), Math.cos(MF)];
    const mayor = k.person('mayor', { x: 0, z: -.4, face: MF, floor: .3 });
    const st = stache(mayor);
    const zx = fw[0] * .88, zz = -.4 + fw[1] * .88;
    const cr = crate(.5, '#c8a165'); cr.position.set(zx, .3, zz); cr.rotation.y = MF; k.add(cr, { col: 'crate' });
    const zoe = k.person('zoe', { x: zx, z: zz, face: MF + PI, floor: .8 });
    const mk = marker(PURPLE); const hm = holdFx(k, zoe, mk);
    const tN = k.at('every single night'), tR = k.at('raccoons');
    const tally = []; for (let i = 0; i < 30; i++) { const b = box(.05, .3, .02, '#ffffff', { x: -2.1 + (i % 15) * .12 + (i % 5 === 4 ? .04 : 0), y: 3.3 - Math.floor(i / 15) * .4, z: -1.2, r: 0, m: { emissive: '#ffffff', ei: .5 } }); b.userData.fx = true; if (i % 5 === 4) { b.rotation.z = 1.1; b.scale.y = 2.0; b.position.x -= .25; } k.add(b); tally.push(b); }
    const can = group(k.world, -1.9, 0, .2); block(.7, .9, .7, '#6d6d78', { parent: can, r: .05 }); block(.78, .1, .78, '#5a5a66', { parent: can, y: .9, r: .03 }); can.traverse(m => { if (m.isMesh) collider(m, 'trash', false); });
    const rac = quadruped('fox', { color: '#7f8590', color2: '#d8dbe0', name: 'raccoon' }); rac.root.scale.setScalar(.75); rac.place(-1.9, .2, .5); k.add(rac.root);
    const lid = 1.0;
    const mask = box(.36, .09, .02, '#222', { r: 0 }); mask.userData.fx = true; k.add(mask);
    const sg = sign('RACCOONS!', 1.8, .5, '#ffffff', '#e53935'); sg.position.set(-1.4, 2.6, -.6); sg.rotation.z = .08; k.add(sg, { col: 'rsign' });
    k.shadow(0, 0, -.4, 8);
    k.cam([{ t: 0, pos: [2.9, 1.9, -.05], look: [.2, 1.6, -.05], fov: 48 }, { t: (tN - .1) / k.dur, pos: [2.8, 1.9, .1], look: [.2, 1.6, -.05], fov: 48 }, { t: (tR - .5) / k.dur, pos: [1.2, 2.4, 5.8], look: [-.4, 1.8, -.6], fov: 56 }, { t: 1, pos: [.2, 2.0, 5.4], look: [-.8, 1.4, -.4], fov: 56 }]);
    return t => {
      mayor.set(0, merge({ armL: { out: .3 }, armR: { out: .3 } }, { face: { mouth: t > tR ? 'scream' : 'flat' }, noBlink: true }));
      const draw = ease.inOut(span(t, .2, .7));
      zoe.set(k.T, merge({ armR: { fwd: 1.62 * draw + Math.sin(k.T * 7) * .04 * draw, out: .02 } }, { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
      hm(); mk.rotation.set(-PI / 2 - .1, 0, 0); mk.position.z -= .02;
      st.scale.x = Math.max(.01, clamp((t - .5) / 1.2)); st.visible = t > .5;
      const nights = clamp((t - tN) / (tR - tN - .4)); tally.forEach((b, i) => b.visible = t > tN && i < nights * 30);
      const peek = ease.out(span(t, tR - .2, tR + .3));
      rac.set(k.T, { y: lid + .3 * Math.sin(peek * PI), ground: false, pitch: -.2 }); rac.root.visible = t > tR - .2;
      rac.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); rac.joints.head.p.getWorldPosition(hp);
      mask.position.copy(hp).add(new THREE.Vector3(0, .06, .27)); mask.visible = rac.root.visible;
      sg.visible = t > tR; sg.scale.setScalar(Math.max(.01, ease.back(clamp((t - tR) / .3))));
    };
  });

  // 7. But I thought I was the only person awake in the whole world. And honestly? It got kind of lonely.
  S.shot('But I thought', k => {
    night(k, { n: 5 });
    lamp(k, 1.2, -.6, PI, 'l1');
    const bench = group(k.world, 0, 0, -.4); block(1.8, .42, .55, '#8a5a3b', { parent: bench, r: .03 }); block(1.8, .5, .12, '#7a4a2b', { parent: bench, y: .42, z: -.22, r: .03 }); bench.traverse(m => { if (m.isMesh) collider(m, 'bench', false); });
    const zoe = k.person('zoe', { x: -.2, z: -.2, face: 0 });
    const folk = [[-3.2, -2.4, .6], [3.4, -3.0, -.6], [-1.6, -4.6, .2]].map(([x, z, f], i) => frozen(k, 850 + i, x, z, f, .5 + i));
    const tL = k.at('lonely');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.2, 3.4], look: [-.1, .9, -.3], fov: 50 }, { t: 1, pos: [0, 3.6, 9.6], look: [0, 1.2, -1.5], fov: 56 }]);
    return t => {
      folk.forEach(p => p.set(0, merge(pose.walk(p.ph, .4), { noBlink: true })));
      zoe.set(k.T, merge(pose.sit(), { floor: 0, y: 0, ground: false, head: { pitch: t > tL ? .35 : .1 }, face: { mouth: t > tL ? 'frown' : 'flat', brows: t > tL ? 'sad' : 'neutral' } }));
      zoe.root.position.y = .42 - .02 + 0.0; // seat top
    };
  });

  // 8. Then last night, I came home, brushed my teeth, and looked in the mirror.
  S.shot('Then last night', k => {
    k.palette(INDOOR);
    room(k, { w: 5, d: 4, h: 3.2, wall: '#bfe3e0', floor: '#e8e8f0', tile: .6 });
    roomAir(k, { w: 4, d: 3, n: 30 });
    const sink = group(k.world, 0, 0, -1.65); block(1.2, .85, .6, '#ffffff', { parent: sink, r: .05 }); block(.12, .22, .12, '#c0c0c8', { parent: sink, y: .85, z: -.2, r: .02 }); sink.traverse(m => { if (m.isMesh) collider(m, 'sink', false); });
    const mr = mirror(1.0, 1.1); mr.position.set(0, 1.25, -1.98); k.add(mr, { col: 'mirror' });
    const zoe = k.person('zoe', { x: 0, z: -.6, face: PI });
    const brush = group(); block(.04, .2, .03, '#3fa7ff', { parent: brush, r: .01 }); block(.05, .05, .04, '#ffffff', { parent: brush, y: .2, r: .01 }); const hb = holdFx(k, zoe, brush);
    const cl = pointLight('#fff4e0', 5, 6); cl.position.set(0, 2.8, 0); k.light(cl);
    const tL = k.at('looked');
    k.shadow(0, 0, -1, 6);
    k.cam([{ t: 0, pos: [1.6, 1.5, 1.6], look: [0, 1.1, -1.2], fov: 50 }, { t: (tL - .2) / k.dur, pos: [1.2, 1.4, 1.2], look: [0, 1.1, -1.2], fov: 50 }, { t: 1, pos: [.5, 1.15, -1.5], look: [-.05, 1.05, -.6], fov: 46 }]);
    return t => {
      const br = t < tL;
      zoe.set(k.T, merge(br ? { armR: { fwd: 2.25, out: .25 + Math.sin(k.T * 14) * .06 } } : {}, { face: br ? { mouth: 'flat', eyes: 'squint' } : { mouth: 'flat', eyes: 'open' } }));
      hb(); brush.visible = br; brush.rotation.set(0, 0, 1.4);
    };
  });

  // 9. And I had a mustache. A big curly one. In purple marker. I don't own a purple marker.
  S.shot('And I had a mustache', k => {
    k.palette(INDOOR);
    room(k, { w: 5, d: 4, h: 3.2, wall: '#bfe3e0', floor: '#e8e8f0', tile: .6 });
    roomAir(k, { w: 4, d: 3, n: 30 });
    const sink = group(k.world, 0, 0, -1.65); block(1.2, .85, .6, '#ffffff', { parent: sink, r: .05 }); sink.traverse(m => { if (m.isMesh) collider(m, 'sink', false); });
    const mr = mirror(1.0, 1.1); mr.position.set(0, 1.25, -1.98); k.add(mr, { col: 'mirror' });
    const zoe = k.person('zoe', { x: 0, z: -.7, face: 0 });
    const st = stache(zoe);
    const cup = group(k.world, -.42, .85, -1.65); block(.18, .2, .18, '#ffd23f', { parent: cup, r: .03 });
    ['#e53935', '#3fa7ff', '#5fd068'].forEach((c, i) => { const m = marker(c); m.position.set(-.04 + i * .04, .1, (i - 1) * .03); m.rotation.z = (i - 1) * .2; cup.add(m); });
    cup.traverse(m => { if (m.isMesh) collider(m, 'cup', false); });
    const cl = pointLight('#fff4e0', 5, 6); cl.position.set(0, 2.8, 0); k.light(cl);
    const tC = k.at('big curly'), tP = k.at('In purple'), tD = k.at("I don't own");
    const q = text3D('?', .5, PURPLE, { ei: .8 }); q.position.set(.55, 1.6, -.6); k.add(q); q.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, -1, 6);
    k.cam([{ t: 0, pos: [0, 1.15, 1.3], look: [0, 1.15, -.7], fov: 44 }, { t: (tC + .3) / k.dur, pos: [0, 1.15, .7], look: [0, 1.15, -.7], fov: 40 }, { t: (tD - .1) / k.dur, pos: [0, 1.15, .75], look: [0, 1.15, -.7], fov: 40 }, { t: 1, pos: [.6, 1.4, 1.9], look: [-.2, 1.0, -1.0], fov: 52 }]);
    return t => {
      const d = t > tD;
      zoe.set(k.T, merge(d ? pose.shrug() : {}, { head: { yaw: d ? -.4 : 0 }, face: d ? { mouth: 'flat', brows: 'up', look: [-1, -.5] } : { mouth: t > tP ? 'scream' : 'o', eyes: 'wide', brows: 'up' } }));
      st.scale.setScalar(t > tC ? 1 + .25 * ease.back(clamp((t - tC) / .4)) : 1);
      q.visible = d; q.scale.setScalar(Math.max(.01, ease.back(clamp((t - tD) / .3))));
    };
  });

  // 10. So I ran outside. The whole street was frozen.
  S.shot('So I ran outside', k => {
    night(k, { n: 5, z: -9 });
    const hm = house({ w: 5, d: 4.5, h: 3, wall: '#d9c8ef', roof: '#5a3e6a', lit: 1 }); hm.position.set(-2.2, 0, -3.6); k.add(hm, { col: 'home' });
    lamp(k, 3.2, -1.4, PI, 'l1');
    const folk = [[2.6, -1.8, -1.4], [3.2, 1.6, -2.0], [-2.8, 1.8, 2.6], [1.0, -3.4, -.6]].map(([x, z, f], i) => frozen(k, 860 + i, x, z, f, .3 + i * .8));
    const cat = quadruped('fox', { color: '#ff9f43', color2: '#fff1e0', name: 'cat' }); cat.root.scale.setScalar(.55); cat.place(1.4, 2.4, 1.6); k.add(cat.root);
    const zoe = k.person('zoe', { x: -1.6, z: -.9, face: .4 });
    const st = stache(zoe);
    k.shadow(0, 0, -1, 14);
    k.cam([{ pos: [-.4, 2.0, 5.8], look: [-.6, 1.1, -.8], fov: 56 }, { pos: [.6, 2.2, 6.2], look: [.3, 1.1, -.2], fov: 58 }]);
    return t => {
      folk.forEach(p => p.set(0, merge(pose.walk(p.ph, .4), { face: { mouth: 'smile' }, noBlink: true })));
      cat.set(0, { walk: 1.0 });
      const w = walkPath(zoe, [[-1.6, -.9], [-.6, .6], [.9, 1.0]], t, 0, k.dur * .8, { stride: 1.3 });
      zoe.set(k.T, merge(t < k.dur * .8 ? pose.run(w.phase, .62) : {}, { head: { yaw: Math.sin(t * 1.5) * .5 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 11. And way down at the end, under the streetlight, somebody waved.
  S.shot('And way down', k => {
    k.palette(NIGHT); ground(k, '#4f7a5a', { tile: 3 });
    const rd = block(4, .02, 40, '#3d3d4a', { y: -.016, z: -12, r: 0 }); rd.userData.fx = true; rd.castShadow = false; k.add(rd);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const h = house({ w: 4.2, d: 4, h: 2.8, wall: ['#d9c8ef', '#c8e6c9', '#bbdefb', '#ffe0b2'][(i + (s > 0)) % 4], roof: ['#5a3e6a', '#4db6ac', '#7986cb', '#e57373'][i], lit: 1 }); h.position.set(s * 5.2, 0, -3 - i * 6.5); h.rotation.y = -s * PI / 2; k.add(h, { col: 'h' + i + s }); }
    const sl = lamp(k, 1.4, -18, PI, 'far');
    const kid = k.person('newkid', { x: .7, z: -17.6, face: 0 });
    const zoe = k.person('zoe', { x: -.5, z: 1.2, face: PI });
    stache(zoe);
    const tW = k.at('waved');
    k.shadow(0, 0, -6, 24);
    k.cam([{ t: 0, pos: [-1.2, 1.6, 3.6], look: [.1, 1.0, -14], fov: 50 }, { t: (tW - .3) / k.dur, pos: [-1.0, 1.5, 3.4], look: [.2, 1.0, -14], fov: 44 }, { t: 1, pos: [-.9, 1.5, 3.2], look: [.4, 1.0, -14], fov: 34 }]);
    return t => {
      kid.set(k.T, merge(t > tW ? pose.wave(k.T, 'R', 8) : {}, { face: { mouth: 'smile' } }));
      zoe.set(k.T, merge(t > tW ? { torso: { lean: .1 } } : {}, { face: { mouth: t > tW ? 'o' : 'flat', eyes: 'wide' } }));
    };
  });

  // 12. It was the new kid in my class. He was holding a purple marker.
  S.shot('It was the new kid', k => {
    night(k, { z: -9 });
    lamp(k, .9, -1.6, PI, 'l1');
    const kid = k.person('newkid', { x: .55, z: -.6, face: -.5 });
    const zoe = k.person('zoe', { x: -.6, z: .3, face: 1.75 });
    stache(zoe);
    const mk = marker(PURPLE); const hm = holdFx(k, kid, mk);
    const tM = k.at('purple marker');
    const gl = glow(PURPLE, .6, 0); k.add(gl);
    k.shadow(0, 0, -.4, 8);
    k.cam([{ t: 0, pos: [2.3, 1.35, 3.3], look: [-.1, 1.05, -.15], fov: 52 }, { t: 1, pos: [2.1, 1.3, 3.0], look: [-.1, 1.0, -.15], fov: 52 }]);
    return t => {
      const up = ease.inOut(span(t, tM - .5, tM));
      kid.set(k.T, merge({ armR: { fwd: 1.4 * up + .2, out: .05 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      hm(); mk.rotation.set(0, 0, 0); mk.position.y -= .12;
      gl.position.copy(mk.position).add(new THREE.Vector3(0, .13, 0)); gl.material.opacity = .5 * up;
      zoe.set(k.T, { face: { mouth: t > tM ? 'o' : 'flat', eyes: 'wide', brows: 'up' } });
    };
  });

  // 13. He said, I thought I was the only one. And I said, me too.
  S.shot('He said', k => {
    night(k, { z: -9 });
    lamp(k, 1.6, -1.6, PI, 'l1');
    const kid = k.person('newkid', { x: .5, z: -.3, face: -PI / 2 });
    const zoe = k.person('zoe', { x: -.5, z: -.3, face: PI / 2 });
    stache(zoe);
    const tZ = k.at('me too');
    k.shadow(0, 0, -.3, 8);
    k.cam([{ t: 0, pos: [-1.1, 1.2, 2.8], look: [.05, 1.05, -.3], fov: 48 }, { t: (tZ - .3) / k.dur, pos: [-1.0, 1.2, 2.7], look: [.05, 1.05, -.3], fov: 48 }, { t: (tZ + .2) / k.dur, pos: [.9, 1.2, 2.6], look: [-.3, 1.05, -.3], fov: 46 }, { t: 1, pos: [0, 1.3, 3.4], look: [0, 1.0, -.3], fov: 50 }]);
    return t => {
      kid.set(k.T, { face: { mouth: t < tZ ? 'smile' : 'grin', eyes: t < tZ ? 'open' : 'happy', brows: t < tZ ? 'sad' : 'up' } });
      zoe.set(k.T, merge(t > tZ ? pose.point('R', -.6) : {}, { face: { mouth: t > tZ ? 'grin' : 'o', eyes: t > tZ ? 'happy' : 'wide' } }));
    };
  });

  // 14. So now, every night at midnight, we have the whole town to ourselves.
  S.shot('So now, every night', k => {
    night(k, { z: -12 });
    const tw = clockTower(k, 0, -6.5); tw.setTime(0, 0);
    lamp(k, -3.4, -2, 0, 'l1'); lamp(k, 3.4, -2, PI, 'l2');
    const folk = [[-2.4, -3.4, .6], [2.6, -3.0, -.6], [-3.4, .4, 1.4]].map(([x, z, f], i) => frozen(k, 870 + i, x, z, f, .4 + i));
    const zoe = k.person('zoe', { x: -1, z: 2, face: 0 }); stache(zoe);
    const kid = k.person('newkid', { x: 1, z: 2, face: 0 });
    k.shadow(0, 0, -1, 14);
    k.cam([{ pos: [0, 3.4, 8.4], look: [0, 2.2, -3], fov: 58 }, { pos: [0, 2.6, 7.0], look: [0, 1.8, -2], fov: 58 }]);
    return t => {
      folk.forEach(p => p.set(0, merge(pose.walk(p.ph, .4), { noBlink: true })));
      const a = t * 1.3;
      const zx = Math.cos(a) * 1.3, zz = .8 + Math.sin(a) * .9;
      zoe.root.position.set(zx, 0, zz); zoe.root.rotation.y = -a + PI;
      kid.root.position.set(-zx, 0, .8 - Math.sin(a) * .9); kid.root.rotation.y = -a;
      zoe.set(k.T, merge(pose.run(k.T * 9, .7), { face: { mouth: 'grin', eyes: 'happy' } }));
      kid.set(k.T, merge(pose.run(k.T * 9 + 1, .7), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 15. Tonight, we're doing the mayor's eyebrows. There's just one problem.
  S.shot("Tonight, we're doing", k => {
    night(k);
    lamp(k, 2.8, -1.8, PI, 'l1');
    const pd = block(2.6, .3, 1.8, '#8b5a3c', { z: -.2, r: .04 }); k.add(pd, { col: 'stage' });
    const MF = .5, fw = [Math.sin(MF), Math.cos(MF)], pp = [Math.cos(MF), -Math.sin(MF)];
    const mayor = k.person('mayor', { x: 0, z: -.4, face: MF, floor: .3 });
    stache(mayor); const bw = brows(mayor);
    const bx = fw[0] * 1.0, bz = -.4 + fw[1] * 1.0;
    const spots = [[bx - pp[0] * .56, bz - pp[1] * .56], [bx + pp[0] * .56, bz + pp[1] * .56]];
    spots.forEach(([x, z], i) => { const c = crate(.5, '#c8a165'); c.position.set(x, .3, z); c.rotation.y = MF; k.add(c, { col: 'crate' + i }); });
    const zoe = k.person('zoe', { x: spots[0][0], z: spots[0][1], face: MF + PI, floor: .8 }); stache(zoe);
    const kid = k.person('newkid', { x: spots[1][0], z: spots[1][1], face: MF + PI, floor: .8 });
    const mk = marker(PURPLE); const hm = holdFx(k, kid, mk);
    const tP = k.at('one problem');
    k.shadow(0, 0, -.2, 8);
    const cpos = (d, s = -.3) => [fw[0] * d + pp[0] * s, 2.05, -.4 + fw[1] * d + pp[1] * s];
    k.cam([{ t: 0, pos: cpos(3.6), look: cpos(0, -.2).map((v, i) => i === 1 ? 1.75 : v), fov: 50 }, { t: (tP - .3) / k.dur, pos: cpos(3.4), look: cpos(0, -.2).map((v, i) => i === 1 ? 1.75 : v), fov: 50 }, { t: 1, pos: cpos(4.2), look: cpos(.6, -.2).map((v, i) => i === 1 ? 1.5 : v), fov: 54 }]);
    return t => {
      mayor.set(0, merge({ armL: { out: .3 }, armR: { out: .3 } }, { face: { mouth: 'flat' }, noBlink: true }));
      const p = t > tP;
      if (p) { zoe.root.rotation.y = MF + PI / 2 + .4; kid.root.rotation.y = MF - PI / 2 - .4; }
      const draw = p ? 0 : ease.inOut(span(t, .1, .6));
      kid.set(k.T, merge({ armR: { fwd: 1.75 * draw + Math.sin(k.T * 7) * .04 * draw, out: .02 } }, { face: p ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      zoe.set(k.T, merge(p ? {} : pose.point('L', .3), { face: p ? { mouth: 'flat', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      hm(); mk.rotation.set(-PI / 2 - .2, 0, 0); mk.visible = !p;
      bw.forEach(b => { b.visible = t > .6; b.scale.x = Math.max(.01, clamp((t - .6) / 1)); });
    };
  });

  // 16. This morning, we both woke up with a mustache.
  S.shot('This morning', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { n: 4, z: -8, spacing: 7.5 });
    const sch = house({ w: 7, d: 5, h: 3.6, wall: '#ffe0b2', roof: '#e57373' }); sch.position.set(0, 0, -5.5); k.add(sch, { col: 'school' });
    const sg = sign('SCHOOL', 2.2, .5, '#ffffff', '#e57373'); sg.position.set(0, 3.0, -2.98); k.add(sg, { col: 'ssign' });
    const zoe = k.person('zoe', { x: -.6, z: .3, face: .15 }); stache(zoe);
    const kid = k.person('newkid', { x: .6, z: .3, face: -.15 }); stache(kid);
    const tW = k.at('woke up');
    // a raccoon in the bushes, with a purple marker
    const bush = group(k.world, 2.2, 0, -1.6); block(1.4, .8, .9, '#4f9e48', { parent: bush, r: .1 }); bush.traverse(m => { if (m.isMesh) collider(m, 'bush', false); });
    const rac = quadruped('fox', { color: '#7f8590', color2: '#d8dbe0', name: 'raccoon' }); rac.root.scale.setScalar(.7); rac.place(2.2, -1.6, -.4); k.add(rac.root);
    const mask = box(.34, .085, .02, '#222', { r: 0 }); mask.userData.fx = true; k.add(mask);
    const mk = marker(PURPLE); mk.userData.fx = true; mk.traverse(m => m.userData.fx = true); k.add(mk);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [0, 1.2, 3.3], look: [0, 1.1, .2], fov: 50 }, { t: (tW + .2) / k.dur, pos: [.1, 1.25, 3.5], look: [.2, 1.05, .1], fov: 52 }, { t: 1, pos: [.5, 1.5, 5.2], look: [.75, 1.0, -.4], fov: 56 }]);
    return t => {
      const look = t > tW + .6;
      zoe.set(k.T, merge(look ? pose.point('R', -.2) : {}, { head: { yaw: look ? -.6 : .35 }, face: { mouth: 'scream', eyes: 'wide', brows: 'up' } }));
      kid.set(k.T, { head: { yaw: look ? -.6 : -.35 }, face: { mouth: 'scream', eyes: 'wide', brows: 'up' } });
      const peek = ease.out(span(t, tW + .2, tW + .7));
      rac.set(k.T, { y: .8 + .3 * Math.sin(peek * PI), ground: false, pitch: -.15, yaw: -.4 }); rac.root.visible = t > tW;
      rac.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); rac.joints.head.p.getWorldPosition(hp);
      mask.position.copy(hp).add(new THREE.Vector3(-.1, .06, .23)); mask.rotation.y = -.4; mask.visible = rac.root.visible;
      mk.position.copy(hp).add(new THREE.Vector3(.0, -.05, .32)); mk.rotation.set(PI / 2 - .3, 0, .4); mk.visible = rac.root.visible;
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'mystery' }, { at: 'But I don\'t freeze', mood: 'bouncy' }, { at: 'But I thought I was', mood: 'sad' }, { at: 'Then last night', mood: 'tense' }, { at: 'It was the new kid', mood: 'sweet' }, { at: 'This morning', mood: 'comedy' }]);
  S.sfx('bell', 'midnight'); S.sfx('freeze', 'freezes');
  S.sfx('flap', 'Birds stop', { gain: .4 }); S.sfx('pop', 'poke it');
  S.sfx('whoosh', "keeps moving", { gain: .5 });
  S.sfx('chime', 'best secret', { gain: .5 });
  S.sfx('paper', 'every comic'); S.sfx('pop', 'police dog', { gain: .6 });
  S.sfx('slide', 'mustache on the mayor', { gain: .5 }); S.sfx('drumroll', 'every single night', { gain: .4 }); S.sfx('honk', 'raccoons', { gain: .5 });
  S.sfx('wind', 'kind of lonely', { gain: .5 });
  S.sfx('swoosh', 'brushed my teeth', { gain: .4 });
  S.sfx('gasp', 'had a mustache'); S.sfx('ding', 'big curly', { gain: .5 });
  S.sfx('door', 'ran outside'); S.sfx('step', 'ran outside', { at: .4 });
  S.sfx('chime2', 'somebody waved', { gain: .5 });
  S.sfx('chime', 'purple marker', { from: 'He was holding', gain: .6 });
  S.sfx('aww', 'me too', { gain: .4 });
  S.sfx('bell', 'every night at midnight', { gain: .5 });
  S.sfx('slide', "mayor's eyebrows", { gain: .5 }); S.sfx('slidedown', 'one problem', { gain: .5 });
  S.sfx('gasp', 'both woke up'); S.sfx('tada', 'with a mustache', { at: .5, gain: .5 });
}
