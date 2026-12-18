// 11 The Summer Snowman — Max makes snow in July. His tiny snowman Frank lives in the freezer and opens an ice cream shop.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, ground, house, building, text3D, sign,
    glow, burst, precip, pointLight, townsperson, crowd, street, room, table, crate, quadruped, collider, rng, lowHouse, tree, fence } = L;

  const WINTER = { top: '#8fc4ff', mid: '#dcefff', bot: '#ffffff', sun: { color: '#fff6ea', i: 2.2, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#c9d8e8', i: 1.2 }, fog: ['#e4f0fb', 30, 150] };
  const SPRING = { top: '#62bcff', mid: '#d4f0ff', bot: '#fff6dc', sun: { color: '#fff4dc', i: 2.5, dir: [.3, 1, .5] }, hemi: { sky: '#ffffff', ground: '#b0c890', i: 1.1 }, fog: ['#d6efff', 35, 170] };
  const DRY = { top: '#a7bfd6', mid: '#dfe6ec', bot: '#efe6d6', sun: { color: '#fff1e0', i: 2.1, dir: [-.4, 1, .6] }, hemi: { sky: '#eef2f6', ground: '#a8a088', i: 1.05 }, fog: ['#dfe4ea', 30, 140] };
  const HOT = { top: '#2f9cff', mid: '#9fdcff', bot: '#fff0b0', sun: { color: '#fff0c8', i: 2.9, dir: [.2, 1, .4] }, hemi: { sky: '#fffbe8', ground: '#c8b070', i: 1.2 }, fog: ['#ffeec0', 35, 170], exposure: 1.05 };
  const INSIDE = { top: '#bfe6ff', mid: '#eaf6ff', bot: '#ffffff', sun: { color: '#fff6ea', i: 1.8, dir: [.5, 1, .8] }, hemi: { sky: '#ffffff', ground: '#e8d8c0', i: 1.3 }, fog: ['#eaf6ff', 30, 120] };
  S.palette = WINTER;

  const MAX = S.cast('max', { age: 'kid', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14' }, hat: 'cap', hatColor: '#3f7be0', top: { type: 'hoodie', color: '#ff7043' }, pants: '#34446b', shoes: '#ffffff', speaker: 'max' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#c98d63', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'sweater', color: '#5ec8ff' }, pants: '#3b3b46', shoes: '#ffffff' });
  const ICE = '#5ec8ff';

  // ---------- helpers ----------
  // a blocky snowman, facing +z. s = scale (1 = about 1.6 m tall)
  const snowman = (k, x, z, o = {}) => {
    const s = o.s ?? 1, g = group(k.world, x, o.y ?? 0, z); g.rotation.y = o.face ?? 0;
    const W = '#fbfdff';
    const body = group(g);
    block(.9 * s, .78 * s, .9 * s, W, { parent: body, r: .22 * s, m: { rough: .9 } });
    block(.66 * s, .58 * s, .66 * s, W, { parent: body, y: .74 * s, r: .18 * s, m: { rough: .9 } });
    const head = group(body, 0, 1.28 * s, 0);
    block(.5 * s, .46 * s, .5 * s, W, { parent: head, r: .12 * s, m: { rough: .9 } });
    const eyes = group(head, 0, .27 * s, .255 * s);
    for (const sx of [-1, 1]) box(.07 * s, .08 * s, .03 * s, '#1b1b22', { parent: eyes, x: sx * .1 * s, r: 0, cast: false });
    box(.06 * s, .06 * s, .22 * s, '#ff8a1f', { parent: head, y: .18 * s, z: .33 * s, r: .01, cast: false });
    const mouth = group(head, 0, .08 * s, .255 * s);
    for (let i = 0; i < 4; i++) box(.04 * s, .04 * s, .03 * s, '#1b1b22', { parent: mouth, x: (i - 1.5) * .07 * s, y: (i === 0 || i === 3) ? .02 * s : 0, r: 0, cast: false });
    for (let i = 0; i < 2; i++) box(.06 * s, .06 * s, .03 * s, '#1b1b22', { parent: body, y: (.62 + i * .2) * s, z: .335 * s, r: 0, cast: false });
    const arms = [-1, 1].map(sx => { const a = group(body, sx * .3 * s, .9 * s, 0); const st = box(.05 * s, .55 * s, .05 * s, '#7a4a2a', { parent: a, y: .25 * s, r: 0 }); a.rotation.z = -sx * 1.0; return a; });
    if (o.hat) { block(.38 * s, .32 * s, .38 * s, o.hat, { parent: head, y: .46 * s, r: .03 }); block(.56 * s, .05 * s, .56 * s, o.hat, { parent: head, y: .46 * s, r: .02 }); }
    if (o.scarf) block(.56 * s, .1 * s, .56 * s, o.scarf, { parent: body, y: 1.04 * s, r: .04 });
    g.traverse(m => { if (m.isMesh) collider(m, o.name || 'snowman', !!o.dyn); });
    if (o.fx) g.traverse(m => { m.userData.fx = true; });
    const sw = []; // sweat drops
    if (o.sweat) for (let i = 0; i < 3; i++) { const d = box(.05 * s, .08 * s, .05 * s, '#7fd3ff', { parent: head, x: (i - 1) * .2 * s, y: .45 * s, z: .2 * s, r: 0, cast: false, m: { emissive: '#7fd3ff', ei: .4 } }); d.userData.fx = true; sw.push(d); }
    g.s = s; g.body = body; g.head = head; g.eyes = eyes; g.mouth = mouth; g.arms = arms;
    g.wave = (T, side = 1) => { arms[side].rotation.z = -(side ? 1 : -1) * (2.2 + Math.sin(T * 9) * .35); };
    g.blink = (T, open = true) => { const b = (T * .7 + x) % 3.3 < .12; eyes.scale.y = !open ? .15 : b ? .2 : 1; };
    g.talk = (on, T) => { mouth.scale.y = on ? 1 + Math.abs(Math.sin(T * 18)) * 2.2 : 1; };
    let swOn = true; g.sweatOn = on => { swOn = on; };
    g.sweat = (T) => sw.forEach((d, i) => { const u = (T * .9 + i / 3) % 1; d.position.y = (.45 - u * .5) * s; d.position.x = ((i - 1) * .22 + (i - 1) * u * .1) * s; d.visible = swOn && u < .9; });
    return g;
  };
  const snowFall = (k, o = {}) => { const p = precip({ kind: 'snow', n: o.n ?? 220, area: o.area || [16, 9, 14], size: .06, speed: .9, seed: o.seed ?? 3 }); p.position.set(o.x ?? 0, 0, o.z ?? 0); k.add(p); return p; };
  const winter = (k, o = {}) => {
    k.palette(WINTER);
    k.backdropOpts = { particles: 0, ...(o.bd || {}) };
    ground(k, '#f4f8fc', { tile: 3 });
    street(k, { n: o.n ?? 4, z: o.z ?? -9, spacing: 7.5, seed: o.seed ?? 51, roofs: ['#ffffff', '#f4f8fc', '#ffffff'] });
    return snowFall(k, o);
  };
  const yard = (k, P, color, o = {}) => {
    k.palette(P);
    ground(k, color, { tile: 3 });
    const h = house({ w: 5, d: 4, h: 3, wall: '#ffe0b2', roof: '#e57373' }); h.position.set(o.hx ?? -1.5, 0, o.hz ?? -6); k.add(h, { col: 'home' });
    const f = fence(10, '#ffffff'); f.position.set(0, 0, o.fz ?? -3.4); k.add(f, { col: 'fence' });
    return h;
  };
  const kitchen = (k, o = {}) => {
    k.palette(INSIDE);
    room(k, { w: 8, d: 6, h: 3.4, wall: '#fff3d6', floor: '#d9b88f', window: [-1.8, 1.9] });
    k.add(block(3.6, .9, .7, '#f4f4f8', { x: 1.6, z: -2.6 }), { col: 'counter' });
    k.add(block(3.7, .06, .76, '#8fa3b8', { x: 1.6, y: .9, z: -2.6, r: .01 }), { col: 'counter' });
  };
  const blender = () => { const g = group(); block(.3, .22, .3, '#e94b3c', { parent: g, r: .04 }); block(.26, .42, .26, '#d8f2ff', { parent: g, y: .22, r: .03, m: { rough: .1, metal: .1 } }); block(.28, .05, .28, '#333', { parent: g, y: .64, r: .01 }); return g; };
  const cubes = (k, parent, n, w, d, seed, y = 0) => { const R = rng(seed); for (let i = 0; i < n; i++) { const c = box(.09, .09, .09, '#e6f7ff', { parent, x: R.range(-w / 2, w / 2), y: y + .045 + Math.floor(i / 12) * .09, z: R.range(-d / 2, d / 2), r: .015, m: { rough: .15, emissive: '#cfefff', ei: .15 } }); c.rotation.y = R() * 3; c.userData.fx = true; } };
  // a freezer with a hinged door (door opens toward +z, hinge on the left)
  const freezer = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z); g.rotation.y = o.face ?? 0;
    const C = '#f6f8fb';
    block(1.1, .08, .8, C, { parent: g }); block(1.1, .08, .8, C, { parent: g, y: 1.82 });
    block(.06, 1.9, .8, C, { parent: g, x: -.52 }); block(.06, 1.9, .8, C, { parent: g, x: .52 }); block(1.1, 1.9, .06, C, { parent: g, z: -.37 });
    block(.98, .04, .7, '#dfe9f2', { parent: g, y: .95, r: .005 });
    g.traverse(m => { if (m.isMesh) collider(m, 'freezer', false); });
    const inner = glow('#bfeaff', 1.4, .25); inner.position.set(0, 1.2, 0); g.add(inner);
    const hinge = group(g, -.55, 0, .44);
    const dr = block(1.1, 1.9, .07, C, { parent: hinge, x: .55, r: .02 }); box(.05, .5, .06, '#b8c4d0', { parent: hinge, x: 1.0, y: 1.1, z: .06, r: .01 });
    dr.traverse(m => collider(m, 'fdoor', true));
    g.door = hinge; g.open = a => { hinge.rotation.y = -a; };
    return g;
  };
  const wagon = (k, x, z, face = 0) => {
    const g = group(k.world, x, 0, z); g.rotation.y = face;
    block(.7, .26, 1.0, '#e53935', { parent: g, y: .18, r: .03 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.06, .16, .16, '#222', { parent: g, x: sx * .37, y: .08, z: sz * .34, r: .02 });
    const handle = box(.04, .04, .6, '#222', { parent: g, y: .3, z: .78, r: 0 }); handle.rotation.x = -.5;
    g.traverse(m => { if (m.isMesh) collider(m, 'wagon', true); });
    cubes(k, g, 14, .55, .8, 7, .31);
    return g;
  };
  const label = (k, str, c, x, y, z, s = .5) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const sunGlare = k => { const g = glow('#fff2a0', 14, .5); g.position.set(-8, 12, -30); k.add(g); return g; };
  const heat = (k, n = 26) => { const b = []; const R = rng(5); for (let i = 0; i < n; i++) { const m = box(.04, .3, .04, '#fff8d0', { x: R.range(-5, 5), y: R.range(.3, 2.5), z: R.range(-4, 3), r: 0, cast: false, m: { emissive: '#fff4c0', ei: .5, opacity: .35 } }); m.userData.fx = true; k.add(m); b.push([m, R()]); } return T => b.forEach(([m, p]) => { m.position.y = .3 + ((T * .5 + p) % 1) * 2.2; }); };

  // ================= SHOTS =================

  // 0. In my town, snowmen come alive. On the first snow of the year, everybody builds one,
  S.shot('In my town', k => {
    const snow = winter(k);
    const sm = snowman(k, -.6, -.6, { face: .35, hat: '#1b1b22', scarf: '#e53935' });
    const max = k.person('max', { x: .75, z: .5, face: -.5 });
    const kids = [[-3.0, -3.2], [2.8, -3.6]].map(([x, z], i) => k.person(townsperson(1101 + i, { age: 'kid' }), { x, z, face: .4 - i * .8 }));
    const balls = [[-2.63, -2.33], [2.43, -2.73]].map(([x, z], i) => { const b = block(.7, .6, .7, '#fbfdff', { x, z, r: .18 }); k.add(b, { col: 'ball' + i }); return b; });
    const tA = k.at('come alive'), tB = k.at('everybody builds');
    const sp = burst({ n: 30, colors: ['#ffffff', '#cfefff'], glow: true, speed: 1.4, gravity: .5, life: 1.2, seed: 2 }); sp.position.set(-.6, 1.5, -.4); k.add(sp);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.5, 1.4, 3.6], look: [0, 1.15, -.4], fov: 46 }, { t: (tA + .6) / k.dur, pos: [.5, 1.5, 4.2], look: [0, 1.15, -.6], fov: 48 }, { t: 1, pos: [.3, 1.9, 6.4], look: [0, 1.1, -1.6], fov: 54 }]);
    return t => {
      snow.update(k.T);
      const on = t > tA;
      sm.blink(k.T, on); if (on) sm.wave(k.T, 1);
      sm.head.rotation.y = on ? Math.sin(k.T * 2) * .15 : 0;
      sp.update(t - tA);
      kids.forEach((p, i) => p.set(k.T, merge({ armL: { fwd: .9 + Math.sin(k.T * 4 + i) * .2 }, armR: { fwd: .9 + Math.cos(k.T * 4 + i) * .2 } }, { torso: { lean: .12 }, face: { mouth: 'grin', eyes: 'happy' } })));
      balls.forEach((b, i) => b.scale.setScalar(.6 + .4 * span(t, tB - 1 + i * .3, k.dur)));
      max.set(k.T, merge(on ? pose.wave(k.T, 'L', 7) : {}, { head: { yaw: -.7 }, face: on ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'smile' } }));
    };
  });

  // 1. and they help out all winter. They shovel driveways.
  S.shot('one, and they', k => {
    const snow = winter(k, { seed: 52 });
    const drive = block(3, .02, 6, '#c9c4b8', { x: -.6, z: -1, r: 0 }); drive.userData.fx = true; k.add(drive);
    const sm = snowman(k, -.9, -1.2, { face: .5, scarf: '#ffd23f', name: 'smA' });
    const sh = group(k.world, -.55, 0, -.75); box(.06, 1.1, .06, '#8a5a3b', { parent: sh, y: .6, r: 0 }); block(.4, .06, .35, '#9aa4ae', { parent: sh, y: .02, z: .15, r: .01 }); sh.traverse(m => m.userData.fx = true);
    const pile = block(1.2, .4, 1, '#ffffff', { x: -2.6, z: -.6, r: .2 }); k.add(pile, { col: 'snowpile' });
    const sm2 = snowman(k, 2.4, -3.2, { face: -.3, s: .9, hat: '#3f7be0', name: 'smB' });
    const max = k.person('max', { x: .25, z: .7, face: -.5 });
    const tS = k.at('They shovel');
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.4, 1.5, 4.4], look: [-.2, 1.0, -1.0], fov: 50 }, { t: 1, pos: [-.3, 1.4, 3.8], look: [-.4, 1.0, -1.0], fov: 48 }]);
    return t => {
      snow.update(k.T);
      const dig = t > tS ? Math.sin(k.T * 5) : 0;
      sm.blink(k.T); sm.arms[0].rotation.z = 1.6 + dig * .3; sm.arms[1].rotation.z = -1.6 - dig * .3; sm.body.rotation.x = .08 + dig * .05;
      sh.rotation.x = .3 + dig * .25;
      sm2.blink(k.T + 1); sm2.wave(k.T, 0);
      max.set(k.T, merge(pose.point('L', .1), { head: { yaw: -.5 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 2. They walk dogs. They're great at hide and seek.
  S.shot('They walk dogs', k => {
    const snow = winter(k, { seed: 53 });
    const tH = k.at("They're great");
    const smB = snowman(k, -2.2, -1.6, { face: PI / 2, scarf: '#ff6b9a', name: 'smB', dyn: true });
    const dog = quadruped('dog', { name: 'dog' }); k.add(dog.root);
    const smC = snowman(k, 1.5, -5.3, { s: .95, face: -.2, name: 'smC', dyn: true });
    const tr = tree({ h: 3.2, pine: true, leaf: '#3f8f5a', seed: 3 }); tr.position.set(1.5, 0, -3.2); k.add(tr, { col: 'pine' });
    const seeker = k.person(townsperson(1111, { age: 'kid' }), { x: 3.2, z: -.6, face: -1.1 });
    const max = k.person('max', { x: .2, z: .7, face: .3 });
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.6, 1.5, 4.8], look: [-.6, 1.0, -1.4], fov: 52 }, { t: 1, pos: [.9, 1.55, 4.8], look: [1.0, 1.0, -1.8], fov: 52 }]);
    return t => {
      snow.update(k.T);
      const u = clamp(t / k.dur);
      smB.position.x = lerp(-2.2, .2, u); smB.blink(k.T); smB.arms[1].rotation.z = -1.3;
      dog.place(lerp(-1.3, 1.1, u), -.45, PI / 2); dog.set(k.T, { walk: k.T * 8, amp: .4 });
      const pk = span(t, tH + .2, tH + .7);
      smC.position.x = 1.5 + pk * 1.2; smC.blink(k.T);
      seeker.set(k.T, { armL: { fwd: 2.6, out: .1 }, armR: { fwd: 2.6, out: .1 }, head: { pitch: .25 }, face: { mouth: 'smile', eyes: 'closed' } });
      max.set(k.T, merge(t > tH ? { armL: { fwd: 2.2, out: .2 } } : pose.wave(k.T, 'R', 6), { head: { yaw: t > tH ? .45 : -.4 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 3. they melt into puddles, and everybody cries. But this year, it didn't snow. Not once.
  S.shot('they melt', k => {
    k.palette(SPRING);
    ground(k, '#8fd07a', { tile: 3 });
    street(k, { n: 4, z: -9, spacing: 7.5, seed: 54 });
    const tC = k.at('everybody cries'), tY = k.at('But this year'), tN = k.at('Not once');
    const sm = snowman(k, 0, -1.0, { scarf: '#ff6b9a', name: 'melt', dyn: true });
    const pud = block(1.4, .02, 1.2, '#9fdcff', { x: 0, z: -1.0, r: 0, m: { rough: .05, metal: .2 } }); pud.userData.fx = true; k.add(pud);
    const max = k.person('max', { x: .85, z: 1.0, face: -.6 });
    const kid = k.person(townsperson(1121, { age: 'kid', girl: true }), { x: -.95, z: .9, face: .6 });
    const tears = [max, kid].map(p => { const g = group(p.limbs.head.p); for (const sx of [-1, 1]) { const d = box(.04, .1, .03, '#7fd3ff', { parent: g, x: sx * .11, y: p.d.headH * .35, z: p.d.headD / 2 + .02, r: 0, cast: false, m: { emissive: '#7fd3ff', ei: .5 } }); d.userData.fx = true; } return g; });
    const ns = label(k, 'NO SNOW', '#5a6a7a', 0, 2.6, -1.4, .42);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [.1, 1.5, 4.8], look: [0, .9, -.4], fov: 54 }, { t: (tY - .2) / k.dur, pos: [.1, 1.35, 4.3], look: [0, .85, -.4], fov: 54 }, { t: 1, pos: [.5, 1.1, 4.4], look: [.4, 1.6, -1], fov: 54 }]);
    return t => {
      const m = ease.inOut(span(t, 0, tC + .3));
      sm.body.scale.set(1 + m * .3, Math.max(.05, 1 - m), 1 + m * .3); sm.blink(k.T, m < .7);
      pud.scale.setScalar(.4 + m * .9);
      const cry = t > tC && t < tY;
      tears.forEach(g => { g.visible = cry; g.position.y = -((k.T * 2) % 1) * .1; });
      pop(ns, t, tY + .5);
      max.set(k.T, merge(t > tN ? pose.shrug() : {}, { head: { pitch: t > tY && t < tN ? -.4 : .15 }, face: cry ? { mouth: 'frown', eyes: 'closed', brows: 'sad' } : t > tY ? { mouth: 'frown', brows: 'sad' } : { mouth: 'o', brows: 'sad' } }));
      kid.set(k.T, merge(cry ? { armL: { fwd: 2.3, out: .2 }, armR: { fwd: 2.3, out: .2 } } : {}, { head: { pitch: t > tY ? -.35 : 0 }, face: cry ? { mouth: 'frown', eyes: 'closed', brows: 'sad' } : { mouth: 'o', brows: 'sad' } }));
    };
  });

  // 4. So I made my own snow, with a blender and four hundred ice cubes. In July.
  S.shot('So I made', k => {
    kitchen(k);
    const bl = blender(); bl.position.set(1.0, .93, -2.6); k.add(bl); bl.traverse(m => { if (m.isMesh) collider(m, 'blender', false); });
    const tray = group(k.world, 2.1, .93, -2.6); cubes(k, tray, 30, .9, .5, 3);
    const tB = k.at('a blender'), tI = k.at('four hundred'), tJ = k.at('In July');
    const n400 = label(k, '400', ICE, 2.1, 1.8, -2.5, .4);
    const cal = group(k.world, -1.0, 2.0, -2.97); block(1.0, .9, .05, '#ffffff', { parent: cal, y: -.45, r: .02 }); block(1.0, .22, .06, '#e53935', { parent: cal, y: .23, r: .01 }); cal.traverse(m => m.userData.fx = true);
    const jul = label(k, 'JULY', '#e53935', -1.0, 1.75, -2.9, .26);
    const spray = burst({ n: 60, colors: ['#ffffff', '#e6f7ff'], speed: 2.2, gravity: 2, life: 1.6, size: .06, seed: 4 }); spray.position.set(1.0, 1.6, -2.6); k.add(spray);
    const pile = block(.7, .3, .5, '#ffffff', { x: .1, y: .9, z: -2.55, r: .15 }); k.add(pile); pile.userData.fx = true;
    const sun = glow('#fff2a0', 3, .6); sun.position.set(-1.8, 1.9, -2.9); k.add(sun);
    const max = k.person('max', { x: -.2, z: -1.5, face: 1.3 });
    k.shadow(0, 0, -2, 6);
    k.cam([{ t: 0, pos: [1.9, 1.5, 1.9], look: [.35, 1.15, -1.9], fov: 56 }, { t: (tJ - .4) / k.dur, pos: [1.7, 1.5, 1.6], look: [.3, 1.15, -1.9], fov: 56 }, { t: 1, pos: [.9, 1.5, 1.5], look: [-.5, 1.3, -2.2], fov: 54 }]);
    return t => {
      const on = t > tB && t < tJ;
      bl.position.x = 1.0 + (on ? Math.sin(k.T * 60) * .01 : 0);
      spray.update(on ? (t - tB) % 1.6 : -1);
      pile.scale.set(1, .2 + span(t, tB, tJ) * 1.4, 1);
      pop(n400, t, tI); n400.visible = t > tI && t < tJ; n400.rotation.y = Math.sin(k.T * 2) * .2;
      pop(jul, t, tJ);
      max.set(k.T, merge(t > tJ ? pose.point('L', .3) : pose.point('R', .1), { head: { yaw: t > tJ ? -.9 : .2 }, face: t > tJ ? { mouth: 'grin', eyes: 'squint', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 5. And I built the smallest snowman in history. His name is Frank. Frank woke up, looked around,
  S.shot('And I built', k => {
    yard(k, HOT, '#7cc95e');
    sunGlare(k); const ht = heat(k);
    const tb = table(1.2, .8, .7, '#b9784a'); tb.position.set(.2, 0, -.6); k.add(tb, { col: 'table' });
    const pl = block(.7, .08, .5, '#ffffff', { x: .2, y: .74, z: -.6, r: .03 }); k.add(pl); pl.userData.fx = true;
    const frank = snowman(k, .2, -.6, { s: .32, y: .78, name: 'frank', fx: true, sweat: true });
    const nm = label(k, 'FRANK', ICE, .2, 1.6, -.6, .2);
    const max = k.person('max', { x: 1.35, z: .3, face: -.9 });
    const tS = k.at('smallest'), tN = k.at('His name'), tW = k.at('woke up'), tL = k.at('looked around');
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [.8, 1.4, 4.0], look: [.78, 1.0, -.15], fov: 50 }, { t: 1, pos: [.6, 1.25, 3.3], look: [.78, 1.0, -.15], fov: 50 }]);
    return t => {
      ht(k.T);
      const b = span(t, 0, tS + .3);
      frank.scale.setScalar(Math.max(.01, b));
      pop(nm, t, tN + .2); nm.visible = t > tN + .2 && t < tW;
      frank.blink(k.T, t > tW);
      frank.head.rotation.y = t > tL ? Math.sin((t - tL) * 3) * .6 : 0;
      frank.sweat(k.T); frank.sweatOn(t > tL);
      const build = t < tS;
      max.set(k.T, merge(build ? { armL: { fwd: 1.3 + Math.sin(k.T * 7) * .15 }, armR: { fwd: 1.3 - Math.sin(k.T * 7) * .15 } } : t < tN ? pose.point('R', .2) : { armL: { fwd: .5 }, armR: { fwd: .5 } }, { torso: { lean: build ? .12 : .06 }, head: { pitch: .2 }, face: build ? { mouth: 'flat', brows: 'focus', eyes: 'squint' } : t > tW ? { mouth: 'grin', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 6. and said, "Why is it so hot?" Fair question.
  S.shot('and said', k => {
    yard(k, HOT, '#7cc95e');
    sunGlare(k); const ht = heat(k);
    const tb = table(1.2, .8, .7, '#b9784a'); tb.position.set(.2, 0, -.6); k.add(tb, { col: 'table' });
    const pl = block(.7, .08, .5, '#ffffff', { x: .2, y: .74, z: -.6, r: .03 }); k.add(pl); pl.userData.fx = true;
    const frank = snowman(k, .2, -.6, { s: .32, y: .78, name: 'frank', fx: true, sweat: true });
    const max = k.person('max', { x: 1.35, z: .3, face: -.9 });
    const tF = k.at('Fair question'), tE = S.timeOf('so hot', 0) - k.t0 + .5;
    k.shadow(0, 0, 0, 6);
    k.cam([{ t: 0, pos: [.6, 1.25, 3.3], look: [.78, 1.0, -.15], fov: 50 }, { t: 1, pos: [.9, 1.25, 3.0], look: [.78, 1.0, -.15], fov: 52 }]);
    return t => {
      ht(k.T); frank.blink(k.T); frank.sweat(k.T);
      frank.talk(t < tE, k.T); frank.wave(k.T * 1.6, 1); frank.arms[0].rotation.z = 1.8;
      max.set(k.T, merge(t > tF ? pose.shrug() : {}, { head: { yaw: t > tF ? .6 : -.1 }, face: t > tF ? { mouth: 'flat', eyes: 'open', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 7. So now, Frank lives in our freezer. He comes out for ten minutes at a time,
  S.shot('So now, Frank', k => {
    kitchen(k);
    const fz = freezer(k, -2.2, -2.4, { face: 0 });
    const frank = snowman(k, -2.2, -2.45, { s: .32, y: .97, name: 'frank', fx: true });
    const max = k.person('max', { x: -.9, z: -1.1, face: -.9 });
    const bl = blender(); bl.position.set(1.0, .93, -2.6); k.add(bl);
    const tT = k.at('ten minutes'); const tm = label(k, '10:00', '#ff7043', -1.3, 2.25, -2.3, .26);
    k.shadow(-1, 0, -2, 6);
    k.cam([{ t: 0, pos: [.2, 1.5, 1.8], look: [-1.8, 1.15, -2.2], fov: 50 }, { t: 1, pos: [.0, 1.45, 1.4], look: [-1.8, 1.15, -2.2], fov: 48 }]);
    return t => {
      fz.open(.2 + ease.out(span(t, 0, .5)) * 1.7);
      frank.blink(k.T); frank.wave(k.T, 1);
      pop(tm, t, tT); if (t > tT + .3) tm.scale.setScalar(1 + Math.sin(k.T * 8) * .05);
      max.set(k.T, merge(pose.point('R', .1), { head: { yaw: .2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 8. in a wagon full of ice. He walks the dog. Very slowly.
  S.shot('in a wagon', k => {
    yard(k, HOT, '#7cc95e', { fz: -4.4 });
    sunGlare(k); const ht = heat(k);
    const tD = k.at('walks the dog'), tV = k.at('Very slowly');
    const wg = wagon(k, 0, 0, PI / 2);
    const frank = snowman(k, 0, 0, { s: .32, y: .34, name: 'frank', fx: true, sweat: true });
    const max = k.person('max', { x: 1.3, z: 0, face: PI / 2 });
    const tm = label(k, '10:00', '#ff7043', 0, 1.3, 0, .2);
    const dog = quadruped('dog', { name: 'dog' }); k.add(dog.root);
    const leash = box(.02, .02, 1, '#e53935', { r: 0, cast: false }); leash.userData.fx = true; k.add(leash);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.2, 1.3, 4.4], look: [.6, .75, -.3], fov: 54 }, { t: (tD) / k.dur, pos: [.9, 1.25, 4.2], look: [1.3, .75, -.3], fov: 54 }, { t: 1, pos: [1.1, 1.2, 3.9], look: [1.4, .7, -.4], fov: 54 }]);
    return t => {
      ht(k.T);
      const pull = t < tD ? t * .35 : tD * .35 + (t - tD) * .06;
      wg.position.x = pull; frank.position.x = pull; tm.position.x = pull;
      tm.visible = t < tD; tm.rotation.y = .2;
      max.root.position.x = pull + 1.25;
      max.set(k.T, merge(t < tD ? pose.walk(k.T * 6, .35) : {}, { armL: { fwd: .5 }, head: { yaw: t < tD ? .9 : .7 }, face: { mouth: 'smile', eyes: 'happy' } }));
      frank.blink(k.T); frank.sweat(k.T); frank.arms[1].rotation.z = t > tD ? -1.4 : -1.0;
      dog.place(pull + 1.0, -.95, PI / 2); dog.set(k.T, { walk: t > tD ? k.T * 1.2 : k.T * 6, amp: t > tD ? .15 : .35 });
      frank.updateMatrixWorld(true);
      const a = new THREE.Vector3(); frank.arms[1].children[0].getWorldPosition(a); const b = new THREE.Vector3(pull + 1.2, .5, -.95);
      const d = b.clone().sub(a); leash.position.copy(a).add(b).multiplyScalar(.5); leash.scale.z = d.length(); leash.lookAt(b);
      leash.visible = t > tD - .1;
    };
  });

  // 9. Everybody said he wouldn't last. But Frank had a plan.
  S.shot('Everybody said', k => {
    k.palette(HOT);
    ground(k, '#7cc95e', { tile: 3 });
    street(k, { n: 4, z: -8, spacing: 7.5, seed: 56 });
    sunGlare(k);
    const folk = [[-2.2, -1.6], [-.6, -2.4], [1.4, -2.2], [2.8, -1.2]].map(([x, z], i) => k.person(townsperson(1131 + i, { age: i === 1 ? 'kid' : 'adult' }), { x, z, face: .3 - i * .2 }));
    const wg = wagon(k, -.3, .4, .3);
    const frank = snowman(k, -.3, .4, { s: .32, y: .34, name: 'frank', fx: true, sweat: true });
    const max = k.person('max', { x: .9, z: .9, face: -.3 });
    const tP = k.at('Frank had a plan');
    const bulb = group(k.world, -.3, 1.4, .4); box(.18, .22, .18, '#fff3a0', { parent: bulb, r: .06, m: { emissive: '#ffe14a', ei: 1.2 } }); box(.1, .08, .1, '#888', { parent: bulb, y: -.14, r: .01 }); bulb.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.4, 1.7, 4.8], look: [0, 1.1, -1.4], fov: 52 }, { t: (tP - .2) / k.dur, pos: [.3, 1.5, 4.2], look: [0, 1.0, -1.0], fov: 52 }, { t: 1, pos: [.5, 1.2, 3.5], look: [.25, .9, .4], fov: 50 }]);
    return t => {
      frank.blink(k.T); frank.sweat(k.T);
      folk.forEach((p, i) => p.set(k.T, merge(pose.shrug(), { head: { roll: Math.sin(k.T * 3 + i) * .15 }, face: { mouth: 'frown', brows: 'down' } })));
      pop(bulb, t, tP + .2);
      frank.arms[1].rotation.z = t > tP ? -2.6 : -1.0;
      max.set(k.T, { head: { yaw: -.4, pitch: .25 }, face: t > tP ? { mouth: 'smirk', eyes: 'squint' } : { mouth: 'flat', brows: 'down' } });
    };
  });

  // 10. Last week, he opened the first ice cream shop in town.
  S.shot('Last week', k => {
    k.palette(HOT);
    ground(k, '#7cc95e', { tile: 3 });
    street(k, { n: 4, z: -10, spacing: 8, seed: 57 });
    k.add(block(14, .02, 3, '#d8cfc0', { z: 1.2, r: 0 }));
    const shop = building({ w: 6, d: 4.5, h: 4, color: '#ffd6e8', sign: 'ICE CREAM', signFg: ICE, roofColor: '#ff6fb5' }); shop.position.set(0, 0, -3.2); k.add(shop, { col: 'shop' });
    const cone = group(k.world, 2.4, 4.3, -1.0); block(.5, .9, .5, '#e0a35a', { parent: cone, r: .08 }); block(.7, .6, .7, '#ffb3d1', { parent: cone, y: .75, r: .25 }); block(.5, .4, .5, ICE, { parent: cone, y: 1.2, r: .2 }); cone.traverse(m => m.userData.fx = true);
    const line = [[-2.2, .3], [-1.2, .9], [-.2, 1.5], [.9, 1.9]].map(([x, z], i) => k.person(townsperson(1141 + i, { age: i % 2 ? 'kid' : 'adult' }), { x, z, face: PI - .6 }));
    const max = k.person('max', { x: 1.9, z: 1.4, face: -.6 });
    const tO = k.at('opened');
    const conf = burst({ n: 50, colors: ['#ff6fb5', ICE, '#ffe14a', '#ffffff'], speed: 3, gravity: 3, life: 2, seed: 9 }); conf.position.set(0, 3.6, -1); k.add(conf);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [3.4, 1.8, 6.6], look: [.4, 2.0, -2], fov: 54 }, { t: 1, pos: [3.0, 1.7, 6.0], look: [.4, 2.1, -2], fov: 54 }]);
    return t => {
      conf.update(t - tO);
      cone.rotation.y = k.T * .8;
      line.forEach((p, i) => p.set(k.T, { head: { yaw: Math.sin(k.T + i) * .2 }, face: { mouth: 'smile' } }));
      max.set(k.T, merge(t > tO ? pose.cheer(k.T) : {}, { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 11. He works inside the freezer. Business is great.
  const shopInside = k => {
    k.palette(INSIDE);
    room(k, { w: 8, d: 6, h: 3.4, wall: '#e8f7ff', floor: '#f4d9c6', window: [-1.8, 1.9] });
    k.add(block(4.4, 1.0, .7, '#ffb3d1', { x: 0, z: -1.2 }), { col: 'counter' });
    k.add(block(4.5, .06, .8, '#ffffff', { x: 0, y: 1.0, z: -1.2, r: .01 }), { col: 'counter' });
    // the freezer case behind the counter: an open box, Frank stands inside
    const fc = group(k.world, 0, 0, -2.4);
    block(1.6, .1, .9, '#f6f8fb', { parent: fc, y: .6 }); block(1.6, .6, .06, '#f6f8fb', { parent: fc, y: .3, z: .42 });
    for (const sx of [-1, 1]) block(.06, 1.5, .9, '#f6f8fb', { parent: fc, x: sx * .8, y: .75 });
    block(1.6, 1.5, .06, '#f6f8fb', { parent: fc, y: .75, z: -.42 }); block(1.6, .08, .9, '#f6f8fb', { parent: fc, y: 1.5 });
    fc.traverse(m => { if (m.isMesh) collider(m, 'case', false); });
    const gl = glow('#bfeaff', 2, .35); gl.position.set(0, 1.1, -2.4); k.add(gl);
    const menu = sign('CONES  CUPS  NO HOT', 3.2, .5, '#ffffff', '#ff6fb5'); menu.position.set(0, 2.5, -2.98); k.add(menu);
    return fc;
  };
  S.shot('He works inside', k => {
    shopInside(k);
    const frank = snowman(k, 0, -2.4, { s: .32, y: .65, name: 'frank', fx: true });
    const cust = k.person(townsperson(1151, { age: 'adult', girl: true }), { x: -.8, z: -.3, face: PI - .3 });
    const max = k.person('max', { x: .85, z: .2, face: -.6 });
    const cone = group(k.world, 0, 0, 0); block(.08, .16, .08, '#e0a35a', { parent: cone, r: .02 }); block(.12, .1, .12, '#ffb3d1', { parent: cone, y: .12, r: .04 }); cone.traverse(m => m.userData.fx = true); k.add(cone);
    const tG = k.at('Business is great');
    const coins = burst({ n: 24, colors: ['#ffd23f', '#ffe9a0'], speed: 2, gravity: 3, life: 1.4, seed: 5 }); coins.position.set(0, 1.4, -1.2); k.add(coins);
    k.shadow(0, 0, -1, 7);
    k.cam([{ t: 0, pos: [-.2, 1.55, 3.5], look: [.3, 1.1, -1.4], fov: 54 }, { t: 1, pos: [-.1, 1.5, 3.2], look: [.3, 1.1, -1.4], fov: 54 }]);
    return t => {
      frank.blink(k.T); frank.wave(k.T, 1);
      const u = span(t, .3, 1.4);
      cone.position.set(lerp(0, -.3, u), 1.12, lerp(-1.9, -1.0, u));
      coins.update(t - tG);
      cust.set(k.T, merge({ armR: { fwd: 1.3 * span(t, .8, 1.3) } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      max.set(k.T, merge(t > tG ? pose.cheer(k.T) : {}, { head: { yaw: t > tG ? .4 : -.5 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 12. don't order hot chocolate.
  S.shot("don't order hot", k => {
    shopInside(k);
    const frank = snowman(k, 0, -2.4, { s: .32, y: .65, name: 'frank', fx: true, sweat: true });
    const cust = k.person(townsperson(1161, { age: 'adult' }), { x: -.6, z: -.3, face: PI - .3 });
    const mug = group(k.world, 0, 0, 0); block(.12, .14, .12, '#8a5a3b', { parent: mug, r: .02 }); mug.traverse(m => m.userData.fx = true); k.add(mug);
    const steam = []; for (let i = 0; i < 4; i++) { const s = box(.04, .14, .04, '#ffffff', { r: 0, cast: false, m: { opacity: .6, emissive: '#ffffff', ei: .3 } }); s.userData.fx = true; k.add(s); steam.push(s); }
    const max = k.person('max', { x: .9, z: .1, face: -.6 });
    const tH = k.at('hot chocolate');
    k.shadow(0, 0, -1, 7);
    k.cam([{ t: 0, pos: [.2, 1.5, 3.6], look: [.15, 1.1, -1.3], fov: 54 }, { t: (tH + .2) / k.dur, pos: [.2, 1.45, 3.3], look: [.15, 1.1, -1.3], fov: 54 }, { t: 1, pos: [.3, 1.4, 3.0], look: [.2, 1.1, -1.1], fov: 54 }]);
    return t => {
      cust.root.updateMatrixWorld(true);
      const v = new THREE.Vector3(); cust.arms[1].userData.hold.getWorldPosition(v); mug.position.copy(v);
      steam.forEach((s, i) => { const u = (k.T * .8 + i / 4) % 1; s.position.set(v.x + Math.sin(u * 6 + i) * .04, v.y + .1 + u * .4, v.z); s.visible = t > tH; });
      cust.set(k.T, merge({ armR: { fwd: 1.4 } }, { face: { mouth: 'smile' } }));
      const panic = t > tH;
      frank.blink(k.T); frank.sweat(k.T * (panic ? 3 : 1));
      frank.arms[0].rotation.z = panic ? 2.6 : 1.0; frank.arms[1].rotation.z = panic ? -2.6 : -1.0;
      frank.body.position.x = panic ? Math.sin(k.T * 30) * .015 : 0;
      max.set(k.T, merge(panic ? { armR: { fwd: 2.1, out: .2 } } : {}, { head: { yaw: panic ? .1 : -.4 }, face: panic ? { mouth: 'smirk', eyes: 'squint', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then in spring', mood: 'sad' }, { at: 'So I made', mood: 'comedy' }, { at: 'So now, Frank', mood: 'warm' }, { at: 'Last week', mood: 'party' }]);
  S.sfx('chime', 'come alive'); S.sfx('swoosh', 'They shovel', { gain: .4 }); S.sfx('step', 'walk dogs', { gain: .5 }); S.sfx('pop', "They're great", { gain: .5 });
  S.sfx('aww', 'everybody cries', { gain: .5 }); S.sfx('wind', 'Not once', { gain: .5 });
  S.sfx('machine', 'a blender'); S.sfx('pop', 'four hundred', { gain: .5 });
  S.sfx('sizzle', 'In July', { gain: .4 }); S.sfx('chime2', 'smallest');
  S.sfx('ding', 'His name is', { gain: .5 }); S.sfx('pop', 'woke up', { gain: .5 });
  S.sfx('door', 'So now, Frank'); S.sfx('step', 'Very slowly', { gain: .4 });
  S.sfx('ding', 'had a plan'); S.sfx('tada', 'opened', { gain: .5 }); S.sfx('coin', 'Business is great');
  S.sfx('sizzle', 'hot chocolate', { gain: .6 });
}
