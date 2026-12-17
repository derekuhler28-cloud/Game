// 10 The Lost Things — every lost thing in the world falls on June's town on Tuesdays. She sends them home.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, text3D, sign,
    glow, burst, pointLight, townsperson, crowd, street, sock, key, paper, umbrella, crate, door, map, lowHouse, streetlight,
    collider, rng } = L;

  const NOON = { top: '#5ab8ff', mid: '#cdeeff', bot: '#fff6dc', sun: { color: '#fff4dc', i: 2.5, dir: [.3, 1, .5] }, hemi: { sky: '#ffffff', ground: '#b0c890', i: 1.1 }, fog: ['#d6efff', 35, 170] };
  const DUSK = { top: '#2e3a8a', mid: '#e58fa0', bot: '#ffd0a0', sun: { color: '#ffb890', i: 1.7, dir: [-.8, .5, .5] }, hemi: { sky: '#ffd6e0', ground: '#5a4a6a', i: 1.0 }, fog: ['#d08aa8', 28, 130], exposure: 1.15 };
  S.palette = NOON;

  const JUNE = S.cast('june', { age: 'kid', girl: true, skin: '#f2c6a0', hair: { style: 'curly', color: '#7a3b1e' }, hat: 'helmet', hatColor: '#ffd84d', top: { type: 'overalls', color: '#3fa7ff', shirt: '#ffffff' }, pants: '#3fa7ff', shoes: '#ff6b9a', speaker: 'june' });
  const GREG = S.cast('greg', { age: 'adult', skin: '#f0c8a0', hair: { style: 'balding', color: '#8a6a4a', mustache: true }, top: { type: 'sweater', color: '#8d6e63' }, pants: '#5d4037', shoes: '#222' });
  const BOY = S.cast('boy', { age: 'small', skin: '#f5cfae', hair: { style: 'messy', color: '#e0b25a' }, top: { type: 'tshirt', color: '#5fd068' }, pants: '#5fd068', shoes: '#5fd068', speaker: 'boy' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#f5cfae', hair: { style: 'long', color: '#e0b25a' }, top: { type: 'sweater', color: '#ff8a65' }, pants: '#3b3b46', shoes: '#ffffff' });
  const DAD = S.cast('dad', { age: 'adult', skin: '#f5cfae', hair: { style: 'short', color: '#e0b25a' }, hat: 'helmet', hatColor: '#e53935', top: { type: 'jacket', color: '#4a6fa5', shirt: '#ffffff' }, pants: '#34446b', shoes: '#222' });
  const HELM = { hat: 'helmet' };

  // ---------- helpers ----------
  const THINGS = [() => sock('#ff6b9a'), () => sock('#3fa7ff', '#ffd23f'), () => key('#ffd23f'), () => paper('#ffffff'), () => umbrella('#e53935', true), () => sock('#8cff7a'), () => key('#c0c0c8'), () => umbrella('#3fa7ff', false)];
  const PILE = [THINGS[0], THINGS[1], THINGS[2], THINGS[3], THINGS[5], THINGS[6], () => sock('#ffd23f', '#3fa7ff')];
  // lost things falling from the sky, looping (fx only)
  const lostRain = (k, o = {}) => {
    const R = rng(o.seed ?? 4), n = o.n ?? 40, [w, d] = o.area || [12, 10], h = o.h ?? 9, cx = o.x ?? 0, cz = o.z ?? 0;
    const kinds = o.kinds || THINGS;
    const items = []; for (let i = 0; i < n; i++) { const m = kinds[i % kinds.length](); m.traverse(x => { x.userData.fx = true; x.castShadow = true; }); k.add(m); items.push({ m, x: cx + R.range(-w / 2, w / 2), z: cz + R.range(-d / 2, d / 2), ph: R(), sp: R.range(.18, .3), spin: R.range(-3, 3) }); }
    return t => items.forEach(it => { const u = (it.ph + t * it.sp) % 1; it.m.position.set(it.x, 1.2 + (1 - u) * h, it.z); it.m.rotation.set(t * it.spin, t * it.spin * .7, 0); it.m.visible = u < .97; });
  };
  // a static pile of lost things
  const pile = (k, x, z, s = 1, seed = 9, name = 'pile') => {
    const g = group(k.world, x, 0, z);
    block(2.6 * s, .5 * s, 2.2 * s, '#b9a88f', { parent: g, r: .2 * s }); block(1.8 * s, .45 * s, 1.5 * s, '#c9b59b', { parent: g, y: .5 * s, r: .2 * s }); block(.9 * s, .3 * s, .8 * s, '#d6c4a8', { parent: g, y: .95 * s, r: .12 * s });
    g.traverse(m => { if (m.isMesh) collider(m, name, false); });
    const R = rng(seed);
    for (let i = 0; i < 14; i++) { const m = PILE[i % PILE.length](); const a = R() * PI * 2, rr = R.range(.2, 1) * s; const tier = rr > .8 * s ? 0 : rr > .45 * s ? 1 : 2; m.position.set(Math.cos(a) * rr * (tier ? .7 : 1.1), [.5, .95, 1.25][tier] * s, Math.sin(a) * rr * .8); m.rotation.set(R.range(-.3, .3), R() * 6, R.range(-.3, .3)); m.scale.setScalar(.8); g.add(m); m.traverse(q => q.userData.fx = true); }
    g.top = 1.25 * s; return g;
  };
  const town = (k, o = {}) => {
    ground(k, o.color || '#86cf6e', { tile: 3 });
    k.add(block(30, .02, 4, '#c9c4b8', { y: -.016, z: o.roadZ ?? -2.2, r: 0 })).userData.fx = true;
    street(k, { n: o.n ?? 4, z: o.z ?? -8, spacing: 7.5, lit: o.lit ?? 0, seed: o.seed ?? 31 });
  };
  const label = (k, str, c, x, y, z, s = .5) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); obj.position.y += o.dy ?? 0; };
  };
  // dinosaur spikes down the back of the boy's pajamas
  const dino = p => { const d = p.d; for (let i = 0; i < 3; i++) { const sp = box(.09, .1, .09, '#3aa84a', { parent: p.torso, y: d.torH * (.25 + i * .28), z: -d.torD / 2 - .05, r: .02, cast: false }); sp.rotation.x = .78; sp.userData.fx = true; } const hd = p.limbs.head.p; for (let i = 0; i < 2; i++) { const sp = box(.08, .09, .08, '#3aa84a', { parent: hd, y: d.headH * (.95 + i * .0), z: -d.headD * (.15 + i * .25), r: .02, cast: false }); sp.rotation.x = .78; sp.userData.fx = true; } };
  // a "vision": a glowing floating panel with a small scene standing on it
  const vision = (k, x, y, z, o = {}) => {
    const g = group(k.world, x, y, z); g.scale.setScalar(o.s ?? .42);
    const pl = block(4.2, .2, 2.6, '#fff6c8', { parent: g, y: -.2, r: .1, m: { emissive: '#ffe27a', ei: .6 } }); pl.userData.fx = true;
    const gl = glow('#ffe27a', 9, .35); gl.position.set(0, 1.4, -.6); g.add(gl);
    return g;
  };
  const sparkle = (k, seed) => { const b = burst({ n: 24, colors: ['#ffe27a', '#ffffff'], glow: true, speed: 1.6, gravity: 1, life: 1.1, size: .05, seed }); k.add(b); return b; };

  // ================= SHOTS =================

  // 0. In my town, it rains socks. Every lost thing in the whole world falls out of the sky here,
  S.shot('In my town', k => {
    k.palette(NOON);
    town(k);
    const rain = lostRain(k, { n: 46, kinds: [THINGS[0], THINGS[1], THINGS[5]], area: [12, 9], z: -.5 });
    const june = k.person('june', { x: 0, z: 1.2, face: 0 });
    const folk = crowd(k, 4, { x: [-4, 4], z: [-1, 1.5], gap: 1.8, seed: 101, person: { hat: 'helmet' }, avoid: [[0, 1.2, 1.4]], look: [0, 6] });
    const p1 = pile(k, -3.4, -4.2, 1, 11, 'pileA'), p2 = pile(k, 3.6, -4.8, .8, 12, 'pileB');
    const tE = k.at('Every lost');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [0, 1.0, 4.4], look: [0, 3.2, -1], fov: 58 }, { t: (tE + .4) / k.dur, pos: [0, 1.6, 5.4], look: [0, 1.6, -1], fov: 58 }, { t: 1, pos: [.6, 3.2, 8.8], look: [0, 2.2, -2], fov: 58 }]);
    return t => {
      rain(k.T);
      june.set(k.T, merge({ armL: { out: 1.2, fwd: .4 }, armR: { out: 1.2, fwd: .4 } }, { head: { pitch: -.3 }, face: { mouth: 'grin', eyes: 'happy' } }));
      folk.forEach(p => p.set(k.T, { head: { pitch: -.25 }, face: { mouth: 'o' } }));
    };
  });

  // 1. every Tuesday at noon. Socks. Keys. Homework.
  S.shot('every Tuesday at noon', k => {
    k.palette(NOON);
    town(k);
    const clockSign = sign('TUESDAY 12:00', 2.6, .6, '#ffffff', '#e53935'); clockSign.position.set(-.8, 2.6, -2.6); k.add(clockSign, { col: 'csign' });
    const post = block(.12, 2.3, .12, '#555', { x: -.8, z: -2.66 }); k.add(post, { col: 'cpost' });
    const june = k.person('june', { x: .4, z: .4, face: -.3 });
    const tS = k.at('Socks'), tK = k.at('Keys'), tH = k.at('Homework');
    const falls = [[sock('#ff6b9a'), tS, 'SOCKS', -.9], [key('#ffd23f'), tK, 'KEYS', .3], [paper('#ffffff'), tH, 'HOMEWORK', 1.4]].map(([m, t0, lab, x]) => { m.traverse(q => q.userData.fx = true); m.scale.setScalar(1.6); k.add(m); const l = label(k, lab, '#ffd84d', x, 2.4, -.4, .26); return { m, t0, l, x }; });
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [.1, 1.6, 5.4], look: [-.1, 1.6, -.6], fov: 56 }, { pos: [.1, 1.6, 4.8], look: [-.1, 1.6, -.6], fov: 56 }]);
    return t => {
      falls.forEach(f => { const u = clamp((t - f.t0 + .5) / .5); f.m.position.set(f.x, lerp(7, .02, ease.in(u)), -.4); f.m.rotation.set(0, t, u < 1 ? t * 4 : 0); f.m.visible = t > f.t0 - .5; pop(f.l, t, f.t0); });
      june.set(k.T, merge(t > tS ? pose.point('L', .2) : {}, { face: { mouth: 'smile', brows: 'up' } }));
    };
  });

  // 2. So many umbrellas. Everybody wears a helmet on Tuesdays.
  S.shot('So many umbrellas', k => {
    k.palette(NOON);
    town(k);
    const rain = lostRain(k, { n: 30, kinds: [THINGS[4], THINGS[7], () => umbrella('#ffd23f', true), () => umbrella('#8a5aff', true)], area: [10, 6], z: -4, seed: 7 });
    const june = k.person('june', { x: 0, z: 1.0, face: 0 });
    const folk = [[-1.8, -.4, .3], [1.7, -.2, -.4], [-.6, -2.0, .1], [1.0, -2.6, -.2]].map(([x, z, f], i) => k.person(townsperson(1020 + i, { hat: 'helmet' }), { x, z, face: f }));
    const tH = k.at('wears a helmet');
    const knock = []; for (let i = 0; i < 3; i++) knock.push(umbrella(['#e53935', '#3fa7ff', '#ffd23f'][i], false));
    knock.forEach(u => { u.traverse(q => q.userData.fx = true); k.add(u); });
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [0, 3.8, 7.4], look: [0, 3.0, -1], fov: 58 }, { t: (tH - .2) / k.dur, pos: [0, 2.0, 5.8], look: [0, 1.6, -.6], fov: 56 }, { t: 1, pos: [.4, 1.5, 4.4], look: [0, 1.5, 0], fov: 52 }]);
    return t => {
      rain(k.T);
      folk.forEach((p, i) => p.set(k.T, { head: { pitch: -.2 }, face: { mouth: 'smile' } }));
      june.set(k.T, merge(t > tH ? { armR: { out: 2.6, fwd: .2 } } : {}, { face: { mouth: 'grin', eyes: 'happy' } }));
      // umbrellas bounce off the helmets
      knock.forEach((u, i) => { const p = [june, folk[0], folk[1]][i]; const ph = ((t + i * .4) % 1.2) / 1.2; p.root.updateMatrixWorld(true); const v = new THREE.Vector3(); p.limbs.head.p.getWorldPosition(v); u.position.set(v.x + ph * .8 * (i % 2 ? 1 : -1), v.y + p.d.headH + .4 + (1 - ph) * 2.4 - Math.sin(ph * PI) * .3, v.z); u.rotation.z = ph * 3; u.visible = ph < .9; });
    };
  });

  // 3. Most people just sweep it into a pile. But I've got a gift.
  S.shot('Most people just sweep', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, -1.6, -1.6, 1, 21, 'pileA');
    const sw = k.person(townsperson(1031, { age: 'adult', hat: 'helmet' }), { x: .5, z: -.9, face: -1.3 });
    const broom = group(); block(.05, 1.3, .05, '#8a5a3b', { parent: broom, r: 0 }); block(.4, .25, .1, '#e0b25a', { parent: broom, y: -.2, r: .02 }); const hb = holdFx(k, sw, broom, { dy: -.95 });
    const june = k.person('june', { x: 1.2, z: 1.4, face: -.4 });
    const tG = k.at("I've got a gift");
    const sp = sparkle(k, 3);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [1.2, 2.2, 5.6], look: [-.4, 1.0, -.8], fov: 56 }, { t: (tG - .2) / k.dur, pos: [1.4, 1.9, 5.2], look: [0, 1.0, -.4], fov: 54 }, { t: 1, pos: [1.6, 1.4, 4.0], look: [1.1, 1.1, 1.2], fov: 48 }]);
    return t => {
      sw.set(k.T, merge({ armR: { fwd: .5 + Math.sin(k.T * 5) * .25, out: .05 } }, { torso: { lean: .15 }, face: { mouth: 'flat' } }));
      hb(); broom.rotation.set(0, 0, Math.sin(k.T * 5) * .3);
      june.set(k.T, merge(t > tG ? { armL: { out: .6, fwd: .3 }, armR: { out: .6, fwd: .3 } } : {}, { face: t > tG ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'flat' } }));
      june.root.updateMatrixWorld(true); const v = new THREE.Vector3(); june.limbs.head.p.getWorldPosition(v); sp.position.set(v.x, v.y + .3, v.z); sp.update(t - tG);
    };
  });

  // 4. When I touch a lost thing, I can see who lost it.
  S.shot('When I touch a lost thing', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, 0, -1.8, 1, 31, 'pileA');
    const june = k.person('june', { x: .1, z: .4, face: PI });
    const sk = sock('#ff6b9a'); const hs = holdFx(k, june, sk, { dy: -.12 });
    const tS = k.at('I can see');
    const g = glow('#ffe27a', .9, 0); k.add(g);
    const eyesGlow = [];
    k.shadow(0, 0, -.6, 8);
    k.cam([{ pos: [2.6, 1.7, -1.5], look: [0, 1.0, .3], fov: 50 }, { pos: [2.2, 1.55, -1.2], look: [0, 1.0, .3], fov: 48 }]);
    return t => {
      const up = ease.inOut(span(t, .1, .7));
      june.set(k.T, merge({ armR: { fwd: 1.5 * up, out: .1 } }, { face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', brows: 'focus' } }));
      hs(); sk.rotation.set(0, june.root.rotation.y, 0);
      g.position.copy(sk.position).add(new THREE.Vector3(0, .2, 0)); g.material.opacity = t > tS - .3 ? .7 : 0; g.scale.setScalar(1 + .3 * Math.sin(k.T * 8));
    };
  });

  // 5. This key? A man named Greg. He's been locked out since March.
  S.shot('This key?', k => {
    k.palette(NOON);
    town(k);
    const june = k.person('june', { x: -.45, z: .6, face: .3 });
    const ky = key('#ffd23f'); ky.scale.setScalar(1.4); const hk = holdFx(k, june, ky, { dy: -.12 });
    const tG = k.at('named Greg'), tM = k.at('since March');
    const V = vision(k, .75, 2.05, -.2);
    const gd = door({ color: '#4a7a3a', w: 1.1, h: 2.1 }); gd.position.set(0, 0, -.9); V.add(gd);
    const wall = block(3.8, 2.6, .2, '#e8d6b8', { parent: V, z: -1.1 }); wall.userData.fx = true;
    const greg = k.person('greg', { parent: V, x: .2, z: .3, face: .2 });
    const cal = label(k, 'MARCH', '#e53935', .75, 3.6, -.25, .24);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [-.1, 1.4, 3.6], look: [-.2, 1.3, 0], fov: 52 }, { t: (tG - .1) / k.dur, pos: [.2, 1.9, 4.2], look: [.3, 1.9, -.2], fov: 52 }, { t: 1, pos: [.3, 2.0, 4.0], look: [.4, 2.0, -.2], fov: 52 }]);
    return t => {
      june.set(k.T, merge({ armR: { fwd: 1.3, out: .05 } }, { head: { yaw: t > tG ? -.4 : 0, pitch: t > tG ? -.2 : .1 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      hk(); ky.rotation.set(0, .5, 0);
      V.visible = t > tG - .2; V.scale.setScalar(.42 * Math.max(.01, ease.back(clamp((t - tG + .2) / .4))));
      greg.set(k.T, merge(t > tM ? pose.shrug() : { armR: { fwd: .3 } }, { face: { mouth: 'frown', brows: 'sad' } }));
      pop(cal, t, tM);
    };
  });

  // 6. This sock? Also Greg. Greg needs help.
  S.shot('This sock?', k => {
    k.palette(NOON);
    town(k);
    const june = k.person('june', { x: -.45, z: .6, face: .3 });
    const sk = sock('#8cff7a', '#ff6b9a'); sk.scale.setScalar(1.3); const hs = holdFx(k, june, sk, { dy: -.12 });
    const tA = k.at('Also Greg'), tH = k.at('needs help');
    const V = vision(k, .75, 2.05, -.2);
    const greg = k.person({ ...GREG, name: 'greg2', shoes: '#f5cfae' }, { parent: V, x: 0, z: 0, face: .1 });
    const help = label(k, 'HELP', '#e53935', .75, 3.5, -.25, .3);
    k.shadow(0, 0, 0, 8);
    k.cam([{ pos: [.1, 1.8, 4.2], look: [.2, 1.7, -.2], fov: 52 }, { pos: [.2, 1.9, 3.8], look: [.3, 1.8, -.2], fov: 52 }]);
    return t => {
      june.set(k.T, merge({ armR: { fwd: 1.3, out: .05 } }, { head: { yaw: -.3 }, face: { mouth: t > tH ? 'frown' : 'flat', brows: t > tH ? 'sad' : 'up' } }));
      hs(); sk.rotation.set(0, .3, 0);
      V.visible = t > tA - .3; V.scale.setScalar(.42 * Math.max(.01, ease.back(clamp((t - tA + .3) / .4))));
      greg.set(k.T, merge(pose.shrug(), { face: { mouth: 'frown', brows: 'sad' } }));
      pop(help, t, tH);
    };
  });

  // 7. So I send it all back, one box at a time.
  S.shot('So I send it all back', k => {
    k.palette(NOON);
    town(k);
    const tb = L.table(1.8, .9, .75, '#b9784a'); tb.position.set(0, 0, -.6); k.add(tb, { col: 'table' });
    const bx = group(k.world, 0, .75, -.6); block(.7, .5, .5, '#c8a165', { parent: bx, r: .02 }); bx.traverse(m => { if (m.isMesh) collider(m, 'box', false); });
    const flaps = [-1, 1].map(s2 => { const f = group(bx, s2 * .35, .5, 0); box(.35, .02, .5, '#b8935a', { parent: f, x: -s2 * .175, r: 0 }); f.traverse(m => m.userData.fx = true); return f; });
    const stack = []; for (let i = 0; i < 6; i++) { const b = block(.6, .42, .45, '#c8a165', { x: 1.6 + (i % 2) * .65, y: Math.floor(i / 2) * .42, z: -1.2, r: .02 }); k.add(b, { col: 'stack' + i }); stack.push(b); }
    const june = k.person('june', { x: 0, z: .55, face: PI });
    const sk = sock('#ff6b9a'); sk.traverse(m => m.userData.fx = true); k.add(sk);
    const lab = label(k, 'TO: GREG', '#333333', 0, 1.02, -.34, .09); lab.rotation.x = 0;
    const tO = k.at('one box');
    k.shadow(0, 0, -.6, 8);
    k.cam([{ pos: [-2.8, 1.9, -1.3], look: [0, 1.0, -.15], fov: 52 }, { pos: [-2.5, 1.85, -1.1], look: [0, 1.0, -.15], fov: 50 }]);
    return t => {
      const drop = ease.inOut(span(t, .3, .9));
      june.set(k.T, merge({ armR: { fwd: 1.25 - drop * .2, out: .05 } }, { torso: { lean: .1 }, face: { mouth: 'smile', brows: 'focus' } }));
      sk.position.set(0, lerp(1.6, .85, drop), -.6); sk.visible = drop < .98;
      const close = ease.inOut(span(t, tO - .3, tO + .3)); flaps.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * (1 - close) * 1.9 * -1);
      lab.visible = t > tO;
    };
  });

  // 8. I've returned nine thousand things, and I've never been wrong once.
  S.shot("I've returned nine", k => {
    k.palette(NOON);
    town(k);
    for (let i = 0; i < 24; i++) { const b = block(.6, .42, .45, i % 3 ? '#c8a165' : '#b8935a', { x: -2.1 + (i % 8) * .62, y: Math.floor(i / 8) * .42, z: -1.4, r: .02 }); k.add(b, { col: 'wall' + i }); }
    const june = k.person('june', { x: 0, z: .3, face: 0 });
    const n = label(k, '9000', '#ffd84d', 0, 2.5, -1.0, .7);
    const chk = label(k, '✓', '#5fd068', 1.3, 1.6, -.6, .7);
    const tW = k.at('never been wrong');
    k.shadow(0, 0, -.5, 8);
    k.cam([{ pos: [0, 1.6, 5.0], look: [0, 1.4, -.6], fov: 54 }, { pos: [0, 1.5, 4.2], look: [0, 1.4, -.6], fov: 54 }]);
    return t => {
      june.set(k.T, merge(t > tW ? { armL: { fwd: .3, out: .4 }, armR: { fwd: .3, out: .4 } } : pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      n.visible = true; const c = Math.floor(clamp(t / 1.2) * 9000); n.scale.setScalar(1);
      pop(chk, t, tW);
    };
  });

  // 9. Then last Tuesday, something big came down. It landed on the pile, and it sat up.
  S.shot('Then last Tuesday', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, 0, -2.2, 1.1, 41, 'pileA');
    const june = k.person('june', { x: .9, z: 1.2, face: -.4 });
    const boy = k.person('boy', { x: 0, z: -2.2, face: .2, floor: p1.top }); dino(boy);
    const tB = k.at('something big'), tL = k.at('landed'), tU = k.at('sat up');
    const sh = box(1.2, .01, 1.2, '#000000', { x: 0, y: p1.top + .01, z: -2.2, r: 0, cast: false, m: { opacity: .3 } }); sh.userData.fx = true; k.add(sh);
    const dust = burst({ n: 30, colors: ['#d6c4a8', '#ffffff'], speed: 2, gravity: 4, life: .8, size: .08, seed: 9 }); dust.position.set(0, p1.top, -2.2); k.add(dust);
    k.shake(tL, .4, .08);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [1.8, 1.2, 4.8], look: [0, 3.4, -2.0], fov: 56 }, { t: tL / k.dur, pos: [1.6, 1.8, 4.6], look: [0, 1.4, -1.6], fov: 54 }, { t: 1, pos: [1.4, 1.8, 3.8], look: [0, 1.4, -1.6], fov: 52 }]);
    return t => {
      const fall = clamp((t - tB) / (tL - tB));
      const sitU = ease.out(span(t, tU, tU + .5));
      boy.root.visible = t > tB;
      boy.root.position.y = 0;
      boy.set(k.T, merge(pose.sit(), { armL: { out: .3 }, armR: { out: .3 } }, { torso: { lean: (1 - sitU) * 1.3 }, ground: true, y: (1 - ease.in(fall)) * 8, face: t > tU ? { mouth: 'o', eyes: 'open' } : { mouth: 'flat', eyes: 'closed' } }));
      sh.visible = t > tB && t < tL; sh.scale.setScalar(.3 + fall * .7);
      dust.update(t - tL);
      june.set(k.T, merge(t > tL ? pose.scared() : {}, { head: { pitch: t < tL ? -.3 : 0 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 10. It was a kid. A little boy in dinosaur pajamas.
  S.shot('It was a kid', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, 0, -2.2, 1.1, 41, 'pileA');
    const boy = k.person('boy', { x: 0, z: -2.2, face: .2, floor: p1.top }); dino(boy);
    const june = k.person('june', { x: .9, z: 1.2, face: -.4 });
    const tD = k.at('dinosaur');
    const rawr = label(k, 'RAWR', '#5fd068', -.8, 2.9, -2.2, .3);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [1.6, 1.6, 2.4], look: [.3, 1.4, -1.4], fov: 50 }, { t: (tD - .1) / k.dur, pos: [1.2, 1.9, .8], look: [0, 1.6, -2.2], fov: 50 }, { t: 1, pos: [-.4, 2.0, .6], look: [0, 1.65, -2.3], fov: 50 }]);
    return t => {
      boy.set(k.T, merge(pose.sit(), { armL: { out: .3 }, armR: { out: .3 } }, { head: { yaw: Math.sin(t * 1.5) * .4 }, face: { mouth: 'o', eyes: 'open' } }));
      june.set(k.T, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      pop(rawr, t, tD + .4); rawr.visible = t > tD + .4;
    };
  });

  // 11. He looked at me and said, I'm lost. Everybody backed away.
  S.shot('He looked at me', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, 0, -2.2, 1.1, 41, 'pileA');
    const boy = k.person('boy', { x: 0, z: -2.2, face: .35, floor: p1.top }); dino(boy);
    const june = k.person('june', { x: .9, z: 1.2, face: -.4 });
    const folk = [[-2.2, .2, .9], [-1.4, 1.6, 2.4], [2.4, -.2, -1.2], [2.8, 1.4, -2.0]].map(([x, z, f], i) => { const p = k.person(townsperson(1100 + i, { hat: 'helmet' }), { x, z, face: f }); p.base = [x, z]; return p; });
    const tL = k.at("I'm lost"), tB = k.at('backed away');
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [.9, 2.3, 1.4], look: [0, 1.95, -2.2], fov: 46 }, { t: (tB - .2) / k.dur, pos: [.9, 2.3, 1.7], look: [0, 1.95, -2.2], fov: 48 }, { t: 1, pos: [.4, 3.0, 6.4], look: [0, 1.0, -.6], fov: 56 }]);
    return t => {
      boy.set(k.T, merge(pose.sit(), { armL: { out: .3 }, armR: { out: .3 } }, { face: t > tL ? { mouth: Math.sin(k.T * 12) > 0 ? 'o' : 'frown', brows: 'sad', eyes: 'open' } : { mouth: 'flat', brows: 'sad' } }));
      june.set(k.T, { face: { mouth: 'o', brows: 'up' } });
      const back = ease.out(span(t, tB, tB + 1.2));
      folk.forEach(p => { const dx = p.base[0], dz = p.base[1] + 2.2, dl = Math.hypot(dx, dz); p.root.position.set(p.base[0] + dx / dl * back * .9, 0, p.base[1] + dz / dl * back * .9); p.set(k.T, merge(t > tB ? pose.walk(k.T * 6, .25 * (1 - back)) : {}, pose.scared(), { face: { mouth: 'o', eyes: 'wide', brows: 'up' } })); });
    };
  });

  // 12. Nobody had ever seen a lost person before. But I just held out my hand, and he took it.
  S.shot('Nobody had ever seen', k => {
    k.palette(NOON);
    town(k);
    const p1 = pile(k, 0, -2.2, 1.1, 41, 'pileA');
    const boy = k.person('boy', { x: .1, z: -.7, face: .39 }); dino(boy);
    const june = k.person('june', { x: .9, z: 1.2, face: -.4 });
    const folk = [[-3.0, .8, 1.0], [-2.4, 2.4, 2.4], [3.2, -.4, -1.2], [3.6, 1.6, -2.0]].map(([x, z, f], i) => k.person(townsperson(1100 + i, { hat: 'helmet' }), { x, z, face: f }));
    const tH = k.at('held out'), tT = k.at('he took it');
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [.4, 2.2, 6.0], look: [0, 1.2, -.4], fov: 56 }, { t: (tH - .2) / k.dur, pos: [1.9, 1.7, 2.6], look: [.25, 1.0, -.35], fov: 52 }, { t: 1, pos: [2.2, 1.3, -2.4], look: [.25, .95, -.35], fov: 48 }]);
    // June walks to the boy and holds out her hand; he reaches and takes it
    const jEnd = [.4, 0];
    return t => {
      folk.forEach(p => p.set(k.T, merge(pose.scared(), { face: { mouth: 'o', eyes: 'wide' } })));
      const w = walkPath(june, [[.9, 1.2], jEnd], t, tH - 1.4, tH - .1, { stride: .8 });
      if (t > tH - .1) june.root.rotation.y = -2.75;
      const out = ease.inOut(span(t, tH, tH + .5));
      june.set(k.T, merge(t < tH - .1 ? pose.walk(w.phase, .35) : { armR: { fwd: 1.0 * out, out: .05 } }, { face: { mouth: 'smile', brows: 'up' } }));
      const take = ease.inOut(span(t, tT, tT + .5));
      boy.set(k.T, merge({ armL: { fwd: .95 * take, out: .05 } }, { face: { mouth: t > tT ? 'smile' : 'frown', brows: t > tT ? 'up' : 'sad' } }));
    };
  });

  // 13. And I saw it all. The yellow house. The porch light left on.
  S.shot('And I saw it all', k => {
    k.palette(DUSK);
    k.backdropOpts = { litAt: 0 };
    ground(k, '#6aa860', { tile: 3 });
    street(k, { n: 2, z: -9, x: 0, spacing: 14, lit: 1 });
    const yh = house({ w: 5, d: 4.5, h: 3.2, wall: '#ffd84d', roof: '#c0504d', lit: 1 }); yh.position.set(0, 0, -4.2); k.add(yh, { col: 'yhouse' });
    const lampB = box(.3, .3, .3, '#fff2b0', { x: 1.3, y: 2.3, z: -1.85, r: .04, m: { emissive: '#ffe08a', ei: 2 } }); k.add(lampB, { col: 'plamp' });
    const pl = pointLight('#ffd98a', 0, 6); pl.position.set(1.3, 2.1, -1.4); k.light(pl);
    const gl = glow('#ffe08a', 1.4, 0); gl.position.set(1.3, 2.3, -1.6); k.add(gl);
    const june = k.person('june', { x: -.45, z: 2.6, face: PI });
    const boy = k.person('boy', { x: .45, z: 2.6, face: PI }); dino(boy);
    k.allow(june.id + ':arm*', boy.id + ':arm*');
    const tP = k.at('porch light');
    const ring = sparkle(k, 13); ring.position.set(0, 1.6, 2.4);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [1.7, 1.5, 5.4], look: [0, 1.4, 1.2], fov: 50 }, { t: 1, pos: [.4, 1.9, 8.0], look: [0, 1.7, -2], fov: 56 }]);
    return t => {
      june.set(k.T, merge({ armL: { fwd: .25, out: .16 } }, { face: { mouth: 'o', eyes: 'wide' } }));
      boy.set(k.T, merge({ armR: { fwd: .25, out: .26 } }, { face: { mouth: 'smile', eyes: 'open' } }));
      const on = t > tP; pl.intensity = on ? 5 : 0; gl.material.opacity = on ? .6 : 0;
      ring.update(t);
    };
  });

  // 14. His mom, standing at the window. I walked him all the way home.
  S.shot('His mom, standing', k => {
    k.palette(DUSK);
    ground(k, '#6aa860', { tile: 3 });
    street(k, { n: 2, z: -11, x: 0, spacing: 14, lit: 1 });
    // the yellow house front with a real window opening; mom inside a lit room
    const yh = group(k.world, 0, 0, -3);
    const Y = '#ffd84d';
    block(1.0, 3.4, .3, Y, { parent: yh, x: -2.5 }); block(3.4, 3.4, .3, Y, { parent: yh, x: 1.3 });
    block(1.6, 1.1, .3, Y, { parent: yh, x: -1.2 }); block(1.6, 1.0, .3, Y, { parent: yh, x: -1.2, y: 2.4 });
    block(6.2, .5, 3.4, '#c0504d', { parent: yh, y: 3.4, z: -1.6 });
    block(6, 3.4, .2, '#fff0c8', { parent: yh, z: -3.2 }); block(.2, 3.4, 3.2, '#ffe9b0', { parent: yh, x: -2.9, z: -1.6 }); block(.2, 3.4, 3.2, '#ffe9b0', { parent: yh, x: 2.9, z: -1.6 });
    block(5.8, .05, 3.1, '#b98a5a', { parent: yh, z: -1.6 });
    const dr = door({ color: '#c0504d', w: 1, h: 2.1 }); dr.position.set(1.3, 0, .16); yh.add(dr);
    yh.traverse(m => { if (m.isMesh) collider(m, 'yhouse', false); });
    const glass = box(1.6, 1.3, .02, '#ffe8b0', { x: -1.2, y: 1.75, z: -2.86, r: 0, m: { emissive: '#ffe0a0', ei: .4, opacity: .25 } }); glass.userData.fx = true; k.add(glass);
    const room = pointLight('#ffd890', 6, 6); room.position.set(-1.2, 2.3, -4.2); k.light(room);
    const mom = k.person('mom', { x: -1.2, z: -3.7, face: 0, floor: .05 });
    const lamp = box(.3, .3, .3, '#fff2b0', { x: 2.2, y: 2.4, z: -2.7, r: .04, m: { emissive: '#ffe08a', ei: 2 } }); k.add(lamp, { col: 'plamp' });
    const pl = pointLight('#ffd98a', 5, 6); pl.position.set(2.2, 2.2, -2.2); k.light(pl);
    const tW = k.at('I walked him');
    const june = k.person('june', { x: -.6, z: 3.0, face: PI });
    const boy = k.person('boy', { x: .3, z: 3.0, face: PI }); dino(boy);
    k.allow(june.id + ':arm*', boy.id + ':arm*');
    k.shadow(0, 0, 0, 12);
    // over the shoulder toward the lit window, then a cut to the front as they walk up
    k.cam([{ t: 0, pos: [.3, 2.4, 7.4], look: [-.9, 1.5, -3.2], fov: 46 }, { t: (tW - .3) / k.dur, pos: [.2, 2.35, 7.0], look: [-.9, 1.5, -3.2], fov: 45 },
      { t: (tW - .28) / k.dur, pos: [-1.4, 1.3, -1.6], look: [.3, 1.1, 2.2], fov: 50 }, { t: 1, pos: [-1.6, 1.4, -2.0], look: [.3, 1.1, 1.6], fov: 50 }]);
    return t => {
      mom.set(k.T, merge({ armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { yaw: Math.sin(t) * .15 }, face: { mouth: 'frown', brows: 'sad' } }));
      const u = clamp((t - tW + .3) / (k.dur - tW + .3));
      const z = lerp(3.0, 1.0, u);
      june.root.position.z = z; boy.root.position.z = z;
      const ph = k.T * 6, wk = t > tW - .3 ? 1 : 0;
      june.set(k.T, merge(pose.walk(ph, .35 * wk), { armR: { fwd: .25, out: .16 } }, { face: { mouth: 'smile' } }));
      boy.set(k.T, merge(pose.walk(ph + PI, .3 * wk), { armL: { fwd: .25, out: .26 } }, { face: { mouth: 'smile' } }));
    };
  });

  // 15. And when she opened the door, she cried, and then she hugged me, too.
  S.shot('And when she opened', k => {
    k.palette(DUSK);
    ground(k, '#6aa860', { tile: 3 });
    street(k, { n: 2, z: -10, x: 0, spacing: 14, lit: 1 });
    const yh = house({ w: 5, d: 4.5, h: 3.2, wall: '#ffd84d', roof: '#c0504d', lit: 1 }); yh.position.set(0, 0, -4.4); k.add(yh, { col: 'yhouse' });
    const pl = pointLight('#ffd98a', 5, 7); pl.position.set(0, 2.4, -1.2); k.light(pl);
    const mom = k.person('mom', { x: 0, z: -1.5, face: 0 });
    const boy = k.person('boy', { x: 0, z: -.85, face: PI }); dino(boy);
    const june = k.person('june', { x: 1.15, z: -.85, face: .25 });
    const tC = k.at('she cried'), tH = k.at('hugged me');
    const tears = [-1, 1].map(s2 => { const b = burst({ n: 8, colors: ['#9fd8ff'], speed: .4, gravity: 3, life: .7, size: .04, seed: 20 + s2 }); k.add(b); return b; });
    const hearts = [0, 1].map(i => label(k, '♥', '#ff6b9a', -.3 + i * .6, 2.4, -1.0, .3));
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [2.4, 1.5, 1.6], look: [.1, 1.2, -1.1], fov: 50 }, { t: 1, pos: [2.0, 1.4, 1.1], look: [.1, 1.1, -1.1], fov: 48 }]);
    return t => {
      const hugB = ease.inOut(span(t, tC - .4, tC + .2)), hugJ = ease.inOut(span(t, tH, tH + .4));
      mom.set(k.T, merge({ armL: { fwd: .85 * hugB - .35 * hugJ, out: .3 * hugB + .6 * hugJ }, armR: { fwd: .85 * hugB, out: .3 * hugB } }, { torso: { lean: .08 * hugB }, face: t > tC ? { mouth: 'grin', eyes: 'closed', brows: 'sad' } : { mouth: 'o', eyes: 'wide' } }));
      boy.set(k.T, merge({ armL: { fwd: .9 * hugB, out: .35 }, armR: { fwd: .9 * hugB, out: .35 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      june.set(k.T, merge({ armL: { fwd: .5 * hugJ, out: .1 } }, { face: { mouth: 'grin', eyes: t > tH ? 'happy' : 'open' } }));
      mom.root.updateMatrixWorld(true); const v = new THREE.Vector3(); mom.limbs.head.p.getWorldPosition(v);
      tears.forEach((b, i) => { b.position.set(v.x + (i ? .14 : -.14), v.y + .2, v.z + .28); b.update((t - tC) % .7); b.visible = t > tC; });
      hearts.forEach((h, i) => { pop(h, t, tH + i * .2); });
    };
  });

  // 16. That's the most important thing I've ever returned.
  S.shot("That's the most important", k => {
    k.palette(DUSK);
    ground(k, '#6aa860', { tile: 3 });
    street(k, { n: 3, z: -10, spacing: 9, lit: 1 });
    const yh = house({ w: 5, d: 4.5, h: 3.2, wall: '#ffd84d', roof: '#c0504d', lit: 1 }); yh.position.set(-1.2, 0, -4.8); k.add(yh, { col: 'yhouse' });
    const june = k.person('june', { x: .6, z: .4, face: .2 });
    const stamp = label(k, 'RETURNED', '#5fd068', .5, 2.25, .2, .2); stamp.rotation.z = .12;
    const pl = pointLight('#ffd98a', 3, 7); pl.position.set(-1, 2.4, -1.8); k.light(pl);
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [1.4, 1.4, 4.0], look: [.4, 1.3, -.6], fov: 52 }, { pos: [1.2, 1.4, 3.2], look: [.5, 1.3, -.4], fov: 50 }]);
    return t => {
      june.set(k.T, merge({ armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { pitch: -.1 }, face: { mouth: 'smile', eyes: 'happy', brows: 'up' } }));
      pop(stamp, t, .6);
    };
  });

  // 17. The next Tuesday, his dad fell out of the sky. He said he wasn't lost. He just didn't want to ask for directions.
  S.shot('The next Tuesday', k => {
    k.palette(NOON);
    town(k);
    const rain = lostRain(k, { n: 24, area: [14, 5], z: -6.5, seed: 17 });
    const p1 = pile(k, 0, -2.2, 1.1, 51, 'pileA');
    const dad = k.person('dad', { x: 0, z: -2.2, face: .25, floor: p1.top });
    const mp = map(); const hm = holdFx(k, dad, mp, { dy: -.05 });
    const june = k.person('june', { x: 1.1, z: .4, face: -.6 });
    const tF = k.at('fell out'), tL = k.at("wasn't lost"), tD = k.at('directions');
    const dust = burst({ n: 30, colors: ['#d6c4a8', '#ffffff'], speed: 2, gravity: 4, life: .8, size: .08, seed: 19 }); dust.position.set(0, p1.top, -2.2); k.add(dust);
    const tLand = tF + .7;
    k.shake(tLand, .4, .08);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [1.6, 1.4, 4.6], look: [0, 3.6, -2.0], fov: 56 }, { t: (tLand + .2) / k.dur, pos: [1.6, 1.8, 4.2], look: [.2, 1.6, -1.4], fov: 54 }, { t: (tL - .3) / k.dur, pos: [1.6, 1.8, 4.0], look: [.2, 1.6, -1.4], fov: 54 },
      { t: (tL - .28) / k.dur, pos: [-.6, 1.7, 3.6], look: [.8, 1.5, -.6], fov: 56 }, { t: 1, pos: [-.5, 1.7, 3.3], look: [.8, 1.5, -.6], fov: 54 }]);
    return t => {
      rain(k.T);
      const fall = clamp((t - tF) / .7);
      dad.set(k.T, merge(pose.sit(), t > tL ? { armR: { fwd: 1.3, out: .05 }, armL: { fwd: .6 } } : { armL: { out: 1.2 }, armR: { out: 1.2 } }, { y: (1 - ease.in(fall)) * 8, face: t > tL ? { mouth: 'smile', brows: 'up', eyes: 'open' } : { mouth: 'o', eyes: 'wide' } }));
      hm(); mp.rotation.set(-.2, PI + .25, PI); mp.visible = t > tL;
      dust.update(t - tLand);
      june.set(k.T, merge(t > tD ? pose.shrug() : {}, { face: t > tD ? { mouth: 'flat', eyes: 'squint', brows: 'down' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then last Tuesday', mood: 'mystery' }, { at: 'But I just held', mood: 'sweet' }, { at: 'The next Tuesday', mood: 'comedy' }]);
  S.sfx('whoosh', 'rains socks', { gain: .5 });
  S.sfx('pop', 'Socks'); S.sfx('ding', 'Keys', { gain: .5 }); S.sfx('paper', 'Homework');
  S.sfx('pop', 'umbrellas', { gain: .5 }); S.sfx('knock', 'helmet', { gain: .5 });
  S.sfx('swoosh', 'sweep it', { gain: .4 }); S.sfx('chime', 'got a gift');
  S.sfx('chime2', 'who lost it', { gain: .5 });
  S.sfx('chime', 'named Greg', { gain: .5 }); S.sfx('aww', 'since March', { gain: .4 });
  S.sfx('aww', 'needs help', { gain: .4 });
  S.sfx('paper', 'send it all'); S.sfx('clunk', 'one box', { gain: .6 });
  S.sfx('tada', 'nine thousand', { gain: .4 });
  S.sfx('whoosh', 'something big'); S.sfx('clunk', 'landed'); S.sfx('rumble', 'landed', { gain: .5 });
  S.sfx('gasp', 'backed away');
  S.sfx('chime', 'he took it', { gain: .6 });
  S.sfx('chime2', 'saw it all');
  S.sfx('door', 'opened the door'); S.sfx('aww', 'hugged me', { gain: .5 });
  S.sfx('whoosh', 'fell out'); S.sfx('clunk', 'of the sky', { at: .5 });
  S.sfx('slidedown', 'directions', { gain: .5 });
}
