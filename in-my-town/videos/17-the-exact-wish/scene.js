// 17 The Exact Wish — birthday wishes come true word for word. Noah wishes for "a dog as big as a house".
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, flower, fence, cloud, precip, room, table, cake, car, paper, quadruped, bunting, desk, lamp, bush } = L;

  const DAY = { top: '#4aa8ff', mid: '#cfe8ff', bot: '#fff4e0', sun: { color: '#fff4dc', i: 2.5, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#b8c890', i: 1.1 }, fog: ['#dcefff', 45, 190] };
  const PARTY = { top: '#ffb86b', mid: '#ffe0c0', bot: '#fff4e0', sun: { color: '#fff0d8', i: 1.8, dir: [.3, 1, .8] }, hemi: { sky: '#fff4e8', ground: '#c09070', i: 1.25 }, fog: ['#ffe8d0', 30, 120] };
  const EVE = { top: '#5a6ad0', mid: '#ffb890', bot: '#ffe0b0', sun: { color: '#ffd0a0', i: 2.1, dir: [-.6, .7, .5] }, hemi: { sky: '#ffe8f0', ground: '#a08878', i: 1.1 }, fog: ['#ffd8c0', 40, 170] };
  S.palette = PARTY;

  const NOAH = S.cast('noah', { age: 'kid', skin: '#c98d63', hair: { style: 'spiky', color: '#2b1d14' }, top: { type: 'tshirt', color: '#ff8a3d' }, pants: '#3b5bdb', shoes: '#ffffff', speaker: 'noah' });
  const NOAHP = { ...NOAH, name: 'noahp', hat: 'party', hatColor: '#7c5cff' };
  S.cast('dad', { age: 'adult', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14', beard: true }, top: { type: 'stripes', color: '#3fa7ff', stripe: '#ffffff' }, pants: '#3b3b46', shoes: '#222' });
  S.cast('mom', { age: 'adult', girl: true, skin: '#c98d63', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'sweater', color: '#ff6fb5' }, pants: '#3b3b46', shoes: '#ffffff' });
  S.cast('gran', { age: 'adult', girl: true, skin: '#c98d63', hair: { style: 'bun', color: '#e8e8ee' }, top: { type: 'sweater', color: '#7c5cff' }, pants: '#5a5a66', shoes: '#ffffff' });
  S.cast('cousin', { age: 'kid', skin: '#c98d63', hair: { style: 'curly', color: '#2b1d14' }, top: { type: 'hoodie', color: '#5fd068' }, pants: '#3b3b46', shoes: '#ff4d4d' });
  const ORANGE = '#ff8a3d';

  // ---------- helpers ----------
  const label = (k, str, c, x, y, z, s = .4, ry = 0) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const holdFx = (k, p, obj, o = {}) => {
    k.add(obj); obj.traverse(m => m.userData.fx = true);
    const v = new THREE.Vector3();
    return () => { p.root.updateMatrixWorld(true); p.arms[o.arm ?? 1].userData.hold.getWorldPosition(v); obj.position.copy(v); obj.position.y += o.dy ?? 0; obj.rotation.y = p.root.rotation.y + (o.ry ?? 0); };
  };
  const partyRoom = (k) => {
    k.palette(PARTY);
    room(k, { w: 10, d: 8, wall: '#ffe8a8', floor: '#d7b98e', window: [-2.6, 2.2] });
    for (const [x, c] of [[-3.6, '#ff6fb5'], [3.4, '#3fb6e8'], [2.6, '#ffd23f']]) { const b = L.balloon(c, 1.5); b.position.set(x, 0, -3.5); b.traverse(m => m.userData.fx = true); k.add(b); }
    if (bunting) { const bt = bunting(8); bt.position.set(0, 3.3, -3.8); bt.traverse(m => m.userData.fx = true); k.add(bt); }
  };
  const birthdayTable = (k, z = -1.2) => {
    const tb = table(2.2, 1.0, .75, '#ffffff'); tb.position.set(0, 0, z); k.add(tb, { col: 'table' });
    const CX = -.6; const ck = cake({ candles: 7 }); ck.position.set(CX, .75, z); k.add(ck, { col: 'cake' });
    const flames = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const f = box(.04, .07, .04, '#ffb020', { x: CX + Math.cos(a) * .16, y: .75 + .55 + .11, z: z + Math.sin(a) * .16, r: 0, cast: false, m: { emissive: '#ffb020', ei: 2 } }); f.userData.fx = true; k.add(f); flames.push(f); }
    const gl = glow('#ffcf70', 1.4, .6); gl.position.set(CX, 1.45, z); k.add(gl);
    return { flames, gl, setLit: (on, T) => { flames.forEach((f, i) => { f.visible = on; f.scale.y = 1 + .25 * Math.sin(T * 13 + i); }); gl.visible = on; } };
  };
  const yard = (k, P = DAY, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: o.r0 ?? 34 };
    ground(k, '#8fd46e', { tile: 3 });
  };
  const DOG_S = 5.2;
  const biscuit = (k, x, z, face) => { const d = quadruped('dog', { name: 'biscuit', color: '#e8b060', color2: '#fff1d6' }); d.root.scale.setScalar(DOG_S); d.place(x, z, face); k.add(d.root); return d; };
  const home = (k, x, z, o = {}) => { const h = house({ wall: '#cfe8ff', roof: '#e57373', ...o }); h.position.set(x, 0, z); k.add(h, { col: 'home' }); return h; };

  // ================= SHOTS =================

  // 0. In my town, birthday wishes come true. Exactly.
  S.shot('In my town', k => {
    partyRoom(k);
    const bt = birthdayTable(k);
    const noah = k.person(NOAHP, { x: .35, z: -2.15, face: -.15 });
    const g1 = k.person(townsperson(1701, { age: 'kid', hat: 'party' }), { x: -1.7, z: -1.4, face: .9 });
    const g2 = k.person(townsperson(1702, { age: 'kid', girl: true, hat: 'party' }), { x: 1.7, z: -1.5, face: -.9 });
    const lb = label(k, 'WISHES COME TRUE', '#e53935', .1, 2.2, -2.3, .15);
    const sp = burst({ n: 40, colors: ['#ffd23f', '#ff6fb5', '#3fb6e8'], speed: 2.4, gravity: 3, life: 1.6, size: .07, glow: true, seed: 3 }); sp.position.set(-.6, 1.5, -1.2); k.add(sp);
    const tT = k.at('come true');
    k.shadow(0, 0, -1.4, 10);
    k.cam([{ t: 0, pos: [.3, 1.7, 3.0], look: [0, 1.25, -1.6], fov: 58 }, { t: 1, pos: [.2, 1.65, 2.5], look: [0, 1.25, -1.6], fov: 58 }]);
    return t => {
      bt.setLit(true, k.T); pop(lb, t, tT); sp.update(t - tT);
      noah.set(k.T, merge(t > tT ? pose.cheer(k.T) : {}, { face: { mouth: 'grin', eyes: 'happy' } }));
      g1.set(k.T, { face: { mouth: 'smile' } }); g2.set(k.T, { face: { mouth: 'smile' } });
    };
  });

  // 1. Word for word. So you have to be very careful.
  S.shot('Word for', k => {
    partyRoom(k);
    const bt = birthdayTable(k, -1.6);
    const noah = k.person(NOAHP, { x: .2, z: .5, face: -.15 });
    const w1 = label(k, 'WORD FOR WORD', '#3f7be0', .2, 1.95, .1, .12);
    const w2 = label(k, 'CAREFUL!', '#e53935', .2, 1.95, .1, .16);
    const tC = k.at('very careful');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.6, 1.35, 3.2], look: [.15, 1.3, .3], fov: 54 }, { t: 1, pos: [.5, 1.3, 2.7], look: [.15, 1.3, .3], fov: 54 }]);
    return t => {
      bt.setLit(true, k.T);
      pop(w1, t, .1, tC - .1); pop(w2, t, tC);
      noah.set(k.T, merge(t > tC ? pose.point('R', .3) : {}, { torso: { lean: .05 }, face: { mouth: t > tC ? 'o' : 'smile', eyes: t > tC ? 'wide' : 'open', brows: t > tC ? 'up' : 'focus' } }));
    };
  });

  // 2. My cousin wished for a million dollars. He got a million dollars. In toy money.
  S.shot('My cousin', k => {
    yard(k, DAY);
    street(k, { n: 4, z: -8, spacing: 7.5, seed: 172 });
    const noah = k.person('noah', { x: -1.0, z: .8, face: .4 });
    const cos = k.person('cousin', { x: 1.0, z: -.2, face: -.3 });
    const money = precip({ n: 120, area: [3.4, 4, 2.6], color: '#7cd67c', size: .14, speed: 1.6, kind: 'snow', seed: 5 }); money.position.set(.8, 0, -.4); k.add(money);
    const pile = group(k.world, 1.0, 0, -1.6); const R = rng(3);
    for (let i = 0; i < 40; i++) { const b = box(.3, .03, .16, i % 3 ? '#7cd67c' : '#ffe08a', { parent: pile, x: R.range(-1.4, 1.4), y: .015 + (i % 4) * .03, z: R.range(-.5, .5), r: 0, ry: R.range(-1, 1) }); }
    pile.traverse(m => m.userData.fx = true);
    const tM = k.at('million dollars'), tT = k.at('toy money');
    const lb = label(k, '$1,000,000', '#2bb673', .4, 2.7, -.6, .3), toy = label(k, 'TOY MONEY', '#ff6fb5', .4, 2.7, -.6, .3);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.2, 1.6, 5.2], look: [0, 1.3, -.2], fov: 56 }, { t: 1, pos: [.1, 1.55, 4.6], look: [0, 1.3, -.2], fov: 56 }]);
    return t => {
      money.update(k.T); money.visible = t > tM - .5;
      pop(lb, t, tM, tT); pop(toy, t, tT);
      cos.set(k.T, merge(t < tT ? pose.cheer(k.T) : {}, { face: t < tT ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'frown', brows: 'sad' } }));
      noah.set(k.T, merge(t > tT ? pose.shrug() : {}, { head: { yaw: .5 }, face: { mouth: t > tT ? 'flat' : 'o', brows: 'up' } }));
    };
  });

  // 3. Last year, my dad wished to be taller. Now he is. But only on Tuesdays.
  S.shot('Last year', k => {
    yard(k, DAY);
    home(k, 0, -6.5, { wall: '#fff3c4' });
    const noah = k.person('noah', { x: -.9, z: .7, face: .5 });
    const dad = k.person('dad', { x: 1.0, z: -.6, face: -.4 });
    const tN = k.at('Now he'), tT = k.at('Tuesdays');
    const tue = label(k, 'TUESDAY', '#3f7be0', 0, 3.6, -1.4, .3);
    const grow = glow('#ffffff', 3, 0); grow.position.set(1.0, 1.6, -.6); k.add(grow);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.2, 1.5, 5.4], look: [.1, 1.7, -.4], fov: 60 }, { t: 1, pos: [-.3, 1.5, 5.0], look: [.1, 1.9, -.4], fov: 62 }]);
    return t => {
      const g = span(t, tN, tN + .6, ease.back);
      dad.root.scale.set(1, 1 + g * .55, 1);
      grow.material.opacity = Math.max(0, .7 - Math.abs(t - tN - .3) * 2);
      pop(tue, t, tT);
      dad.set(k.T, merge(t > tN ? { armL: { out: .3 }, armR: { out: .3 } } : {}, { head: { pitch: t > tN ? .3 : 0 }, face: { mouth: t > tN ? 'grin' : 'smile', eyes: 'happy' } }));
      noah.set(k.T, { head: { pitch: -.3 * clamp((t - tN) * 2), yaw: .4 }, face: { mouth: t > tN ? 'o' : 'smile', eyes: t > tN ? 'wide' : 'open' } });
    };
  });

  // 4. My grandma wished she could fly. Now she can. But only one inch off the ground.
  S.shot('My grandma', k => {
    yard(k, DAY);
    home(k, -1.5, -7, { wall: '#ffd6e8', roof: '#7c5cff' });
    for (const [x, z] of [[-3, -2.5], [3.4, -3]]) { const t = tree({ h: 3, seed: x > 0 ? 12 : 13 }); t.position.set(x, 0, z); k.add(t, { col: 'tree' + x }); }
    const noah = k.person('noah', { x: -.5, z: .8, face: .5 });
    const gran = k.person('gran', { x: 1.0, z: -.2, face: -.4 });
    const tN = k.at('Now she'), tI = k.at('one inch');
    const fly = label(k, 'FLY!', '#7c5cff', 1.0, 2.9, -.4, .3), inch = label(k, '1 INCH', '#e53935', 1.0, 2.9, -.4, .3);
    const mark = group(k.world, 1.6, 0, -.2); box(.04, .08, .04, '#e53935', { parent: mark, y: .04, r: 0, m: { emissive: '#e53935', ei: .6 } }); box(.04, .08, .04, '#e53935', { parent: mark, y: .02, x: .1, r: 0 }); mark.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [.2, 1.5, 5.0], look: [.2, 1.2, -.2], fov: 56 }, { t: (tI - .2) / k.dur, pos: [.3, 1.3, 4.4], look: [.3, 1.0, -.2], fov: 56 }, { t: 1, pos: [.3, 1.0, 3.9], look: [.2, .8, -.2], fov: 60 }]);
    return t => {
      const up = t > tN ? .03 + Math.sin(k.T * 4) * .005 : 0;
      pop(fly, t, tN, tI); pop(inch, t, tI); mark.visible = t > tI;
      gran.set(k.T, merge(t > tN ? { armL: { out: 1.3 + Math.sin(k.T * 9) * .3 }, armR: { out: 1.3 + Math.sin(k.T * 9) * .3 } } : {}, { y: up, face: { mouth: t > tN ? 'grin' : 'smile', eyes: 'happy' } }));
      noah.set(k.T, { head: { yaw: .5, pitch: t > tI ? .25 : 0 }, face: { mouth: t > tI ? 'smirk' : 'smile', brows: 'up' } });
    };
  });

  // 5. So this year, I wrote my wish down first. I practiced it for a whole week.
  S.shot('So this year', k => {
    k.palette(PARTY);
    room(k, { w: 8, d: 7, wall: '#cfe8ff', floor: '#c9a27a', window: [2.2, 2.2] });
    const dk = desk('#c98d5a'); dk.position.set(-.2, 0, -2.0); k.add(dk, { col: 'desk' });
    const lp = lamp(true); lp.position.set(-.6, .72, -2.1); k.add(lp, { col: 'lamp' });
    const noah = k.person('noah', { x: .3, z: -.55, face: -.2 });
    const pp = paper ? paper() : box(.4, .5, .02, '#ffffff'); const hp = holdFx(k, noah, pp, { arm: 1, dy: .02 });
    const wish = label(k, 'A DOG AS BIG', '#3f7be0', .15, 2.3, -.9, .13), wish2 = label(k, 'AS A HOUSE', '#3f7be0', .15, 2.1, -.9, .13);
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => label(k, d, ORANGE, .2, 2.55, -.9, .14));
    const tP = k.at('practiced');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.6, 1.4, 2.6], look: [.1, 1.25, -.8], fov: 56 }, { t: 1, pos: [.5, 1.35, 2.2], look: [.1, 1.25, -.8], fov: 56 }]);
    return t => {
      pop(wish, t, .3); pop(wish2, t, .3);
      const di = Math.floor(clamp((t - tP) / (k.dur - (tP)), 0, .999) * 7);
      days.forEach((d, i) => { d.visible = t > tP && i === di; d.scale.setScalar(1); });
      noah.set(k.T, merge({ armR: { fwd: 1.5, out: .15 } }, { head: { pitch: .2 }, face: { mouth: t > tP ? 'o' : 'smile', eyes: 'open', brows: 'focus' } }));
      hp();
    };
  });

  // 6. I blew out the candles and said, I wish for a dog as big as a house.
  S.shot('I blew out', k => {
    partyRoom(k);
    const bt = birthdayTable(k, -1.0);
    const noah = k.person(NOAHP, { x: .3, z: -1.95, face: -.3 });
    const g1 = k.person(townsperson(1701, { age: 'kid', hat: 'party' }), { x: -1.7, z: -1.2, face: .9 });
    const g2 = k.person(townsperson(1702, { age: 'kid', girl: true, hat: 'party' }), { x: 1.7, z: -1.3, face: -.9 });
    const tB = k.at('blew'), tW = k.at('I wish');
    const puffs = burst({ n: 14, colors: ['#e8e8f0'], speed: 1.2, gravity: -1, life: 1.4, size: .1, seed: 6 }); puffs.position.set(-.6, 1.45, -1.0); k.add(puffs);
    const wl = label(k, 'A DOG AS BIG', '#3f7be0', .1, 2.25, -2.3, .14), wl2 = label(k, 'AS A HOUSE', '#3f7be0', .1, 2.03, -2.3, .14);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.55, 2.4], look: [0, 1.3, -1.4], fov: 56 }, { t: 1, pos: [.15, 1.5, 1.9], look: [0, 1.32, -1.4], fov: 56 }]);
    return t => {
      const out = t > tB + .45;
      bt.setLit(!out, k.T); puffs.update(t - tB - .45); puffs.visible = out && t < tB + 2;
      pop(wl, t, tW + .2); pop(wl2, t, tW + .2);
      const blow = t > tB && t < tB + .8;
      noah.set(k.T, { torso: { lean: blow ? .22 : 0 }, face: { mouth: blow ? 'o' : t > tW ? 'grin' : 'smile', eyes: t > tW ? 'closed' : 'open' } });
      g1.set(k.T, { face: { mouth: out ? 'grin' : 'smile' } }); g2.set(k.T, { face: { mouth: out ? 'grin' : 'smile' } });
    };
  });

  // 7. Everybody held their breath. And I got one.
  S.shot('Everybody held', k => {
    partyRoom(k);
    const bt = birthdayTable(k, -1.0);
    const noah = k.person(NOAHP, { x: .3, z: -1.95, face: -.3 });
    const g1 = k.person(townsperson(1701, { age: 'kid', hat: 'party' }), { x: -1.7, z: -1.2, face: .9 });
    const g2 = k.person(townsperson(1702, { age: 'kid', girl: true, hat: 'party' }), { x: 1.7, z: -1.3, face: -.9 });
    const mom = k.person('mom', { x: -2.9, z: -2.4, face: .7 });
    const tG = k.at('got one');
    const shadow = box(4, 1.4, .05, '#3a3020', { x: -2.6, y: 2.2, z: -3.95, r: 0, cast: false, m: { opacity: .0 } }); shadow.userData.fx = true; k.add(shadow);
    k.shadow(0, 0, -1, 10);
    k.camFunc(t => { const sh = t > tG ? Math.sin(k.T * 40) * .03 * clamp(1 - (t - tG) / 1.4) : 0; return { pos: [.3 + sh, 1.6 + sh, 2.8 - t * .1], look: [0, 1.35, -1.6], fov: 60 }; });
    return t => {
      bt.setLit(false, k.T);
      shadow.material.opacity = clamp((t - tG) * 2) * .7;
      const held = t < tG;
      [g1, g2, mom].forEach((p, i) => p.set(k.T, { face: held ? { mouth: 'flat', eyes: 'closed', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' }, head: { yaw: held ? 0 : (i === 2 ? .4 : i ? .9 : -.9) } }));
      noah.set(k.T, { head: { yaw: held ? 0 : -.6 }, face: held ? { mouth: 'flat', eyes: 'closed' } : { mouth: 'o', eyes: 'wide', brows: 'up' } });
    };
  });

  // 8. A dog as big as a house. Her name is Biscuit.
  S.shot('A dog as', k => {
    yard(k, DAY, { r0: 38 });
    home(k, -4.2, -6, { wall: '#cfe8ff' });
    const dog = biscuit(k, 3.0, -8.5, -.5);
    const noah = k.person('noah', { x: -.4, z: 1.4, face: PI - .25 });
    const nm = label(k, 'BISCUIT', ORANGE, .4, 7.4, -7.4, .9);
    const tN = k.at('Biscuit');
    k.shadow(0, 0, -2, 18);
    k.cam([{ t: 0, pos: [.4, .9, 5.6], look: [.3, 3.4, -4], fov: 66 }, { t: 1, pos: [.5, .9, 5.0], look: [.4, 3.9, -4], fov: 68 }]);
    return t => {
      pop(nm, t, tN);
      dog.set(k.T, { wag: 6, wagAmp: .5, pitch: .25, yaw: Math.sin(k.T) * .1 });
      noah.set(k.T, merge(t > tN ? pose.cheer(k.T) : { armL: { out: .4 }, armR: { out: .4 } }, { head: { pitch: -.5 }, face: { mouth: t > tN ? 'grin' : 'o', eyes: t > tN ? 'happy' : 'wide' } }));
    };
  });

  // 9. She can't fit through the door, so she sleeps in the backyard.
  S.shot("She can't fit", k => {
    yard(k, EVE, { r0: 38 });
    home(k, -.6, -5.5, { wall: '#cfe8ff' });
    const fn = fence(12, '#ffffff'); fn.position.set(0, 0, -.4 - 7.6); k.add(fn, { col: 'fence' });
    const dog = biscuit(k, 7.4, -6.6, -1.2);
    const noah = k.person('noah', { x: -1.6, z: .4, face: .6 });
    const zz = L.zzz('#ffffff'); zz.position.set(4.2, 4.2, -4.8); zz.scale.setScalar(2.2); k.add(zz);
    const tS = k.at('sleeps');
    k.shadow(0, 0, -2, 18);
    k.cam([{ t: 0, pos: [-2.2, 1.3, 6.2], look: [1.4, 2.4, -4], fov: 64 }, { t: 1, pos: [-2.0, 1.3, 5.6], look: [1.6, 2.4, -4], fov: 64 }]);
    return t => {
      zz.visible = t > tS; zz.update(k.T);
      dog.set(k.T, { wag: 1.5, pitch: t > tS ? .35 : .1, yaw: t > tS ? 0 : .3 });
      noah.set(k.T, merge({ armR: { fwd: 1.2, out: .3 } }, { head: { yaw: .3, pitch: -.2 }, face: { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 10. When she wags her tail, the leaves fall off the trees.
  S.shot('When she wags', k => {
    yard(k, DAY, { r0: 38 });
    const dog = biscuit(k, 0, -8, PI * .62);
    const trees = [[-6.8, -8.5], [-6.0, -5.0], [-8.4, -6.6]].map(([x, z], i) => { const t = tree({ h: 4.2, seed: 30 + i }); t.position.set(x, 0, z); k.add(t, { col: 'wtree' + i }); return t; });
    const leaves = precip({ n: 140, area: [5, 5, 5], color: '#5cbf4a', size: .14, speed: 1.4, kind: 'snow', seed: 8 }); leaves.position.set(-7.0, 0, -6.6); k.add(leaves);
    const noah = k.person('noah', { x: -2.0, z: 1.4, face: -.3 });
    const tL = k.at('leaves');
    k.shadow(0, 0, -3, 18);
    k.cam([{ t: 0, pos: [-1.2, 1.2, 5.6], look: [-4.2, 2.4, -6], fov: 64 }, { t: 1, pos: [-1.4, 1.2, 5.0], look: [-4.4, 2.4, -6], fov: 64 }]);
    return t => {
      leaves.visible = t > tL - .3; leaves.update(k.T);
      trees.forEach((tr, i) => tr.rotation.z = t > tL - .5 ? Math.sin(k.T * 9 + i) * .05 : 0);
      dog.set(k.T, { wag: 9, wagAmp: .6, yaw: .2 });
      noah.set(k.T, merge(t > tL ? pose.cheer(k.T) : {}, { head: { pitch: -.2, yaw: -.7 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 11. When she barks, car alarms go off all over town. But she's the best dog in the world.
  S.shot('When she barks', k => {
    yard(k, DAY, { r0: 38 });
    street(k, { n: 4, z: -20, spacing: 8, seed: 179 });
    const rd = block(60, .02, 3.2, '#c9c4b8', { y: -.016, z: -2.8, r: 0 }); rd.userData.fx = true; k.add(rd);
    const cars = [[-4.4, '#e94b3c'], [0, '#3fb6e8'], [4.4, '#ffd23f']].map(([x, c], i) => { const cr = car(c); cr.position.set(x, 0, -2.8); k.add(cr, { col: 'car' + i }); const g = glow('#ff4040', 1.6, .0); g.position.set(x, 1.3, -1.8); k.add(g); cr.g = g; return cr; });
    const dog = biscuit(k, 1.0, -10.5, -.15);
    const noah = k.person('noah', { x: -.4, z: .9, face: .2 });
    const woof = label(k, 'WOOF!', '#e53935', 1.4, 8.4, -9, 1.0);
    const best = label(k, 'BEST DOG', ORANGE, 0, 2.7, .4, .3);
    const tB = k.at('barks'), tE = k.at('best dog');
    k.shadow(0, 0, -2, 18);
    k.cam([{ t: 0, pos: [0, 1.3, 6.0], look: [.2, 2.6, -4], fov: 66 }, { t: (tE - .3) / k.dur, pos: [.1, 1.3, 5.6], look: [.2, 2.7, -4], fov: 66 }, { t: 1, pos: [.1, 1.35, 4.6], look: [0, 1.8, -1], fov: 62 }]);
    return t => {
      const bark = t > tB && t < tE;
      pop(woof, t, tB + .1, tE); pop(best, t, tE);
      cars.forEach((c, i) => { c.g.material.opacity = bark && Math.floor(k.T * 6 + i) % 2 ? .8 : 0; c.position.y = bark ? Math.abs(Math.sin(k.T * 30 + i)) * .02 : 0; });
      dog.set(k.T, { wag: 5, pitch: bark ? -.3 : .2, yaw: 0 });
      noah.set(k.T, merge(bark ? { armL: { fwd: .3, out: 2.4 }, armR: { fwd: .3, out: 2.4 } } : pose.cheer(k.T), { face: bark ? { mouth: 'flat', eyes: 'squint' } : { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 12. My mom says next year, I'm wishing for a bigger backyard.
  S.shot('My mom says', k => {
    yard(k, EVE, { r0: 38 });
    home(k, -6, -5.5, { wall: '#cfe8ff' });
    const fn = fence(14, '#ffffff'); fn.position.set(1, 0, -2.6); k.add(fn, { col: 'fence' });
    const dog = biscuit(k, 2.2, -7.4, -.3);
    const noah = k.person('noah', { x: -.5, z: .9, face: .3 });
    const mom = k.person('mom', { x: 1.1, z: .1, face: -.4 });
    const lb = label(k, 'BIGGER BACKYARD', '#2bb673', .3, 2.9, -.6, .22);
    const tB = k.at('bigger backyard');
    k.shadow(0, 0, -1, 16);
    k.cam([{ t: 0, pos: [.2, 1.4, 5.4], look: [.4, 2.0, -2], fov: 64 }, { t: 1, pos: [.2, 1.4, 4.8], look: [.4, 2.1, -2], fov: 64 }]);
    return t => {
      pop(lb, t, tB);
      dog.set(k.T, { wag: 5, pitch: .3, yaw: Math.sin(k.T * .8) * .2 });
      mom.set(k.T, merge({ armL: { fwd: .9, out: .2, twist: .6 }, armR: { fwd: .9, out: .2, twist: -.6 } }, { head: { yaw: -.3 }, face: { mouth: 'flat', brows: 'down' } }));
      noah.set(k.T, merge(t > tB ? pose.shrug() : {}, { head: { yaw: .4 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'party' }, { at: 'My cousin', mood: 'comedy' }, { at: 'So this year', mood: 'magic' }, { at: 'Everybody held', mood: 'tense' }, { at: 'Her name is', mood: 'bouncy' }, { at: 'My mom says', mood: 'sweet' }]);
  S.sfx('tada', 'come true', { gain: .4 }); S.sfx('coin', 'million dollars', { gain: .5 }); S.sfx('aww', 'toy money', { gain: .4 });
  S.sfx('swoosh', 'Now he is', { gain: .5 }); S.sfx('flap', 'Now she can', { gain: .5 }); S.sfx('ding', 'one inch', { gain: .4 });
  S.sfx('paper', 'wrote my wish', { gain: .5 }); S.sfx('whoosh', 'blew out', { gain: .5 }); S.sfx('drumroll', 'held their', { gain: .4 });
  S.sfx('rumble', 'got one'); S.sfx('chime', 'Biscuit', { gain: .5 }); S.sfx('wind', 'wags her', { gain: .4 });
  S.sfx('honk', 'car alarms', { gain: .5 }); S.sfx('aww', 'best dog', { gain: .4 }); S.sfx('pop', 'bigger backyard', { gain: .4 });
}
