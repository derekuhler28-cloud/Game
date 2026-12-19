// 25 The Robot Babysitter — robots do everything in Kip's town. Bolt, a tall serious robot babysitter, learns fun from Kip:
// a pillow castle, a loud dance party, one thousand cookies. Mom and Dad come home to a robot dancing in pajamas.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign,
    burst, townsperson, street, crowd, label, pop, inHand, outdoor, fxAll, room, ceiling, glow, rng, door, bowl, text3D } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 40, 180], exposure: 1.0 };
  const HOME = { top: '#e6fbf8', mid: '#f2fffd', bot: '#ffffff', sun: { color: '#fff4e6', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#ffffff', ground: '#b09080', i: 1.2 }, fog: ['#f2fffd', 30, 120], exposure: 1.0 };
  const PARTY = { top: '#3b2a6b', mid: '#5a3f9a', bot: '#7a5cc0', sun: { color: '#ffd9f2', i: 1.5, dir: [.3, 1, .9] }, hemi: { sky: '#ffc6ea', ground: '#5b4a8a', i: 1.15 }, fog: ['#5a3f9a', 30, 120], exposure: 1.05 };
  const NIGHT = { top: '#1d2550', mid: '#2e3a6e', bot: '#41508a', sun: { color: '#c8d6ff', i: 1.0, dir: [.3, 1, .9] }, hemi: { sky: '#aab8ff', ground: '#3a3a5a', i: .95 }, fog: ['#2e3a6e', 30, 120], exposure: 1.05 };
  S.palette = DAY;
  const TEAL = '#4fd1c5';

  const KIP = { age: 'kid', skin: '#c98d63', hair: { style: 'spiky', color: '#2b1d14' }, top: { type: 'hoodie', color: TEAL }, pants: '#3d4a5c', shoes: '#ffffff', speaker: 'kip' };
  S.cast('kip', KIP);
  const KIPPJ = { ...KIP, name: 'kippj', top: { type: 'stars', color: '#38a3d9' }, pants: '#38a3d9', shoes: '#ffffff' };
  // Bolt: a tall shiny robot with an antenna, ear bolts and a chest panel
  const boltX = p => {
    const d = p.d; const g = group(p.head); const gt = group(p.torso);
    box(.045, .22, .045, '#8796a8', { parent: g, y: d.headH + .11, r: .01 });
    box(.11, .11, .11, '#ff5a4e', { parent: g, y: d.headH + .26, r: .035, m: { emissive: '#ff2a1a', ei: .6 } });
    for (const s of [-1, 1]) box(.05, .16, .16, '#8796a8', { parent: g, x: s * (d.headW / 2 + .025), y: d.headH * .5, r: .02, m: { metal: .6, rough: .3 } });
    box(.28, .2, .02, '#16324f', { parent: gt, y: d.torH * .6, z: d.torD / 2 + .011, r: .01 });
    [['#4fd1c5', -.07], ['#ffd23f', 0], ['#ff5a4e', .07]].forEach(([c, x]) => box(.04, .04, .012, c, { parent: gt, x, y: d.torH * .62, z: d.torD / 2 + .024, r: 0, m: { emissive: c, ei: .8 } }));
    fxAll(g); fxAll(gt);
  };
  const BOLT = { name: 'bolt', age: 'adult', skin: '#d5dde8', hair: { style: 'none' }, top: { type: 'tshirt', color: '#aab8c8' }, pants: '#8796a8', shoes: '#5d6b7c',
    blush: false, eyes: '#0f8f86', brow: '#7c8a9a', talk: false, extras: boltX,
    dims: { legL: .84, torH: .76, torW: .64, torD: .32, armL: .74, headW: .54, headH: .48, headD: .48 } };
  const BOLTPJ = { ...BOLT, name: 'boltpj', top: { type: 'stars', color: '#38a3d9' }, pants: '#38a3d9', shoes: '#5d6b7c' };
  const MOM = { name: 'mom', age: 'adult', girl: true, skin: '#c98d63', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'dress', color: '#e64980' }, pants: '#e64980', shoes: '#1a1a1a' };
  const DAD = { name: 'dad', age: 'adult', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14' }, top: { type: 'suit', color: '#2f3f6a', shirt: '#ffffff', tie: TEAL }, pants: '#2f3f6a', shoes: '#1a1a1a' };

  const serious = { face: { mouth: 'flat', eyes: 'open', brows: 'down' } };
  const dance = (T, k2 = 0) => { const s = Math.sin(T * 6 + k2), c = Math.cos(T * 6 + k2); return { armL: { fwd: .9 + s * .7, out: .25 }, armR: { fwd: .9 - s * .7, out: .25 }, legL: { fwd: Math.max(0, s) * .3 }, legR: { fwd: Math.max(0, -s) * .3 }, torso: { twist: s * .15 }, head: { roll: c * .08 }, y: Math.abs(c) * .05, face: { mouth: 'grin', eyes: 'happy' } }; };
  const robo = (T, k2 = 0) => { const s = Math.sin(T * 5 + k2) > 0 ? 1 : -1; return { armL: { fwd: s > 0 ? 1.6 : .3, out: .15 }, armR: { fwd: s > 0 ? .3 : 1.6, out: .15 }, torso: { twist: s * .12 }, head: { yaw: s * .25 }, legL: { fwd: s > 0 ? .25 : 0 }, legR: { fwd: s > 0 ? 0 : .25 }, face: { mouth: 'grin', eyes: 'happy' } }; };

  // little helper robots (mail, mower, broom)
  const bot = (c, o = {}) => {
    const g = group(); const M = { m: { metal: .35, rough: .35 } };
    block(.52, .12, .52, '#4a4a55', { parent: g });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.1, .14, .14, '#222', { parent: g, x: sx * .27, z: sz * .16 });
    block(.56, .5, .46, c, { parent: g, y: .12, ...M });
    box(.3, .12, .02, '#ffffff', { parent: g, y: .36, z: .235, r: .01 });
    const head = group(g, 0, .64, 0);
    block(.44, .32, .38, '#e9eef5', { parent: head, ...M });
    box(.36, .2, .02, '#16324f', { parent: head, y: .16, z: .195, r: .02 });
    for (const s of [-1, 1]) box(.07, .07, .012, TEAL, { parent: head, x: s * .08, y: .17, z: .21, r: .01, m: { emissive: TEAL, ei: 1 } });
    box(.03, .14, .03, '#8796a8', { parent: head, y: .39, r: 0 }); box(.07, .07, .07, o.tip || '#ffd23f', { parent: head, y: .48, r: .02, m: { emissive: o.tip || '#ffd23f', ei: .5 } });
    const arms = [-1, 1].map(s => { const a = group(g, s * .33, .55, 0); box(.1, .34, .1, '#8796a8', { parent: a, y: -.17, r: .03 }); return a; });
    g.head = head; g.arms = arms; return g;
  };
  const letter = () => { const g = group(); box(.3, .2, .02, '#ffffff', { parent: g, r: .01 }); box(.08, .06, .022, '#e03131', { parent: g, x: .09, y: .05, r: 0 }); return fxAll(g); };
  const mailbox = () => { const g = group(); block(.08, .9, .08, '#5d4037', { parent: g }); block(.32, .28, .5, '#1c7ed6', { parent: g, y: .9, r: .08 }); box(.04, .18, .04, '#e03131', { parent: g, x: .18, y: 1.12, r: 0 }); return g; };
  const pillow = (c, w = .7, h = .32, d = .5) => block(w, h, d, c, { r: .1, m: { rough: .8 } });
  const PC = ['#ffc9de', '#bde0fe', '#fff3b0', '#caffbf', '#e2c6ff', '#ffd6a5'];
  const cookie = () => { const g = group(); block(.16, .045, .16, '#d9a05b', { parent: g, r: .02 }); for (const [x, z] of [[-.03, -.03], [.04, .01], [-.01, .05]]) box(.03, .015, .03, '#5a3a22', { parent: g, x, y: .045, z, r: 0, cast: false }); return fxAll(g); };
  const cookiePile = (k, x, z, n, R0 = .9, H = .8, seed = 1) => {
    const g = group(k.world, x, 0, z); const R = rng(seed);
    for (let i = 0; i < n; i++) { const u = R(), r = R0 * Math.sqrt(R()) * (1 - u * .9); const a = R() * PI * 2; const c = cookie(); c.position.set(Math.cos(a) * r, u * H, Math.sin(a) * r * .8); c.rotation.set(R.range(-.4, .4), R() * PI, R.range(-.4, .4)); g.add(c); }
    fxAll(g); return g;
  };
  const speaker = () => {
    const g = group(); block(.9, 1.5, .7, '#2b2b33', { parent: g, r: .05 });
    const cones = [];
    for (const [y, s] of [[1.05, .5], [.45, .38]]) { box(s + .08, s + .08, .02, '#555', { parent: g, y, z: .355, r: .02 }); const c = box(s, s, .06, '#111', { parent: g, y, z: .37, r: .1 }); cones.push(c); }
    g.cones = cones; return g;
  };
  const note = (c) => { const g = group(); box(.12, .1, .04, c, { parent: g, r: .03, m: { emissive: c, ei: .4 } }); box(.025, .26, .025, c, { parent: g, x: .05, y: .13, r: 0 }); box(.08, .04, .025, c, { parent: g, x: .08, y: .25, r: 0 }); return fxAll(g); };
  const notes = (k, x, y, z, n = 8) => { const R = rng(25); const ns = []; for (let i = 0; i < n; i++) { const m = note(['#ffd23f', '#ff6b9a', TEAL, '#ffffff'][i % 4]); k.add(m); ns.push({ m, a: R.range(-1, 1), s: R() }); } return T => ns.forEach(o => { const u = (T * .45 + o.s) % 1; o.m.position.set(x + o.a * 1.2 + Math.sin(T * 2 + o.s * 9) * .15, y + u * 1.6, z + o.a * .3); o.m.scale.setScalar(Math.sin(u * PI) * 1.1 + .01); }); };
  const win = (k, x, y, z, w = 2, h = 1.4, night = false) => { const g = group(k.world, x, y, z); box(w, h, .06, night ? '#24306a' : '#9fd3ff', { parent: g, r: 0, m: night ? { emissive: '#1d2a55', ei: .6 } : { emissive: '#cfeaff', ei: .5 } }); box(w + .16, .1, .14, '#fff', { parent: g, y: -h / 2 }); box(w + .16, .1, .14, '#fff', { parent: g, y: h / 2 }); for (const s of [-1, 0, 1]) box(.08, h, .12, '#fff', { parent: g, x: s * w / 2 }); fxAll(g); return g; };
  const sofa = (k, x, z, face = 0, c = '#5f7fe0') => { const g = group(k.world, x, 0, z); g.rotation.y = face; block(2.2, .45, .9, c, { parent: g }); block(2.2, .6, .25, L.shade(c, .85).getStyle(), { parent: g, y: .45, z: -.33 }); for (const s of [-1, 1]) block(.22, .3, .9, L.shade(c, .85).getStyle(), { parent: g, x: s * 1.0, y: .45 }); k.add(g, { col: 'sofa' }); return g; };
  const rug = (k, x, z, w, d, c) => { const m = box(w, .02, d, c, { x, y: .01, z, r: 0, cast: false }); fxAll(m); k.add(m); return m; };
  const lampS = (k, x, z) => { const g = group(k.world, x, 0, z); block(.35, .05, .35, '#444', { parent: g }); block(.05, 1.4, .05, '#444', { parent: g }); block(.45, .35, .45, '#fff3c4', { parent: g, y: 1.4, m: { emissive: '#ffe08a', ei: .5 } }); k.add(g, { col: 'lamp' }); return g; };
  // the living room: back wall at z -3.5, front door at x 2.6 in the back wall, window at x -1.4
  const living = (k, o = {}) => {
    k.palette(o.P || HOME);
    room(k, { w: 9, d: 7, wall: o.wall || '#d8f3ef', floor: '#c98d5a', trim: '#ffffff' });
    const cl = ceiling(k, 11, 9); cl.material = L.mat(o.wall || '#d8f3ef', { emissive: o.wall || '#d8f3ef', ei: .45 });
    const w = win(k, -1.4, 2.15, -3.42, 2, 1.4, o.night);
    const dr = door({ color: '#ff7a59', w: 1.1, h: 2.2 }); dr.position.set(1.9, 0, -3.3); k.add(dr, { col: 'door' });
    const out = box(1.1, 2.2, .02, o.night ? '#24306a' : '#bfe3ff', { x: 1.9, y: 1.1, z: -3.34, r: 0, m: { emissive: o.night ? '#1d2a55' : '#cfeaff', ei: .5 } }); fxAll(out); out.visible = false; k.add(out); dr.out = out;
    if (o.sofa !== false) sofa(k, -3.0, -2.6, 0);
    rug(k, 0, -.3, 3.6, 2.6, '#ffe8a3');
    lampS(k, -3.9, -1.2);
    // pictures
    for (const [x, c] of [[.3, '#ff9f43'], [1.0, '#74c0fc']]) { const f = box(.5, .4, .04, '#fff', { x, y: 2.3, z: -3.47, r: .01 }); box(.38, .28, .02, c, { parent: f, z: .025, r: 0 }); fxAll(f); k.add(f); }
    return { win: w, door: dr };
  };
  const kitchen = (k, o = {}) => {
    k.palette(o.P || HOME);
    room(k, { w: 9, d: 7, wall: o.wall || '#fff3d6', floor: '#f4f4f4', tile: .7 });
    const cl = ceiling(k, 11, 9); cl.material = L.mat(o.wall || '#fff3d6', { emissive: o.wall || '#fff3d6', ei: .45 });
    const ct = group(k.world, 0, 0, -3.0); block(6, .9, .9, '#ffffff', { parent: ct }); block(6.1, .08, 1.0, '#4fd1c5', { parent: ct, y: .9 }); for (let i = -2; i <= 2; i++) box(.9, .6, .02, '#f0f0f0', { parent: ct, x: i * 1.15, y: .45, z: .455, r: .02 }); k.add(ct, { col: 'counter' });
    const ov = group(k.world, 2.2, 0, -3.0); block(1.0, .9, .92, '#3d4a5c', { parent: ov }); box(.7, .4, .02, '#ffb066', { parent: ov, y: .42, z: .47, r: .02, m: { emissive: '#ff8a1f', ei: .6 } }); k.add(ov, { col: 'oven' });
    for (let i = 0; i < 3; i++) { const c = block(1.1, .7, .45, '#ffffff', { x: -2 + i * 1.3, y: 1.9, z: -3.25 }); k.add(c, { col: 'cab' }); }
    win(k, 1.6, 2.15, -3.42, 1.4, 1.0, o.night);
    return ct;
  };

  // ================= SHOTS =================

  // 0. In my town, robots do everything. They deliver the mail.
  S.shot('In my town', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -7.5, spacing: 7, seed: 251 });
    const walk = box(30, .03, 1.6, '#d9d9e0', { y: .015, z: -1.4, r: 0, cast: false }); fxAll(walk); k.add(walk);
    const mb = mailbox(); mb.position.set(1.7, 0, -2.6); k.add(mb, { col: 'mailbox' });
    const b = bot('#1c7ed6'); k.add(b, { col: 'mailbot', dyn: true });
    const lt = letter(); b.arms[1].add(lt); lt.position.set(0, -.36, .08);
    const kip = k.person('kip', { x: -.7, z: .9, face: .35 });
    const tM = k.at('mail');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.45, 5.2], look: [0, 1.0, -1], fov: 58 }, { t: 1, pos: [.2, 1.4, 4.5], look: [.2, .95, -1], fov: 58 }]);
    return t => {
      const u = clamp(t / (tM + .2));
      b.position.set(lerp(-3.5, 1.1, ease.out(u)), 0, -1.4); b.rotation.y = u < 1 ? PI / 2 : PI / 2 - .9 * clamp((t - tM - .2) / .4);
      b.head.rotation.y = Math.sin(k.T * 2) * .2;
      b.arms[1].rotation.x = -1.2 - Math.sin(k.T * 6) * .1; b.arms[0].rotation.x = Math.sin(k.T * 6) * .3;
      kip.set(k.T, merge(t > 1.2 ? pose.wave(k.T, 'L') : {}, { head: { yaw: -.2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 1. They cut the grass. They sweep the streets.
  S.shot('They cut', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const h = house({ w: 5, d: 4.5, h: 3, wall: '#fff3b0', roof: '#e57373' }); h.position.set(-1.5, 0, -8); k.add(h, { col: 'house' });
    const f = fence(10, '#ffffff'); f.position.set(-1, 0, -3.6); k.add(f, { col: 'fence' });
    const road = box(30, .02, 3.2, '#9a9aa6', { y: .01, z: 3.6, r: 0, cast: false }); fxAll(road); k.add(road);
    const walk = box(30, .03, 1.4, '#d9d9e0', { y: .015, z: 1.4, x: 0, r: 0, cast: false }); fxAll(walk); k.add(walk);
    const mow = bot('#2bb673', { tip: '#ff6b9a' }); k.add(mow, { col: 'mowbot', dyn: true });
    const mower = group(mow, 0, 0, .55); block(.6, .18, .4, '#e03131', { parent: mower }); fxAll(mower);
    const R = rng(252); const bits = []; for (let i = 0; i < 16; i++) { const m = box(.05, .05, .05, '#4caf50', { cast: false, r: 0 }); fxAll(m); k.add(m); bits.push({ m, a: R(), s: R.range(-1, 1) }); }
    const sw = bot('#ff9f43', { tip: TEAL }); k.add(sw, { col: 'sweepbot', dyn: true });
    const broom = group(); box(.05, .9, .05, '#a0785a', { parent: broom, y: -.45, r: 0 }); block(.36, .16, .1, '#e8c45a', { parent: broom, y: -1.0 }); fxAll(broom); sw.arms[1].add(broom); broom.position.y = -.3;
    const leaves = []; for (let i = 0; i < 10; i++) { const m = box(.1, .02, .08, ['#ff9f43', '#ffd23f', '#e8590c'][i % 3], { cast: false, r: 0 }); fxAll(m); k.add(m); leaves.push({ m, a: R(), s: R.range(-1, 1) }); }
    const kip = k.person('kip', { x: .1, z: 1.4, face: .2 });
    const tS = k.at('sweep');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.8, 1.5, 5.4], look: [-.6, .9, -1], fov: 58 }, { t: .45, pos: [-.6, 1.5, 5.3], look: [-.4, .9, -1], fov: 58 }, { t: 1, pos: [.6, 1.4, 5.4], look: [.6, .8, .6], fov: 58 }]);
    return t => {
      const x = -2.2 + ((t * .7) % 3.2); mow.position.set(x, 0, -1.6); mow.rotation.y = PI / 2;
      mow.arms.forEach(a => a.rotation.x = -1.2);
      bits.forEach(o => { const u = (k.T * 1.4 + o.a) % 1; o.m.position.set(x - .4 - u * .6, .2 + Math.sin(u * PI) * .6, -1.6 + o.s * .3); });
      const sx = 2.3 + Math.sin(t * 1.2) * .25; sw.position.set(sx, 0, .9); sw.rotation.y = -PI / 2 + .4;
      sw.arms[1].rotation.x = -.6 + Math.sin(k.T * 7) * .35; sw.arms[0].rotation.x = Math.sin(k.T * 7) * .2;
      leaves.forEach(o => { const u = (k.T * .8 + o.a) % 1; o.m.position.set(sx - .9 - u * 1.2 + o.s * .1, .02 + Math.sin(u * PI) * .3, 1.2 + o.s * .3); o.m.rotation.y = u * 6; });
      kip.set(k.T, { head: { yaw: t < tS ? -.5 : .55 }, face: { mouth: 'smile', eyes: 'happy' }, armL: { fwd: .1 }, armR: { fwd: .1 } });
    };
  });

  // 2. So when my parents went out for dinner, they got me a robot babysitter.
  S.shot('So when my parents', k => {
    const { door: dr } = living(k);
    const mom = k.person(MOM, { x: 1.3, z: -2.4, face: -.3 });
    const dad = k.person(DAD, { x: 2.5, z: -2.4, face: -.4 });
    const kip = k.person('kip', { x: -.35, z: .5, face: .5 });
    const tR = k.at('robot babysitter');
    const lb = label(k, 'ROBOT BABYSITTER?', '#2b8a83', .7, 2.6, -1.0, .18);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.8, 1.5, 4.8], look: [.9, 1.15, -1], fov: 60 }, { t: 1, pos: [.7, 1.45, 4.3], look: [.8, 1.15, -1], fov: 60 }]);
    return t => {
      pop(lb, t, tR);
      dr.userData.panel.rotation.y = 1.35; dr.out.visible = true;
      mom.set(k.T, merge(pose.wave(k.T, 'R'), { face: { mouth: 'smile', eyes: 'happy' } }));
      dad.set(k.T, merge(pose.wave(k.T + .5, 'L'), { face: { mouth: 'smile' } }));
      kip.set(k.T, merge(t < tR ? pose.wave(k.T, 'R') : {}, { head: { yaw: .1 }, face: t < tR ? { mouth: 'smile', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 3. His name was Bolt. He was very tall, very shiny, and very serious.
  S.shot('His name', k => {
    living(k);
    const bolt = k.person(BOLT, { x: .8, z: -.6, face: -.45 });
    const kip = k.person('kip', { x: -.65, z: .7, face: .55 });
    const sh = glow('#ffffff', .5, .9); k.add(sh);
    const l1 = label(k, 'BOLT', '#2b8a83', .8, 2.75, -.6, .26), l2 = label(k, 'SERIOUS.', '#495057', .8, 2.75, -.6, .22);
    const tS = k.at('shiny'), tSe = k.at('serious');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.3, 1.05, 3.9], look: [.2, 1.55, -.4], fov: 60 }, { t: 1, pos: [-.2, 1.0, 3.5], look: [.2, 1.55, -.4], fov: 60 }]);
    return t => {
      pop(l1, t, k.at('Bolt'), tSe); pop(l2, t, tSe);
      const u = clamp((t - tS) / .8); sh.visible = u > 0 && u < 1; sh.position.set(.55 + u * .5, 1.9 - u * .4, -.2); sh.scale.setScalar(.6 * Math.sin(u * PI) + .01);
      bolt.set(k.T, merge(serious, t > tSe ? { armL: { fwd: .2 }, armR: { fwd: .2 } } : {}));
      kip.set(k.T, { head: { pitch: .4, yaw: .1 }, face: { mouth: t > tSe ? 'flat' : 'o', eyes: 'wide', brows: 'up' } });
    };
  });

  // 4. He said, bedtime is at eight. No candy. No games. No fun.
  S.shot('He said, bedtime', k => {
    living(k);
    const bolt = k.person(BOLT, { x: .7, z: -.7, face: -.35 });
    const kip = k.person('kip', { x: -.55, z: .75, face: .6 });
    const ws = ['BEDTIME 8:00', 'NO CANDY', 'NO GAMES', 'NO FUN'];
    const ts = ['bedtime', 'candy', 'games', 'fun'].map(w => k.at(w));
    const ls = ws.map((w, i) => label(k, w, i === 3 ? '#e03131' : '#495057', .25, 2.75, -.4, i ? .24 : .2));
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.0, 1.45, 3.9], look: [.1, 1.45, -.5], fov: 58 }, { t: 1, pos: [.05, 1.4, 3.4], look: [.1, 1.4, -.5], fov: 58 }]);
    return t => {
      ls.forEach((l, i) => pop(l, t, ts[i] - .05, ts[i + 1] ?? 1e9));
      const n = ts.filter(x => t > x).length;
      bolt.set(k.T, merge(serious, { armR: { fwd: n > 0 ? 2.4 + Math.sin(k.T * 8) * .08 : .2, out: .05 }, head: { pitch: .15, yaw: .2 } }));
      kip.set(k.T, { head: { pitch: .35, yaw: .1 }, torso: { lean: -.05 }, face: n >= 3 ? { mouth: 'frown', eyes: 'squint', brows: 'sad' } : n >= 1 ? { mouth: 'flat', brows: 'sad' } : { mouth: 'smile' } });
    };
  });

  // 5. But Bolt had never babysat before. So I showed him how to make a pillow fort.
  S.shot('But Bolt', k => {
    living(k);
    const bolt = k.person(BOLT, { x: 1.25, z: -.9, face: -.5 });
    const kip = k.person('kip', { x: -.2, z: .35, face: .3 });
    const fort = group(k.world, -1.65, 0, -.1);
    [[-.4, .16, 0, PC[0]], [.4, .16, 0, PC[1]], [-.4, .5, 0, PC[2]], [.4, .5, 0, PC[3]]].forEach(([x, y, z, c]) => { const p = pillow(c); p.position.set(x, y - .16, z); fort.add(p); });
    const bl = box(1.8, .04, 1.1, '#ff8fb8', { parent: fort, y: .86, r: .01 });
    k.add(fort, { col: 'fort' });
    const tF = k.at('pillow fort'), tN = k.at('So I');
    const q = label(k, '?', '#2b8a83', 1.25, 2.75, -.9, .34);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.3, 1.5, 4.6], look: [.2, 1.2, -.5], fov: 60 }, { t: .45, pos: [.2, 1.5, 4.5], look: [.1, 1.2, -.5], fov: 60 }, { t: 1, pos: [-.4, 1.3, 4.1], look: [-.7, .8, -.2], fov: 60 }]);
    return t => {
      pop(q, t, .2, tN);
      fort.visible = t > tN - .1;
      bolt.set(k.T, merge(t < tN ? { armR: { fwd: 2.9, out: .2 }, head: { roll: .25 }, face: { mouth: 'flat', eyes: 'open', brows: 'up' } } : { head: { pitch: .3, yaw: -.3 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      kip.set(k.T, merge(t > tF ? { armR: { fwd: .2 }, armL: { fwd: .9, out: .5 } } : t > tN ? pose.point('L', -.3) : {}, { head: { yaw: t > tN ? .5 : .2 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 6. He made a pillow castle. I showed him how to have a dance party.
  S.shot('He made a pillow', k => {
    living(k, { sofa: false });
    const cas = group(k.world, -.6, 0, -2.4); let i = 0;
    for (let x = -1.6; x <= 1.61; x += .8) for (let y = 0; y < 3; y++) { const p = pillow(PC[i++ % 6], .74, .34, .6); p.position.set(x, y * .34, 0); cas.add(p); }
    for (const sx of [-1, 1]) { for (let y = 0; y < 6; y++) { const p = pillow(PC[(i++) % 6], .7, .34, .7); p.position.set(sx * 2.0, y * .34, 0); cas.add(p); } for (const dx of [-.22, .22]) { const c = pillow('#ffffff', .2, .22, .2); c.position.set(sx * 2.0 + dx, 2.04, 0); cas.add(c); } }
    for (let x = -1.2; x <= 1.21; x += .8) { const c = pillow(PC[(i++) % 6], .34, .26, .4); c.position.set(x, 1.02, 0); cas.add(c); }
    const fl = group(cas, 2.0, 2.26, 0); box(.03, .7, .03, '#8796a8', { parent: fl, y: .35, r: 0 }); box(.36, .22, .02, TEAL, { parent: fl, x: .18, y: .58, r: 0 }); fxAll(fl);
    const fl2 = group(cas, -2.0, 2.26, 0); box(.03, .7, .03, '#8796a8', { parent: fl2, y: .35, r: 0 }); box(.36, .22, .02, '#ff6b9a', { parent: fl2, x: .18, y: .58, r: 0 }); fxAll(fl2);
    k.add(cas, { col: 'castle' });
    const bolt = k.person(BOLT, { x: 1.7, z: -.9, face: -.6 });
    const kip = k.person('kip', { x: -.3, z: .6, face: .2 });
    const tD = k.at('dance party'), tI = k.at('I showed');
    const lb = label(k, 'PILLOW CASTLE!', '#d6336c', -.6, 3.05, -2.0, .22);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.3, 1.8, 6.6], look: [.1, 1.35, -1.2], fov: 62 }, { t: 1, pos: [.2, 1.7, 6.0], look: [.1, 1.3, -1.2], fov: 62 }]);
    return t => {
      pop(lb, t, .25, tI + .3);
      bolt.set(k.T, t > tD ? robo(k.T) : merge(pose.armsOut(.6), { face: { mouth: 'smile', eyes: 'happy' } }));
      kip.set(k.T, t > tI + .4 ? dance(k.T) : merge({ armL: { fwd: .3, out: .3 }, armR: { fwd: .3, out: .3 } }, { head: { yaw: -.3, pitch: .2 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 7. He played the music so loud the windows shook. I showed him how to bake cookies.
  S.shot('He played', k => {
    const { win: w } = living(k, { P: PARTY, wall: '#b9a6f2' });
    const sp = speaker(); sp.position.set(-1.9, 0, -2.5); sp.rotation.y = .3; k.add(sp, { col: 'speaker' });
    const nt = notes(k, -1.2, 1.5, -2.1, 9);
    const R = rng(257); const dots = []; for (let i = 0; i < 10; i++) { const c = glow(['#ff6b9a', '#ffd23f', TEAL][i % 3], .8, .55); k.add(c); dots.push({ c, x: R.range(-3.5, 3.5), y: R.range(2.4, 3.6), s: R() }); }
    const bolt = k.person(BOLT, { x: .9, z: -.8, face: -.3 });
    const kip = k.person('kip', { x: -.5, z: .45, face: .35 });
    const bw = bowl('#ffffff', '#f3d28a'); bw.scale.setScalar(.6); bw.rotation.x = PI; inHand(kip, 'R', bw, .02);
    const tL = k.at('loud'), tB = k.at('I showed');
    const lb = label(k, 'LOUD!', '#ffd23f', -.9, 2.85, -1.8, .28);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.3, 1.55, 4.6], look: [-.4, 1.35, -1], fov: 60 }, { t: 1, pos: [0, 1.45, 3.9], look: [0, 1.2, -.6], fov: 60 }]);
    return t => {
      pop(lb, t, tL, tB);
      nt(k.T);
      dots.forEach(o => { o.c.position.set(o.x + Math.sin(k.T * 1.5 + o.s * 7) * .4, o.y, -3.2); o.c.material.opacity = .35 + .3 * Math.sin(k.T * 6 + o.s * 9); });
      const beat = Math.abs(Math.sin(k.T * 7));
      sp.cones.forEach(c => c.scale.set(1 + beat * .12, 1 + beat * .12, 1));
      const sh = t > tL ? Math.sin(k.T * 50) * .03 : 0; w.position.x = -1.4 + sh; w.position.y = 2.15 + Math.cos(k.T * 43) * Math.abs(sh);
      bw.visible = t > tB;
      bolt.set(k.T, robo(k.T, .5));
      kip.set(k.T, t < tB ? dance(k.T) : { armR: { fwd: 1.5, out: .05 }, armL: { fwd: .2 }, head: { yaw: .3 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } });
    };
  });

  // 8. He made one thousand cookies. Then the front door opened.
  S.shot('He made one', k => {
    kitchen(k);
    const p1 = cookiePile(k, -1.6, -2.95, 70, .9, .55, 1); p1.position.y = .94;
    const p2 = cookiePile(k, -2.6, -1.4, 160, 1.2, 1.4, 2);
    const p3 = cookiePile(k, .2, -2.95, 50, .8, .45, 3); p3.position.y = .94;
    const bolt = k.person({ ...BOLT, hat: 'chef' }, { x: .85, z: -1.5, face: -.4 });
    const tray = group(); block(.7, .04, .5, '#adb5bd', { parent: tray, m: { metal: .6, rough: .3 } }); for (let i = 0; i < 6; i++) { const c = cookie(); c.position.set((i % 3 - 1) * .2, .05, (i < 3 ? -1 : 1) * .11); tray.add(c); }
    tray.position.set(.85, 1.45, -1.05); fxAll(tray); k.add(tray);
    const kip = k.person('kip', { x: -.45, z: .7, face: .45 });
    const tO = k.at('one thousand'), tD = k.at('front door');
    const lb = label(k, '1000', '#e8590c', -.9, 2.6, -1.6, .34);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.4, 1.6, 4.7], look: [-.6, 1.1, -1.2], fov: 60 }, { t: 1, pos: [-.3, 1.5, 4.2], look: [-.5, 1.05, -1.2], fov: 60 }]);
    return t => {
      pop(lb, t, tO, tD);
      const turn = clamp((t - tD) / .4);
      bolt.root.updateMatrixWorld(true);
      bolt.set(k.T, merge(pose.carry(1.35), { head: { yaw: -.9 * turn }, face: turn > 0 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      kip.set(k.T, merge(t > tO && t < tD ? pose.armsOut(1.1) : {}, { head: { yaw: lerp(-.3, .9, turn) }, face: turn > 0 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 9. Mom and Dad stared at the castle. And the cookies.
  S.shot('Mom and Dad', k => {
    const { door: dr } = living(k, { sofa: false });
    const cas = group(k.world, -2.4, 0, -2.6); let i = 0;
    for (let x = -.8; x <= .81; x += .8) for (let y = 0; y < 3; y++) { const p = pillow(PC[i++ % 6], .74, .34, .6); p.position.set(x, y * .34, 0); cas.add(p); }
    for (let y = 0; y < 6; y++) { const p = pillow(PC[(i++) % 6], .7, .34, .7); p.position.set(1.25, y * .34, 0); cas.add(p); }
    k.add(cas, { col: 'castle' });
    const pile = cookiePile(k, -1.1, -1.6, 110, .75, 1.0, 9);
    const mom = k.person(MOM, { x: 1.35, z: -2.45, face: -.25 });
    const dad = k.person(DAD, { x: 2.55, z: -2.45, face: -.35 });
    const kip = k.person('kip', { x: -.2, z: .8, face: .6 });
    const tC = k.at('the cookies');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.2, 1.5, 4.8], look: [.6, 1.2, -1.4], fov: 62 }, { t: 1, pos: [.25, 1.45, 4.4], look: [.6, 1.15, -1.4], fov: 62 }]);
    return t => {
      dr.userData.panel.rotation.y = 1.35; dr.out.visible = true;
      const look = t > tC ? .55 : 1.1;
      mom.set(k.T, { head: { yaw: -look * .6, pitch: .1 }, armL: { fwd: .5 }, armR: { fwd: .5 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
      dad.set(k.T, { head: { yaw: -look * .5 }, armL: { fwd: 2.6, out: .2 }, face: { mouth: 'scream', eyes: 'wide', brows: 'up' } });
      kip.set(k.T, { head: { yaw: -.2 }, armL: { fwd: .3 }, armR: { fwd: .3 }, face: { mouth: 'grin', eyes: 'squint', brows: 'up' } });
    };
  });

  // 10. And the robot dancing in my pajamas.
  S.shot('And the robot', k => {
    living(k, { P: PARTY, wall: '#b9a6f2' });
    const nt = notes(k, 0, 1.4, -1.8, 8);
    const bolt = k.person(BOLTPJ, { x: .5, z: -.6, face: -.15 });
    const kip = k.person('kip', { x: -.9, z: .5, face: .5 });
    const lb = label(k, 'MY PAJAMAS!', '#ffd23f', .5, 2.85, -.6, .24);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.1, 1.4, 4.3], look: [0, 1.25, -.5], fov: 60 }, { t: 1, pos: [-.1, 1.35, 3.8], look: [0, 1.2, -.5], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('pajamas'));
      nt(k.T);
      bolt.set(k.T, merge(robo(k.T), { y: Math.abs(Math.sin(k.T * 5)) * .06 }));
      kip.set(k.T, { head: { yaw: .4 }, armL: { fwd: .3, out: .1 }, armR: { fwd: 1.5, out: .05 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } });
    };
  });

  // 11. Now Bolt babysits every weekend.
  S.shot('Now Bolt', k => {
    const { door: dr } = living(k);
    const bolt = k.person(BOLT, { x: 1.9, z: -2.6, face: 0 });
    const bag = group(); block(.4, .3, .2, '#e64980', { parent: bag, y: -.3 }); box(.2, .04, .04, '#555', { parent: bag, y: -.13, r: 0 }); inHand(bolt, 'L', bag);
    const kip = k.person('kip', { x: .2, z: -.4, face: .7 });
    const lb = label(k, 'EVERY WEEKEND!', '#2b8a83', 1.0, 2.75, -1.8, .2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.4, 1.5, 3.9], look: [1.0, 1.25, -1.6], fov: 58 }, { t: 1, pos: [.5, 1.45, 3.5], look: [1.0, 1.2, -1.6], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('every weekend'));
      dr.userData.panel.rotation.y = 1.35; dr.out.visible = true;
      bolt.set(k.T, merge(pose.wave(k.T, 'R'), { face: { mouth: 'smile', eyes: 'happy' } }));
      kip.set(k.T, merge(pose.cheer(k.T), { head: { yaw: -.7 } }));
    };
  });

  // 12. Last week, I caught him sneaking a cookie. Turns out, robots like fun too.
  S.shot('I caught', k => {
    kitchen(k, { P: NIGHT, wall: '#c9d3f5', night: true });
    const jar = group(k.world, -.4, .94, -2.85); block(.36, .44, .36, '#e7f5ff', { parent: jar, m: { opacity: .7, rough: .1 } }); block(.4, .08, .4, TEAL, { parent: jar, y: .44 }); for (let i = 0; i < 4; i++) { const c = cookie(); c.position.set((i % 2 - .5) * .14, .05 + i * .07, 0); c.rotation.z = .5 * i; jar.add(c); }
    fxAll(jar); k.add(jar);
    const ck = cookie(); ck.rotation.x = PI / 2;
    const bolt = k.person(BOLT, { x: .3, z: -1.55, face: PI - .35 });
    inHand(bolt, 'R', ck, .02);
    const kip = k.person(KIPPJ, { x: -.85, z: .5, face: .55 });
    const lamp = glow('#ffe08a', 2.2, .5); lamp.position.set(-.4, 2.0, -2.6); k.add(lamp);
    const tC = k.at('caught'), tT = k.at('Turns out');
    const lb = label(k, 'CAUGHT!', '#ffd23f', -.6, 2.6, -1.2, .26), l2 = label(k, 'FUN TOO!', TEAL, .1, 2.7, -1.2, .26);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.1, 1.5, 4.0], look: [-.25, 1.2, -1.0], fov: 60 }, { t: 1, pos: [-.15, 1.45, 3.5], look: [-.25, 1.2, -1.0], fov: 60 }]);
    return t => {
      pop(lb, t, tC, tT); pop(l2, t, tT + .5);
      const turn = clamp((t - tC - .3) / .4);
      bolt.root.rotation.y = lerp(PI - .35, -.45, ease.inOut(turn));
      ck.visible = t < tT + 1.2;
      bolt.set(k.T, t > tT + .6 ? merge(robo(k.T), { face: { mouth: 'grin', eyes: 'happy' } }) : { armR: { fwd: turn > 0 ? 1.9 : 1.5 + Math.sin(k.T * 3) * .1, out: .05 }, face: turn > 0 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', eyes: 'squint' } });
      kip.set(k.T, t > tT + .6 ? dance(k.T) : merge(t > tC ? pose.point('R', .1) : {}, { head: { yaw: .1 }, face: t > tC ? { mouth: 'grin', eyes: 'squint', brows: 'up' } : { mouth: 'o', eyes: 'wide' } }));
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'His name', mood: 'comedy' }, { at: 'He made a pillow', mood: 'party' }, { at: 'Then the front', mood: 'comedy' }, { at: 'Now Bolt', mood: 'sweet' }]);
  S.sfx('machine', 'robots do', { gain: .35 });
  S.sfx('ding', 'mail', { gain: .4 });
  S.sfx('swoosh', 'sweep', { gain: .4 });
  S.sfx('clunk', 'Bolt', { gain: .5 });
  S.sfx('chime', 'shiny', { gain: .4 });
  S.sfx('ding', 'eight', { gain: .5 });
  S.sfx('clunk', 'No fun', { gain: .5 });
  S.sfx('pop', 'pillow castle', { gain: .5 });
  S.sfx('rumble', 'windows shook', { gain: .5 });
  S.sfx('tada', 'one thousand', { gain: .5 });
  S.sfx('door', 'front door', { gain: .6 });
  S.sfx('gasp', 'stared', { gain: .5 });
  S.sfx('chime2', 'every weekend', { gain: .4 });
  S.sfx('ding', 'caught', { gain: .5 });
  S.sfx('tada', 'like fun', { gain: .5 });
}
