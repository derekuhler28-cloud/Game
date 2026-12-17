// 05 The Storm Kid — everyone has their own weather; Theo has the only thunderstorm.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, building, tree, text3D,
    glow, burst, crowd, street, sign, pointLight, fence, streetlight, townsperson, precip, lightning, cloud, table, phone, lowHouse,
    collider, rng, road, bush, flower, cake } = L;

  const DAY = { top: '#58b4ff', mid: '#c9ecff', bot: '#fff3d9', sun: { color: '#fff2d6', i: 2.5, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7c48f', i: 1.1 }, fog: ['#d6efff', 35, 170] };
  const GREY = { top: '#8a93ad', mid: '#c4cad8', bot: '#e3e1dc', sun: { color: '#f0f0ff', i: 1.8, dir: [-.4, 1, .6] }, hemi: { sky: '#e6eaf5', ground: '#8a9a7a', i: 1.05 }, fog: ['#c4cad8', 30, 140] };
  const DARK = { top: '#060a22', mid: '#18204f', bot: '#2a2350', stars: 1, sun: { color: '#9fb0ff', i: .7, dir: [-.5, 1, .6] }, hemi: { sky: '#5d6cc8', ground: '#231f3a', i: .7 }, fog: ['#18204f', 26, 110], exposure: 1.25, fill: .25 };
  const HILLNIGHT = { ...DARK, hemi: { sky: '#7f8ce0', ground: '#3a3560', i: 1.0 }, exposure: 1.55, fill: .4 };
  const DAWN = { top: '#6d8ee8', mid: '#ffc9a8', bot: '#ffe8c4', sun: { color: '#ffd2a0', i: 2.2, dir: [-.8, .7, .5] }, hemi: { sky: '#ffe8d8', ground: '#a08a7a', i: 1.05 }, fog: ['#ffd8c0', 30, 150] };
  S.palette = DAY;

  const THEO = S.cast('theo', { age: 'kid', skin: '#8d5a3c', hair: { style: 'spiky', color: '#2b2b3a' }, top: { type: 'hoodie', color: '#7b4fd6' }, pants: '#2f3542', shoes: '#ffd23f', speaker: 'theo' });
  const MOM = S.cast('mom', { age: 'adult', skin: '#8d5a3c', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'dress', color: '#ffb347' }, pants: '#ffb347', shoes: '#ffffff' });
  const SAM = S.cast('sam', { age: 'kid', skin: '#f5cfae', hair: { style: 'short', color: '#e8c27a' }, hat: 'cap', hatColor: '#3fa7ff', top: { type: 'sweater', color: '#5fc4ff' }, pants: '#3b3b46', shoes: '#ffffff' });
  const PURPLE = '#c38bff';

  // ---------- helpers ----------
  const _b = new THREE.Box3();
  const headTop = p => { p.root.updateMatrixWorld(true); _b.setFromObject(p.limbs.head.p, true); return new THREE.Vector3((_b.min.x + _b.max.x) / 2, _b.max.y, (_b.min.z + _b.max.z) / 2); };

  // personal weather floating above a head: 'sun' | 'snow' | 'storm' | 'rain'
  const weather = (k, p, kind, o = {}) => {
    const G = o.gap ?? .85, sc = o.scale ?? 1;
    const g = group(k.world); const R = rng(o.seed ?? (p.id.length * 7 + kind.length));
    const ph = R.range(0, 6);
    let sun = null, cl = null, rain = null, bolt = null, fl = null, eyes = null;
    if (kind === 'sun') {
      sun = group(g); block(.34, .34, .34, '#ffd23f', { parent: sun, m: { emissive: '#ffb300', ei: 1.1 } });
      for (let i = 0; i < 8; i++) { const r = group(sun); r.rotation.z = i / 8 * PI * 2; box(.07, .14, .07, '#ffe27a', { parent: r, y: .3, r: 0, m: { emissive: '#ffd23f', ei: 1 } }); }
      g.add(glow('#ffe27a', 1.4, .3));
      // the light breeze: two little wisps circling
      for (let i = 0; i < 2; i++) { const w = box(.34, .05, .05, '#ffffff', { parent: g, r: 0, m: { opacity: .8 } }); w.userData.wisp = i; }
    } else {
      const dark = kind === 'storm';
      cl = cloud(.4 * sc, dark ? '#5b5f78' : kind === 'rain' ? '#aab4c8' : '#ffffff', o.seed ?? 3); g.add(cl);
      if (dark) box(.86 * sc, .1, .5 * sc, '#3d4058', { parent: cl, y: -.2 * sc, r: 0 });
      rain = precip({ n: dark ? 26 : 18, area: [.5, Math.max(.2, G - .32 * sc), .4], kind: kind === 'snow' ? 'snow' : 'rain', color: kind === 'snow' ? '#ffffff' : '#9fc4ff',
        size: kind === 'snow' ? .06 : .05, speed: kind === 'snow' ? .5 : 3.2, seed: R.int ? R.int(1, 99) : 5 });
      k.world.add(rain);
      if (dark) {
        bolt = lightning([0, -.22 * sc, 0], [0, -G + .03, 0], { seg: 5, jag: .1, w: .045, color: '#e9d5ff', seed: o.seed ?? 4 }); g.add(bolt);
        fl = pointLight('#c9b6ff', 0, 7); fl.position.y = -.3; g.add(fl);
      }
      if (o.face) {
        eyes = group(cl, 0, .02 * sc, .34 * sc);
        for (const sx of [-1, 1]) {
          box(.07 * sc, .11 * sc, .02, '#22223a', { parent: eyes, x: sx * .16 * sc, r: 0 });
          const br = box(.13 * sc, .03 * sc, .02, '#22223a', { parent: eyes, x: sx * .16 * sc, y: .1 * sc, r: 0 }); br.userData.brow = sx;
        }
        const mouth = box(.16 * sc, .035 * sc, .02, '#22223a', { parent: eyes, y: -.11 * sc, r: 0 }); mouth.userData.mouth = true;
        for (const sx of [-1, 1]) { const c = box(.04 * sc, .05 * sc, .02, '#22223a', { parent: eyes, x: sx * .09 * sc, y: -.085 * sc, r: 0 }); c.userData.corner = true; }
      }
    }
    g.traverse(m => { m.userData.fx = true; });
    if (rain) rain.traverse(m => { m.userData.fx = true; });
    g.update = (t, mood = 'grump') => {
      const top = headTop(p);
      const bob = Math.sin(t * 1.7 + ph) * .03;
      g.position.set(top.x, top.y + G + bob, top.z);
      g.rotation.y = o.face ? (o.faceY ?? 0) : 0;
      if (rain) { rain.position.set(top.x, top.y + .01, top.z); rain.update(t + ph); rain.visible = o.rain !== false; }
      if (sun) { sun.rotation.z = t * .7; g.children.forEach(c => { if (c.userData.wisp != null) { const a = t * 2.2 + c.userData.wisp * PI; c.position.set(Math.cos(a) * .45, -.05 + c.userData.wisp * .1, Math.sin(a) * .45); c.rotation.y = -a; } }); }
      if (bolt) {
        const strike = (o.strikes || []).some(s => t >= s && t < s + .2);
        const flick = o.flicker !== false && (Math.sin(t * 5.3 + ph) > .97 || Math.sin(t * 3.1 + ph * 2) > .985);
        bolt.visible = strike; fl.intensity = strike ? 9 : flick ? 3 : .6;
        if (cl) cl.children.forEach(c => { if (c.material && c.material.emissive && !c.userData.keep) { c.material.emissive.set(strike || flick ? '#6a5aa8' : '#000000'); c.material.emissiveIntensity = strike ? 1.2 : .6; } });
      }
      if (eyes) {
        const happy = mood === 'happy';
        eyes.children.forEach(c => {
          if (c.userData.brow) { c.rotation.z = happy ? c.userData.brow * -.15 : c.userData.brow * .45; c.position.y = (happy ? .13 : .09) * sc; }
          if (c.userData.corner) c.visible = happy;
        });
        const blink = (t + ph) % 3.1 < .12;
        eyes.children.forEach(c => { if (!c.userData.brow && !c.userData.mouth && !c.userData.corner) c.scale.y = blink ? .15 : 1; });
      }
    };
    return g;
  };
  // a whole crowd's weather
  const KINDS = ['sun', 'sun', 'snow', 'rain', 'sun'];
  const crowdWeather = (k, folk, o = {}) => folk.map((p, i) => weather(k, p, o.kind || KINDS[(i + (o.off || 0)) % KINDS.length], { seed: 20 + i, gap: .8 }));

  // little house with switchable lit windows
  const litHouse = (k, x, z, o = {}) => {
    const h = house({ w: o.w ?? 5, d: o.d ?? 4.5, h: o.h ?? 3, wall: o.wall, roof: o.roof, lit: 1.6 });
    h.position.set(x, 0, z); h.rotation.y = o.ry ?? 0; k.add(h, { col: o.col || ('house' + x + '_' + z) });
    const on = h.userData.windows.map(w => w.material), off = mat('#2a3150', { rough: .3 });
    h.setLit = v => h.userData.windows.forEach((w, i) => { w.material = v ? on[i] : off; });
    return h;
  };
  const pool = (k, x, z, w = 4.4, d = 3, o = {}) => {
    const g = group(k.world, x, 0, z); const hW = .75, th = .2;
    const c = o.color || '#f4f4f4';
    block(w, hW, th, c, { parent: g, z: d / 2 - th / 2 }); block(w, hW, th, c, { parent: g, z: -d / 2 + th / 2 });
    block(th, hW, d - th * 2, c, { parent: g, x: w / 2 - th / 2 }); block(th, hW, d - th * 2, c, { parent: g, x: -w / 2 + th / 2 });
    block(w - th * 2, .1, d - th * 2, '#5ec8f0', { parent: g });
    g.traverse(m => { if (m.isMesh) collider(m, 'pool', false); });
    const water = box(w - th * 2 - .01, .52, d - th * 2 - .01, '#3fb8ff', { parent: g, y: .1 + .26, r: 0, cast: false, m: { opacity: .55, rough: .1, emissive: '#1a8fd8', ei: .15 } });
    water.userData.fx = true;
    return g;
  };
  const toaster = () => {
    const g = group(); block(.5, .32, .3, '#cfd6dd', { parent: g, r: .06, m: { metal: .7, rough: .25 } });
    for (const sx of [-1, 1]) box(.16, .02, .06, '#333', { parent: g, x: sx * .1, y: .32, r: 0 });
    box(.04, .06, .06, '#333', { parent: g, x: .27, y: .2, r: 0 });
    return g;
  };
  const station = (k, x, y, z) => {
    const g = group(k.world, x, y, z);
    block(6, .3, 4.4, '#9aa3ad', { parent: g });
    const rodH = 7.5;
    block(.26, rodH, .26, '#8a929c', { parent: g, x: 0, y: .3, z: -.8, m: { metal: .6, rough: .35 } });
    block(.6, .6, .6, '#d6dde4', { parent: g, x: 0, y: .3 + rodH, z: -.8, m: { metal: .8, rough: .2 } });
    for (const sx of [-1, 1]) { block(1.2, 1.4, 1.0, '#6c7a89', { parent: g, x: sx * 1.9, y: .3, z: -1 }); for (let i = 0; i < 3; i++) block(.12, .5, .12, '#e0e0e0', { parent: g, x: sx * 1.9 - .35 + i * .35, y: 1.7, z: -1 }); }
    const s = sign('POWER', 1.8, .5, '#ffd23f', '#222'); s.position.set(1.9, 1.1, -.48); g.add(s);
    g.traverse(m => { if (m.isMesh) collider(m, 'station', false); });
    g.userData.rodTop = new THREE.Vector3(x, y + .3 + rodH + .3, z - .8);
    return g;
  };
  // hill: a ramp rising toward -z, and a flat top
  const HILL = { a: .17, len: 16, w: 7 };
  HILL.Y0 = HILL.len / 2 * Math.sin(HILL.a); HILL.zTop = -HILL.len / 2 * Math.cos(HILL.a); HILL.top = HILL.Y0 - Math.tan(HILL.a) * HILL.zTop;
  const hillY = z => HILL.Y0 - Math.tan(HILL.a) * z;
  const hill = (k) => {
    const { a, len, w } = HILL, H = 2;
    const ramp = box(w, H, len, '#7cc46b', { r: .1 });
    ramp.rotation.x = a; ramp.position.set(0, HILL.Y0 - H / (2 * Math.cos(a)), 0);
    k.add(ramp, { col: 'hill' });
    box(1.2, .02, len, '#c8b48a', { parent: ramp, y: H / 2 + .011, r: 0, cast: false }).userData.col = 'hill';
    k.add(block(12, HILL.top, 11, '#7cc46b', { z: HILL.zTop - 5.4, r: .1 }), { col: 'hilltop' });
    return ramp;
  };

  // ================= SHOTS =================

  // 0. In my town, everyone has their own weather. It floats right above your head, and it follows you everywhere.
  S.shot('In my town', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    street(k, { len: 50 });
    [[-7, -7, '#ffd9b0', '#e05a4f'], [0, -8, '#cfe8ff', '#4d7fd6'], [7, -7, '#d8f5c8', '#ff9a3c']].forEach(([x, z, w, r], i) => litHouse(k, x, z, { wall: w, roof: r, col: 'h' + i }).setLit(false));
    const theo = k.person('theo', { x: 0, z: 1.2, face: 0 });
    const folk = [[-2.6, 1.2, .3], [2.4, 1.0, -.4], [-1.4, -1.2, .5], [1.6, -1.8, 0]].map(([x, z, f], i) => k.person(townsperson(500 + i, { age: i % 2 ? 'adult' : 'kid' }), { x, z, face: f }));
    const wx = crowdWeather(k, folk);
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const dog = L.quadruped('dog', { name: 'dog' }); k.add(dog.root);
    const tF = k.at('It floats'), tY = k.at('follows you');
    k.shadow(0, 0, 1, 14);
    k.cam([{ t: 0, pos: [0, 4.6, 12], look: [0, 2.2, 0], fov: 52 }, { t: tF / k.dur, pos: [.3, 3.4, 9.6], look: [0, 2.0, 1], fov: 50 },
      { t: tY / k.dur, pos: [.6, 2.2, 7.6], look: [0, 2.2, 2.2], fov: 46 }, { t: 1, pos: [.8, 2.0, 8.0], look: [0, 2.0, 2.8], fov: 46 }]);
    return t => {
      folk.forEach((p, i) => { const x0 = [-2.6, 2.4, -1.4, 1.6][i], z0 = [1.2, 1.0, -1.2, -1.8][i]; const w = walkPath(p, [[x0, z0], [x0 + (i % 2 ? 1 : -1) * 2.4, z0 - .4]], t, 0, 12, { stride: 1.2 }); p.set(k.T, merge(pose.walk(w.phase, .4), { face: { mouth: 'smile' } })); });
      const w = walkPath(theo, [[0, 1.2], [0, 3.4]], t, 0, k.dur, { stride: 1.0 });
      theo.set(k.T, merge(pose.walk(w.phase, .4), t > tY ? { head: { pitch: -.3 }, face: { mouth: 'flat', brows: 'down', look: [0, 1] } } : { face: { mouth: 'smile', brows: 'up' } }));
      dog.place(theo.root.position.x - 1.3, theo.root.position.z - .6, 0); dog.set(k.T, { walk: k.T * 6, amp: .3 });
      wx.forEach(w => w.update(k.T)); tw.update(k.T);
    };
  });

  // 1. My mom is sunny with a light breeze. My best friend Sam is always snowing. He goes through a lot of hats.
  S.shot('My mom is sunny', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    litHouse(k, -1, -4.6, { wall: '#ffe2b8', roof: '#e0604f', col: 'home' }).setLit(false);
    k.add(block(1.6, .24, .9, '#c8a165', { x: 2.7, z: -1.4 }), { col: 'step' });
    for (let i = 0; i < 4; i++) { const f = flower(['#ff6b9a', '#ffd23f', '#ff9a3c'][i % 3]); f.position.set(-3.2 + i * .9, 0, -1.6); k.add(f, { col: 'fl' + i }); }
    const mom = k.person('mom', { x: -1.7, z: .2, face: .25 });
    const theo = k.person('theo', { x: .5, z: .25, face: 0 });
    const sam = k.person('sam', { x: 2.0, z: .45, face: -.3 });
    const mw = weather(k, mom, 'sun', { gap: .7 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const sw = weather(k, sam, 'snow', { gap: .75 });
    const pile = group(k.world); box(.46, .14, .4, '#ffffff', { parent: pile, r: .05 }); pile.traverse(m => m.userData.fx = true);
    const hats = []; for (let i = 0; i < 6; i++) { const hc = ['#ff7043', '#5fd068', '#ffd23f', '#ab47bc', '#3fa7ff', '#ec407a'][i]; const h = group(k.world, 2.7 + (i % 2) * .04, .24 + i * .12, -1.4); block(.46, .12, .42, hc, { parent: h, r: .04 }); box(.3, .04, .2, hc, { parent: h, y: .02, z: .3, r: .02 }); h.rotation.y = i * .35; h.traverse(m => { if (m.isMesh) collider(m, 'hats', false); }); hats.push(h); }
    const tS = k.at('My best friend'), tH = k.at('lot of hats');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-1.0, 1.9, 6.4], look: [-.6, 1.9, 0], fov: 46 }, { t: (tS - .3) / k.dur, pos: [-.8, 1.9, 6.4], look: [-.5, 1.9, 0], fov: 46 },
      { t: (tS + .5) / k.dur, pos: [1.1, 1.9, 6.4], look: [1.0, 1.9, 0], fov: 46 }, { t: (tH - .1) / k.dur, pos: [1.2, 1.9, 6.4], look: [1.1, 1.8, 0], fov: 46 },
      { t: (tH - .08) / k.dur, pos: [-1.2, 1.5, 5.0], look: [2.0, 1.0, -1.4], fov: 48 }, { t: 1, pos: [-1.0, 1.5, 4.7], look: [2.0, 1.0, -1.4], fov: 48 }]);
    return t => {
      mom.set(k.T, merge(pose.wave(k.T, 'L', 6), { face: { mouth: 'grin', eyes: 'happy' } }));
      theo.set(k.T, { head: { yaw: t < tS ? -.4 : .4 }, face: { mouth: 'smile', look: [t < tS ? -1 : 1, 0] } });
      sam.set(k.T, merge(t > tH ? { armL: { fwd: 1.2, out: .4 } } : pose.wave(k.T, 'R', 7), { face: { mouth: 'grin', eyes: 'happy' } }));
      mw.update(k.T); tw.update(k.T); sw.update(k.T);
      const top = headTop(sam); const u = clamp(t / k.dur);
      pile.position.set(top.x, top.y + .07 * (.3 + u * .7), top.z); pile.scale.set(.85, .3 + u * .7, .85); pile.rotation.y = sam.root.rotation.y;
    };
  });

  // 4. And me? I've got the only thunderstorm in town.
  S.shot('And me?', k => {
    k.palette(GREY);
    ground(k, '#7fbf6a', { tile: 3 });
    street(k, { len: 50 });
    litHouse(k, -6, -7, { wall: '#e8d0ff', roof: '#6c58b8' }).setLit(false);
    litHouse(k, 6, -7, { wall: '#ffe2b8', roof: '#e0604f' }).setLit(false);
    const theo = k.person('theo', { x: 0, z: 1 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, strikes: [] });
    const folk = crowd(k, 4, { x: [-4, 4], z: [-3.5, -1.5], gap: 2, seed: 41, look: [0, 1] });
    const fw = crowdWeather(k, folk, { kind: 'sun' });
    const tO = k.at('only thunderstorm');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [0, 1.5, 4.6], look: [0, 1.7, 0], fov: 46 }, { t: tO / k.dur, pos: [0, 1.7, 5.4], look: [0, 2.3, 0], fov: 50 }, { t: 1, pos: [0, 1.7, 6.6], look: [0, 2.4, 0], fov: 52 }]);
    return t => {
      theo.set(k.T, merge(t > tO ? pose.point('R', 1.3) : pose.shrug(), { face: t > tO ? { mouth: 'grin', brows: 'up' } : { mouth: 'flat', brows: 'up' } }));
      folk.forEach(p => p.set(k.T, merge(pose.scared(), { face: { mouth: 'o', eyes: 'wide' } })));
      tw.update(k.T); fw.forEach(w => w.update(k.T));
    };
  });

  // 5. I've been hit by lightning four hundred times. This month.
  S.shot("I've been hit", k => {
    k.palette(GREY);
    ground(k, '#7fbf6a', { tile: 3 });
    litHouse(k, 0, -6, { wall: '#ffe2b8', roof: '#e0604f', col: 'home' }).setLit(false);
    const tHit = k.at('hit by lightning'), tF = k.at('four hundred'), tM = k.at('This month');
    const theo = k.person('theo', { x: 0, z: .6 });
    const strikes = [tHit + .1, tF - .3, tF + .5, tM - .2, tM + .3];
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, strikes });
    const smoke = burst({ n: 18, colors: ['#555566', '#888899'], speed: 1, gravity: -1, life: 1.2, size: .12, seed: 4 }); k.add(smoke);
    const num = text3D('400', .7, PURPLE, { ei: .7 }); num.position.set(0, 4.0, -.8); k.add(num); num.traverse(m => m.userData.fx = true);
    const num2 = text3D('THIS MONTH', .32, '#ffffff', { ei: .5 }); num2.position.set(0, 3.55, -.8); k.add(num2); num2.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, 0, 10);
    k.cam([{ pos: [0, 1.8, 5.4], look: [0, 2.0, 0], fov: 50 }, { pos: [0, 1.7, 4.8], look: [0, 2.1, 0], fov: 50 }]);
    strikes.forEach(s => k.shake(s, .25, .08));
    return t => {
      const zapped = strikes.some(s => t >= s && t < s + .35);
      theo.set(k.T, merge(zapped ? { armL: { out: 1.4 }, armR: { out: 1.4 } } : { armL: { out: .2 }, armR: { out: .2 } }, { face: zapped ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat', brows: 'down', eyes: 'squint' } }));
      tw.update(k.T);
      const top = headTop(theo); smoke.position.copy(top); smoke.update(t - (strikes.filter(s => s <= t).pop() ?? -9));
      num.visible = t > tF; num.scale.setScalar(Math.max(.01, ease.back(clamp((t - tF) / .3))));
      num2.visible = t > tM; num2.scale.setScalar(Math.max(.01, ease.back(clamp((t - tM) / .3))));
    };
  });

  // 4. I don't get invited to pool parties. I'm not allowed near the toaster.
  S.shot("I don't get invited", k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    litHouse(k, 0, -9, { wall: '#d8f5c8', roof: '#ff9a3c', col: 'nbrhome' }).setLit(false);
    pool(k, 0, -3.4, 4.6, 3.2);
    const swim = [[-1.1, -3.8], [.9, -3.0], [.4, -4.2]].map(([x, z], i) => k.person(townsperson(520 + i, { age: 'kid' }), { x, z, face: .4 - i * .4, floor: .1 }));
    const sw = crowdWeather(k, swim, { kind: 'sun' });
    k.add(fence(9, '#ffffff'), { col: 'fence' }).position.set(-4.5, 0, -.6);
    const s = sign('POOL PARTY', 2.4, .55, '#ff6b9a', '#fff'); s.position.set(-2.4, 1.35, -.5); k.add(s, { col: 'sign' });
    k.add(L.bunting(6), { col: 'bunt' }).position.set(-3, 2.4, -5.4);
    const theo = k.person('theo', { x: 1.6, z: 1.0, face: PI - .3 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const tb = table(1.2, .8, .75, '#b9784a'); tb.position.set(-1.35, 0, 2.6); k.add(tb, { col: 'table' });
    const ts = toaster(); ts.position.set(-1.45, .75, 2.6); k.add(ts, { col: 'toaster' });
    const mom = k.person('mom', { x: .2, z: 2.7, face: PI / 2 });
    const mw = weather(k, mom, 'sun', { gap: .7 });
    const tN = k.at("I'm not allowed");
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [3.2, 2.1, 5.0], look: [.4, 1.3, -2.4], fov: 48 }, { t: (tN - .2) / k.dur, pos: [3.4, 2.0, 4.8], look: [.6, 1.3, -2.0], fov: 46 },
      { t: (tN + .5) / k.dur, pos: [.1, 2.0, 8.8], look: [.1, 1.4, 1.6], fov: 50 }, { t: 1, pos: [.1, 2.0, 8.4], look: [.1, 1.4, 1.6], fov: 50 }]);
    return t => {
      swim.forEach((p, i) => p.set(k.T, merge(pose.cheer(k.T + i), { face: { mouth: 'grin', eyes: 'happy' } })));
      if (t > tN) theo.root.rotation.y = lerp(PI - .3, -PI / 2 - .2, ease.inOut(clamp((t - tN) / .4)));
      theo.set(k.T, { armL: { fwd: .3 }, armR: { fwd: .3 }, head: { pitch: .1 }, face: { mouth: 'frown', brows: 'sad' } });
      mom.set(k.T, merge(t > tN ? { armL: { out: 1.45 }, armR: { out: 1.45 } } : {}, { face: t > tN ? { mouth: 'flat', brows: 'down' } : { mouth: 'smile' } }));
      sw.forEach(w => w.update(k.T)); tw.update(k.T); mw.update(k.T);
    };
  });

  // 8. At school, I have my own desk. Outside.
  S.shot('At school', k => {
    k.palette(GREY);
    ground(k, '#7fbf6a', { tile: 3 });
    const sch = building({ w: 12, d: 6, h: 5, color: '#ffd9a0', sign: 'SCHOOL', signFg: '#3b6fd6', roofColor: '#c0504d' }); sch.position.set(0, 0, -5); k.add(sch, { col: 'school' });
    const dk = L.desk('#c98d5a'); dk.position.set(1.6, 0, 1.85); k.add(dk, { col: 'desk' });
    const ch = L.chair('#3fa7ff'); ch.position.set(1.6, 0, .85); k.add(ch, { col: 'chair' });
    const theo = k.person('theo', { x: 1.6, z: .9, face: 0 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const pud = box(1.4, .012, 1.1, '#6d84b5', { x: 1.6, y: .006, z: 1.2, r: 0, cast: false, m: { rough: .05, metal: .2 } }); pud.userData.fx = true; k.add(pud);
    const tO = k.at('Outside.');
    k.shadow(1, 0, 0, 10);
    k.cam([{ t: 0, pos: [1.7, 1.6, 4.4], look: [1.6, 1.65, 1.0], fov: 48 }, { t: (tO - .1) / k.dur, pos: [1.7, 1.6, 4.6], look: [1.6, 1.65, 1.0], fov: 48 }, { t: 1, pos: [2.4, 3.0, 10.5], look: [.8, 2.2, -2], fov: 50 }]);
    return t => {
      theo.set(k.T, merge(pose.sit(), { armL: { fwd: 1.35, out: .05 }, armR: { fwd: 1.35, out: .05 }, floor: .42, face: { mouth: 'flat', brows: 'sad' } }));
      tw.update(k.T);
    };
  });

  // 6. Then last summer, the power went out. The whole town went dark. No lights, no fridges, no phones.
  S.shot('Then last summer', k => {
    k.palette(DARK);
    k.backdropOpts = { lit: false };
    ground(k, '#4a6a5a', { tile: 3 });
    street(k, { len: 50 });
    const tO = k.at('went out'), tL = k.at('No lights'), tFr = k.at('no fridges'), tP = k.at('no phones');
    const hs = [[-6.5, -6.5, '#ffd9b0', '#e05a4f'], [0, -7.5, '#cfe8ff', '#4d7fd6'], [6.5, -6.5, '#d8f5c8', '#ff9a3c']].map(([x, z, w, r], i) => litHouse(k, x, z, { wall: w, roof: r, col: 'h' + i }));
    const lamps = [-4.4, 4.4].map((x, i) => { const l = streetlight({ on: true }); l.position.set(x, 0, -2.8); l.rotation.y = i ? PI : 0; k.add(l, { col: 'sl' + i }); return l; });
    const lampOn = lamps[0].userData.lamp.material, lampOff = mat('#555566');
    const glows = lamps.map(l => { const g = glow('#ffe9a8', 2.4, .5); const p = l.userData.lampPos.clone(); l.updateMatrixWorld(true); l.localToWorld(p); g.position.copy(p); k.add(g); return g; });
    const bulbs = hs.map(h => { const pl = pointLight('#ffcf6a', 4, 7); pl.position.set(h.position.x, 1.5, h.position.z + 3); k.light(pl); return pl; });
    const fr = group(k.world, -2.6, 0, -1.4); block(.9, 1.8, .8, '#e8eef5', { parent: fr }); box(.7, 1.5, .02, '#20263a', { parent: fr, y: .95, z: .41, r: 0, cast: false });
    const fdoor = group(fr, -.45, 0, .43); block(.06, 1.8, .9, '#dfe6ee', { parent: fdoor, x: -.03, z: .45 }); fdoor.rotation.y = -1.2; fr.traverse(m => { if (m.isMesh) collider(m, 'fridge', false); });
    const frL = pointLight('#e8f4ff', 3, 3); frL.position.set(-2.6, 1.0, -.6); k.light(frL);
    const ph = k.person(townsperson(530, { age: 'adult' }), { x: 2.3, z: -.8, face: -.4 });
    const handPhone = phone(); handPhone.position.set(0, -.08, .03); ph.arms[1].userData.hold.add(handPhone); handPhone.traverse(m => { if (m.isMesh) collider(m, 'phone', true); }); k.allow('phone', ph.id + ':arm*');
    const screen = box(.09, .16, .005, '#9fe0ff', { parent: handPhone, z: .017, r: 0, cast: false, m: { emissive: '#9fe0ff', ei: 1.5 } }); screen.userData.fx = true;
    const pw = weather(k, ph, 'sun', { gap: .7 });
    const theo = k.person('theo', { x: 0, z: 1.4 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const xs = [tL, tFr, tP].map(tt => { const x = text3D('X', .55, '#ff5d73', { ei: .8 }); x.traverse(m => m.userData.fx = true); k.add(x); return [x, tt]; });
    xs[0][0].position.set(-4.4, 4.9, -2.8); xs[1][0].position.set(-2.6, 2.4, -1.4); xs[2][0].position.set(2.3, 2.9, -.8);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [0, 2.8, 9.6], look: [0, 2.2, -2], fov: 52 }, { t: (tL - .2) / k.dur, pos: [0, 2.5, 8.8], look: [0, 2.0, -2], fov: 52 }, { t: 1, pos: [.3, 2.4, 8.6], look: [0, 2.0, -1.4], fov: 52 }]);
    return t => {
      const on = t < tO || (t < tO + .35 && Math.sin(t * 60) > 0);
      hs.forEach(h => h.setLit(on)); lamps.forEach(l => { l.userData.lamp.material = on ? lampOn : lampOff; }); glows.forEach(g => g.visible = on); bulbs.forEach(b => b.intensity = on ? 4 : 0);
      frL.intensity = on ? 3 : 0; screen.visible = on;
      ph.set(k.T, merge({ armR: { fwd: 1.3, out: .1 }, head: { pitch: .3 } }, { face: on ? { mouth: 'smile' } : { mouth: 'frown', brows: 'sad' } }));
      theo.set(k.T, merge(t > tO ? { head: { pitch: -.2 } } : {}, { face: t > tO ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      pw.update(k.T); tw.update(k.T);
      xs.forEach(([x, tt]) => { x.visible = t > tt; x.scale.setScalar(Math.max(.01, ease.back(clamp((t - tt) / .25)))); });
    };
  });

  // 11. All the sunny people just stood there, waiting for somebody to fix it.
  S.shot('All the sunny people', k => {
    k.palette(DARK);
    k.backdropOpts = { lit: false };
    ground(k, '#4a6a5a', { tile: 3 });
    street(k, { len: 50 });
    [[-6, -7], [6, -7]].forEach(([x, z], i) => litHouse(k, x, z, { col: 'h' + i }).setLit(false));
    const folk = crowd(k, 7, { x: [-3.2, 3.2], z: [-3.6, .2], gap: 1.6, seed: 52, avoid: [[0, 1.6, 1.6]] });
    const fw = crowdWeather(k, folk, { kind: 'sun' });
    const theo = k.person('theo', { x: 0, z: 1.8, face: 0 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const sl = streetlight({ on: false }); sl.position.set(2.8, 0, -4.4); sl.rotation.y = PI; k.add(sl, { col: 'sl' });
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [0, 3.0, 10], look: [0, 1.6, -1.2], fov: 50 }, { pos: [0, 2.2, 7.8], look: [0, 1.9, -.4], fov: 48 }]);
    return t => {
      folk.forEach((p, i) => p.set(k.T, merge(i % 3 === 0 ? pose.shrug() : {}, { head: { pitch: -.1 + Math.sin(k.T * .7 + i) * .05 }, face: { mouth: i % 2 ? 'flat' : 'frown', brows: 'sad' } })));
      theo.set(k.T, { face: { mouth: 'flat', brows: 'down', look: [0, 0] } });
      fw.forEach(w => w.update(k.T)); tw.update(k.T);
    };
  });

  // 8. And I looked up at my cloud. I said, okay, buddy. This is what we've been practicing for.
  S.shot('And I looked up', k => {
    k.palette(DARK);
    k.backdropOpts = { lit: false };
    ground(k, '#4a6a5a', { tile: 3 });
    [[-4, -6], [4, -6.5]].forEach(([x, z], i) => litHouse(k, x, z, { col: 'h' + i }).setLit(false));
    k.add(fence(5, '#d6d6d6'), { col: 'fence' }).position.set(-2.5, 0, -2.6);
    const theo = k.person('theo', { x: 0, z: 0 });
    const tB = k.at('okay, buddy'), tT = k.at('This is what'), tP = k.at('practicing');
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: 1.0, scale: 1.15, strikes: [tP + .1, tP + .55] });
    const spark = burst({ n: 24, colors: ['#e9d5ff', '#ffffff', '#c38bff'], glow: true, speed: 2, gravity: 1, life: .8, seed: 9 }); k.add(spark);
    k.shadow(0, 0, 0, 8);
    k.shake(tP + .1, .3, .1);
    k.cam([{ t: 0, pos: [.9, .9, 2.8], look: [0, 2.2, 0], fov: 50 }, { t: (tT - .1) / k.dur, pos: [1.1, 1.0, 2.6], look: [0, 2.4, 0], fov: 52 }, { t: (tT + .6) / k.dur, pos: [0, 1.6, 4.6], look: [0, 2.0, 0], fov: 50 }, { t: 1, pos: [0, 1.5, 4.0], look: [0, 2.0, 0], fov: 50 }]);
    return t => {
      if (t < tT) theo.set(k.T, merge(t > tB ? { armR: { fwd: 2.4, out: .3 } } : {}, { head: { pitch: -.55 }, face: { mouth: t > tB ? 'smile' : 'flat', brows: 'up', look: [0, 1] } }));
      else theo.set(k.T, merge({ armL: { fwd: 1.6, out: .3 }, armR: { fwd: 1.6, out: .3 } }, { face: { mouth: 'grin', brows: 'focus', eyes: 'squint' } }));
      tw.update(k.T, t > tB + .5 ? 'happy' : 'grump');
      const top = headTop(theo); spark.position.set(top.x, top.y + 1.0, top.z); spark.update(t - tP);
    };
  });

  // 9. I climbed up the hill to the power station, pointed at the giant lightning rod,
  S.shot('I climbed up the hill', k => {
    k.palette(HILLNIGHT);
    k.backdropOpts = { lit: false, r0: 30 };
    ground(k, '#4a6a5a', { tile: 3 });
    hill(k);
    const sz = HILL.zTop - 4.2, top = HILL.top;
    const st = station(k, 0, top, sz);
    const theo = k.person('theo', { x: 0, z: 6.0, face: PI });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true });
    const tE = k.at('pointed at');
    k.shadow(0, 2, -2, 18);
    const zEnd = HILL.zTop - .9;
    k.cam([{ t: 0, pos: [4.2, 2.4, 9.6], look: [0, 1.5, 6.0], fov: 50 }, { t: (tE - .1) / k.dur, pos: [4.2, top + 2.0, zEnd + 3.6], look: [0, top + 1.5, zEnd], fov: 50 }, { t: 1, pos: [3.4, top + 1.6, zEnd + 4.2], look: [0, top + 3.2, zEnd - 2], fov: 54 }], { ease: x => x });
    const fill = pointLight('#c8d0ff', 5, 9); k.light(fill);
    return t => {
      const w = walkPath(theo, [[0, 6.0], [0, HILL.zTop - .9]], t, 0, tE - .1, { stride: 1.0 });
      theo.root.rotation.y = PI;
      const z = theo.root.position.z;
      theo.set(k.T, merge(t > tE ? pose.point('R', .9) : pose.walk(w.phase, .4), { torso: { lean: t > tE ? 0 : .1 }, floor: z < HILL.zTop ? HILL.top : hillY(z) + .07, face: { mouth: 'flat', brows: 'focus' } }));
      tw.update(k.T);
      fill.position.set(theo.root.position.x + 1.5, theo.root.position.y + 2.5, theo.root.position.z + 2);
    };
  });

  // 10. and thought about every single pool party I ever missed.
  S.shot('thought about every', k => {
    k.palette(HILLNIGHT);
    k.backdropOpts = { lit: false, r0: 30 };
    ground(k, '#4a6a5a', { tile: 3 });
    hill(k);
    const sz = HILL.zTop - 4.2, top = HILL.top;
    const st = station(k, 0, top, sz);
    const theo = k.person('theo', { x: 0, z: HILL.zTop - .9, face: PI, floor: top });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: .95 });
    const cP = new THREE.Vector3(2.45, top + 1.05, HILL.zTop - 4.2), cL = new THREE.Vector3(0, top + 2.7, HILL.zTop - .9);
    const fwdV = cL.clone().sub(cP).setY(0).normalize(), rgt = new THREE.Vector3().crossVectors(fwdV, new THREE.Vector3(0, 1, 0)).normalize();
    const mem = [[-.95, 3.55], [.95, 3.75], [0, 4.3]].map(([dx, dy], i) => { const at = new THREE.Vector3(0, top + dy, HILL.zTop - .9).addScaledVector(rgt, dx); const g = group(k.world, at.x, at.y, at.z); g.rotation.y = Math.atan2(-fwdV.x, -fwdV.z); g.scale.setScalar(.8); block(1.1, .7, .05, '#ffffff', { parent: g, r: .2, m: { opacity: .85 } }); block(.8, .25, .06, '#3fb8ff', { parent: g, y: .08, r: .04 }); box(.12, .12, .07, '#ff6b9a', { parent: g, x: -.2, y: .28, r: .02 }); box(.12, .12, .07, '#ffd23f', { parent: g, x: .2, y: .28, r: .02 }); g.traverse(m => m.userData.fx = true); return g; });
    { const fl2 = pointLight('#c8d0ff', 5, 9); fl2.position.set(1.5, HILL.top + 2.6, HILL.zTop + 1); k.light(fl2); }
    k.shadow(0, top, sz, 12);
    k.cam([{ t: 0, pos: [2.6, top + 1.1, HILL.zTop - 4.4], look: [0, top + 2.6, HILL.zTop - .9], fov: 58 }, { t: 1, pos: [2.3, top + 1.0, HILL.zTop - 4.0], look: [0, top + 2.8, HILL.zTop - .9], fov: 58 }]);
    return t => {
      const grow = span(t, 0, k.dur);
      theo.set(k.T, merge(pose.point('R', .9), { face: { mouth: 'flat', brows: 'down', eyes: 'squint' } }));
      tw.update(k.T, 'grump'); tw.scale.setScalar(1 + grow * .45);
      mem.forEach((m, i) => { const u = clamp((t - .3 - i * .6) / .3); m.visible = u > 0; m.scale.setScalar(Math.max(.01, .8 * ease.back(u))); });
    };
  });

  // 16. Boom. Every light in town came on at once. Even the ones that weren't plugged in.
  S.shot('Boom.', k => {
    k.palette(HILLNIGHT);
    const tL = k.at('Every light'), tE = k.at('Even the ones');
    k.backdropOpts = { litAt: tL, r0: 30 };
    ground(k, '#4a6a5a', { tile: 3 });
    hill(k);
    const sz = HILL.zTop - 4.2, top = HILL.top;
    const st = station(k, 0, top, sz);
    const theo = k.person('theo', { x: .4, z: sz + 3.4, face: PI + .15, floor: top });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: .95, scale: 1.5 });
    const rodTop = st.userData.rodTop;
    // town houses down the hill, all switching on
    const town = [[-7, 9], [-2.5, 12], [3, 10], [7.5, 12.5], [-5, 15], [1, 16]].map(([x, z], i) => litHouse(k, x, z, { col: 't' + i, ry: PI, wall: ['#ffd9b0', '#cfe8ff', '#d8f5c8', '#ffd2dc', '#fff3b0', '#e8d0ff'][i] }));
    // the unplugged lamp on the hilltop
    const lamp = L.lamp(false); lamp.position.set(-.8, top, sz + 3.0); k.add(lamp, { col: 'lamp' });
    const cord = box(.03, .02, 1.1, '#222', { x: -.8, y: top + .011, z: sz + 3.65, r: 0, cast: false }); k.add(cord);
    const lampGlow = glow('#ffe9a8', 1.6, .6); lampGlow.position.set(-.8, top + 1.0, sz + 3.0); k.add(lampGlow);
    const lampLight = pointLight('#ffd98a', 0, 5); lampLight.position.set(-.8, top + 1.1, sz + 3.0); k.light(lampLight);
    let big = null;
    const flash = pointLight('#e9d5ff', 0, 40); flash.position.set(0, top + 6, sz + 1); k.light(flash);
    k.shake(0, .5, .2);
    { const fl2 = pointLight('#c8d0ff', 5, 9); fl2.position.set(1.5, HILL.top + 2.6, HILL.zTop + 1); k.light(fl2); }
    k.shadow(0, top, sz, 14);
    k.cam([{ t: 0, pos: [3.2, top + 1.6, sz + 7.8], look: [0, top + 4.6, sz], fov: 58 },
      { t: (tL - .2) / k.dur, pos: [3.4, top + 1.8, sz + 7.6], look: [0, top + 4, sz], fov: 58 },
      { t: (tL + .6) / k.dur, pos: [-1.0, top + 4.5, sz - 3], look: [0, 1, 10], fov: 56 },
      { t: (tE - .1) / k.dur, pos: [-1.0, top + 4.4, sz - 2.6], look: [0, 1, 10], fov: 56 },
      { t: (tE + .2) / k.dur, pos: [-1.0, top + 4.4, sz - 2.5], look: [0, 1, 10], fov: 56 },
      { t: (tE + .22) / k.dur, pos: [-.2, top + 1.6, sz + 7.4], look: [-.2, top + 1.0, sz + 3], fov: 50 }, { t: 1, pos: [-.1, top + 1.6, sz + 7.0], look: [-.2, top + 1.0, sz + 3], fov: 50 }]);
    return t => {
      theo.set(k.T, merge(t < 1.2 ? pose.point('R', 1.6) : pose.cheer(k.T), { face: t < 1.2 ? { mouth: 'scream', brows: 'focus', eyes: 'squint' } : { mouth: 'grin', eyes: 'happy' } }));
      tw.update(k.T, t > 1.2 ? 'happy' : 'grump');
      if (!big) {
        tw.updateMatrixWorld(true);
        const c = tw.position.clone();
        big = lightning([c.x, c.y - .3, c.z], [rodTop.x, rodTop.y, rodTop.z], { seg: 10, jag: .5, w: .14, color: '#e9d5ff', seed: 12 }); k.add(big);
      }
      const on = t > .05 && t < .7;
      big.visible = on && Math.sin(t * 50) > -.6; flash.intensity = on ? 30 : 0;
      town.forEach((h, i) => h.setLit(t >= tL + i * .04));
      const lo = t >= tE + .2; lampGlow.visible = lo; lampLight.intensity = lo ? 5 : 0;
      lamp.traverse(m => { if (m.isMesh && m.material.emissive && m.userData.bulb !== false && m.geometry.parameters && m.geometry.parameters.height < .3) { m.material.emissive.set(lo ? '#ffd98a' : '#000000'); m.material.emissiveIntensity = lo ? 2 : 0; } });
    };
  });

  // 17. Now I power the whole town, five minutes a day, right before breakfast.
  S.shot('Now I power', k => {
    k.palette(DAWN);
    ground(k, '#86cf6e', { tile: 3 });
    hill(k);
    const sz = HILL.zTop - 4.2, top = HILL.top;
    const st = station(k, 0, top, sz);
    const rodTop = st.userData.rodTop;
    const theo = k.person('theo', { x: .6, z: sz + 3.2, face: PI + .2, floor: top });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: .95, flicker: true });
    const bolts = [0, 1, 2].map(i => { const b = lightning([0, 0, 0], [0, 1, 0], { seg: 8, jag: .35, w: .08, seed: 30 + i }); b.visible = false; k.add(b); return b; });
    const tB = k.at('before breakfast');
    const mug = group(k.world, -.6, top, sz + 3.0); block(.16, .2, .16, '#ffffff', { parent: mug, r: .03 }); box(.12, .02, .12, '#7a4a2a', { parent: mug, y: .19, r: 0 }); mug.traverse(m => { if (m.isMesh) collider(m, 'mug', false); });
    const clockT = text3D('5:00', .5, PURPLE, { ei: .7 }); clockT.position.set(.9, top + 4.8, sz + 1.6); k.add(clockT); clockT.traverse(m => m.userData.fx = true);
    k.shadow(0, top, sz, 12);
    k.cam([{ pos: [3.6, top + 2.2, sz + 8.4], look: [0, top + 3.4, sz], fov: 56 }, { pos: [2.8, top + 1.8, sz + 7.2], look: [0, top + 3.2, sz], fov: 56 }]);
    return t => {
      theo.set(k.T, merge(t > tB ? { armR: { fwd: 1.5, out: .1 }, armL: { out: .2 } } : pose.point('R', 1.6), { face: { mouth: 'grin', brows: 'up' } }));
      tw.update(k.T, 'happy');
      const c = tw.position;
      bolts.forEach((b, i) => {
        const ph = (t * 1.6 + i * .33) % 1; b.visible = ph < .12 && t < tB;
        if (b.visible) { const d = new THREE.Vector3(rodTop.x - c.x, rodTop.y - (c.y - .3), rodTop.z - c.z); b.position.set(c.x, c.y - .3, c.z); b.scale.set(1, d.length(), 1); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
      });
      const left = Math.max(0, 300 - Math.floor(t * 60));
      clockT.visible = true;
    };
  });

  // 18. The pool parties are at my house. I still watch from the porch.
  S.shot('The pool parties are', k => {
    k.palette(DAY);
    ground(k, '#86cf6e', { tile: 3 });
    const home = litHouse(k, 0, -9.2, { wall: '#e8d0ff', roof: '#6c58b8', col: 'home' }); home.setLit(false);
    // porch: a deck with a roof in front of the house
    k.add(block(5, .3, 2.2, '#c8a165', { z: -5.9 }), { col: 'porch' });
    for (const sx of [-1, 1]) k.add(block(.16, 2.6, .16, '#ffffff', { x: sx * 2.3, y: .3, z: -5.0 }), { col: 'porchp' });
    k.add(block(5.4, .2, 2.6, '#6c58b8', { y: 2.9, z: -5.9 }), { col: 'porchr' });
    pool(k, 0, -1.2, 5, 3.4);
    const swim = [[-1.4, -1.6], [0, -.6], [1.4, -1.4], [-.2, -2.0]].map(([x, z], i) => k.person(townsperson(560 + i, { age: 'kid' }), { x, z, face: rng(i).range(-.6, .6), floor: .1 }));
    const sw = crowdWeather(k, swim, { kind: 'sun' });
    const sam = k.person('sam', { x: 3.3, z: 1.4, face: -.8 });
    const smw = weather(k, sam, 'snow', { gap: .75 });
    const theo = k.person('theo', { x: 0, z: -5.4, face: 0, floor: .3 });
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: .7, scale: .9 });
    k.add(L.bunting(6), { col: 'bunt' }).position.set(-3, 3.4, -4.6);
    const tP = k.at('from the porch');
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [0, 4.4, 8.6], look: [0, 1.2, -2.4], fov: 54 }, { t: tP / k.dur, pos: [0, 3.6, 6.6], look: [0, 1.4, -3.4], fov: 50 }, { t: 1, pos: [.8, 3.4, -.6], look: [0, 1.6, -5.4], fov: 48 }]);
    return t => {
      swim.forEach((p, i) => p.set(k.T, merge(pose.cheer(k.T + i), { face: { mouth: 'grin', eyes: 'happy' } })));
      sam.set(k.T, merge(pose.wave(k.T, 'R', 6), { face: { mouth: 'grin' } }));
      theo.set(k.T, merge(pose.wave(k.T, 'L', 4), { face: { mouth: 'smile', eyes: 'happy' } }));
      sw.forEach(w => w.update(k.T)); smw.update(k.T); tw.update(k.T, 'happy');
    };
  });

  // 19. And my cloud? Turns out it was never angry. It just had a lot of energy.
  S.shot('And my cloud?', k => {
    k.palette(DAWN);
    ground(k, '#86cf6e', { tile: 3 });
    const home = litHouse(k, 0, -5, { wall: '#e8d0ff', roof: '#6c58b8', col: 'home' }); home.setLit(true);
    const theo = k.person('theo', { x: 0, z: 0 });
    const tA = k.at('never angry'), tE = k.at('lot of energy');
    const tw = weather(k, theo, 'storm', { seed: 7, face: true, gap: .9, scale: 1.2, flicker: true });
    const hearts = burst({ n: 16, colors: ['#ff6b9a', PURPLE, '#ffd23f'], glow: true, speed: 1.4, gravity: -.6, life: 1.6, seed: 21 }); k.add(hearts);
    const zaps = burst({ n: 30, colors: ['#e9d5ff', '#ffffff', '#ffd23f'], glow: true, speed: 3, gravity: 1, life: 1.2, seed: 22 }); k.add(zaps);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [.6, 1.6, 4.4], look: [0, 2.0, 0], fov: 48 }, { t: tE / k.dur, pos: [.4, 1.7, 3.8], look: [0, 2.2, 0], fov: 48 }, { t: 1, pos: [0, 2.0, 5.2], look: [0, 2.2, 0], fov: 50 }]);
    return t => {
      theo.set(k.T, merge(t > tA ? { armL: { out: 2.6, fwd: .2 }, armR: { out: 2.6, fwd: .2 } } : {}, { head: { pitch: -.35 }, face: { mouth: 'grin', eyes: 'happy', look: [0, 1] } }));
      tw.update(k.T, t > tA - .3 ? 'happy' : 'grump');
      const top = headTop(theo); hearts.position.set(top.x, top.y + .9, top.z); hearts.update(t - tA);
      zaps.position.set(top.x, top.y + 1.0, top.z); zaps.update(t - tE - .3);
      tw.rotation.z = t > tE ? Math.sin(k.T * 18) * .06 : 0;
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'Then last summer', mood: 'mystery' }, { at: 'And I looked up', mood: 'heroic' }, { at: 'Now I power', mood: 'warm' }]);
  S.sfx('rumble', 'only thunderstorm', { gain: .5 });
  S.sfx('zap', 'hit by lightning'); S.sfx('zap', 'four hundred', { at: -.3 }); S.sfx('zap', 'This month'); S.sfx('thunder', 'This month', { at: .3, gain: .5 });
  S.sfx('splash', 'pool parties', { gain: .5 });
  S.sfx('clunk', 'went out', { gain: .7 });
  S.sfx('whisper', 'went dark', { gain: .4 });
  S.sfx('zap', 'practicing'); S.sfx('thunder', 'practicing', { at: .2, gain: .5 });
  S.sfx('step', 'climbed up'); S.sfx('step', 'climbed up', { at: .45 }); S.sfx('step', 'climbed up', { at: .9 });
  S.sfx('rumble', 'thought about', { gain: .6 });
  S.sfx('boom', 'Boom.'); S.sfx('thunder', 'Boom.', { at: .1 });
  S.sfx('chime2', 'Every light'); S.sfx('ding', 'plugged in');
  S.sfx('zap', 'five minutes', { gain: .5 });
  S.sfx('splash', 'The pool parties are');
  S.sfx('magic', 'never angry'); S.sfx('zap', 'lot of energy', { at: .3, gain: .6 }); S.sfx('tada', 'lot of energy', { at: .5, gain: .5 });
}
