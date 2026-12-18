// 20 The Glowing Bread — the bread glows. When the lighthouse goes dark in a storm,
// Bea and her grandma bake the biggest loaf in the world and put it on top. Grandma won't share the recipe.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, room, table, bed, precip, lightning, beam, quadruped, pointLight, crate } = L;

  const BAKERY = { top: '#ffb86b', mid: '#ffe0b0', bot: '#fff4dc', sun: { color: '#fff0d0', i: 1.6, dir: [.3, 1, .8] }, hemi: { sky: '#fff0dc', ground: '#b08060', i: 1.2 }, fog: ['#ffe8c8', 30, 120] };
  const DARK = { top: '#0a0c20', mid: '#141a38', bot: '#1c2040', stars: 1, sun: { color: '#8090c0', i: .25, dir: [.3, 1, .6] }, hemi: { sky: '#303a70', ground: '#141428', i: .35 }, fog: ['#141a38', 20, 90], exposure: 1.2, fill: .15 };
  const STORM = { top: '#1a2030', mid: '#3a4458', bot: '#505a6a', sun: { color: '#a0b0d0', i: .6, dir: [-.4, 1, .6] }, hemi: { sky: '#6a7890', ground: '#303440', i: .7 }, fog: ['#3a4458', 18, 90], exposure: 1.25, fill: .25 };
  const NIGHT = { top: '#0c1440', mid: '#2a3470', bot: '#3a3a6a', stars: 1, sun: { color: '#b9c6ff', i: .8, dir: [-.4, 1, .7] }, hemi: { sky: '#7f8ce0', ground: '#2b2a52', i: .9 }, fog: ['#2a3470', 30, 130], exposure: 1.35, fill: .3 };
  const DAWN = { top: '#6a8ae0', mid: '#ffc0a0', bot: '#ffe8c0', sun: { color: '#ffe0b0', i: 2.2, dir: [.8, .5, .5] }, hemi: { sky: '#fff0e0', ground: '#b09070', i: 1.1 }, fog: ['#ffd8c0', 40, 170] };
  S.palette = BAKERY;

  S.cast('bea', { age: 'kid', girl: true, skin: '#f5cfae', hair: { style: 'curly', color: '#d9622b' }, top: { type: 'apron', color: '#ffb627', shirt: '#ffffff' }, pants: '#5a8ad8', shoes: '#ffffff', speaker: 'bea' });
  S.cast('gran', { age: 'adult', girl: true, skin: '#f5cfae', hair: { style: 'bun', color: '#e8e8ee' }, hat: 'chef', hatColor: '#ffffff', top: { type: 'apron', color: '#ffffff', shirt: '#ff6fb5' }, pants: '#5a5a66', shoes: '#ffffff' });
  S.cast('baker', { age: 'big', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14', mustache: true }, hat: 'chef', hatColor: '#ffffff', top: { type: 'apron', color: '#ffffff', shirt: '#3f7be0' }, pants: '#3b3b46', shoes: '#222' });
  const GOLD = '#ffb627', BREAD = '#ffcf6a';

  // ---------- helpers ----------
  const label = (k, str, c, x, y, z, s = .4, ry = 0) => { const t = text3D(str, s, c, { ei: .8 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  // a glowing loaf. s = length. Returns a group with .glow (sprite) and .setOn(f)
  const loaf = (s = .4, o = {}) => {
    const g = group();
    const m = { m: { emissive: '#ffb627', ei: o.ei ?? 1.1, rough: .6 } };
    block(s, s * .42, s * .55, BREAD, { parent: g, r: s * .12, ...m });
    for (let i = 0; i < 3; i++) box(s * .08, s * .05, s * .4, '#fff0b0', { parent: g, x: -s * .25 + i * s * .25, y: s * .42, r: 0, cast: false, m: { emissive: '#fff0b0', ei: 1.4 } });
    const gl = glow('#ffcf6a', s * (o.gs ?? 5), o.go ?? .55); gl.position.y = s * .2; g.add(gl); g.glow = gl;
    g.traverse(x => x.userData.fx = true);
    g.setOn = f => { g.traverse(x => { if (x.isMesh && x.material.emissive) x.material.emissiveIntensity = (x.material.userData.ei0 ??= x.material.emissiveIntensity) * f; }); gl.material.opacity = (o.go ?? .55) * f; };
    return g;
  };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj);
    const v = new THREE.Vector3(), v2 = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); if (o.both) { p.arms[0].userData.hold.getWorldPosition(v2); v.add(v2).multiplyScalar(.5); } obj.position.copy(v); obj.position.y += o.dy ?? 0; obj.rotation.y = p.root.rotation.y + (o.ry ?? 0); };
  };
  const bakery = (k, P = BAKERY) => {
    k.palette(P);
    room(k, { w: 10, d: 8, wall: '#ffe8c8', floor: '#b08060', window: [-2.8, 2.2], night: P !== BAKERY });
    const ce = box(10.6, .2, 8.6, '#fff0dc', { y: 4.1, r: 0, cast: false }); ce.userData.fx = true; k.add(ce);
    const loaves = [];
    for (const sx of [-1, 1]) {
      const sh = group(k.world, sx * 2.6, 0, -3.6);
      for (let r = 0; r < 3; r++) block(2.6, .06, .5, '#8a5a3b', { parent: sh, y: .7 + r * .7 });
      for (const ex of [-1.25, 1.25]) block(.08, 2.2, .5, '#8a5a3b', { parent: sh, x: ex });
      sh.traverse(m => { if (m.isMesh) collider(m, 'shelf' + sx, false); });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const l = loaf(.36, { gs: 3, go: .35 }); l.position.set(sx * 2.6 - .9 + i * .6, .76 + r * .7, -3.6); k.add(l); loaves.push(l); }
    }
    const ct = group(k.world, 0, 0, -1.9); block(3.0, .9, .8, '#c98d5a', { parent: ct }); block(3.1, .06, .85, '#f0e0c8', { parent: ct, y: .9 }); ct.traverse(m => { if (m.isMesh) collider(m, 'counter', false); });
    return loaves;
  };
  const sea = (k, P, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: o.r0 ?? 36, hills: false, houses: o.houses ?? 12 };
    ground(k, o.sand || '#e8d4a0', { tile: 3 });
    const w = box(120, .05, 60, o.water || '#2a5a8a', { x: 0, y: .03, z: -34, r: 0, m: { rough: .15, emissive: o.water || '#2a5a8a', ei: .1 } }); w.userData.fx = true; k.add(w);
    const shore = box(120, .04, .6, '#f4ead0', { y: .025, z: -4.2, r: 0 }); shore.userData.fx = true; k.add(shore);
  };
  // the lighthouse on a hill. top = world y of the lamp room floor
  const lighthouse = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z);
    block(6, 1.2, 6, '#7a8a6a', { parent: g, r: .3 });
    for (let i = 0; i < 5; i++) block(1.5 - i * .08, 1.0, 1.5 - i * .08, i % 2 ? '#e53935' : '#ffffff', { parent: g, y: 1.2 + i * 1.0 });
    block(1.6, .12, 1.6, '#2b2b36', { parent: g, y: 6.2 });
    const lamp = box(.9, .8, .9, '#fff0b0', { parent: g, y: 6.72, r: .05, m: { emissive: '#fff0b0', ei: 0 } });
    block(1.4, .3, 1.4, '#2b2b36', { parent: g, y: 7.12 });
    g.traverse(m => { if (m.isMesh && m !== lamp) collider(m, 'lighthouse', false); }); lamp.userData.fx = true;
    g.lamp = lamp; g.top = 7.42;
    return g;
  };
  const boat = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z); g.rotation.y = o.face ?? 0;
    block(1.2, .45, 3.0, '#c0602a', { parent: g, r: .12 });
    block(1.0, .06, 2.6, '#e8c890', { parent: g, y: .45 });
    block(.08, 2.4, .08, '#8a5a3b', { parent: g, y: .5, z: .2 });
    box(.04, 1.6, 1.2, '#ffffff', { parent: g, y: 1.6, z: -.45, r: 0 });
    g.traverse(m => { if (m.isMesh) collider(m, o.name || 'boat', true); });
    return g;
  };
  const rain = (k, o = {}) => { const r = precip({ n: o.n ?? 260, area: o.area || [16, 9, 12], color: '#9fb4d8', size: .05, speed: 9, kind: 'rain', seed: o.seed ?? 4 }); r.position.set(o.x ?? 0, 0, o.z ?? -3); k.add(r); return r; };

  // ================= SHOTS =================

  // 0. In my town, the bread glows. My grandma bakes it every morning.
  S.shot('In my town', k => {
    const loaves = bakery(k);
    const gran = k.person('gran', { x: 1.2, z: -3.0, face: -.2 });
    const bea = k.person('bea', { x: -.35, z: -.5, face: .25 });
    const lf = loaf(.42); const hl = holdFx(k, bea, lf, { both: true, dy: .02 });
    const tG = k.at('grandma');
    const lb = label(k, 'GLOWING BREAD', GOLD, -.2, 2.3, -1.4, .2);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.5, 3.0], look: [0, 1.3, -1.2], fov: 60 }, { t: 1, pos: [.2, 1.45, 2.6], look: [.1, 1.3, -1.2], fov: 60 }]);
    return t => {
      pop(lb, t, .3, tG);
      gran.set(k.T, merge({ armL: { fwd: 1.6 + Math.sin(k.T * 6) * .1, out: .1 }, armR: { fwd: 1.6 - Math.sin(k.T * 6) * .1, out: .1 } }, { head: { pitch: .3 }, face: { mouth: 'smile', eyes: 'happy' } }));
      bea.set(k.T, merge({ armL: { fwd: 1.3, out: .02, twist: .3 }, armR: { fwd: 1.3, out: .02, twist: -.3 } }, { head: { yaw: t > tG ? .6 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
      hl();
    };
  });

  // 1. One loaf lights up a whole room. We don't have lamps. We have toast.
  S.shot('One loaf', k => {
    k.palette(DARK);
    room(k, { w: 8, d: 7, wall: '#e8d8c0', floor: '#a07850', window: [-2.2, 2.2], night: true });
    const tb = table(1.2, .8, .75, '#c98d5a'); tb.position.set(.4, 0, -1.6); k.add(tb, { col: 'table' });
    const lf = loaf(.45, { gs: 7, go: .7 }); lf.position.set(.4, .75, -1.6); k.add(lf);
    const pl = pointLight('#ffcf6a', 0, 9); pl.position.set(.4, 1.3, -1.6); k.add(pl);
    const fill = pointLight('#ffcf6a', 0, 6); fill.position.set(.2, 1.5, .8); k.add(fill);
    const bea = k.person('bea', { x: -.6, z: -.4, face: .4 });
    const tL = k.at('lights up'), tT = k.at('toast');
    const ln = label(k, 'NO LAMPS', '#e53935', -.1, 2.25, -1.4, .18), ts = label(k, 'TOAST!', GOLD, -.1, 2.25, -1.4, .24);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [0, 1.4, 2.8], look: [0, 1.2, -1.1], fov: 60 }, { t: 1, pos: [0, 1.35, 2.4], look: [0, 1.2, -1.1], fov: 60 }]);
    return t => {
      const on = span(t, 0, tL + .4, ease.inOut) * .9 + .1;
      lf.setOn(on); pl.intensity = on * 4; fill.intensity = on * 1.5;
      pop(ln, t, k.at('lamps') - .3, tT); pop(ts, t, tT);
      bea.set(k.T, merge(t > tT ? pose.point('L', .3) : {}, { head: { yaw: .5 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 2. At bedtime, you eat your night light, so you don't get scared.
  S.shot('At bedtime', k => {
    k.palette(DARK);
    room(k, { w: 8, d: 7, wall: '#d8d0f0', floor: '#a07850', window: [2.2, 2.2], night: true });
    const bd = bed('#7c5cff'); bd.position.set(1.4, 0, -2.0); k.add(bd, { col: 'bed' });
    const bea = k.person('bea', { x: -.3, z: -.5, face: .35 });
    const tst = loaf(.22, { gs: 7, go: .6 }); const hl = holdFx(k, bea, tst, { arm: 1 });
    const pl = pointLight('#ffcf6a', 3, 7); k.add(pl);
    const tE = k.at('eat');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.2, 1.3, 2.4], look: [0, 1.15, -.7], fov: 58 }, { t: 1, pos: [.15, 1.3, 2.1], look: [0, 1.2, -.7], fov: 58 }]);
    return t => {
      const bite = t > tE ? .5 + .5 * Math.sin((t - tE) * 7) : 0;
      bea.set(k.T, merge({ armR: { fwd: 1.3 + bite * .9, out: .05, twist: -.2 } }, { face: { mouth: bite > .5 ? 'o' : 'smile', eyes: 'happy' } }));
      hl();
      const sz = 1 - clamp((t - tE) / (k.dur - tE + .01)) * .55; tst.scale.set(sz, 1, 1);
      pl.position.copy(tst.position); pl.position.y += .2;
    };
  });

  // 3. And when you're done, it's dark, and you're full, and you're asleep.
  S.shot('And when', k => {
    k.palette(DARK);
    room(k, { w: 8, d: 7, wall: '#d8d0f0', floor: '#a07850', window: [2.2, 2.2], night: true });
    const bd = bed('#7c5cff'); bd.position.set(1.4, 0, -2.0); k.add(bd, { col: 'bed' });
    const bea = k.person('bea', { x: -.3, z: -.5, face: .35 });
    const pl = pointLight('#ffcf6a', 3, 7); pl.position.set(-.1, 1.3, 0); k.add(pl);
    const moon = pointLight('#8fa0ff', 2.4, 10); moon.position.set(2, 3, 1); k.add(moon);
    const zz = L.zzz('#ffffff'); zz.position.set(.0, 1.6, -.4); zz.scale.setScalar(.7); k.add(zz);
    const tD = k.at('dark'), tA = k.at('asleep');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.15, 1.3, 2.1], look: [0, 1.2, -.7], fov: 58 }, { t: 1, pos: [.1, 1.3, 1.9], look: [0, 1.2, -.7], fov: 58 }]);
    return t => {
      pl.intensity = 3 * (1 - span(t, tD - .2, tD + .4));
      zz.visible = t > tA; zz.update(k.T);
      const sleepy = span(t, tD, tA + .3);
      bea.set(k.T, merge(t > k.at('full') && t < tA ? { armL: { fwd: .5, out: .1 }, armR: { fwd: .5, out: .1 } } : {}, { head: { roll: sleepy * .25, pitch: sleepy * .2 }, face: { mouth: sleepy > .6 ? 'smile' : 'o', eyes: sleepy > .3 ? 'closed' : 'squint' } }));
    };
  });

  // 4. Then last winter, a big storm came. The lighthouse went dark. And a boat was lost
  S.shot('Then last', k => {
    sea(k, STORM, { water: '#2a4a6a' });
    const lh = lighthouse(k, 6.5, -9);
    const bt = boat(k, -3, -20, { face: .4 });
    const rn = rain(k, { area: [18, 10, 16], z: -5 });
    const bolt = lightning([2, 12, -18], [3, 0, -20], { seg: 9, jag: .8, w: .14, color: '#e9eeff', seed: 7 }); k.add(bolt);
    const fl = glow('#ffffff', 40, 0); fl.position.set(0, 10, -20); k.add(fl);
    const bea = k.person('bea', { x: -.15, z: 1.1, face: -.3 });
    const gran = k.person('gran', { x: .7, z: .4, face: -.6 });
    const tS = k.at('storm'), tD = k.at('went dark'), tB = k.at('a boat');
    const lb = beam('#fff0b0', 14, 1.2, .25); lb.position.set(6.5, 6.7, -9); lb.rotation.z = PI / 2; k.add(lb);
    const lt = pointLight('#fff0b0', 3, 14); lt.position.set(6.5, 6.9, -9); k.add(lt);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.8, 1.5, 4.6], look: [1.6, 2.6, -6], fov: 64 }, { t: (tB - .2) / k.dur, pos: [-.8, 1.45, 4.3], look: [1.8, 2.8, -6], fov: 64 }, { t: 1, pos: [-.9, 1.45, 4.2], look: [-.6, 1.8, -8], fov: 62 }]);
    return t => {
      rn.update(k.T);
      const on = t < tD ? 1 : 0;
      lh.lamp.material.emissiveIntensity = on * 1.6; lb.visible = !!on; lb.rotation.y = k.T * 1.2; lt.intensity = on * 3;
      const fla = t > tS && ((t - tS) % 2.6) < .15; bolt.visible = fla; fl.material.opacity = fla ? .4 : 0;
      bt.position.y = .2 + Math.sin(k.T * 2) * .12; bt.rotation.z = Math.sin(k.T * 1.5) * .12; bt.visible = t > tB - .4;
      gran.set(k.T, { head: { yaw: -.3 }, face: { mouth: t > tD ? 'o' : 'flat', brows: 'sad' } });
      bea.set(k.T, merge(t > tD ? { armL: { fwd: .5 }, armR: { fwd: .5 } } : {}, { head: { yaw: -.4 }, face: { mouth: t > tD ? 'o' : 'flat', eyes: t > tD ? 'wide' : 'open', brows: 'sad' } }));
    };
  });

  // 5. ... out on the water. Everybody stood on the beach with their little glowing rolls.
  S.shot('lost out', k => {
    sea(k, STORM, { water: '#2a4a6a' });
    const bt = boat(k, 2, -24, { face: .6 });
    const rn = rain(k, { area: [16, 9, 12], z: -2 });
    const bea = k.person('bea', { x: -.2, z: .9, face: -.1 });
    const folk = [[-2.2, -.4], [1.6, -.2], [-1.0, -1.6], [2.8, -1.8], [-3.4, -2.2]].map(([x, z], i) => k.person(townsperson(2001 + i, { age: i === 2 ? 'kid' : 'adult' }), { x, z, face: PI + (x * .05) }));
    const rolls = [bea, ...folk].map(p => { const r = loaf(.18, { gs: 8, go: .5 }); return holdFx(k, p, r, { arm: 1, dy: .02 }); });
    const tE = k.at('Everybody stood');
    const lights = [0, 1, 2].map(i => { const l = pointLight('#ffcf6a', 0, 6); k.add(l); return l; });
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.6, 1.4, 4.4], look: [0, 1.6, -6], fov: 62 }, { t: 1, pos: [.5, 1.4, 3.9], look: [0, 1.4, -6], fov: 62 }]);
    return t => {
      rn.update(k.T);
      bt.position.y = .2 + Math.sin(k.T * 2) * .12; bt.rotation.z = Math.sin(k.T * 1.5) * .12;
      const up = t > tE;
      bea.set(k.T, merge({ armR: { fwd: up ? 2.6 : 1.2, out: .1 } }, { head: { yaw: up ? 0 : .3 }, face: { mouth: 'flat', brows: 'sad' } }));
      folk.forEach((p, i) => p.set(k.T, merge({ armR: { fwd: up ? 2.6 : 1.2, out: .1 } }, { face: { mouth: 'flat' } })));
      rolls.forEach(r => r());
      lights.forEach((l, i) => { l.position.set([-2, 0, 2][i], 2.4, -1); l.intensity = 1.5; });
    };
  });

  // 6. But it wasn't enough. Grandma said, we need the biggest loaf in the world.
  S.shot('But it', k => {
    sea(k, STORM, { water: '#2a4a6a' });
    const rn = rain(k, { area: [10, 8, 8], z: 0 });
    const bea = k.person('bea', { x: -.25, z: .6, face: .4 });
    const gran = k.person('gran', { x: .95, z: -.1, face: -.5 });
    const r1 = loaf(.18, { gs: 6, go: .4 }); const h1 = holdFx(k, bea, r1, { arm: 1 });
    const tG = k.at('Grandma said'), tB = k.at('biggest loaf');
    const big = label(k, 'BIGGEST LOAF', GOLD, .1, 2.7, -.6, .22), ev = label(k, 'IN THE WORLD', GOLD, .1, 2.45, -.6, .16);
    const lt = pointLight('#ffcf6a', 1.6, 6); lt.position.set(0, 2.2, 1.2); k.add(lt);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.5, 3.6], look: [.1, 1.4, -.3], fov: 58 }, { t: 1, pos: [0, 1.5, 3.2], look: [.1, 1.45, -.3], fov: 58 }]);
    return t => {
      rn.update(k.T);
      pop(big, t, tB); pop(ev, t, tB + .4);
      r1.setOn(t < tG ? .6 : .6);
      bea.set(k.T, merge({ armR: { fwd: .9, out: .05 } }, { head: { yaw: t > tG ? .5 : 0 }, face: t > tB ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'frown', brows: 'sad' } }));
      h1();
      gran.set(k.T, merge(t > tG ? pose.armsOut ? pose.armsOut() : { armL: { out: 1.3 }, armR: { out: 1.3 } } : {}, { head: { yaw: -.3 }, face: t > tG ? { mouth: 'grin', eyes: 'open', brows: 'focus' } : { mouth: 'flat', brows: 'sad' } }));
    };
  });

  // 7. So we baked all night, with every bag of flour in town.
  S.shot('So we baked', k => {
    bakery(k, NIGHT);
    const bags = group(k.world); const R = rng(4);
    for (let i = 0; i < 14; i++) { const b = block(.5, .6, .35, '#f4ead8', { x: -4.5 + (i % 7) * .45, y: Math.floor(i / 7) * .6, z: -1.0 + (i % 2) * .1, r: .08 }); bags.add(b); }
    k.add(bags, { col: 'bags' });
    const dough = block(2.0, .5, 1.0, '#f8e8c8', { x: 0, y: .96, z: -1.9, r: .2, m: { emissive: '#ffcf6a', ei: .3 } }); dough.userData.fx = true; k.add(dough);
    const bea = k.person('bea', { x: -.6, z: -.85, face: .2 });
    const gran = k.person('gran', { x: 1.0, z: -.95, face: -.3 });
    const fl = burst({ n: 40, colors: ['#ffffff', '#f4ead8'], speed: 1.2, gravity: -.2, life: 2.5, size: .05, seed: 5 }); fl.position.set(0, 1.3, -1.6); k.add(fl);
    const tF = k.at('every bag');
    const lt = pointLight('#ffcf6a', 2, 8); lt.position.set(0, 2.2, -1.2); k.add(lt);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.6, 2.6], look: [0, 1.15, -1.2], fov: 62 }, { t: 1, pos: [.2, 1.55, 2.2], look: [0, 1.15, -1.2], fov: 62 }]);
    return t => {
      const g = span(t, 0, k.dur); dough.scale.set(1, 1 + g * .8, 1); dough.position.y = .96 + g * .2;
      fl.update(((t * .8) % 2.4)); bags.visible = true;
      bea.set(k.T, merge({ armL: { fwd: 1.2 + Math.sin(k.T * 7) * .15, out: .05 }, armR: { fwd: 1.2 - Math.sin(k.T * 7) * .15, out: .05 } }, { head: { pitch: .25, yaw: t > tF ? -.5 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
      gran.set(k.T, merge({ armL: { fwd: 1.2 - Math.sin(k.T * 6) * .15, out: .05 }, armR: { fwd: 1.2 + Math.sin(k.T * 6) * .15, out: .05 } }, { head: { pitch: .25 }, face: { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 8. It was as big as a car. It took ten people and a horse to move it.
  S.shot('It was as', k => {
    sea(k, DAWN, { water: '#3a8ac0' });
    street(k, { n: 4, z: -12, spacing: 8, seed: 208 });
    const big = loaf(3.4, { gs: 2.4, go: .5 }); big.position.set(.6, 0, -3.2); k.add(big);
    const bc = box(3.4, 3.4 * .42, 3.4 * .55, '#000', { x: .6, y: 3.4 * .21, z: -3.2 }); bc.visible = false; k.add(bc, { col: 'bigloaf' });
    const car_ = L.car('#3fb6e8'); car_.position.set(-3.6, 0, -3.4); k.add(car_, { col: 'car' });
    const horse = quadruped('wolf', { name: 'horse', color: '#8a5a3b', color2: '#6a4020' }); horse.root.scale.setScalar(1.7); horse.place(3.9, -2.0, -PI / 2); k.add(horse.root);
    const pushers = [[-1.6, -1.8], [-1.6, -3.0], [-1.6, -4.4], [2.6, -4.6], [-1.7, -.5]].map(([x, z], i) => k.person(townsperson(2010 + i, { age: 'adult' }), { x, z, face: x < 0 ? PI / 2 : -PI / 2 }));
    const bea = k.person('bea', { x: -.6, z: .2, face: .2 });
    const tC = k.at('a car'), tT = k.at('ten people');
    const cl = label(k, 'BIG AS A CAR', GOLD, .2, 3.1, -1.2, .24);
    const tl = label(k, '10 PEOPLE + 1 HORSE', '#e53935', .2, 3.1, -1.2, .16);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-.2, 1.8, 5.2], look: [.2, 1.3, -2], fov: 64 }, { t: 1, pos: [-.2, 1.7, 4.7], look: [.2, 1.3, -2], fov: 64 }]);
    return t => {
      pop(cl, t, tC - .2, tT); pop(tl, t, tT);
      const push = t > tT;
      pushers.forEach((p, i) => p.set(k.T, merge(push ? merge(pose.walk(k.T * 3 + i, .15), { armL: { fwd: 1.5, out: .1 }, armR: { fwd: 1.5, out: .1 } }) : {}, { torso: { lean: push ? .2 : 0 }, face: { mouth: push ? 'flat' : 'o', eyes: push ? 'squint' : 'wide', brows: push ? 'focus' : 'up' } })));
      horse.set(k.T, { walk: push ? k.T * 4 : null, amp: .3, wag: 3 });
      bea.set(k.T, merge(t > tC ? pose.cheer(k.T) : {}, { head: { yaw: -.3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 9. We rolled it up the hill, and put it on top of the lighthouse.
  S.shot('We rolled', k => {
    sea(k, NIGHT, { water: '#1a3a6a', sand: '#c8b890' });
    const lh = lighthouse(k, 1.8, -7.5);
    const big = loaf(1.6, { gs: 5, go: .8 }); k.add(big);
    const lt = pointLight('#ffcf6a', 0, 30); k.add(lt);
    const bea = k.person('bea', { x: -1.0, z: 1.0, face: .3 });
    const gran = k.person('gran', { x: -2.2, z: .2, face: .5 });
    const tP = k.at('put it'), tL = k.at('lighthouse');
    const bm = beam('#ffe8a0', 22, 1.6, .22); bm.position.set(1.8, 8.4, -7.5); bm.rotation.z = PI / 2; k.add(bm);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-1.2, 1.3, 5.4], look: [.6, 3.6, -5], fov: 66 }, { t: 1, pos: [-1.3, 1.3, 5.0], look: [.6, 4.6, -5], fov: 70 }]);
    return t => {
      const up = span(t, 0, tP, ease.inOut), place = span(t, tP, tL + .3, ease.out);
      big.position.set(lerp(-1.6, 1.8, up), lerp(1.2 + .6, 3.2, up) + place * (lh.top - 3.2), lerp(-2.6, -5.0, up) + place * -2.5);
      big.rotation.x = up < 1 ? -k.T * 3 : 0;
      const on = place >= 1 ? 1 : 0;
      big.setOn(.5 + on * .5); lt.position.copy(big.position); lt.intensity = 2 + on * 8;
      bm.visible = !!on; bm.position.y = lh.top + .7; bm.rotation.y = k.T * 1.0;
      bea.set(k.T, merge(on ? pose.cheer(k.T) : { armR: { fwd: 2.4, out: .2 } }, { head: { pitch: -.4 }, face: { mouth: on ? 'grin' : 'o', eyes: on ? 'happy' : 'wide' } }));
      gran.set(k.T, merge(on ? pose.cheer(k.T + .4) : {}, { head: { pitch: -.4 }, face: { mouth: on ? 'grin' : 'smile', eyes: 'happy' } }));
    };
  });

  // 10. The boat saw the light, and came home safe. On board was the baker from the next town.
  S.shot('The boat saw', k => {
    sea(k, DAWN, { water: '#3a8ac0' });
    const dock = block(2.0, .3, 6, '#8a5a3b', { x: 2.2, z: -6.0, r: .02 }); k.add(dock, { col: 'dock' });
    const bt = boat(k, 4.0, -12, { face: 0 });
    const baker = k.person('baker', { x: 4.0, z: -11.1, face: -.3, floor: .51 });
    const bea = k.person('bea', { x: -.6, z: .6, face: .3 });
    const gran = k.person('gran', { x: -1.8, z: -.2, face: .5 });
    const tS = k.at('came home'), tB = k.at('the baker');
    const nt = label(k, 'NEXT TOWN', '#3f7be0', 3.8, 3.6, -7, .3);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-.6, 1.4, 4.8], look: [1.4, 1.6, -5], fov: 62 }, { t: 1, pos: [-.6, 1.4, 4.4], look: [1.6, 1.6, -5], fov: 62 }]);
    return t => {
      const u = span(t, 0, tB, ease.out);
      bt.position.set(4.0, .1 + Math.sin(k.T * 2) * .05, lerp(-16, -9.6, u)); bt.rotation.z = Math.sin(k.T * 1.5) * .03;
      baker.root.position.set(4.0, 0, bt.position.z + .9);
      baker.set(k.T, merge(t > tB ? pose.wave(k.T, 'R', 6) : {}, { floor: .53 + bt.position.y, face: { mouth: 'grin', eyes: 'happy' } }));
      pop(nt, t, tB + .2);
      bea.set(k.T, merge(t > tS ? pose.cheer(k.T) : {}, { head: { yaw: .4 }, face: { mouth: 'grin', eyes: 'happy' } }));
      gran.set(k.T, { head: { yaw: .4 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 11. He said, your bread is amazing. Can I have the recipe? Everybody waited.
  S.shot('He said', k => {
    sea(k, DAWN, { water: '#3a8ac0' });
    street(k, { n: 4, z: -14, spacing: 8, seed: 211 });
    const baker = k.person('baker', { x: 1.1, z: -.9, face: -.7 });
    const gran = k.person('gran', { x: -.6, z: -.6, face: .9 });
    const bea = k.person('bea', { x: -.3, z: .7, face: .2 });
    const folk = [[-2.6, -2.4], [2.8, -2.8], [-1.0, -3.4]].map(([x, z], i) => k.person(townsperson(2020 + i, { age: i === 2 ? 'kid' : 'adult' }), { x, z, face: x < 0 ? .4 : -.4 }));
    const tR = k.at('recipe'), tW = k.at('waited');
    const rc = label(k, 'RECIPE?', '#3f7be0', 1.1, 2.9, -.9, .26);
    const dots = label(k, '...', '#ffffff', -.4, 2.6, -.6, .4);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.2, 1.6, 4.2], look: [.2, 1.5, -.8], fov: 60 }, { t: 1, pos: [.1, 1.55, 3.6], look: [0, 1.5, -.6], fov: 60 }]);
    return t => {
      pop(rc, t, tR - .2, tW); pop(dots, t, tW);
      baker.set(k.T, merge(t < tR ? pose.armsOut ? pose.armsOut() : { armL: { out: 1 }, armR: { out: 1 } } : { armL: { fwd: 1.4, out: .1, twist: .3 }, armR: { fwd: 1.4, out: .1, twist: -.3 } }, { face: { mouth: 'grin', eyes: t < tR ? 'happy' : 'open', brows: 'up' } }));
      gran.set(k.T, { face: { mouth: 'flat', eyes: 'squint' } });
      folk.forEach((p, i) => p.set(k.T, { head: { yaw: t > tW ? (i === 1 ? -.4 : .4) : 0 }, face: { mouth: t > tW ? 'o' : 'smile', eyes: 'open' } }));
      bea.set(k.T, { head: { yaw: t > tW ? -.6 : .3 }, face: { mouth: t > tW ? 'flat' : 'smile', eyes: 'open', brows: 'up' } });
    };
  });

  // 12. Grandma said no.
  S.shot('Grandma said no', k => {
    sea(k, DAWN, { water: '#3a8ac0' });
    street(k, { n: 4, z: -14, spacing: 8, seed: 212 });
    const baker = k.person('baker', { x: 1.3, z: -1.0, face: -.7 });
    const gran = k.person('gran', { x: -.5, z: -.7, face: .9 });
    const bea = k.person('bea', { x: -.2, z: .7, face: .2 });
    const tN = k.at('no');
    const no = label(k, 'NO.', '#e53935', -.5, 2.7, -.7, .4);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.5, 3.8], look: [0, 1.4, -.5], fov: 58 }, { t: 1, pos: [0, 1.45, 3.3], look: [0, 1.4, -.5], fov: 58 }]);
    return t => {
      pop(no, t, tN);
      gran.set(k.T, merge(t > tN ? { armL: { fwd: .9, out: .2, twist: .6 }, armR: { fwd: .9, out: .2, twist: -.6 } } : {}, { head: { yaw: t > tN ? -.2 : 0, pitch: t > tN ? -.1 : 0 }, face: t > tN ? { mouth: 'smirk', eyes: 'closed', brows: 'up' } : { mouth: 'flat', eyes: 'open' } }));
      baker.set(k.T, merge(t > tN + .3 ? { armL: { out: .4 }, armR: { out: .4 } } : {}, { face: { mouth: t > tN + .3 ? 'frown' : 'smile', eyes: t > tN + .3 ? 'wide' : 'happy', brows: t > tN + .3 ? 'sad' : 'up' } }));
      bea.set(k.T, merge(t > tN + .5 ? { armL: { fwd: 2.6, out: .3 }, armR: { fwd: .4 } } : {}, { head: { yaw: -.3 }, face: { mouth: t > tN + .5 ? 'grin' : 'o', eyes: t > tN + .5 ? 'happy' : 'wide' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'warm' }, { at: 'At bedtime', mood: 'dreamy' }, { at: 'Then last', mood: 'tense' }, { at: 'Grandma said,', mood: 'heroic' }, { at: 'The boat saw', mood: 'sweet' }, { at: 'Everybody waited', mood: 'comedy' }]);
  S.sfx('chime', 'glows', { gain: .4 }); S.sfx('ding', 'toast', { gain: .5 }); S.sfx('pop', 'eat your', { gain: .4 }); S.sfx('snore', 'asleep', { gain: .4 });
  S.sfx('thunder', 'big storm'); S.sfx('wind', 'went dark', { gain: .5 }); S.sfx('waves', 'on the water', { gain: .4 }); S.sfx('aww', 'enough', { gain: .3 });
  S.sfx('drumroll', 'biggest loaf', { gain: .4 }); S.sfx('swoosh', 'baked all', { gain: .4 }); S.sfx('rumble', 'ten people', { gain: .4 });
  S.sfx('tada', 'top of the', { gain: .5 }); S.sfx('bell', 'home safe', { gain: .4 }); S.sfx('gasp', 'recipe', { gain: .4 }); S.sfx('ding', 'said no', { gain: .5 });
}
