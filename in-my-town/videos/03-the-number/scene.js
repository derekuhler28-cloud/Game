// 03 The Number — Leo is the only zero in the history of town (the numbers count lies).
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, building, tree, text3D,
    glow, burst, room, crowd, street, sign, pointLight, fence, streetlight, townsperson, crib, desk, chair, car, podium, stagePlatform,
    bunting, bookStack, table, collider, rng, road, flagpole } = L;

  const DAY = { top: '#5ab8ff', mid: '#c9ecff', bot: '#fff3da', sun: { color: '#fff1d8', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d2ecff', 35, 170] };
  const INDOOR = { top: '#fff7ea', mid: '#fdf1e2', bot: '#fdf1e2', sun: { color: '#fff3e0', i: 1.7, dir: [.35, 1, .9] }, hemi: { sky: '#ffffff', ground: '#c9b398', i: .95 }, fog: ['#fdf1e2', 40, 120], fill: .3, exposure: .95 };
  S.palette = DAY;

  // ---------- cast ----------
  const LEO = S.cast('leo', { age: 'kid', skin: '#f2c6a0', hair: { style: 'curly', color: '#d9542b' }, top: { type: 'overalls', color: '#3f7be0', shirt: '#ffe66b' }, pants: '#3f7be0', shoes: '#f4f4f4', speaker: 'leo', talk: false });
  const LEO_JUDGE = { ...LEO, name: 'leojudge', top: { type: 'robe', color: '#1b1b22' } };
  const LEO_HORSE = { ...LEO, name: 'leohorse', top: { type: 'horse', color: '#ff8a1f' } };
  const MAYOR = S.cast('mayor', { age: 'big', skin: '#f0c09a', hair: { style: 'balding', color: '#8a8a8a', mustache: '#6a6a6a' }, hat: 'tophat', hatColor: '#222230', top: { type: 'suit', color: '#2b3550', tie: '#d63a3a' }, pants: '#2b3550', shoes: '#1a1a1a', speaker: 'mayor' });
  const TEACHER = S.cast('teacher', { age: 'adult', skin: '#c98d63', hair: { style: 'bun', color: '#3a2a1e' }, top: { type: 'sweater', color: '#9b6bd6' }, pants: '#3b3b46' });
  const CARGUY = S.cast('carguy', { age: 'adult', skin: '#eab48c', hair: { style: 'spiky', color: '#e8d08a' }, top: { type: 'jacket', color: '#ff4fa3' }, pants: '#ffffff', shoes: '#ffffff' });
  const GRANDMA = S.cast('grandma', { age: 'adult', skin: '#f0c9a8', hair: { style: 'bun', color: '#e2e2e2' }, top: { type: 'sweater', color: '#7fbf7f' }, pants: '#6d6d78' });
  const CYAN = '#3fe0ff', GOLD = '#ffc81e', RED = '#ff3b3b', ZERO = '#ffffff';

  // ---------- floating number over a head ----------
  // strs: one string or a list (show(i) swaps between them); always floats a little above the head and its hat
  const tag = (k, p, strs, o = {}) => {
    strs = Array.isArray(strs) ? strs : [strs];
    const g = group(k.world, 0, 0, 0);
    const size = o.size ?? .2;
    const items = strs.map(s => {
      const t = text3D(s, size, o.color ?? CYAN, { ei: .45 });
      const w = t.userData.width + size * .9;
      const plate = box(w, size * 1.55, size * .2, '#1b2142', { y: size * .5, z: -size * .2, r: size * .3, m: { opacity: .82, rough: .6 }, cast: false });
      t.add(plate);
      g.add(t); t.traverse(m => { if (m.isMesh) collider(m, p.id + ':num', true); });
      return t;
    });
    const gl = glow(o.color ?? CYAN, size * 5, .18); gl.position.y = size * .5; g.add(gl);
    let cur = 0, popT = -9;
    g.show = (i, since = -9) => { cur = i; popT = since; };
    g.setColor = c => items.forEach(t => { const m = t.userData.mesh; m.material = mat(c, { emissive: c, ei: .45, rough: .35 }); });
    g.update = (t = 0) => {
      p.root.updateMatrixWorld(true);
      const head = p.limbs.head; let top = -1e9; const v = new THREE.Vector3(); let cx = 0, cz = 0;
      for (const c of head.corners) { v.copy(c).applyMatrix4(head.p.matrixWorld); top = Math.max(top, v.y); cx += v.x / 8; cz += v.z / 8; }
      g.position.set(cx, top + (o.gap ?? .2) + Math.sin(t * 2 + p.id.length) * .02, cz);
      g.rotation.y = o.face ?? 0;
      items.forEach((it, j) => { it.visible = j === cur; });
      const u = ease.back(clamp((t - popT) / .3));
      items[cur].scale.setScalar(Math.max(.05, u));
    };
    g.update(0);
    return g;
  };
  // numbers for random townsfolk
  const folkNum = seed => { const R = rng(seed); return String(Math.floor(R.range(3, 900))); };
  const sweat = (k, p) => {
    const drops = [];
    for (let i = 0; i < 4; i++) { const d = box(.05, .08, .05, '#8fd8ff', { m: { emissive: '#6fc8ff', ei: .4, opacity: .85 }, cast: false }); d.userData.fx = true; k.add(d); drops.push(d); }
    return (t, amt = 1) => {
      p.root.updateMatrixWorld(true);
      const head = p.limbs.head; const v = new THREE.Vector3(); let top = -1e9, minx = 1e9, maxx = -1e9, cz = 0;
      for (const c of head.corners) { v.copy(c).applyMatrix4(head.p.matrixWorld); top = Math.max(top, v.y); minx = Math.min(minx, v.x); maxx = Math.max(maxx, v.x); cz = Math.max(cz, v.z); }
      drops.forEach((d, i) => { const ph = (t * 1.3 + i * .25) % 1; d.visible = amt > i / 4; d.position.set(i % 2 ? maxx + .04 : minx - .04, top - .15 - ph * .5, cz - .1); });
    };
  };
  const plaza = k => {
    ground(k, '#9fd486', { tile: 3 });
    const pv = block(30, .02, 14, '#e8dcc4', { z: -2, r: 0 }); k.add(pv);
    street(k, { n: 4, z: -12, seed: 31, spacing: 8 });
  };
  const speechStage = (k, z = -3) => {
    const st = stagePlatform(8, 4, .8, '#b0603c'); st.position.set(0, 0, z); k.add(st, { col: 'stage' });
    const pd = podium('#2f4f8f', { seal: true }); pd.scale.y = .72; pd.position.set(0, .84, z + 1.1); k.add(pd, { col: 'podium' });
    const bn = bunting(8); bn.position.set(0, 3.6, z - 1.8); k.add(bn);
    for (const s of [-1, 1]) { const f = flagpole(4.2, s > 0 ? '#3f7be0' : '#e94b3c'); f.position.set(s * 3.6, .8, z - 1.5); k.add(f, { col: 'flag' + s }); }
    const ban = sign('TOWN SPEECH', 4, .8, '#ffffff', '#d63a3a', { border: '#3f7be0' }); ban.position.set(0, 4.4, z - 1.85); k.add(ban);
    return { top: .8, z };
  };

  // ================= SHOTS =================

  // 0. In my town, everyone has a number floating over their head.
  S.shot('In my town', k => {
    k.palette(DAY);
    plaza(k);
    const folk = crowd(k, 9, { x: [-5, 5], z: [-5, 0], gap: 1.9, seed: 3, avoid: [[0, .5, 1.6]] });
    const leo = k.person('leo', { x: 0, z: 1.2 });
    const tags = folk.map(p => tag(k, p, folkNum(p.seed + 3)));
    const lt = tag(k, leo, '0', { color: ZERO });
    k.shadow(0, 0, -2, 12);
    k.cam([{ pos: [0, 4.5, 9], look: [0, 2, -2], fov: 50 }, { pos: [0, 2.4, 5.5], look: [0, 1.8, 0], fov: 46 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, { head: { yaw: Math.sin(k.T * .6 + i) * .3 }, face: { mouth: 'smile' } }));
      leo.set(k.T, { head: { pitch: -.25 }, face: { mouth: 'smile', look: [0, 1] } });
      tags.forEach(g => g.update(t)); lt.update(t);
    };
  });

  // 1. You're born with zero, and it goes up your whole life. Nobody knows what it counts.
  S.shot("You're born", k => {
    k.palette(DAY);
    ground(k, '#9fd486', { tile: 3 });
    street(k, { n: 3, z: -9, seed: 33 });
    const c = crib(); c.position.set(-2.2, 0, -1); k.add(c, { col: 'crib' });
    const baby = k.person({ ...townsperson(301, { age: 'baby' }), name: 'baby' }, { x: -2.2, z: -1, floor: .851 });
    const kid = k.person(townsperson(302, { age: 'kid' }), { x: -.9, z: -1 });
    const adult = k.person(townsperson(303, { age: 'adult' }), { x: 1, z: -1 });
    const old = k.person(townsperson(304, { age: 'adult', spec: { hair: { style: 'balding', color: '#e0e0e0' } } }), { x: 3.0, z: -1 });
    const tb = tag(k, baby, '0', { color: ZERO });
    const leo1 = k.person('leo', { x: -1.25, z: -.1, face: -.6 });
    const tk = tag(k, kid, ['12', '19', '27']), ta = tag(k, adult, ['340', '355', '371']), to = tag(k, old, ['2,816', '2,830', '2,851']);
    const tN = k.at('Nobody knows');
    const q = text3D('?', .7, GOLD, { ei: 1 }); q.position.set(0, 3.4, -1.6); k.add(q); q.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-2.3, 1.6, 2.6], look: [-1.6, 1.2, -1], fov: 46 }, { t: .45, pos: [.2, 2.3, 6.2], look: [-.2, 1.6, -1], fov: 54 }, { t: 1, pos: [.4, 2.6, 7.2], look: [-.2, 2, -1], fov: 54 }]);
    return t => {
      leo1.set(k.T, { head: { yaw: -.3 }, face: { mouth: 'smile', eyes: 'happy' } });
      baby.set(k.T, merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      const step = Math.min(2, Math.floor(t / .9));
      const idx = t < tN ? step : 2, since = idx === 2 ? Math.min(1.8, tN) : idx * .9;
      [tk, ta, to].forEach(g => { g.show(idx, idx ? since : -9); g.update(t); }); tb.update(t);
      const shrug = t > tN;
      [kid, adult, old].forEach((p, i) => p.set(k.T, merge(shrug ? pose.shrug() : {}, { head: { pitch: shrug ? -.2 : 0 }, face: shrug ? { mouth: 'flat', brows: 'up' } : { mouth: 'smile' } })));
      q.visible = shrug; q.scale.setScalar(Math.max(.01, ease.back(clamp((t - tN) / .3)))); q.rotation.y = Math.sin(t * 2) * .3;
    };
  });

  // 2. The mayor says it's how important you are. His is nine thousand and two.
  S.shot('The mayor says', k => {
    k.palette(DAY);
    plaza(k);
    const sp = speechStage(k, -2);
    const m = k.person('mayor', { x: 0, z: -1.6, face: 0, floor: .84 });
    m.talkEnabled = false;
    const tm = tag(k, m, '9,002', { color: GOLD, size: .34, gap: .25 });
    const tH = k.at('His is');
    const leo2 = k.person('leo', { x: .35, z: 1.8, face: PI + .2 });
    const sp2 = burst({ n: 30, colors: ['#fff3b0', GOLD], glow: true, speed: 2, life: 2, seed: 3 }); k.add(sp2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [0, 2.9, 6.8], look: [0, 2.6, -1.5], fov: 46 }, { t: 1, pos: [0, 2.4, 5.6], look: [0, 2.9, -1.5], fov: 46 }]);
    return t => {
      leo2.set(k.T, { head: { pitch: -.25 }, face: { mouth: 'flat', brows: 'up' } });
      m.set(k.T, merge(t > tH ? { armL: { out: .3, fwd: 1.2 }, armR: { out: .3, fwd: 1.2 } } : pose.wave(k.T, 'R', 5), { torso: { lean: t > tH ? -.08 : 0 }, face: { mouth: 'grin', eyes: t > tH ? 'happy' : 'open' } }));
      tm.update(t);
      sp2.position.copy(tm.position); sp2.update(t - tH);
    };
  });

  // 3. My teacher is at four hundred. The guy who sells used cars is at a million.
  S.shot('My teacher', k => {
    k.palette(DAY);
    ground(k, '#9fd486', { tile: 3 });
    const sch = building({ w: 8, d: 5, h: 5, color: '#ffe0a0', sign: 'SCHOOL', signFg: '#3f7be0' }); sch.position.set(-4, 0, -6); k.add(sch, { col: 'school' });
    const te = k.person('teacher', { x: -3.2, z: -2, face: .3 });
    const leoA = k.person('leo', { x: -2.15, z: -.85, face: -.5 }), leoB = k.person('leo', { x: 4.5, z: -.9, face: .3 });
    const tt = tag(k, te, '400', { size: .3 });
    // used car lot next door
    k.add(block(9, .02, 7, '#9a9aa6', { x: 5.5, z: -4, r: 0 }));
    [['#e94b3c', 3.6, -6], ['#3fa7ff', 7.6, -6.2], ['#ffd23f', 8.4, -2.6]].forEach(([c, x, z], i) => { const cc = car(c); cc.position.set(x, 0, z); cc.rotation.y = .3 * (i % 2 ? -1 : 1); k.add(cc, { col: 'car' + i }); });
    const bn = bunting(8); bn.position.set(5.5, 3.2, -7.6); k.add(bn);
    const sg = sign('USED CARS', 3.4, .8, '#ff4fa3', '#ffffff', { border: '#ffd23f' }); sg.position.set(5.5, 4.2, -8.2); k.add(sg);
    k.add(block(.15, 4, .15, '#888', { x: 4, z: -8.3 }), { col: 'post' }); k.add(block(.15, 4, .15, '#888', { x: 7, z: -8.3 }), { col: 'post' });
    const cg = k.person('carguy', { x: 5.2, z: -2.2, face: -.2 });
    const tg = tag(k, cg, '1,000,000', { size: .3, color: '#7fff8f' });
    const tG = k.at('The guy who'), tA = k.at('a million');
    const coins = burst({ n: 40, colors: ['#ffd23f', '#ffe9a0'], speed: 3, gravity: -4, life: 2, seed: 7 }); k.add(coins);
    k.shadow(1, 0, -3, 14);
    k.cam([{ t: 0, pos: [-2.4, 1.9, 2.8], look: [-2.75, 1.8, -2], fov: 46 }, { t: (tG - .1) / k.dur, pos: [-2.2, 1.9, 2.8], look: [-2.6, 1.8, -2], fov: 46 }, { t: (tG + .6) / k.dur, pos: [4.6, 2.2, 3.0], look: [5.2, 2.2, -2.2], fov: 46 }, { t: 1, pos: [4.8, 2.5, 3.6], look: [5.2, 2.5, -2.2], fov: 46 }]);
    return t => {
      leoA.root.visible = t < tG + .25; leoB.root.visible = t >= tG + .25;
      leoA.set(k.T, { head: { yaw: -.2 }, face: { mouth: 'smile' } }); leoB.set(k.T, { head: { yaw: .5 }, face: { mouth: t > tA ? 'o' : 'smile', brows: 'up' } });
      te.set(k.T, merge(pose.point('L', .5), { head: { yaw: -.3 }, face: { mouth: 'smile' } }));
      cg.set(k.T, merge({ armL: { out: 1.2, fwd: .6 }, armR: { out: 1.2, fwd: .6 } }, { face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
      tt.update(t); tg.update(t);
      coins.position.copy(tg.position); coins.update(t - tA);
    };
  });

  // 5. And me? I'm eleven years old, and I'm still at zero. I'm the only zero in the history of my town.
  S.shot('And me?', k => {
    k.palette(DAY);
    plaza(k);
    const folk = crowd(k, 8, { x: [-5, 5], z: [-6, -2.5], gap: 1.9, seed: 5 });
    const tags = folk.map(p => tag(k, p, folkNum(p.seed + 50)));
    const leo = k.person('leo', { x: 0, z: 0 });
    const lt = tag(k, leo, '0', { color: ZERO, size: .32 });
    const spot = glow('#ffffff', 2.4, .3); spot.position.set(0, .05, .1); spot.rotation.x = -PI / 2; k.add(spot);
    const tO = k.at('the only zero');
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.5, 3], look: [0, 1.4, 0], fov: 44 }, { t: tO / k.dur, pos: [0, 1.6, 3.6], look: [0, 1.5, 0], fov: 44 }, { t: 1, pos: [0, 5, 9], look: [0, 1.4, -1.5], fov: 50 }]);
    return t => {
      leo.set(k.T, merge(t < tO ? pose.shrug() : {}, { face: t < tO ? { mouth: 'flat', brows: 'up' } : { mouth: 'frown', brows: 'sad' } }));
      folk.forEach(p => p.set(k.T, { face: { mouth: 'smile' } }));
      lt.update(t); tags.forEach(g => g.update(t));
    };
  });

  // 6. Kids called me Nothing. The mayor wouldn't even shake my hand.
  S.shot('Kids called me', k => {
    k.palette(DAY);
    ground(k, '#9fd486', { tile: 3 });
    street(k, { n: 3, z: -9, seed: 36 });
    const leo = k.person('leo', { x: 0, z: 0, face: 0 });
    const lt = tag(k, leo, '0', { color: ZERO });
    const kids = [[-2, -.6, .9], [-2.4, .9, 1.3], [2.3, -.4, -1]].map(([x, z, f], i) => k.person(townsperson(360 + i, { age: 'kid' }), { x, z, face: f }));
    const kt = kids.map((p, i) => tag(k, p, ['14', '33', '21'][i]));
    const nothing = sign('NOTHING!', 1.8, .5, '#ffffff', '#d63a3a'); nothing.position.set(-2.2, 2.6, 0); k.add(nothing); nothing.traverse(m => m.userData.fx = true);
    const mayor = k.person('mayor', { x: 4, z: 1.2, face: -PI / 2 });
    mayor.talkEnabled = false;
    const mt = tag(k, mayor, '9,002', { color: GOLD, size: .26 });
    const tM = k.at('The mayor');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.8, 1.8, 6], look: [-.8, 1.2, 0], fov: 46 }, { t: tM / k.dur, pos: [-.4, 1.8, 6], look: [-.4, 1.2, 0], fov: 46 }, { t: 1, pos: [1.8, 1.7, 5], look: [.8, 1.3, .3], fov: 44 }]);
    return t => {
      const mt0 = tM - .4;
      kids.forEach((p, i) => p.set(k.T, merge(i < 2 ? pose.point('R', .1) : pose.point('L', .1), { torso: { lean: Math.abs(Math.sin(k.T * 9 + i)) * .1 }, face: { mouth: 'grin', eyes: 'happy' } })));
      nothing.visible = t < tM; nothing.scale.setScalar(Math.max(.01, ease.back(clamp(t / .3))));
      const w = walkPath(mayor, [[4.2, 1.4], [-4.5, 1.6]], t, mt0, k.dur + 2.5, { turn: true });
      mayor.set(k.T, merge(pose.walk(w.phase, .4), { head: { yaw: t > tM + .3 ? -.7 : 0, pitch: -.15 }, face: { mouth: 'flat', eyes: 'squint', brows: 'neutral' } }));
      const reach = t > tM ? span(t, tM, tM + .4) : 0;
      leo.root.rotation.y = lerp(0, .8, reach);
      leo.set(k.T, merge(reach > 0 ? { armL: { fwd: 1.45 * reach, out: .05 } } : {}, { face: reach > 0 ? { mouth: 'smile', brows: 'up' } : { mouth: 'frown', brows: 'sad' } }));
      [lt, mt, ...kt].forEach(g => g.update(t));
    };
  });

  // 7. Then one day, the mayor gave a big speech. He said,
  S.shot('Then one day', k => {
    k.palette(DAY);
    plaza(k);
    const sp = speechStage(k, -3);
    const m = k.person('mayor', { x: 0, z: -2.6, face: 0, floor: .84 });
    const mt = tag(k, m, '9,002', { color: GOLD, size: .3 });
    const folk = crowd(k, 14, { x: [-5, 5], z: [1, 6], gap: 1.5, seed: 7, face: PI, avoid: [[-1.0, 5.0, 1.2]] });
    const tags = folk.map(p => tag(k, p, folkNum(p.seed + 70), { face: PI }));
    const leo = k.person('leo', { x: -1.0, z: 5.0, face: PI });
    const lt = tag(k, leo, '0', { color: ZERO, face: PI });
    k.shadow(0, 0, 0, 14);
    k.cam([{ pos: [-4, 4.8, 11.5], look: [0, 2, -2], fov: 50 }, { pos: [-2.6, 4.4, 10], look: [0, 2.2, -2.5], fov: 48 }]);
    return t => {
      m.set(k.T, merge(pose.wave(k.T, 'R', 4), { face: { mouth: 'grin' } }));
      folk.forEach(p => p.set(k.T, merge(p.seed % 3 === 0 ? pose.cheer(k.T + p.seed) : {}, { face: { mouth: 'smile' } })));
      leo.set(k.T, { face: { mouth: 'flat' } });
      [mt, lt, ...tags].forEach(g => g.update(t));
    };
  });

  // 8. I have never stolen a single dollar from this town.
  S.shot('I have never', k => {
    k.palette(DAY);
    plaza(k);
    speechStage(k, -3);
    const m = k.person('mayor', { x: 0, z: -2.6, face: 0, floor: .84 });
    const mt = tag(k, m, '9,002', { color: GOLD, size: .3 });
    const leo = k.person('leo', { x: -1.0, z: .6, face: PI + .3 });
    const lt = { update() {} };
    k.shadow(0, 0, -2, 8);
    k.cam([{ pos: [-.9, 1.5, 3.2], look: [-.15, 2.3, -2.6], fov: 50 }, { pos: [-.7, 1.6, 2.7], look: [-.15, 2.4, -2.6], fov: 50 }]);
    return t => {
      leo.set(k.T, { head: { pitch: -.3 }, face: { mouth: 'flat', eyes: 'squint' } }); lt.update(t);
      m.set(k.T, merge({ armR: { out: .35, fwd: 1.5 + Math.sin(k.T * 4) * .15 }, armL: { fwd: .5, out: .2 } }, { torso: { lean: -.05 }, face: { mouth: 'smile', brows: 'up', eyes: 'happy' } }));
      mt.update(t);
    };
  });

  // 9. And his number went up. Nine thousand and three. / He said, that's just a coincidence. Nine thousand and four.
  const sweatShot = (late) => k => {
    k.palette(DAY);
    plaza(k);
    speechStage(k, -3);
    const m = k.person('mayor', { x: 0, z: -2.6, face: 0, floor: .84 });
    const mt = tag(k, m, ['9,002', '9,003', '9,004'], { color: GOLD, size: .34 });
    const sw = sweat(k, m);
    const leo = k.person('leo', { x: late ? -1.15 : -.8, z: .5, face: PI + .25 });
    const lt = { update() {} };
    const g = ph => S.timeOf(ph, 0) - k.t0;
    const t3 = g('Nine thousand and three') - .25, t4 = g('Nine thousand and four') - .25, tC = g("that's just");
    k.shadow(0, 0, -2, 8);
    if (!late) k.cam([{ pos: [-.6, 1.7, 3.6], look: [-.15, 2.9, -2.6], fov: 54 }, { pos: [-.55, 1.75, 3.3], look: [-.15, 3.0, -2.6], fov: 54 }]);
    else k.cam([{ pos: [-1.4, 1.7, 3.4], look: [-.2, 2.9, -2.6], fov: 54 }, { pos: [-1.1, 1.75, 3.0], look: [-.2, 2.9, -2.6], fov: 54 }]);
    k.shake(t3, .3, .05); k.shake(t4, .3, .07);
    return t => {
      mt.show(t >= t4 ? 2 : t >= t3 ? 1 : 0, t >= t4 ? t4 : t >= t3 ? t3 : -9);
      const nerv = span(t, t3, t3 + .5);
      m.set(k.T, merge(t > tC && t < t4 ? { armR: { out: .4, fwd: 1.3 }, armL: { out: .4, fwd: 1.3 } } : { armL: { out: .3, fwd: .4 + .3 * Math.sin(k.T * 8) * nerv }, armR: { out: .3, fwd: .4 } }, { head: { pitch: -.25 * nerv * (t < tC ? 1 : .3) }, face: { mouth: t > t4 ? 'wobbly' : t > tC ? 'smile' : nerv > .3 ? 'o' : 'smile', brows: nerv > .3 ? 'worried' : 'neutral', eyes: t > t4 ? 'wide' : 'open', look: [0, t < tC ? 1 : 0] } }));
      mt.update(t); lt.update(t);
      leo.set(k.T, { head: { pitch: -.3 }, face: { mouth: t > t4 ? 'grin' : 'flat', eyes: t > t3 ? 'squint' : 'open', brows: t > t3 ? 'down' : 'neutral' } });
      sw(k.T, nerv + span(t, t4, t4 + .5));
    };
  };
  S.shot('And his number', sweatShot(false));
  S.shot('He said', sweatShot(true));

  // 10. The whole crowd went quiet. And I finally got it.
  S.shot('The whole crowd', k => {
    k.palette({ ...DAY, top: '#7aa6cc', exposure: .9 });
    plaza(k);
    const folk = crowd(k, 14, { x: [-5, 5], z: [-3, 2], gap: 1.5, seed: 10, face: PI, avoid: [[.3, 2.6, 1.2]] });
    const tags = folk.map(p => tag(k, p, folkNum(p.seed + 100), { face: PI }));
    const leo = k.person('leo', { x: .3, z: 2.8, face: PI });
    const lt = tag(k, leo, '0', { color: ZERO });
    const bulb = group(k.world, 0, 0, 0);
    box(.24, .3, .24, '#fff4a0', { parent: bulb, m: { emissive: '#ffe14a', ei: 1.8 }, cast: false });
    box(.14, .1, .14, '#999', { parent: bulb, y: -.2, cast: false });
    bulb.traverse(m => m.userData.fx = true);
    const bg = glow('#ffe14a', 1.4, .6); bulb.add(bg);
    const tG = k.at('And I finally');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [4.5, 4.8, -8], look: [0, 1.2, 1], fov: 50 }, { t: tG / k.dur, pos: [3.5, 4.2, -7], look: [.3, 1.3, 2], fov: 48 }, { t: 1, pos: [.8, 1.7, 6.2], look: [.3, 1.5, 2.8], fov: 42 }]);
    return t => {
      folk.forEach(p => p.set(k.T, { face: { mouth: 'flat', brows: 'up', eyes: 'open' }, still: true }));
      const g = t > tG;
      leo.root.rotation.y = g ? 0 : PI;
      leo.set(k.T, { head: { pitch: g ? -.15 : 0 }, face: g ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat' } });
      lt.update(t); tags.forEach(x => x.update(t));
      bulb.visible = g; bulb.position.set(lt.position.x + .5, lt.position.y + .1, lt.position.z); bulb.scale.setScalar(Math.max(.01, ease.back(clamp((t - tG) / .3))));
    };
  });

  // 11. The numbers don't count how important you are. They count your lies.
  S.shot("The numbers don't", k => {
    k.palette(DAY);
    plaza(k);
    const folk = crowd(k, 9, { x: [-4.5, 4.5], z: [-3, 0], gap: 1.7, seed: 11 });
    const vals = ['55', '312', '78', '1,204', '9', '486', '61', '233', '19'];
    const tags = folk.map((p, i) => tag(k, p, vals[i % vals.length]));
    const leo = k.person('leo', { x: 0, z: 1.8 });
    const lt = tag(k, leo, '0', { color: ZERO });
    const lies = sign('= LIES', 2.6, .8, RED, '#ffffff', { border: '#ffffff' }); lies.position.set(0, 4.3, -2); k.add(lies); lies.traverse(m => m.userData.fx = true);
    const tL = k.at('They count');
    let red = false;
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [0, 2.6, 7.6], look: [0, 2.2, -1], fov: 48 }, { pos: [0, 2.8, 6.8], look: [0, 2.6, -1], fov: 48 }]);
    return t => {
      if (t > tL && !red) { red = true; tags.forEach(g => g.setColor(RED)); }
      if (t <= tL && red) { red = false; tags.forEach(g => g.setColor(CYAN)); }
      lies.visible = t > tL; lies.scale.setScalar(Math.max(.01, ease.back(clamp((t - tL) / .35))));
      folk.forEach(p => p.set(k.T, merge(t > tL ? { armL: { fwd: .9, out: .3 }, armR: { fwd: .9, out: .3 } } : {}, { face: t > tL ? { mouth: 'o', eyes: 'wide', brows: 'worried' } : { mouth: 'smile' } })));
      leo.set(k.T, merge(t > tL ? pose.point('R', .9) : {}, { face: { mouth: t > tL ? 'grin' : 'smile', eyes: 'open', brows: 'up' } }));
      lt.update(t); tags.forEach(g => g.update(t));
    };
  });

  // 12. So everybody slowly turned around and looked at me. The only zero in town.
  S.shot('So everybody', k => {
    k.palette(DAY);
    plaza(k);
    const folk = crowd(k, 16, { x: [-5.5, 5.5], z: [-5, 0], gap: 1.55, seed: 12, face: PI });
    const tags = folk.map(p => tag(k, p, folkNum(p.seed + 120), { color: RED }));
    const leo = k.person('leo', { x: 0, z: 2.2, face: 0 });
    const lt = tag(k, leo, '0', { color: ZERO, size: .3 });
    const tO = k.at('The only zero');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.4, 5.6], look: [0, 1.6, -2], fov: 50 }, { t: tO / k.dur, pos: [0, 1.6, 5.2], look: [0, 1.5, -1], fov: 46 }, { t: 1, pos: [0, 1.6, -3.2], look: [0, 1.3, 2.2], fov: 44 }]);
    return t => {
      folk.forEach((p, i) => {
        const turn = span(t, .3 + i * .08, 1.2 + i * .08);
        const dx = 0 - p.root.position.x, dz = 2.2 - p.root.position.z;
        p.root.rotation.y = lerp(PI, Math.atan2(dx, dz), turn);
        p.set(k.T, { face: { mouth: 'flat', eyes: 'open', brows: turn > .5 ? 'up' : 'neutral' } });
      });
      leo.root.rotation.y = t > tO ? PI : 0;
      leo.set(k.T, merge(t > tO ? pose.wave(k.T, 'R', 6) : {}, { face: t > tO ? { mouth: 'smile', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      lt.update(t); tags.forEach(g => g.update(t));
    };
  });

  // 13. They made me a judge that same afternoon. I sit on three phone books so I can see.
  S.shot('They made me', k => {
    k.palette(INDOOR);
    room(k, { w: 12, d: 10, h: 5, floor: '#8a5a3b', wall: '#e8d6b8', trim: '#6b3f22' });
    k.add(block(4.2, 1.5, 1.1, '#6b3f22', { z: -3 }), { col: 'bench' });
    k.add(block(4.4, .1, 1.2, '#8a5a3b', { y: 1.5, z: -3 }), { col: 'bench' });
    const seal = box(.9, .9, .05, GOLD, { y: 3.4, z: -4.82, m: { metal: .6, rough: .3 } }); k.add(seal);
    const books = bookStack(3, .7, .6, .16, ['#ffd23f', '#ff7043', '#3f7be0']); books.position.set(0, .6, -4.25); k.add(books, { col: 'books' });
    k.add(block(.8, .6, .7, '#4a2a16', { z: -4.25 }), { col: 'chair' });
    const leo = k.person(LEO_JUDGE, { x: 0, z: -4.25, face: 0, floor: 1.08 });
    const lt = tag(k, leo, '0', { color: ZERO, size: .28 });
    const gavel = group(k.world, .9, 1.68, -2.8);
    box(.1, .1, .4, '#8a5a3b', { parent: gavel, x: -.12, y: .12, rx: 0 }); box(.22, .14, .14, '#6b3f22', { parent: gavel, x: -.12, y: .12, z: -.24 });
    gavel.traverse(m => { if (m.isMesh) collider(m, 'gavel', true); });
    const crowdP = crowd(k, 6, { x: [-4, 4], z: [0, 3], gap: 1.6, seed: 13, face: PI });
    const tags = crowdP.map(p => tag(k, p, folkNum(p.seed + 130), { color: RED, face: PI }));
    const tB = k.at('three phone books');
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [0, 2.4, 4], look: [0, 2.2, -3], fov: 46 }, { t: tB / k.dur, pos: [0, 2.3, 2.6], look: [0, 2.1, -3], fov: 44 }, { t: 1, pos: [2.6, 1.4, -1.2], look: [0, 1.1, -3.6], fov: 46 }]);
    return t => {
      leo.set(k.T, merge(pose.sit(), { legL: { fwd: 1.2 }, legR: { fwd: 1.2 }, armL: { fwd: .7, out: .15 }, armR: { fwd: .7, out: .15 } }, { face: { mouth: 'smirk', brows: 'focus' } }));
      gavel.rotation.z = Math.max(0, Math.sin(k.T * 6)) * .4;
      crowdP.forEach(p => p.set(k.T, { face: { mouth: 'flat' } }));
      lt.update(t); tags.forEach(g => g.update(t));
    };
  });

  // 14. And last week, my grandma asked if I liked the sweater she made me.
  S.shot('And last week', k => {
    k.palette(INDOOR);
    room(k, { w: 10, d: 8, h: 4, floor: '#c79f78', wall: '#ffe9c8', window: [2.5, 2.4] });
    const gm = k.person('grandma', { x: .55, z: 0, face: -PI / 2 + .3 });
    const leo = k.person('leo', { x: -.6, z: .2, face: PI / 2 - .3 });
    const sw = group(gm.torso, 0, 0, 0);
    const swe = group(); block(.62, .5, .08, '#ff8a1f', { parent: swe }); box(.2, .14, .085, '#c85a00', { parent: swe, y: .28 }); box(.12, .1, .086, '#7a4a20', { parent: swe, x: .06, y: .3 });
    L.carry(gm, swe, { fit: true, hy: .5 });
    const gt = tag(k, gm, '2,371'), lt = tag(k, leo, '0', { color: ZERO });
    k.shadow(0, 0, 0, 6);
    k.cam([{ pos: [0, 1.6, 4.2], look: [0, 1.2, 0], fov: 42 }, { pos: [.1, 1.6, 3.6], look: [0, 1.3, 0], fov: 42 }]);
    return t => {
      gm.set(k.T, merge(L.CARRY, { face: { mouth: 'grin', eyes: 'happy' } }));
      leo.set(k.T, { head: { pitch: .1 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      gt.update(t); lt.update(t);
    };
  });

  // 15. It was itchy. It was orange. It had a horse on it.
  S.shot('It was itchy', k => {
    k.palette(INDOOR);
    room(k, { w: 10, d: 8, h: 4, floor: '#c79f78', wall: '#ffe9c8', window: [2.5, 2.4] });
    const leo = k.person(LEO_HORSE, { x: 0, z: 0, face: 0 });
    const lt = tag(k, leo, '0', { color: ZERO });
    const tO = k.at('It was orange'), tH = k.at('It had a horse');
    k.shadow(0, 0, 0, 6);
    k.cam([{ t: 0, pos: [0, 1.3, 3], look: [0, 1.1, 0], fov: 42 }, { t: tH / k.dur, pos: [0, 1.2, 2.6], look: [0, 1.0, 0], fov: 40 }, { t: 1, pos: [0, 1.0, 1.9], look: [0, .9, 0], fov: 38 }]);
    return t => {
      const itch = t < tO;
      leo.set(k.T, merge(itch ? { armL: { fwd: .9 + Math.sin(k.T * 20) * .15, out: .5 }, armR: { fwd: .5 + Math.sin(k.T * 22) * .15, out: .6 } } : t < tH ? pose.armsOut(.5) : pose.point('R', -.9), { head: { pitch: itch ? .1 : t > tH ? .3 : 0 }, face: { mouth: itch ? 'wobbly' : 'flat', eyes: itch ? 'squint' : 'open', brows: itch ? 'worried' : 'up' } }));
      lt.update(t);
    };
  });

  // 16. I said, I love it, Grandma. So now I'm at one. Worth it.
  S.shot('I said', k => {
    k.palette(INDOOR);
    room(k, { w: 10, d: 8, h: 4, floor: '#c79f78', wall: '#ffe9c8', window: [2.5, 2.4] });
    const gm = k.person('grandma', { x: .75, z: -.3, face: -.5 });
    const leo = k.person(LEO_HORSE, { x: -.45, z: .3, face: .25 });
    const lt = tag(k, leo, ['0', '1'], { color: ZERO, size: .3 });
    const gt = tag(k, gm, '2,371');
    const hearts = burst({ n: 16, colors: ['#ff6b9a', '#ff9fbf'], glow: true, speed: 1.2, gravity: -.6, life: 3, seed: 4, size: .1 }); hearts.position.set(.75, 2, -.3); k.add(hearts);
    const tO = k.at("I'm at one"), tW = k.at('Worth it');
    const sp = burst({ n: 30, colors: ['#ffffff', '#ffe9a0'], glow: true, speed: 2, life: 1.5, seed: 9 }); k.add(sp);
    k.shadow(0, 0, 0, 6);
    k.cam([{ t: 0, pos: [.2, 1.6, 4.4], look: [.2, 1.3, 0], fov: 44 }, { t: (tO - .2) / k.dur, pos: [.1, 1.5, 3.8], look: [.1, 1.3, 0], fov: 44 }, { t: 1, pos: [-.4, 1.5, 2.6], look: [-.45, 1.45, .3], fov: 40 }]);
    return t => {
      hearts.update(t);
      gm.set(k.T, merge(pose.cheer(k.T), { face: { mouth: 'grin', eyes: 'happy' } }));
      lt.show(t >= tO ? 1 : 0, t >= tO ? tO : -9); lt.update(t);
      sp.position.copy(lt.position); sp.update(t - tO);
      leo.set(k.T, merge(t < tO ? { armL: { out: .3 } } : t > tW ? { armR: { out: 1.2, fwd: 1.2 } } : {}, { head: { yaw: t > tW ? 0 : -.2, pitch: t > tO && t < tW ? -.3 : 0 }, face: { mouth: t > tW ? 'grin' : t > tO ? 'smirk' : 'grin', eyes: t > tW ? 'happy' : 'open', look: t > tO && t < tW ? [0, 1] : [0, 0] } }));
      gt.update(t);
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then one day', mood: 'comedy' }, { at: 'The whole crowd', mood: 'tense' }, { at: 'They made me', mood: 'bouncy' }, { at: 'And last week', mood: 'sweet' }]);
  S.sfx('pop', 'floating');
  S.sfx('ding', 'born with zero'); S.sfx('coin', 'goes up', { at: .1 });
  S.sfx('chime', 'nine thousand and two'); S.sfx('ding', 'four hundred'); S.sfx('coin', 'a million'); S.sfx('tada', 'a million', { at: .2, gain: .6 });
  S.sfx('aww', 'still at zero', { gain: .6 });
  S.sfx('swoosh', 'Nothing.'); S.sfx('step', "wouldn't even");
  S.sfx('drumroll', 'gave a big speech', { gain: .5 });
  S.sfx('ding', 'Nine thousand and three'); S.sfx('ding', 'Nine thousand and four');
  S.sfx('gasp', 'went quiet', { gain: .6 }); S.sfx('chime2', 'finally got it');
  S.sfx('thud', 'your lies');
  S.sfx('slide', 'slowly turned');
  S.sfx('knock', 'judge'); S.sfx('knock', 'judge', { at: .25 });
  S.sfx('sparkle', 'sweater she made');
  S.sfx('ding', "I'm at one"); S.sfx('tada', 'Worth it', { gain: .7 });
}
