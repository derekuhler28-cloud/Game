// 24 The Giant Pumpkin — Nora grows a pumpkin bigger than her house. The fair comes to her, she wins,
// and the town turns the pumpkin into a clubhouse (and ten years of pie).
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, bunting, sign,
    burst, townsperson, street, crowd, label, pop, inHand, outdoor, fxAll, bowExtra, tent, hay, handPos } = L;

  const FALL = { top: '#4b9cf0', mid: '#ffe2bf', bot: '#fff0dc', sun: { color: '#ffe2b8', i: 2.6, dir: [.45, .9, .6] }, hemi: { sky: '#fff4e6', ground: '#c0a070', i: .95 }, fog: ['#ffe8cc', 40, 170], exposure: 1.0 };
  const DUSK = { top: '#3a3f8f', mid: '#ff9e7a', bot: '#ffd7a8', sun: { color: '#ffb27a', i: 2.0, dir: [-.6, .5, .6] }, hemi: { sky: '#ffd0c0', ground: '#806060', i: .9 }, fog: ['#ffb894', 35, 150], exposure: 1.0 };
  S.palette = FALL;
  const ORANGE = '#e8590c';

  S.cast('nora', { age: 'kid', girl: true, skin: '#e0ac85', hair: { style: 'bob', color: '#b5462a' }, top: { type: 'overalls', color: '#3f7be0', shirt: '#ffd23f' }, pants: '#3f7be0', shoes: '#8a4b2a', speaker: 'nora', extras: bowExtra('#ffd23f') });
  const GRANDPA = { name: 'grandpa', age: 'adult', skin: '#e0ac85', hair: { style: 'balding', color: '#e8e8e8', mustache: '#e8e8e8' }, top: { type: 'vest', color: '#7a4b2a', shirt: '#f4e9d0' }, pants: '#4a5a3a', shoes: '#5a3a22', hat: 'cap', hatColor: '#3a7a3a' };
  const MAYOR = { name: 'mayor', age: 'big', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14' }, top: { type: 'suit', color: '#2f3f6a', shirt: '#ffffff', tie: '#d63a3a' }, pants: '#2f3f6a', shoes: '#1a1a1a', hat: 'tophat' };
  const JUDGE = { name: 'judge', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bun', color: '#777777' }, top: { type: 'jacket', color: '#8a3a8a', shirt: '#ffffff' }, pants: '#3b3b46', shoes: '#1a1a1a' };

  // blocky pumpkin: slices along x, a stem and a leaf. Bottom at y=0, size ~1 m. Faces +z.
  const pumpkin = (o = {}) => {
    const g = group(), b = group(g);
    const cs = ['#ff8a14', '#ffa22e', '#ff8a14', '#ffa22e', '#ff8a14'];
    for (let i = -2; i <= 2; i++) { const a = Math.abs(i); block(.205, .86 - a * .1, 1 - a * .16, cs[i + 2], { parent: b, x: i * .2, y: a * .03, r: .018, m: { rough: .45 } }); }
    block(.12, .2, .12, '#5a8a2a', { parent: b, y: .84, rz: .15, r: .02 });
    box(.26, .03, .16, '#6abf3a', { parent: b, x: .16, y: .88, rz: -.3, r: .01 });
    if (o.door) {
      g.door = block(.2, .34, .02, '#5a2a0a', { parent: b, y: .01, z: .5, r: .005 });
      g.wins = [[-.22, .55], [.22, .55], [0, .72]].map(([x, y]) => box(.12, .1, .02, '#ffe27a', { parent: b, x, y: y * .86, z: .5 - Math.abs(x) * .2 * .8 + .005, r: .005, m: { emissive: '#ffcf4a', ei: .9 } }));
      g.slide = group(b, .44, .45, .2); block(.12, .015, .7, '#3fa7ff', { parent: g.slide, x: .2, y: -.25, rx: .6, ry: .9, r: .005 });
    }
    return g;
  };
  const seed = () => { const g = group(); box(.05, .035, .03, '#f4e2b0', { parent: g, r: .01, m: { emissive: '#ffd36a', ei: .6 } }); return fxAll(g); };
  const wateringCan = (c = '#5fb0ff') => { const g = group(); block(.22, .2, .16, c, { parent: g, y: -.24 }); box(.04, .04, .22, c, { parent: g, y: -.16, z: .16, rx: -.6, r: 0 }); box(.03, .14, .03, c, { parent: g, y: -.07, r: 0 }); return g; };
  const ribbon = (s = 1) => { const g = group(); box(.16 * s, .16 * s, .02, '#2f6fe0', { parent: g, r: .04 * s }); box(.08 * s, .08 * s, .025, '#ffd23f', { parent: g, r: .02 * s }); for (const sx of [-1, 1]) box(.05 * s, .14 * s, .02, '#2f6fe0', { parent: g, x: sx * .035 * s, y: -.13 * s, rz: sx * .2, r: 0 }); return g; };
  const ladder = (h = 4) => { const g = group(); for (const sx of [-1, 1]) block(.07, h, .07, '#c98d5a', { parent: g, x: sx * .28 }); for (let y = .3; y < h; y += .35) box(.56, .05, .06, '#c98d5a', { parent: g, y, r: 0 }); return g; };
  const yard = (k, P = FALL, o = {}) => {
    outdoor(k, P, { grass: '#8cc85a', r0: o.r0 ?? 32 });
    const h = house({ wall: '#fff3c4', roof: '#c0392b', w: 5, d: 4.5 }); h.position.set(o.hx ?? -5.5, 0, o.hz ?? -6); k.add(h, { col: 'house' });
    const fn = fence(14, '#ffffff'); fn.position.set(0, 0, o.fz ?? -9); k.add(fn, { col: 'fence' });
    return h;
  };
  const fair = (k) => {
    outdoor(k, FALL, { grass: '#8cc85a' });
    const t1 = tent('#ff5a4e'); t1.position.set(-3.2, 0, -5); k.add(t1, { col: 'tent1' });
    const t2 = tent('#3fa7ff'); t2.position.set(3.4, 0, -5.5); k.add(t2, { col: 'tent2' });
    const bt = bunting(10); bt.position.set(0, 3.6, -4); fxAll(bt); k.add(bt);
  };

  // ================= SHOTS =================

  // 0. In my town, everybody grows a pumpkin for the fall fair.
  S.shot('In my town', k => {
    fair(k);
    const hb = []; for (let i = 0; i < 4; i++) { const h = hay(); h.position.set(-2.4 + i * 1.6, 0, -2.2); k.add(h, { col: 'hay' + i }); hb.push(h); const p = pumpkin(); p.scale.setScalar(.45 + (i % 3) * .1); p.position.set(-2.4 + i * 1.6, .6, -2.2); k.add(p, { col: 'pk' + i }); }
    const ppl = [[-3.0, -1.0, .2], [2.9, -1.1, -.3], [-1.6, -3.3, .1]].map(([x, z, f], i) => k.person(townsperson(2401 + i), { x, z, face: f }));
    const nora = k.person('nora', { x: .1, z: .6, face: 0 });
    const mine = pumpkin(); mine.scale.setScalar(.22); inHand(nora, 'R', mine, -.02); mine.rotation.x = 0;
    const lb = label(k, 'FALL FAIR', ORANGE, 0, 2.3, -1.5, .32);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [0, 1.6, 5.2], look: [0, 1.0, -.8], fov: 56 }, { t: 1, pos: [0, 1.5, 4.5], look: [0, 1.0, -.6], fov: 56 }]);
    return t => {
      pop(lb, t, .4);
      ppl.forEach((p, i) => p.set(k.T, { head: { yaw: Math.sin(k.T * .6 + i) * .3 }, face: { mouth: 'smile' } }));
      nora.set(k.T, { armR: { fwd: 1.25, out: .1 }, armL: { fwd: .2 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 1. The biggest pumpkin wins a blue ribbon. My grandpa won it forty years in a row.
  S.shot('The biggest', k => {
    fair(k);
    const big = pumpkin(); big.scale.setScalar(1.3); big.position.set(.9, 0, -1.6); k.add(big, { col: 'big' });
    const rb = ribbon(2.2); rb.position.set(.9, .85, -.92); fxAll(rb); k.add(rb);
    const gp = k.person(GRANDPA, { x: -.35, z: -1.0, face: .25 });
    const nora = k.person('nora', { x: -.75, z: .15, face: .4 });
    const tG = k.at('My grandpa'), tF = k.at('forty');
    const wall = group(k.world, -1.2, 0, -3.6); block(3.2, 2.4, .1, '#fff3e0', { parent: wall }); k.add(wall, { col: 'wall' });
    const rbs = []; for (let i = 0; i < 24; i++) { const r = ribbon(.9); r.position.set(-1.2 - 1.35 + (i % 8) * .39, 1.95 - Math.floor(i / 8) * .5, -3.53); fxAll(r); k.add(r); rbs.push(r); }
    const lb = label(k, 'BLUE RIBBON', '#2f6fe0', .9, 2.3, -1.6, .22), l40 = label(k, '40 YEARS', '#2f6fe0', -.9, 2.7, -3.4, .26);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.25, 1.4, 4.0], look: [.25, 1.0, -1.2], fov: 58 }, { t: (tG - .02) / k.dur, pos: [.2, 1.4, 3.8], look: [.2, 1.0, -1.2], fov: 58 },
      { t: tG / k.dur, pos: [-.7, 1.6, 3.4], look: [-.9, 1.4, -2.0], fov: 56 }, { t: 1, pos: [-.7, 1.6, 3.0], look: [-.9, 1.4, -2.0], fov: 56 }], { ease: x => clamp(x) });
    return t => {
      pop(lb, t, k.at('blue ribbon'), tG); pop(l40, t, tF);
      rbs.forEach((r, i) => r.visible = t > tG + i * .04);
      gp.set(k.T, merge(t > tF ? { armR: { out: 2.2 + Math.sin(k.T * 4) * .1 } } : {}, { torso: { lean: -.05 }, head: { yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
      nora.set(k.T, { head: { yaw: t > tG ? -.2 : .3, pitch: -.1 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 2. This year, it was my turn. I planted one tiny seed.
  S.shot('This year', k => {
    yard(k);
    const bed = block(3, .12, 1.6, '#7a4b2a', { x: 0, z: -.9 }); k.add(bed, { col: 'bed' });
    const nora = k.person('nora', { x: -.3, z: .4, face: 0 });
    const sd = seed(); k.add(sd);
    const tS = k.at('I planted'), tT = k.at('tiny seed');
    const lb = label(k, 'MY TURN!', ORANGE, -.3, 2.05, -.3, .26);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.2, 1.3, 4.0], look: [-.2, .9, -.3], fov: 50 }, { t: 1, pos: [.35, 1.1, 3.0], look: [-.2, .75, -.3], fov: 50 }]);
    return t => {
      pop(lb, t, .2, tS);
      const plant = t > tS;
      nora.set(k.T, plant ? { torso: { lean: .45 * span(t, tS, tS + .6) }, armR: { fwd: 1.0 * span(t, tS, tS + .6), out: .05 }, head: { pitch: .3 }, face: { mouth: 'smile', eyes: 'happy' } } : merge(pose.cheer(k.T), {}));
      const v = handPos(nora, 'R');
      if (t < tT + .5) sd.position.copy(v); else sd.position.set(v.x, Math.max(.14, v.y - (t - tT - .5) * 2), v.z);
      sd.visible = plant;
    };
  });

  // 3. I watered it every morning. I sang it songs every night.
  S.shot('I watered', k => {
    yard(k, DUSK);
    const bed = block(3, .12, 1.6, '#7a4b2a', { x: 0, z: -.9 }); k.add(bed, { col: 'bed' });
    const sprout = group(k.world, .1, .12, -.6); block(.04, .2, .04, '#5fb83a', { parent: sprout }); box(.12, .03, .07, '#7fd35e', { parent: sprout, y: .2, x: .05, rz: .3 }); box(.12, .03, .07, '#7fd35e', { parent: sprout, y: .17, x: -.05, rz: -.3 }); k.add(sprout, { col: 'sprout' });
    const nora = k.person('nora', { x: -.55, z: .25, face: .5 });
    const can = inHand(nora, 'R', wateringCan());
    const drops = []; for (let i = 0; i < 6; i++) { const d = box(.03, .06, .03, '#7cc8ff', { r: 0, cast: false }); fxAll(d); k.add(d); drops.push(d); }
    const tS = k.at('I sang');
    const notes = ['LA', 'LA', 'LA!'].map((s, i) => label(k, s, '#ffd23f', -.2 + i * .35, 1.85 + i * .15, -.1, .16));
    k.shadow(0, 0, -.3, 8);
    k.cam([{ t: 0, pos: [.6, 1.2, 3.0], look: [-.2, .75, -.3], fov: 50 }, { t: 1, pos: [.4, 1.25, 2.7], look: [-.25, .85, -.3], fov: 50 }]);
    return t => {
      const sing = t > tS;
      can.visible = !sing;
      notes.forEach((n, i) => { pop(n, t, tS + .3 + i * .4); n.position.y = 1.85 + i * .15 + Math.sin(k.T * 3 + i) * .05; });
      nora.set(k.T, sing ? merge(pose.armsOut(1.6 + Math.sin(k.T * 3) * .15), { head: { pitch: -.15, roll: Math.sin(k.T * 3) * .08 }, face: { mouth: 'o', eyes: 'happy' } }) : { armR: { fwd: .95, out: .1 }, head: { pitch: .35 }, face: { mouth: 'smile', eyes: 'happy' } });
      const v = handPos(nora, 'R');
      drops.forEach((d, i) => { d.visible = !sing; const u = (k.T * 1.8 + i / 6) % 1; d.position.set(lerp(v.x + .1, .1, u) + (i % 3 - 1) * .03, lerp(v.y - .2, .25, u), lerp(v.z + .25, -.6, u)); });
    };
  });

  // 4. On Monday, it was the size of a ball. On Wednesday, the size of a car.
  S.shot('On Monday', k => {
    yard(k);
    const bed = block(4, .12, 3, '#7a4b2a', { x: .9, z: -1.6 }); k.add(bed, { col: 'bed' });
    const pk = pumpkin(); pk.position.set(.9, .12, -1.6); k.add(pk, { col: 'pumpkin', dyn: true });
    const car = group(k.world, -2.6, 0, -3.2); // a car for size
    block(2.2, .6, 1.1, '#3fa7ff', { parent: car, y: .25 }); block(1.2, .5, 1.0, '#3fa7ff', { parent: car, y: .85, x: -.1 }); box(1.1, .4, 1.02, '#bfe6ff', { parent: car, y: 1.1, x: -.1, r: .02 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.4, .4, .2, '#222', { parent: car, x: sx * .65, y: .2, z: sz * .5, r: .08 });
    k.add(car, { col: 'car' });
    const nora = k.person('nora', { x: -.9, z: .3, face: .5 });
    const tW = k.at('On Wednesday');
    const l1 = label(k, 'MONDAY', ORANGE, .1, 2.4, -1.2, .3), l2 = label(k, 'WEDNESDAY', ORANGE, .1, 3.0, -1.2, .36);
    k.shadow(0, 0, -1, 11);
    k.cam([{ t: 0, pos: [-.2, 1.5, 4.6], look: [-.1, .9, -1.2], fov: 58 }, { t: 1, pos: [-.3, 1.8, 5.6], look: [-.1, 1.2, -1.4], fov: 58 }]);
    return t => {
      pop(l1, t, .1, tW); pop(l2, t, tW);
      const s = t < tW ? lerp(.35, .55, span(t, 0, 1)) : lerp(.55, 1.8, ease.back(clamp((t - tW - .1) / .7)));
      pk.scale.setScalar(s);
      nora.set(k.T, t > tW ? merge(pose.scared(), { head: { yaw: -.4, pitch: -.15 } }) : { head: { yaw: -.4, pitch: .1 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 5. On Friday, it was bigger than our house. We couldn't get it to the fair.
  S.shot('On Friday', k => {
    const h = yard(k, FALL, { hx: -5.4, hz: -8, fz: -13 });
    const pk = pumpkin(); pk.scale.set(6.4, 6, 6.4); pk.position.set(1.0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const nora = k.person('nora', { x: -.6, z: .8, face: -.15 });
    const gp = k.person(GRANDPA, { x: -1.7, z: .3, face: .2 });
    const tC = k.at("We couldn't");
    const lb = label(k, 'FRIDAY', ORANGE, -.7, 2.2, .2, .26);
    k.shadow(0, 0, -5, 16);
    k.cam([{ t: 0, pos: [-1.1, 1.3, 5.6], look: [-1.5, 2.6, -6], fov: 64 }, { t: 1, pos: [-1.1, 1.2, 5.0], look: [-1.5, 2.8, -6], fov: 64 }]);
    return t => {
      pop(lb, t, .1, tC);
      nora.set(k.T, merge(t > tC ? pose.shrug() : { armL: { out: .4, fwd: .3 }, armR: { out: .4, fwd: .3 } }, { head: { pitch: -.45, yaw: .3 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      gp.set(k.T, merge(t > tC ? { armR: { fwd: 2.3, out: .4 } } : {}, { head: { pitch: -.4, yaw: .2 }, face: { mouth: 'o', eyes: 'wide' } }));
    };
  });

  // 6. So the fair came to us. The judges climbed a ladder to measure it.
  S.shot('So the fair', k => {
    outdoor(k, FALL, { grass: '#8cc85a', r0: 34 });
    const pk = pumpkin(); pk.scale.set(6.4, 6, 6.4); pk.position.set(0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const t1 = tent('#ff5a4e'); t1.position.set(-6, 0, -2.5); t1.rotation.y = .6; k.add(t1, { col: 'tent1' });
    const t2 = tent('#3fa7ff'); t2.position.set(6.2, 0, -2.5); t2.rotation.y = -.6; k.add(t2, { col: 'tent2' });
    const ld = ladder(4.0); ld.position.set(1.4, 0, -4.55); ld.rotation.x = -.15; k.add(ld, { col: 'ladder' });
    const jd = k.person(JUDGE, { x: 1.4, z: -3.98, face: PI });
    const tape = box(.04, 2.6, .01, '#ffd23f', { x: 1.0, y: 2.7, z: -4.86, r: 0, cast: false }); fxAll(tape); k.add(tape);
    const nora = k.person('nora', { x: -.8, z: .9, face: .35 });
    const ppl = [[-3.0, .4, .5], [3.2, .2, -.5]].map(([x, z, f], i) => k.person(townsperson(2411 + i), { x, z, face: f }));
    const tJ = k.at('The judges');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 2.0, 8.0], look: [0, 2.6, -5], fov: 62 }, { t: 1, pos: [-.3, 1.8, 6.6], look: [.3, 2.4, -4], fov: 62 }]);
    return t => {
      const c = span(t, tJ + .1, k.dur - .3, x => clamp(x));
      const y = c * 2.2; jd.root.position.z = -3.98 - y * Math.tan(.15);
      jd.set(k.T, { armL: { fwd: 2.4 - Math.sin(k.T * 6) * .2, out: .2 }, armR: { fwd: 2.4 + Math.sin(k.T * 6) * .2, out: .2 }, legL: { fwd: Math.max(0, Math.sin(k.T * 6)) * .3 }, legR: { fwd: Math.max(0, -Math.sin(k.T * 6)) * .3 }, floor: .02 + y, face: { mouth: 'flat' } });
      tape.visible = t > tJ + 1;
      nora.set(k.T, merge(pose.wave(k.T, 'R', 8), { head: { yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
      ppl.forEach((p, i) => p.set(k.T, merge(pose.cheer(k.T + i))));
    };
  });

  // 7. The mayor said it was the biggest pumpkin in history. I won the blue ribbon.
  S.shot('The mayor', k => {
    outdoor(k, FALL, { grass: '#8cc85a', r0: 34 });
    const pk = pumpkin(); pk.scale.set(6.4, 6, 6.4); pk.position.set(0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const bt = bunting(8); bt.position.set(0, 3.2, -1.6); fxAll(bt); k.add(bt);
    const my = k.person(MAYOR, { x: .75, z: -.4, face: -.35 });
    const nora = k.person('nora', { x: -.5, z: .1, face: .3 });
    const rb = ribbon(1.0); inHand(nora, 'R', rb, -.04);
    const tR = k.at('I won');
    const lb = label(k, 'BIGGEST EVER', ORANGE, .1, 2.65, -.6, .2);
    const bs = burst({ n: 60, colors: ['#ff9a1f', '#2f6fe0', '#ffd23f', '#ffffff'], speed: 3.2, size: .08 }); bs.position.set(-.3, 2.2, 0); k.add(bs);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.5, 3.6], look: [.1, 1.25, -.3], fov: 54 }, { t: 1, pos: [0, 1.4, 3.0], look: [-.1, 1.2, -.3], fov: 54 }]);
    return t => {
      pop(lb, t, k.at('biggest'));
      bs.update(t - tR - .2);
      rb.visible = t > tR;
      my.set(k.T, merge(t < tR ? pose.armsOut(1.1 + Math.sin(k.T * 3) * .2) : { armR: { fwd: .6 }, armL: { fwd: .6 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      nora.set(k.T, t > tR ? merge({ armR: { fwd: 2.6, out: .15 } }, { face: { mouth: 'grin', eyes: 'happy' } }) : { head: { yaw: -.35 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 8. But what do you do with a pumpkin that big? So the whole town helped.
  S.shot('But what', k => {
    outdoor(k, FALL, { grass: '#8cc85a', r0: 34 });
    const pk = pumpkin(); pk.scale.set(6.4, 6, 6.4); pk.position.set(0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const nora = k.person('nora', { x: 0, z: .6, face: 0 });
    const tH = k.at('So the whole');
    const helpers = []; for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1; const p = k.person(townsperson(2420 + i, { age: i % 3 === 2 ? 'kid' : 'adult' }), { x: sd * (4.5 + (i % 3) * .9), z: -.4 + (i % 3) * .7, face: -sd * PI / 2 }); p.sd = sd; p.x0 = p.x; helpers.push(p); }
    const lb = label(k, '???', ORANGE, 0, 2.0, .2, .3);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.5, 5.0], look: [0, 2.0, -3], fov: 62 }, { t: 1, pos: [0, 1.8, 7.2], look: [0, 2.6, -4], fov: 62 }]);
    return t => {
      pop(lb, t, .3, tH);
      nora.set(k.T, t > tH ? merge(pose.cheer(k.T), { head: { yaw: .25 } }) : merge(pose.shrug(), { head: { pitch: -.25 } }));
      helpers.forEach((p, i) => { const u = span(t, tH + i % 3 * .15, tH + 1.6 + i % 3 * .15); p.root.position.x = p.x0 - p.sd * u * 2.6; const moving = u > 0 && u < 1; p.set(k.T, merge(moving ? pose.walk(k.T * 8 + i, .5) : {}, { face: { mouth: 'grin', eyes: 'happy' } })); });
    };
  });

  // 9. We carved a door, cut some windows, and added a slide.
  S.shot('We carved', k => {
    outdoor(k, FALL, { grass: '#8cc85a', r0: 34 });
    const pk = pumpkin({ door: true }); pk.scale.set(6.4, 6, 6.4); pk.position.set(0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const nora = k.person('nora', { x: -1.1, z: .9, face: .3 });
    const tD = k.at('a door'), tW = k.at('some windows'), tS = k.at('a slide');
    const helpers = [[-2.8, -1.4, PI - .3], [2.6, -1.3, PI + .3], [3.4, .2, -.6]].map(([x, z, f], i) => k.person(townsperson(2430 + i), { x, z, face: f }));
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-.6, 1.7, 7.4], look: [0, 2.7, -5], fov: 62 }, { t: 1, pos: [-.4, 1.6, 6.8], look: [0, 2.6, -5], fov: 62 }]);
    return t => {
      pk.door.scale.setScalar(Math.max(.01, ease.back(clamp((t - tD) / .4))));
      pk.wins.forEach((w, i) => w.scale.setScalar(Math.max(.01, ease.back(clamp((t - tW - i * .15) / .4)))));
      pk.slide.scale.setScalar(Math.max(.01, ease.back(clamp((t - tS) / .5))));
      nora.set(k.T, merge(pose.point('R', .3), { head: { yaw: -.3, pitch: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
      helpers.forEach((p, i) => p.set(k.T, { armR: { fwd: 1.6 + Math.sin(k.T * 9 + i) * .3, out: .1 }, face: { mouth: 'smile' } }));
    };
  });

  // 10. Now it's the best clubhouse in town. And we have pumpkin pie for the next ten years.
  S.shot("Now it's", k => {
    outdoor(k, FALL, { grass: '#8cc85a', r0: 34 });
    const pk = pumpkin({ door: true }); pk.scale.set(6.4, 6, 6.4); pk.position.set(0, 0, -8); k.add(pk, { col: 'pumpkin' });
    const flag = sign('CLUBHOUSE', 2.6, .6, '#e8590c', '#ffffff'); flag.position.set(0, 4.25, -4.72); fxAll(flag); k.add(flag);
    const kids = [[-2.0, .2, .3], [1.9, .3, -.3], [2.8, -.6, -.5]].map(([x, z, f], i) => k.person(townsperson(2440 + i, { age: 'kid' }), { x, z, face: f }));
    const nora = k.person('nora', { x: -.5, z: 1.0, face: .15 });
    const gp = k.person(GRANDPA, { x: .7, z: .6, face: -.3 });
    const tP = k.at('And we have');
    const tCut = tP + .5;
    const pie = group(); block(.42, .1, .42, '#c98d5a', { parent: pie, y: -.1 }); block(.36, .03, .36, '#ff9a1f', { parent: pie, y: 0 }); inHand(gp, 'R', pie, -.02); pie.rotation.x = -PI / 2;
    const stack = []; for (let i = 0; i < 8; i++) { const p2 = group(k.world, 1.8, 0, .2); block(.5, .1, .5, '#c98d5a', { parent: p2, y: i * .12 }); block(.44, .03, .44, '#ff9a1f', { parent: p2, y: i * .12 + .1 }); fxAll(p2); stack.push(p2); }
    const lb = label(k, '10 YEARS', ORANGE, .3, 2.25, .2, .2);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [0, 1.8, 7.8], look: [0, 2.7, -5], fov: 62 }, { t: (tCut - .02) / k.dur, pos: [0, 1.7, 7.2], look: [0, 2.6, -5], fov: 62 },
      { t: tCut / k.dur, pos: [0, 1.4, 4.8], look: [.1, 1.1, .5], fov: 56 }, { t: 1, pos: [0, 1.35, 4.5], look: [.1, 1.1, .5], fov: 56 }], { ease: x => clamp(x) });
    return t => {
      pop(lb, t, tP + .6);
      stack.forEach((s, i) => s.visible = t > tP + .6 + i * .15);
      pie.visible = t > tP;
      kids.forEach((p, i) => p.set(k.T, merge(pose.cheer(k.T + i))));
      nora.set(k.T, t > tP ? merge(pose.cheer(k.T), { head: { yaw: .3 } }) : merge(pose.wave(k.T, 'R', 8), { face: { mouth: 'grin', eyes: 'happy' } }));
      gp.set(k.T, t > tP ? { armR: { fwd: 1.5, out: .1 }, face: { mouth: 'grin', eyes: 'happy' } } : { face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'On Monday', mood: 'magic' }, { at: 'So the fair', mood: 'party' }, { at: 'But what', mood: 'warm' }]);
  S.sfx('chime', 'blue ribbon', { gain: .5 });
  S.sfx('coin', 'forty', { gain: .5 });
  S.sfx('pop', 'tiny seed', { gain: .5 });
  S.sfx('splash', 'I watered', { gain: .3 });
  S.sfx('pop', 'size of a ball', { gain: .5 });
  S.sfx('rumble', 'size of a car', { gain: .5 });
  S.sfx('rumble', 'bigger than', { gain: .7 });
  S.sfx('tada', 'I won', { gain: .7 });
  S.sfx('knock', 'carved', { gain: .5 });
  S.sfx('slide', 'a slide', { gain: .5 });
  S.sfx('aww', 'pumpkin pie', { gain: .4 });
}
