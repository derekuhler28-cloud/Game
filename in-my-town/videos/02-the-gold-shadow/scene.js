// 02 The Gold Shadow — Nova has the only gold shadow in town.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, building, tree, text3D,
    glow, burst, precip, quadruped, room, crowd, street, sign, pointLight, fence, streetlight, townsperson, throne, bed, crib, lamp, desk, chair,
    rng, road, bush } = L;

  // ---------- palettes ----------
  const SUNSET = { top: '#ff7a59', mid: '#ffb36b', bot: '#ffe0a3', sun: { color: '#ffb36b', i: 2.6, dir: [-1, .45, .35] }, hemi: { sky: '#ffd3a0', ground: '#a07a5a', i: .9 }, fog: ['#ffc58a', 30, 140], exposure: 1.0 };
  const MORNING = { top: '#7cc6ff', mid: '#d6efff', bot: '#fff4dc', sun: { color: '#fff1d8', i: 2.5, dir: [.7, .8, .6] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.05 }, fog: ['#d2ecff', 35, 170] };
  const INDOOR = { top: '#fff7ea', mid: '#fdf1e2', bot: '#fdf1e2', sun: { color: '#fff3e0', i: 2.2, dir: [-.6, .9, .7] }, hemi: { sky: '#ffffff', ground: '#c9b398', i: .8 }, fog: ['#fdf1e2', 40, 120], fill: .25, exposure: .95 };
  const WOODS = { top: '#0b1440', mid: '#2c4a9a', bot: '#5a78c8', stars: 1, sun: { color: '#b4c4ff', i: 1.3, dir: [.4, 1, .6] }, hemi: { sky: '#9fb4ff', ground: '#2a3466', i: 1.15 }, fog: ['#3a58a8', 22, 80], exposure: 1.3, fill: .35, fillColor: '#a8b8ff' };
  S.palette = SUNSET;

  // ---------- cast ----------
  const NOVA = S.cast('nova', { age: 'kid', skin: '#7a4a2e', hair: { style: 'braids', color: '#141014' }, top: { type: 'raincoat', color: '#ffd23f' }, pants: '#3a4a7a', shoes: '#ff5f6d', speaker: 'nova', talk: false });
  const GOLDN = { ...NOVA, name: 'goldshadow', look: 'gold', speaker: 'shadow', talk: true };
  const NOVA_BABY = { ...NOVA, name: 'babynova', age: 'baby', hair: { style: 'short', color: '#141014' }, top: { type: 'tshirt', color: '#ffe680' } };
  const shadowOf = spec => ({ ...spec, name: (spec.name || 'p') + 'sh', look: 'shadow', speaker: null, talk: false });
  const GOLD = '#ffc83a';
  const darkLook = R => { R.root.traverse(m => { if (m.isMesh) m.castShadow = false; }); };

  // lay a shadow-person flat on the ground behind its owner (u=0 flat, 1 standing)
  const peel = (p, u) => {
    p.root.rotation.order = 'YXZ';
    p.root.rotation.x = -(PI / 2 - .02) * (1 - u);
    p.root.scale.set(1, 1, lerp(.18, 1, ease.inOut(u)));
  };
  // a flat black shadow-person lying behind a person (dir: angle on the ground away from the sun)
  const shadowBuddy = (k, spec, x, z, face) => {
    const s = k.person(shadowOf(spec), { x, z, face });
    s.root.traverse(m => { if (m.isMesh) m.castShadow = false; });
    return s;
  };
  const woods = (k, n = 22, seed = 3, zFar = -10, x = 14, gap = 0) => {
    k.backdropStyle = 'woods';
    const R = rng(seed);
    for (let i = 0; i < n; i++) {
      const tx = R.range(-x, x), tz = R.range(zFar - 14, zFar);
      if (Math.abs(tx) < gap) continue;
      const t = tree({ h: R.range(3.5, 6), seed: i + seed, pine: R() < .7, leaf: R.pick(['#2c5a8e', '#33679c', '#285080']), trunk: '#3a3460' });
      t.position.set(tx, 0, tz); k.add(t, { col: 'tree' + i });
    }
  };
  const shadowHouse = (k, x, z, ry = 0, s = 1, seed = 0) => {
    const h = house({ w: 3.6 * s, d: 3.2 * s, h: 2.4 * s, wall: '#17172a', roof: '#0c0c18', trim: '#26263e', door: '#0c0c18', lit: 1.8, winColor: '#ffd24a', chimney: seed % 2 === 0 });
    h.position.set(x, 0, z); h.rotation.y = ry; k.add(h, { col: 'shouse' + seed });
    return h;
  };
  const lanternRow = (k, pts) => pts.forEach(([x, z], i) => {
    k.add(block(.12, 2.2, .12, '#14142a', { x, z }), { col: 'lantern' + i });
    const l = box(.32, .36, .32, '#ffd24a', { x, y: 2.35, z, m: { emissive: '#ffbf2a', ei: 1.8 } }); k.add(l, { col: 'lantern' + i });
    const g = glow('#ffcf5a', 1.6, .45); g.position.set(x, 2.35, z); k.add(g);
  });
  const sunsetStreet = (k, seed = 4) => {
    ground(k, '#d9b78f', { tile: 3 });
    const r = road(80, 4, { walk: '#e8d6b8' }); r.position.set(0, 0, -3); r.rotation.y = PI / 2; k.add(r);
    street(k, { n: 4, z: -11, seed, spacing: 7.5, walls: ['#ffd9b0', '#ffc2a8', '#ffe4a8', '#f7c7d8'], roofs: ['#c0504d', '#b0605a', '#d77a3a'] });
  };

  // ================= SHOTS =================

  // 0. In my town, nobody has a shadow after dark.
  S.shot('In my town', k => {
    k.palette(SUNSET);
    sunsetStreet(k, 4);
    const nova = k.person('nova', { x: .6, z: .6, face: -.3 });
    const folk = [k.person(townsperson(11, { age: 'adult' }), { x: -2.2, z: -1.2 }), k.person(townsperson(12, { age: 'kid' }), { x: 2.8, z: -2.2 }), k.person(townsperson(13, { age: 'adult', girl: true }), { x: -4.5, z: -3.2 })];
    const sl = streetlight(); sl.position.set(3.6, 0, -.6); k.add(sl, { col: 'light' });
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [3.5, 1.2, 6], look: [0, 1.2, -1], fov: 46 }, { pos: [1.5, 1.6, 5.2], look: [-.3, .9, -1], fov: 46 }]);
    return t => {
      const w = walkPath(folk[0], [[-3.2, -1.2], [-1.2, -1.6]], t, 0, k.dur);
      folk[0].set(k.T, merge(pose.walk(w.phase, .35), { face: { mouth: 'smile' } }));
      const w2 = walkPath(folk[2], [[-5.5, -3.2], [-3.5, -3.6]], t, 0, k.dur);
      folk[2].set(k.T, merge(pose.walk(w2.phase, .35), { face: { mouth: 'smile' } }));
      folk[1].set(k.T, merge(pose.wave(k.T, 'R'), { face: { mouth: 'grin' } }));
      nova.set(k.T, { head: { yaw: -.3 }, face: { mouth: 'smile', look: [-.5, 0] } });
    };
  });

  // 1. Because at sunset, the shadows get up and leave.
  S.shot('Because at sunset', k => {
    k.palette(SUNSET);
    sunsetStreet(k, 7);
    const spec = townsperson(21, { age: 'adult' });
    const man = k.person(spec, { x: 0, z: 0, face: 0 });
    const sh = shadowBuddy(k, spec, -.05, -.8, 0);
    const nova = k.person('nova', { x: 1.3, z: -1.5, face: .3 });
    const tUp = k.at('get up');
    k.shadow(0, 0, -1, 7);
    k.cam([{ pos: [3.2, 1.3, 3.4], look: [.7, 1, -1.1], fov: 44 }, { pos: [2.6, 1.6, 3.8], look: [.7, 1.4, -1.1], fov: 44 }]);
    return t => {
      const u = span(t, tUp - .2, tUp + .9);
      peel(sh, u);
      sh.set(k.T, { face: { mouth: u > .8 ? 'smirk' : 'flat', eyes: u > .5 ? 'open' : 'closed' }, head: { yaw: -.6 * span(t, tUp + 1, tUp + 1.4) } });
      man.set(k.T, { head: { yaw: span(t, tUp + .3, tUp + .8) * .2 }, face: { mouth: 'smile', eyes: 'open' } });
      nova.set(k.T, { head: { yaw: -.6 }, face: { mouth: t > tUp ? 'o' : 'smile', brows: 'up', look: [-.6, 0] } });
    };
  });

  // 2. They peel off the sidewalk, stretch, and walk into the woods.
  S.shot('They peel off', k => {
    k.palette(SUNSET);
    ground(k, '#d9b78f', { tile: 3 });
    woods(k, 26, 5, -9, 14, 4.5);
    const specs = [21, 22, 23, 24].map((s, i) => townsperson(s, { age: i === 3 ? 'kid' : 'adult' }));
    const xs = [-2.6, -.9, .9, 2.6];
    const owners = specs.map((sp, i) => k.person(sp, { x: xs[i], z: 2, face: 0 }));
    const shs = specs.map((sp, i) => shadowBuddy(k, sp, xs[i], 1.3, 0));
    const nova = k.person('nova', { x: 3.6, z: 3.6, face: .58 });
    const tS = k.at('stretch'), tW = k.at('and walk');
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [5.5, 3.2, 6.5], look: [.6, .6, 1.6], fov: 50 }, { pos: [6, 3.8, 6.5], look: [0, 1, -3], fov: 50 }]);
    return t => {
      nova.set(k.T, merge(t > tW ? pose.point('R', .2) : {}, { head: { yaw: -.45 }, face: { mouth: 'o', brows: 'up', look: [-.6, 0] } }));
      owners.forEach(o => o.set(k.T, { face: { mouth: 'smile' } }));
      shs.forEach((s, i) => {
        const u = span(t, .1 + i * .12, .9 + i * .12);
        if (t < tW) { s.place(xs[i], 1.3, 0); peel(s, u); s.root.rotation.y = 0; }
        else { peel(s, 1); }
        const st = span(t, tS, tS + .4) * (1 - span(t, tW - .7, tW - .25));
        const w = t >= tW ? walkPath(s, [[xs[i], 1.3], [xs[i] * .9, -8]], t, tW + i * .1, tW + 6) : { moving: false };
        s.set(k.T, merge(w.moving ? pose.walk(w.phase, .4) : {}, st > 0 ? { armL: { out: 2.95 * st, fwd: .05 }, armR: { out: 2.95 * st, fwd: .05 }, torso: { lean: -.05 * st } } : {}, { face: { mouth: st > .5 ? 'o' : 'flat', eyes: st > .5 ? 'closed' : 'open' } }));
      });
    };
  });

  // 3. By sunrise, they're back under your feet.
  S.shot('By sunrise', k => {
    k.palette(MORNING);
    ground(k, '#8fd07a', { tile: 3 });
    street(k, { n: 3, z: -10, seed: 9 });
    const spec = townsperson(31, { age: 'adult', girl: true });
    const lady = k.person(spec, { x: .3, z: 0, face: .2 });
    const sh = shadowBuddy(k, spec, -3.5, -3, 0);
    const nova = k.person('nova', { x: 1.6, z: 1.6, face: .35 });
    const tF = k.at('under your feet');
    k.shadow(0, 0, -1, 8);
    k.cam([{ pos: [3.2, 2.2, 5.2], look: [-.4, .8, -1], fov: 46 }, { pos: [2.6, 2.4, 4.4], look: [-.2, .5, -.6], fov: 46 }]);
    return t => {
      const w = walkPath(sh, [[-3.5, -3], [.3, -.85]], t, 0, tF);
      const u = 1 - span(t, tF, tF + .8);
      if (!w.moving && t >= tF) { sh.place(.3, -.85, .2); }
      peel(sh, u);
      sh.set(k.T, merge(w.moving ? pose.walk(w.phase, .4) : {}, { face: { mouth: 'smile', eyes: u < .6 ? 'closed' : 'open' } }));
      lady.set(k.T, merge({ armR: { out: 2.4, fwd: .5 } }, { head: { pitch: -.1 }, face: { mouth: 'o', eyes: 'sleep' } }));
      nova.set(k.T, { head: { yaw: -.6 }, face: { mouth: 'smile', eyes: 'happy', look: [-.6, 0] } });
    };
  });

  // 4. And there's one rule. Never follow your shadow.
  S.shot("And there's one rule", k => {
    k.palette(SUNSET);
    ground(k, '#d9b78f', { tile: 3 });
    woods(k, 20, 9, -6);
    k.add(block(.18, 2.6, .18, '#6b4a33', { x: 0, z: -1.5 }), { col: 'post' });
    const sg = sign('NEVER FOLLOW', 2.6, .7, '#ffffff', '#d63a3a', { border: '#d63a3a' }); sg.position.set(0, 2.55, -1.36); k.add(sg, { col: 'post' });
    const sg2 = sign('YOUR SHADOW!', 2.6, .7, '#ffffff', '#1d1d2a', { border: '#d63a3a' }); sg2.position.set(0, 1.8, -1.36); k.add(sg2, { col: 'post' });
    const nova = k.person('nova', { x: 1.0, z: .4, face: -.5 });
    const novaSh = k.person({ ...GOLDN, name: 'gsh4' }, { x: 1.3, z: -.3, face: -.5 });
    const tN = k.at('Never follow');
    k.shadow(0, 0, -1, 7);
    k.cam([{ pos: [.5, 1.7, 5.6], look: [.3, 1.7, -1.2], fov: 46 }, { pos: [.7, 1.6, 4.8], look: [.6, 1.4, -.8], fov: 46 }]);
    return t => {
      peel(novaSh, 0); novaSh.set(k.T, { face: { eyes: 'closed' } });
      novaSh.root.visible = t > tN;
      nova.set(k.T, merge(t > tN ? pose.point('L', .3) : {}, { head: { yaw: -.2, pitch: -.1 }, face: { mouth: t > tN ? 'flat' : 'smile', brows: t > tN ? 'worried' : 'neutral' } }));
      sg.scale.setScalar(1 + Math.sin(k.T * 8) * .015 * span(t, tN, tN + .2));
    };
  });

  // 5. But mine is weird. Everyone else's shadow is black. Mine is gold.
  S.shot('But mine is weird', k => {
    k.palette(SUNSET);
    sunsetStreet(k, 12);
    const xs = [-3.4, -1.7, 1.7, 3.4];
    const kids = xs.map((x, i) => townsperson(51 + i, { age: 'kid' }));
    const ps = kids.map((sp, i) => k.person(sp, { x: xs[i], z: 1, face: 0 }));
    const shs = kids.map((sp, i) => { const s = k.person(shadowOf(sp), { x: xs[i] - .25, z: -.6, face: 0 }); s.root.traverse(m => { if (m.isMesh) m.castShadow = false; }); return s; });
    const nova = k.person('nova', { x: 0, z: 1.3, face: 0 });
    const gs = k.person({ ...GOLDN, name: 'gsh5' }, { x: -.25, z: -.4, face: 0 });
    const gl = glow(GOLD, 3.2, .5); gl.position.set(-.25, 1.1, -.6); k.add(gl);
    const sp = burst({ n: 50, colors: ['#fff3b0', GOLD], glow: true, speed: 2, gravity: -.4, life: 3, seed: 6 }); sp.position.set(-.25, .5, -.4); k.add(sp);
    const l = k.light(pointLight(GOLD, 5, 6)); l.position.set(-.2, 1.5, .9);
    const tE = k.at("Everyone else's"), tG = k.at('Mine is gold');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.4, 4.6], look: [0, 1, 0], fov: 40 }, { t: (tG - .1) / k.dur, pos: [0, 2.2, 8.5], look: [0, 1.1, -.4], fov: 48 }, { t: 1, pos: [0, 1.3, 4.0], look: [-.1, 1.05, -.3], fov: 42 }]);
    return t => {
      sp.update(t - tG);
      const u = ease.back(clamp((t - tG) / .5));
      gs.root.visible = t > tG; gl.visible = t > tG; l.intensity = t > tG ? 5 : 0;
      gs.root.scale.setScalar(Math.max(.01, u));
      gs.set(k.T, merge(pose.wave(k.T, 'L', 7), { face: { mouth: 'grin', eyes: 'happy' } }));
      ps.forEach((p, i) => p.set(k.T, { head: { yaw: t > tG ? (i < 2 ? .5 : -.5) : (i < 2 ? .35 : -.35) }, face: t > tG ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      shs.forEach((s, i) => { s.set(k.T, merge({ armL: { out: .15 }, armR: { out: .15 } }, { head: { yaw: i < 2 ? .3 : -.3 }, face: { mouth: 'flat' } })); s.root.visible = t > tE - .2; });
      nova.set(k.T, merge(t > tG ? pose.cheer(k.T) : pose.shrug(), { face: t > tG ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'smirk', brows: 'up' } }));
    };
  });

  // 7. It's been gold since the day I was born, and nobody knows why.
  S.shot("It's been gold", k => {
    k.palette(INDOOR);
    room(k, { w: 12, d: 9, h: 4.2, floor: '#cfeee2', wall: '#e8f6ff', window: [-3, 2.5] });
    const c = crib(); c.scale.x = 1.5; c.position.set(0, 0, -.8); k.add(c, { col: 'crib' });
    const baby = k.person(NOVA_BABY, { x: -.33, z: -.8, face: 0, floor: .851 });
    const gb = k.person({ ...NOVA_BABY, name: 'goldbaby', look: 'gold', speaker: null }, { x: .33, z: -.8, face: 0, floor: .851 });
    const docs = [k.person(townsperson(71, { age: 'adult', hat: 'nurse', spec: { top: { type: 'nurse', color: '#25b5a5' }, pants: '#25b5a5' } }), { x: -2, z: .4, face: .5 }),
      k.person(townsperson(72, { age: 'adult', spec: { top: { type: 'nurse', color: '#5ab0e8' }, pants: '#5ab0e8' } }), { x: 2.1, z: .5, face: -.5 })];
    const gl = glow(GOLD, 1.6, .5); gl.position.set(.25, 1.3, -.8); k.add(gl);
    const tW = k.at('nobody knows');
    k.shadow(0, 0, -1, 8);
    k.cam([{ pos: [0, 1.7, 3.2], look: [0, 1.1, -.8], fov: 42 }, { pos: [0, 2.0, 5.4], look: [0, 1.3, -.6], fov: 46 }]);
    return t => {
      baby.set(k.T, merge(pose.wave(k.T, 'R', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      gb.set(k.T, merge(pose.wave(k.T + .5, 'L', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      docs.forEach((d, i) => d.set(k.T, merge(t > tW ? pose.shrug() : {}, { head: { yaw: i ? .3 : -.3 }, face: t > tW ? { mouth: 'flat', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } })));
    };
  });

  // 8. One morning, I woke up and it wasn't there. No shadow. Just me and the floor.
  S.shot('One morning', k => {
    k.palette(INDOOR);
    room(k, { w: 10, d: 8, h: 4, floor: '#c79f78', wall: '#ffe2ec', window: [-2.6, 2.4] });
    const b = bed('#ffd23f'); b.position.set(-2.4, 0, -1.6); k.add(b, { col: 'bed' });
    const lp = lamp(false); lp.position.set(1.4, 0, -3.3); k.add(lp, { col: 'lamp' });
    const ch = chair('#5ab0e8'); ch.position.set(1.8, 0, -.6); k.add(ch, { col: 'chair' });
    const nova = k.person('nova', { x: 0, z: 0, face: 0 });
    nova.root.traverse(m => { if (m.isMesh) m.castShadow = false; });
    const tN = k.at('No shadow'), tJ = k.at('Just me');
    k.shadow(0, 0, 0, 7);
    k.cam([{ t: 0, pos: [.5, 1.6, 4.2], look: [0, 1.1, 0], fov: 42 }, { t: tN / k.dur, pos: [.4, 1.8, 3.6], look: [0, .9, -.3], fov: 42 }, { t: 1, pos: [1.6, 3.4, 2.4], look: [0, .2, -.6], fov: 46 }]);
    return t => {
      const look = span(t, tN - .6, tN);
      nova.set(k.T, merge(t > tJ ? pose.shrug() : { armL: { fwd: .2 }, armR: { fwd: .2 } }, { head: { pitch: .4 * look, yaw: -.12 * look }, face: { mouth: t > tN ? 'o' : 'flat', eyes: t > tN ? 'wide' : 'sleep', brows: t > tN ? 'up' : 'neutral', look: [0, -1] } }));
    };
  });

  // 9. So that night, I broke the rule. I followed the others into the woods.
  S.shot('So that night', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 30, 13, -6, 16, 3.5);
    const specs = [91, 92, 93].map(s => townsperson(s, { age: 'adult' }));
    const shs = specs.map((sp, i) => k.person(shadowOf(sp), { x: -1.5 + i * 1.5, z: 0 }));
    const nova = k.person('nova', { x: .6, z: 3.6 });
    const l = k.light(pointLight('#ffd27a', 3, 6)); l.position.set(0, 2.5, 4);
    const tI = k.at('I followed');
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [3.5, 1.4, 8.5], look: [0, 1.1, 2], fov: 46 }, { pos: [2.5, 1.6, 9.5], look: [0, 1.2, -1], fov: 46 }]);
    return t => {
      shs.forEach((s, i) => { const w = walkPath(s, [[-1.5 + i * 1.5, -.5 + i * .4], [-1.2 + i * 1.2, -9]], t, 0, k.dur + 4); s.set(k.T, merge(pose.walk(w.phase, .4), { face: { mouth: 'flat' } })); });
      const sneak = t > tI;
      const w = walkPath(nova, [[.6, 3.6], [.1, 2.2]], t, tI - .6, k.dur + 1, { stride: .5 });
      nova.set(k.T, merge(w.moving ? pose.walk(w.phase, .3) : {}, { torso: { lean: .15 }, armL: { fwd: .6, out: .2 }, armR: { fwd: .6, out: .2 }, head: { yaw: sneak ? Math.sin(t * 2) * .4 : .3 }, face: { mouth: sneak ? 'flat' : 'smirk', brows: 'focus', eyes: 'squint' } }));
    };
  });

  // 10. And I found a whole town. Shadow houses. Shadow school.
  S.shot('And I found', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 24, 17, -16, 20);
    [[-6, -6, .4], [-2.5, -9, .1], [3, -8.5, -.2], [7, -5.5, -.5], [-8.5, -1, .9]].forEach(([x, z, r], i) => shadowHouse(k, x, z, r, 1, i));
    const sch = building({ w: 7, d: 4, h: 4.4, color: '#17172a', roofColor: '#0c0c18', lit: 1.8, winColor: '#ffd24a', doorColor: '#0c0c18', sign: 'SCHOOL', signBg: '#0c0c18', signFg: '#ffd24a' });
    sch.position.set(8, 0, -14); sch.rotation.y = -.5; k.add(sch, { col: 'school' });
    lanternRow(k, [[-2, -3], [2, -3], [-1.5, 1], [1.8, 1.5]]);
    const nova = k.person('nova', { x: -.9, z: 2.5, face: PI });
    const tH = k.at('Shadow houses'), tS = k.at('Shadow school');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 1.6, 7], look: [0, 1.8, -4], fov: 50 }, { t: tH / k.dur, pos: [-1, 3, 6.5], look: [-3, 1.6, -6], fov: 50 }, { t: tS / k.dur, pos: [0, 2.4, 5.2], look: [5, 2.2, -11], fov: 48 }, { t: 1, pos: [0, 2.0, 4.4], look: [6, 2.4, -12], fov: 46 }]);
    return t => {
      const w = walkPath(nova, [[-.9, 2.5], [1.2, 1.0]], t, tH + .2, tS - .1, { stride: .6 });
      nova.set(k.T, merge(w.moving ? pose.walk(w.phase, .3) : pose.armsOut(.5), { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 11. Shadow dogs, walking shadow people.
  S.shot('Shadow dogs', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 20, 19, -12, 18);
    shadowHouse(k, -4, -6, .3, 1, 1); shadowHouse(k, 3.5, -7, -.2, 1, 2);
    lanternRow(k, [[-2.2, -3.4], [2.4, -3.6]]);
    const walkers = [[201, 'adult', [[-5, 1], [5, 1.4]], 'dog'], [202, 'adult', [[5, -1.4], [-5, -1.8]], 'dog'], [203, 'kid', [[-3, 3], [6, 3]], null]];
    const ps = [], dogs = [];
    walkers.forEach(([seed, age, path, pet], i) => {
      const p = k.person(shadowOf(townsperson(seed, { age })), { x: path[0][0], z: path[0][1] }); ps.push([p, path]);
      if (pet) { const d = quadruped('dog', { look: 'shadow', name: 'sdog' + i }); k.add(d.root); dogs.push([d, path]); }
    });
    const nova = k.person('nova', { x: .3, z: 4.4, face: 0 });
    k.shadow(0, 0, 0, 12);
    k.cam([{ pos: [-.6, 1.2, 8], look: [.2, .9, 1], fov: 44 }, { pos: [0, 1.3, 7.6], look: [0, .9, 1], fov: 44 }]);
    return t => {
      nova.set(k.T, { head: { yaw: Math.sin(t * 1.5) * .5 }, face: { mouth: 'o', eyes: 'wide', brows: 'up', look: [Math.sin(t * 1.5), 0] } });
      ps.forEach(([p, path], i) => { const w = walkPath(p, path, t, 0, k.dur + 2); p.set(k.T, merge(pose.walk(w.phase, .4), i < 2 ? { armR: { fwd: .5, out: .1 } } : {}, { face: { mouth: 'smile' } })); });
      dogs.forEach(([d, path], i) => {
        const sx = Math.sign(path[1][0] - path[0][0]);
        const u = clamp(t / (k.dur + 2));
        d.place(lerp(path[0][0], path[1][0], u) + sx * 1.3, lerp(path[0][1], path[1][1], u) + .2, sx > 0 ? PI / 2 : -PI / 2);
        d.set(k.T, { walk: k.T * 9, wag: 8 });
      });
    };
  });

  // 12. And right in the middle, on a big stone chair, was my shadow. Wearing a crown.
  S.shot('And right in the middle', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 18, 23, -10, 16);
    k.add(block(4, .3, 3, '#3a3a52', { z: -1.5 }), { col: 'dais' });
    const th = throne('#7a7a8c'); th.scale.x = 1.3; th.position.set(0, .3, -1.8); k.add(th, { col: 'throne' });
    const gs = k.person({ ...GOLDN, name: 'gsh12' }, { x: 0, z: -1.55, face: 0, floor: .9 });
    const crownG = group(k.world, 0, 0, 0);
    const gl = glow(GOLD, 3, .55); gl.position.set(0, 1.6, -1.4); k.add(gl);
    lanternRow(k, [[-2.6, -.6], [2.6, -.6]]);
    const gsC = k.person({ ...GOLDN, name: 'gsh12c', hat: 'crown', hatColor: '#ffe37a' }, { x: 0, z: -1.55, face: 0, floor: .9 });
    const tC = k.at('Wearing a crown');
    const nova = k.person('nova', { x: .9, z: 2.3, face: PI + .3 });
    k.shadow(0, 0, -1, 7);
    k.cam([{ t: 0, pos: [0, 2.8, 8], look: [0, 1.4, -1.5], fov: 44 }, { t: tC / k.dur, pos: [.9, 1.9, 4.8], look: [0, 1.6, -1.5], fov: 44 }, { t: 1, pos: [.9, 1.75, 4.1], look: [0, 1.8, -1.5], fov: 44 }]);
    return t => {
      const c = t > tC;
      nova.set(k.T, { head: { pitch: -.1 }, face: { mouth: c ? 'o' : 'flat', eyes: 'wide', brows: 'up' } });
      gs.root.visible = !c; gsC.root.visible = c;
      const P = merge(pose.sit(), { armL: { fwd: .5, out: .25 }, armR: { fwd: .5, out: .25 }, face: { mouth: c ? 'smirk' : 'flat', eyes: 'open', brows: c ? 'up' : 'neutral' } });
      gs.set(k.T, P); gsC.set(k.T, P);
      crownG.visible = false;
    };
  });

  // 13. All the shadows bowed. Then they turned around, looked at me, and bowed again.
  S.shot('All the shadows bowed', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 18, 29, -12, 18);
    k.add(block(4, .3, 3, '#3a3a52', { z: -5.5 }), { col: 'dais' });
    const th = throne('#7a7a8c'); th.scale.x = 1.3; th.position.set(0, .3, -5.8); k.add(th, { col: 'throne' });
    const gs = k.person({ ...GOLDN, name: 'gsh13', hat: 'crown', hatColor: '#ffe37a' }, { x: 0, z: -5.55, face: 0, floor: .9 });
    const crowdP = crowd(k, 14, { x: [-4.5, 4.5], z: [-3.2, 1.2], gap: 1.25, seed: 13, face: PI, person: { spec: { look: 'shadow' } } });
    const nova = k.person('nova', { x: 6.0, z: .3, face: -PI / 2 + .2 });
    const tT = k.at('Then they turned'), tB = k.at('bowed again');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [8.6, 3.0, 4.4], look: [2.6, 1.2, -2.4], fov: 50 }, { t: tT / k.dur, pos: [8.6, 2.8, 4.4], look: [4.4, 1.1, -1.6], fov: 50 }, { t: 1, pos: [8.6, 1.8, 1.8], look: [2.4, 1.1, -1.2], fov: 52 }]);
    return t => {
      gs.set(k.T, merge(pose.sit(), { face: { mouth: 'smile' } }));
      crowdP.forEach((p, i) => {
        const turn = span(t, tT + i * .03, tT + .6 + i * .03);
        p.root.rotation.y = lerp(PI, Math.atan2(6.0 - p.root.position.x, .3 - p.root.position.z), turn);
        const bow1 = span(t, .1, .5) * (1 - span(t, tT - .5, tT - .1));
        const bow2 = span(t, tB - .1, tB + .4);
        const b = Math.max(bow1, bow2);
        p.set(k.T, { torso: { lean: .5 * b }, armL: { fwd: .25 * b }, armR: { fwd: .25 * b }, head: { pitch: .2 * b }, face: { mouth: 'flat', eyes: b > .5 ? 'closed' : 'open' } });
      });
      nova.set(k.T, { head: { yaw: 0 }, face: { mouth: t > tT ? 'o' : 'flat', eyes: t > tT ? 'wide' : 'open', brows: 'up' } });
    };
  });

  // 14. My shadow leaned down and whispered, took you long enough.
  S.shot('My shadow leaned', k => {
    k.palette({ ...WOODS, exposure: 1.3 });
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 14, 31, -8, 14);
    const gs = k.person({ ...GOLDN, name: 'gsh14', hat: 'crown', hatColor: '#ffe37a', age: 'teen' }, { x: .6, z: -.1, face: -PI / 2 });
    const nova = k.person('nova', { x: -.5, z: -.1, face: PI / 2 });
    const gl = glow(GOLD, 2.6, .4); gl.position.set(.6, 1.3, -.4); k.add(gl);
    const l = k.light(pointLight(GOLD, 4, 5)); l.position.set(.4, 1.8, 1);
    const tW = k.at('whispered'), tT = k.at('took you');
    k.shadow(0, 0, 0, 6);
    k.cam([{ pos: [0, 1.6, 6.4], look: [0, 1.2, -.1], fov: 44 }, { pos: [-.2, 1.5, 5.4], look: [0, 1.25, -.1], fov: 42 }]);
    return t => {
      const lean = span(t, .3, 1.2);
      gs.set(k.T, { torso: { lean: .35 * lean, side: 0 }, head: { pitch: .15 * lean, yaw: -.15 }, armL: { fwd: .3 }, armR: { fwd: .3 }, face: { mouth: t > tT ? 'smirk' : 'smile', eyes: 'open', brows: t > tT ? 'up' : 'neutral' } });
      nova.set(k.T, { head: { pitch: -.25, yaw: .15 }, face: { mouth: t > tT + .6 ? 'o' : 'flat', eyes: t > tT + .6 ? 'wide' : 'open', brows: t > tT + .6 ? 'up' : 'neutral' } });
    };
  });

  // 15. Turns out, every hundred years, one kid is born with a gold shadow.
  S.shot('Turns out', k => {
    k.palette({ ...WOODS, top: '#0a0a2a' });
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 16, 37, -9, 16);
    // a big storybook-style stone tablet showing 100 years
    k.add(block(3.6, 2.6, .4, '#565670', { z: -2.5 }), { col: 'tablet' });
    const t1 = text3D('100', .7, GOLD, { ei: 1 }); t1.position.set(0, 1.9, -2.25); k.add(t1); t1.traverse(m => m.userData.fx = true);
    const t2 = text3D('YEARS', .35, '#ffffff', { ei: .4 }); t2.position.set(0, 1.1, -2.25); k.add(t2); t2.traverse(m => m.userData.fx = true);
    const nova = k.person('nova', { x: -.6, z: .2, face: .3 });
    const gs = k.person({ ...GOLDN, name: 'gsh15' }, { x: .7, z: .1, face: -.3 });
    const sp = burst({ n: 40, colors: ['#fff3b0', GOLD], glow: true, speed: 1.6, gravity: -.3, life: 4, seed: 2 }); sp.position.set(0, .4, .2); k.add(sp);
    const tK = k.at('one kid');
    k.shadow(0, 0, -1, 7);
    k.cam([{ pos: [0, 2.3, 6], look: [0, 1.5, -1.5], fov: 44 }, { pos: [0, 1.5, 4.6], look: [0, 1.2, -.5], fov: 44 }]);
    return t => {
      sp.update(t - tK);
      t1.scale.setScalar(Math.max(.01, ease.back(clamp(t / .4))));
      nova.set(k.T, merge(t > tK ? pose.point('L', .1) : {}, { head: { yaw: .3 }, face: { mouth: t > tK ? 'o' : 'flat', brows: 'up', eyes: 'wide' } }));
      gs.set(k.T, merge(t > tK ? pose.point('R', .1) : {}, { head: { yaw: -.3 }, face: { mouth: 'smile' } }));
    };
  });

  // 16. And that kid is in charge of the dark.
  S.shot('And that kid', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 18, 41, -12, 18);
    k.add(block(3, .5, 2.4, '#4a4a64', { z: -1.6 }), { col: 'rock' });
    const nova = k.person({ ...NOVA, name: 'novacrown', hat: 'crown', hatColor: '#ffd23f' }, { x: 0, z: -1.4, face: 0, floor: .5 });
    const gs = k.person({ ...GOLDN, name: 'gsh16' }, { x: 0, z: -3.6, face: 0 });
    gs.root.scale.setScalar(1.9);
    const crowdP = crowd(k, 8, { x: [-4.8, 4.8], z: [1.2, 4.4], gap: 2.0, seed: 16, face: PI, person: { spec: { look: 'shadow' } } });
    const gl = glow(GOLD, 3.5, .45); gl.position.set(0, 2, -3.4); k.add(gl);
    const l = k.light(pointLight(GOLD, 5, 8)); l.position.set(0, 3, 0);
    const tD = k.at('the dark');
    k.shadow(0, 0, -1, 10);
    k.cam([{ pos: [0, 4.2, 8.5], look: [0, 1.6, -1.5], fov: 46 }, { pos: [0, 3.6, 7.2], look: [0, 1.8, -1.5], fov: 46 }]);
    return t => {
      nova.set(k.T, merge(t > tD ? pose.cheer(k.T) : { armL: { out: .4 }, armR: { out: .4 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      gs.set(k.T, merge(pose.armsOut(.9), { face: { mouth: 'smile' } }));
      crowdP.forEach(p => p.set(k.T, merge(t > tD ? pose.cheer(k.T + p.seed) : {}, { face: { mouth: 'smile' } })));
    };
  });

  // 17. So now I've got school all day, and a kingdom all night.
  S.shot('So now', k => {
    k.palette(WOODS);
    ground(k, '#4664a8', { tile: 3 });
    woods(k, 18, 43, -10, 16);
    k.add(block(4, .3, 3, '#3a3a52', { z: -1.5 }), { col: 'dais' });
    const th = throne('#7a7a8c'); th.scale.x = 1.3; th.position.set(0, .3, -1.8); k.add(th, { col: 'throne' });
    const nova = k.person({ ...NOVA, name: 'novaking', hat: 'crown', hatColor: '#ffd23f' }, { x: 0, z: -1.55, face: 0, floor: .9 });
    const gs = k.person({ ...GOLDN, name: 'gsh18' }, { x: 1.75, z: -1.2, face: -.4, floor: .3 });
    lanternRow(k, [[-2.6, -.6], [2.6, -.6]]);
    const dk = desk('#c98d5a'); dk.position.set(0, .3, -.35); k.add(dk, { col: 'desk' });
    const bk = L.bookStack(2, .5, .38, .1); bk.position.set(-.3, 1.02, -.35); k.add(bk, { col: 'desk' });
    const pp = L.paper(); pp.position.set(.25, 1.02, -.3); k.add(pp, { col: 'desk' });
    const bp = L.backpack('#ff5f6d'); bp.position.set(-1.4, .3, -1.2); k.add(bp, { col: 'bag' });
    const tK = k.at('a kingdom');
    const crowdP = crowd(k, 8, { x: [-4, 4], z: [1, 3.5], gap: 1.3, seed: 18, avoid: [[0, 2.2, 2.6], [1.2, 3.2, 2]], look: [0, -1.5], person: { spec: { look: 'shadow' } } });
    k.shadow(0, 0, -1, 9);
    k.cam([{ pos: [1.2, 1.7, 3.2], look: [0, 1.3, -1.2], fov: 42 }, { pos: [2.5, 2.0, 6.8], look: [0, 1.5, -1.2], fov: 46 }]);
    return t => {
      nova.set(k.T, merge(pose.sit(), t > tK ? pose.wave(k.T, 'R', 6) : { head: { pitch: .3 }, armL: { fwd: .9 }, armR: { fwd: .9 } }, { face: t > tK ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'flat', brows: 'focus', look: [0, -1] } }));
      gs.set(k.T, { armL: { fwd: .3 }, face: { mouth: 'smile' } });
      crowdP.forEach(p => { const b = span(t, tK, tK + .4); p.set(k.T, { torso: { lean: .35 * b }, head: { pitch: .15 * b }, face: { mouth: 'smile', eyes: b > .5 ? 'closed' : 'open' } }); });
    };
  });

  // 19. And if your shadow ever moves a second too late? Don't worry about it.
  S.shot('And if your shadow', k => {
    k.palette(SUNSET);
    sunsetStreet(k, 19);
    const spec = townsperson(191, { age: 'kid', girl: false });
    const kid = k.person(spec, { x: -.3, z: .6, face: 0 });
    const sh = k.person(shadowOf(spec), { x: .4, z: -.6, face: 0 });
    sh.root.traverse(m => { if (m.isMesh) m.castShadow = false; });
    const nova = k.person('nova', { x: -.85, z: 1.5, face: .35 });
    const tD = k.at("Don't worry");
    k.shadow(0, 0, 0, 7);
    k.cam([{ pos: [0, 1.4, 4.6], look: [-.35, 1, -.2], fov: 50 }, { pos: [-.2, 1.3, 4.2], look: [-.35, 1, -.2], fov: 50 }]);
    return t => {
      nova.set(k.T, { head: { yaw: t > tD ? 0 : .5 }, face: { mouth: t > tD ? 'grin' : 'smile', eyes: t > tD ? 'happy' : 'open' } });
      const a = Math.max(0, Math.sin(k.T * 2.2)) * 2.4;
      const late = Math.max(0, Math.sin((k.T - .55) * 2.2)) * 2.4;
      kid.set(k.T, { armR: { out: a, fwd: .1 }, head: { yaw: t > tD ? 0 : .6 * span(t, .8, 1.3) }, face: { mouth: t > tD ? 'smile' : 'o', eyes: t > tD ? 'happy' : 'wide' } });
      sh.set(k.T, { armR: { out: late, fwd: .1 }, face: { mouth: 'smirk' } });
    };
  });

  // 20. It's probably just waving at me.
  S.shot("It's probably", k => {
    k.palette({ ...SUNSET, exposure: 1.05 });
    sunsetStreet(k, 19);
    const sh = k.person(shadowOf(townsperson(191, { age: 'kid', girl: false })), { x: .35, z: 0, face: 0 });
    const nova = k.person({ ...NOVA, name: 'novaend', hat: 'crown', hatColor: '#ffd23f' }, { x: -1.0, z: -2.2, face: .3 });
    const gs = k.person({ ...GOLDN, name: 'gsh20' }, { x: -.1, z: -3.3, face: .1 });
    k.shadow(0, 0, -1, 8);
    k.cam([{ pos: [-.4, 1.4, 5.2], look: [-.5, 1.05, -1], fov: 44 }, { pos: [-.2, 1.3, 4.2], look: [-.3, 1.05, -.8], fov: 44 }]);
    return t => {
      sh.set(k.T, merge(pose.wave(k.T, 'R', 8), { face: { mouth: 'grin', eyes: 'happy' } }));
      nova.set(k.T, merge(pose.wave(k.T + .3, 'L', 8), { face: { mouth: 'grin', eyes: 'happy' } }));
      gs.set(k.T, merge(pose.wave(k.T + .6, 'L', 8), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'spooky' }, { at: 'But mine is weird', mood: 'magic' }, { at: 'One morning', mood: 'mystery' }, { at: 'And I found', mood: 'spooky' }, { at: 'Turns out', mood: 'magic' }, { at: 'And if your shadow', mood: 'bouncy' }]);
  S.sfx('whoosh', 'get up', { at: -.1 }); S.sfx('slide', 'peel off'); S.sfx('step', 'walk into the woods');
  S.sfx('chime', 'back under');
  S.sfx('drumroll', 'one rule', { gain: .5 }); S.sfx('thud', 'Never follow', { gain: .6 });
  S.sfx('sparkle', 'Mine is gold'); S.sfx('chime2', 'gold.', { from: 'Mine is' });
  S.sfx('aww', 'nobody knows why', { gain: .5 });
  S.sfx('gasp', 'No shadow');
  S.sfx('wind', 'So that night', { gain: .7 });
  S.sfx('choir', 'a whole town');
  S.sfx('sparkle', 'Wearing a crown'); S.sfx('ding', 'crown.', { at: .1 });
  S.sfx('swoosh', 'All the shadows bowed', { at: .2 }); S.sfx('swoosh', 'bowed again');
  S.sfx('whisper', 'whispered', { gain: .7 });
  S.sfx('chime2', 'gold shadow', { from: 'born with' });
  S.sfx('tada', 'in charge of the dark');
  S.sfx('paper', 'school all day', { gain: .6 }); S.sfx('magic', 'kingdom');
  S.sfx('pop', 'a second too late');
  S.sfx('sparkle', 'waving at me');
}
