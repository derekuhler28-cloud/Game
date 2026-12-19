// 29 The Talking Tree — the oldest tree in the world tells everybody things. Jonah is the first to ask if it's okay.
// It's lonely: everybody talks TO it, nobody talks WITH it. Jonah visits every day and plants a seed. Now two trees tell bad jokes.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, bench,
    burst, townsperson, street, label, pop, inHand, outdoor, fxAll, glow, rng, key, comic, flower } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 40, 180], exposure: 1.0 };
  const GREY = { top: '#8fa3b8', mid: '#c9d3dd', bot: '#e6ebf0', sun: { color: '#e8eef5', i: 1.8, dir: [.45, 1, .6] }, hemi: { sky: '#e6ebf0', ground: '#8a9a80', i: 1.0 }, fog: ['#c9d3dd', 30, 150], exposure: 1.0 };
  const DUSK = { top: '#5b6cff', mid: '#ffb38a', bot: '#ffe3c2', sun: { color: '#ffcf9a', i: 2.2, dir: [-.6, .6, .7] }, hemi: { sky: '#ffe3d0', ground: '#9a9a70', i: .95 }, fog: ['#ffcfaa', 40, 170], exposure: 1.0 };
  const SPRING = { top: '#4aa8ff', mid: '#d6f0ff', bot: '#fff8fb', sun: { color: '#fff6e0', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#b0d890', i: 1.0 }, fog: ['#e6f4ff', 40, 180], exposure: 1.0 };
  S.palette = DAY;
  const GREEN = '#7bd36a', BARK = '#7a4a2a';

  S.cast('jonah', { age: 'kid', skin: '#8d5a3c', hair: { style: 'short', color: '#1b1b22' }, top: { type: 'sweater', color: '#ff922b' }, pants: '#3d4a5c', shoes: '#ffffff', speaker: 'jonah' });
  const FARM = [
    { name: 'farm1', age: 'adult', skin: '#e0ac85', hair: { style: 'short', color: '#8a5a2b', beard: true }, top: { type: 'overalls', color: '#3b5bdb', shirt: '#e03131' }, pants: '#3b5bdb', shoes: '#5a3a22', hat: 'cap', hatColor: '#e8c45a' },
    { name: 'farm2', age: 'adult', girl: true, skin: '#c98d63', hair: { style: 'bun', color: '#2b1d14' }, top: { type: 'overalls', color: '#2b8a3e', shirt: '#ffd23f' }, pants: '#2b8a3e', shoes: '#5a3a22', hat: 'cap', hatColor: '#e8c45a' },
  ];
  const MAYOR = { name: 'mayor', age: 'big', skin: '#f1c7a3', hair: { style: 'balding', color: '#bbbbbb', mustache: true }, top: { type: 'suit', color: '#1c7ed6', shirt: '#ffffff', tie: '#e03131' }, pants: '#1d3a6e', shoes: '#1a1a1a', hat: 'tophat' };
  const DAD = { name: 'dad', age: 'adult', skin: '#8d5a3c', hair: { style: 'short', color: '#1b1b22', beard: true }, top: { type: 'jacket', color: '#2b8a3e', shirt: '#ffffff' }, pants: '#34495e', shoes: '#2b2b2b' };

  const lipOf = (spk, T) => { const a = S.data.env.speakers[spk]; return a ? (a[Math.floor(T * S.data.env.fps)] || 0) : 0; };
  // a big old tree with a face on its trunk. Faces +z.
  const faceTree = (k, x, z, o = {}) => {
    const s = o.s ?? 1, g = group(k.world, x, 0, z); g.scale.setScalar(s); g.rotation.y = o.face ?? 0;
    const tw = o.tw ?? 1.7;
    block(tw, 3.3, tw * .88, BARK, { parent: g, r: .12 });
    const R = rng(o.seed ?? 9);
    for (let i = 0; i < 5; i++) box(.06, R.range(.6, 1.4), .02, '#5f3820', { parent: g, x: R.range(-.7, .7) * tw / 1.7, y: R.range(.3, 2.8), z: tw * .44 + .005, r: 0, cast: false });
    for (const [a, l] of [[0, 1.1], [1.3, .9], [2.6, 1.0], [3.9, .9], [5.0, 1.0]]) { const r = group(g, Math.cos(a) * tw * .45, 0, Math.sin(a) * tw * .4); r.rotation.y = -a; block(l, .26, .3, '#6b3f22', { parent: r, x: l / 2 - .1 }); }
    const leaf = o.leaf || '#4caf50';
    block(tw * 3, 1.8, tw * 2.6, leaf, { parent: g, y: 3.1, r: .12 });
    for (let i = 0; i < 6; i++) block(R.range(1.2, 2.0) * tw / 1.7, R.range(.9, 1.4), R.range(1.2, 2.0) * tw / 1.7, L.shade(leaf, R.range(.85, 1.12)).getStyle(), { parent: g, x: R.range(-1.6, 1.6) * tw / 1.7, y: 4.4 + R.range(0, .6), z: R.range(-1, 1) * tw / 1.7, r: .1 });
    if (o.flowers) for (let i = 0; i < 10; i++) box(.16, .16, .16, ['#ffc9de', '#ffffff', '#ff8fb8'][i % 3], { parent: g, x: R.range(-2.2, 2.2) * tw / 1.7, y: 3.2 + R.range(0, 2.2), z: tw * 1.3 + .02, r: .04 });
    // face
    const f = group(g, 0, 1.95 * (tw / 1.7), tw * .44 + .01); const fs = tw / 1.7; f.scale.setScalar(fs);
    const eyes = [], lids = [], brows = [];
    for (const sx of [-1, 1]) {
      box(.36, .32, .04, '#fff8e8', { parent: f, x: sx * .36, y: .1, r: .06, cast: false });
      const p = box(.15, .18, .03, '#2b1a10', { parent: f, x: sx * .34, y: .08, z: .03, r: .03, cast: false }); eyes.push(p);
      box(.05, .05, .01, '#ffffff', { parent: p, x: .03, y: .04, z: .02, r: 0, cast: false });
      const ld = box(.4, .34, .05, '#6b3f22', { parent: f, x: sx * .36, y: .27, z: .035, r: .06, cast: false }); ld.scale.y = .01; ld.position.y = .27; lids.push(ld);
      const b = box(.42, .08, .05, '#4a2a14', { parent: f, x: sx * .36, y: .38, z: .02, r: .02, cast: false }); brows.push(b);
    }
    box(.16, .22, .12, '#6b3f22', { parent: f, y: -.15, z: .03, r: .05 });
    const mouth = group(f, 0, -.52, .02);
    const mc = box(.36, .12, .04, '#3b1f10', { parent: mouth, r: .04, cast: false });
    const cs = [-1, 1].map(sx => { const c = box(.14, .07, .04, '#3b1f10', { parent: mouth, x: sx * .22, r: .02, cast: false }); return c; });
    k.add(g, { col: o.name || 'tree' });
    g.setFace = (T, st = {}) => {
      const mood = st.mood || 'smile';
      const v = st.talk != null ? st.talk : (st.speaker ? lipOf(st.speaker, T) : 0);
      mc.scale.y = 1 + v * 3.2;
      const up = mood === 'happy' ? 1 : mood === 'sad' ? -1 : mood === 'flat' ? 0 : .5;
      cs.forEach((c, i) => { const sx = i ? 1 : -1; c.position.y = .03 * up + (mood === 'sad' ? -.02 : 0); c.rotation.z = sx * .45 * up; });
      brows.forEach((b, i) => { const sx = i ? 1 : -1; b.rotation.z = mood === 'sad' ? -sx * .3 : mood === 'happy' ? sx * .12 : 0; b.position.y = mood === 'happy' ? .42 : .38; });
      const bl = (st.closed ? 1 : 0) || ((T * .9 + (o.seed ?? 0) * .37) % 3.2 < .12 ? 1 : 0);
      const lid = Math.max(bl, mood === 'sad' ? .35 : 0);
      lids.forEach(ld => { ld.scale.y = Math.max(.01, lid); ld.position.y = .27 - (1 - lid) * 0 + (1 - lid) * .0 - lid * .1 + .1 * (1 - lid); });
      const lk = st.look || [0, 0]; eyes.forEach((e, i) => { e.position.x = (i ? 1 : -1) * .34 + lk[0] * .06; e.position.y = .08 + lk[1] * .05; });
    };
    return g;
  };
  const park = (k, P = DAY, o = {}) => {
    outdoor(k, P, { grass: o.grass || '#7fd35e' });
    const R = rng(o.seed ?? 290);
    for (let i = 0; i < 4; i++) { const tr = tree({ h: 2.8 + R() * .8, seed: 30 + i }); tr.position.set(-9 + i * 6, 0, -9 - R() * 2); k.add(tr, { col: 'bgtree' + i }); }
    const path = box(2.2, .02, 20, '#e6d3a8', { x: o.pathX ?? -3.2, y: .01, z: 0, r: 0, cast: false }); fxAll(path); k.add(path);
  };
  const rainIcon = (k, x, y, z) => { const g = group(k.world, x, y, z); block(.7, .3, .3, '#adb5bd', { parent: g, r: .1 }); block(.4, .25, .3, '#adb5bd', { parent: g, x: -.1, y: .2, r: .1 }); for (let i = 0; i < 3; i++) box(.05, .14, .05, '#4dabf7', { parent: g, x: -.2 + i * .2, y: -.15, r: 0 }); fxAll(g); return g; };

  // ================= SHOTS =================

  // 0. In my town, there is a tree in the park that can talk.
  S.shot('In my town', k => {
    park(k);
    const tr = faceTree(k, .6, -3.2, { seed: 1 });
    const sg = sign('TALKING TREE', 1.7, .45, '#fff8e8', '#2b8a3e'); sg.position.set(-1.6, 0, -1.4); sg.rotation.y = .3; k.add(sg, { col: 'sign' });
    const jo = k.person('jonah', { x: -.4, z: .9, face: .2 });
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.3, 1.5, 5.6], look: [.1, 2.0, -2], fov: 60 }, { t: 1, pos: [-.2, 1.4, 4.8], look: [.1, 2.0, -2], fov: 60 }]);
    return t => {
      tr.setFace(k.T, { mood: 'smile', look: [-.3, -.4] });
      jo.set(k.T, merge(t > k.at('talk') - .4 ? pose.point('L', .5) : pose.wave(k.T, 'R'), { head: { yaw: .1 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 1. It's the oldest tree in the world. It tells the farmers when it will rain.
  S.shot("It's the oldest", k => {
    park(k);
    const tr = faceTree(k, 0, -3.2, { seed: 2 });
    const fs = FARM.map((s, i) => k.person(s, { x: 1.2 + i * 1.25, z: -.3 - i * .4, face: -.9 }));
    const jo = k.person('jonah', { x: -.35, z: .9, face: .3 });
    const rc = rainIcon(k, 2.0, 2.65, -.6);
    const tF = k.at('farmers');
    const lb = label(k, 'OLDEST TREE', '#2b8a3e', -.9, 2.85, -.4, .2);
    const tl = k.at('rain');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.6, 1.8, 4.6], look: [-.2, 2.1, -2], fov: 60 }, { t: .4, pos: [-.5, 1.8, 4.6], look: [0, 2.0, -2], fov: 60 }, { t: 1, pos: [.4, 1.6, 5.6], look: [.6, 1.5, -1], fov: 62 }]);
    return t => {
      pop(lb, t, .2, tF); pop(rc, t, tl - .2);
      tr.setFace(k.T, { mood: 'smile', talk: t > tF ? Math.abs(Math.sin(k.T * 11)) * .6 : 0, look: t > tF ? [.6, -.4] : [-.3, -.4] });
      fs.forEach((p, i) => p.set(k.T, { head: { pitch: -.3, yaw: -.3 }, armL: { fwd: .3 }, armR: { fwd: i ? .3 : .9 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      jo.set(k.T, { head: { yaw: t > tF ? .6 : .1, pitch: -.3 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 2. It tells the mayor when the bridge needs fixing.
  S.shot('It tells the mayor', k => {
    park(k);
    const tr = faceTree(k, 0, -3.2, { seed: 3 });
    const my = k.person(MAYOR, { x: 1.3, z: -.6, face: -.7 });
    const pad = group(); box(.3, .4, .03, '#fff8e8', { parent: pad, y: -.2, r: .01 }); fxAll(pad); inHand(my, 'L', pad);
    const jo = k.person('jonah', { x: -.6, z: .8, face: .35 });
    const lb = label(k, 'FIX THE BRIDGE', '#1c7ed6', .6, 2.75, -.6, .18);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [0, 1.6, 4.8], look: [.1, 1.6, -1.4], fov: 60 }, { t: 1, pos: [0, 1.55, 4.4], look: [.1, 1.6, -1.4], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('bridge'));
      tr.setFace(k.T, { mood: 'smile', talk: Math.abs(Math.sin(k.T * 10)) * .6, look: [.5, -.4] });
      my.set(k.T, { armL: { fwd: 1.3, out: .1 }, armR: { fwd: 1.1 + Math.sin(k.T * 9) * .1, out: .1 }, head: { pitch: -.25, yaw: -.3 }, face: { mouth: 'flat', eyes: 'open', brows: 'focus' } });
      jo.set(k.T, { head: { yaw: .4, pitch: -.2 }, face: { mouth: 'smile' } });
    };
  });

  // 3. It tells my dad where he left his keys.
  S.shot('It tells my dad', k => {
    park(k);
    const tr = faceTree(k, 0, -3.2, { seed: 4 });
    const ky = key('#ffd23f'); fxAll(ky); k.add(ky); ky.position.set(-1.9, 2.75, -1.75);
    const br = block(1.8, .2, .22, '#6b3f22', { x: -1.5, y: 3.0, z: -1.9 }); k.add(br, { col: 'branch' });
    const dad = k.person(DAD, { x: -1.6, z: -.2, face: .4 });
    const jo = k.person('jonah', { x: .2, z: .9, face: -.3 });
    const tK = k.at('keys');
    const lb = label(k, 'UP THERE!', '#e8590c', -.9, 3.6, -1.6, .2);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.4, 1.6, 4.8], look: [-.45, 1.8, -1.4], fov: 60 }, { t: 1, pos: [-.4, 1.55, 4.4], look: [-.45, 1.8, -1.4], fov: 60 }]);
    return t => {
      pop(lb, t, tK - .3);
      ky.rotation.z = Math.sin(k.T * 3) * .2;
      tr.setFace(k.T, { mood: 'happy', talk: Math.abs(Math.sin(k.T * 10)) * .5, look: [-.7, .4] });
      dad.set(k.T, merge(t > tK ? pose.point('R', 1.0) : { armR: { fwd: .9, out: .3 }, armL: { fwd: .9, out: .3 } }, { head: { pitch: -.4 }, face: t > tK ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'flat', brows: 'sad' } }));
      jo.set(k.T, { head: { yaw: -.3, pitch: -.1 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  // 4. But one day, I asked it a question nobody had ever asked.
  S.shot('But one day', k => {
    park(k, GREY);
    const tr = faceTree(k, .3, -3.4, { seed: 5 });
    const jo = k.person('jonah', { x: -1.6, z: 1.8, face: .6 });
    const lb = label(k, '?', '#2b8a3e', -.6, 2.0, .3, .5);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-2.6, 1.3, 5.4], look: [-.6, 1.6, -1.5], fov: 60 }, { t: 1, pos: [-2.0, 1.3, 4.6], look: [-.4, 1.6, -1.5], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('question'));
      const u = clamp(t / 2.4); jo.root.position.set(lerp(-1.6, -.6, ease.out(u)), 0, lerp(1.8, .4, ease.out(u))); jo.root.rotation.y = lerp(.6, .15, u);
      tr.setFace(k.T, { mood: 'flat', look: [-.3, -.4] });
      jo.set(k.T, merge(u < 1 ? pose.walk(k.T * 6, .35) : {}, { head: { pitch: -.25 }, face: { mouth: 'flat', eyes: 'open', brows: 'up' } }));
    };
  });

  // 5. Are you okay? The tree was quiet for a long time.
  S.shot('Are you okay', k => {
    park(k, GREY);
    const tr = faceTree(k, .3, -3.4, { seed: 5 });
    const jo = k.person('jonah', { x: -.6, z: .4, face: .15 });
    const R = rng(5); const lv = []; for (let i = 0; i < 10; i++) { const m = box(.12, .02, .1, ['#40c057', '#8bc34a', '#ffd23f'][i % 3], { cast: false, r: 0 }); fxAll(m); k.add(m); lv.push({ m, x: R.range(-2, 2.5), s: R() }); }
    const lb = label(k, '...', '#495057', .3, 3.3, -1.6, .4);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-1.6, 1.25, 3.4], look: [-.1, 1.7, -1.6], fov: 60 }, { t: 1, pos: [-1.2, 1.35, 2.6], look: [.1, 1.9, -1.8], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('quiet'));
      lv.forEach(o => { const u = (k.T * .18 + o.s) % 1; o.m.position.set(o.x + Math.sin(u * 9 + o.s * 7) * .3, 4.2 - u * 4.2, -1.4 + o.s); o.m.rotation.set(u * 5, u * 3, u * 4); });
      tr.setFace(k.T, { mood: t > k.at('quiet') ? 'sad' : 'flat', look: [-.4, -.5] });
      jo.set(k.T, { head: { pitch: -.35, yaw: .15 }, armL: { fwd: .3 }, armR: { fwd: t < k.at('The tree') ? .7 : .3, out: .1 }, face: { mouth: t < k.at('The tree') ? 'flat' : 'flat', eyes: 'open', brows: 'sad' } });
    };
  });

  // 6. I'm lonely. Everybody talks to me. Nobody talks with me.
  S.shot("I'm lonely", k => {
    park(k, GREY);
    const tr = faceTree(k, .3, -3.4, { seed: 5 });
    const jo = k.person('jonah', { x: -.25, z: .5, face: .2 });
    const tT = k.at('talks to'), tW = k.at('talks with');
    const l1 = label(k, 'TO ME', '#495057', -.7, 2.95, -1.0, .2), l2 = label(k, 'WITH ME', '#2b8a3e', .9, 2.95, -1.0, .2);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.6, 1.5, 3.8], look: [.1, 1.7, -1.6], fov: 60 }, { t: 1, pos: [.55, 1.45, 3.4], look: [.1, 1.7, -1.6], fov: 60 }]);
    return t => {
      pop(l1, t, tT); pop(l2, t, tW);
      tr.setFace(k.T, { mood: 'sad', speaker: 'tree', look: [-.4, -.5] });
      jo.set(k.T, { head: { pitch: -.35, yaw: .2 }, armL: { fwd: .2 }, armR: { fwd: .2 }, face: { mouth: 'frown', eyes: 'open', brows: 'sad' } });
    };
  });

  // 7. So I came back the next day. And the next.
  S.shot('So I came back', k => {
    park(k, DAY);
    const tr = faceTree(k, .3, -3.4, { seed: 6 });
    const jo = k.person('jonah', { x: -1.6, z: 1.6, face: .6 });
    const bp = group(jo.torso, 0, jo.d.torH * .5, -jo.d.torD / 2 - .11); block(.4, .42, .2, '#1c7ed6', { parent: bp, y: -.21, r: .05 }); fxAll(bp);
    const sun = glow('#fff1a8', 2.5, .9); k.add(sun);
    const tN = k.at('And the next');
    const l1 = label(k, 'DAY 2', '#1c7ed6', -.4, 2.3, .2, .24), l2 = label(k, 'DAY 3', '#e8590c', -.4, 2.3, .2, .24);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-1.8, 1.5, 5.4], look: [-.4, 1.6, -1.5], fov: 60 }, { t: 1, pos: [-1.4, 1.45, 4.8], look: [-.3, 1.6, -1.5], fov: 60 }]);
    return t => {
      pop(l1, t, k.at('next day'), tN); pop(l2, t, tN);
      const a = t / k.dur; sun.position.set(-6 + a * 12, 6 + Math.sin(a * PI) * 2, -12);
      const ph = t < tN ? clamp(t / 1.8) : clamp((t - tN) / .9);
      const x = lerp(-1.6, -.5, ease.out(ph)), z = lerp(1.6, .5, ease.out(ph));
      jo.root.position.set(x, 0, z); jo.root.rotation.y = .4;
      tr.setFace(k.T, { mood: ph >= 1 ? 'happy' : 'smile', look: [-.4, -.4] });
      jo.set(k.T, merge(ph < 1 ? pose.walk(k.T * 6, .35) : pose.wave(k.T, 'R'), { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 8. I told it jokes. I read it my comic books.
  S.shot('I told it jokes', k => {
    park(k, DAY);
    const tr = faceTree(k, .3, -3.4, { seed: 7 });
    const jo = k.person('jonah', { x: -.55, z: .45, face: .3 });
    const cm = comic('#ff5252'); fxAll(cm); k.add(cm);
    const tC = k.at('comic');
    const l1 = label(k, 'HA HA HA', '#2b8a3e', .9, 3.3, -1.4, .24), l2 = label(k, 'POW!', '#e03131', -.4, 2.2, .3, .26);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.2, 1.5, 4.2], look: [.1, 1.8, -1.6], fov: 60 }, { t: 1, pos: [-.2, 1.45, 3.7], look: [.1, 1.8, -1.6], fov: 60 }]);
    return t => {
      pop(l1, t, k.at('jokes') + .2, tC); pop(l2, t, tC + .3);
      const laugh = t > k.at('jokes') && t < tC;
      tr.setFace(k.T, { mood: 'happy', talk: laugh ? Math.abs(Math.sin(k.T * 14)) * .8 : 0, closed: laugh, look: [-.3, -.4] });
      cm.visible = t > tC - .1;
      jo.root.updateMatrixWorld(true);
      const hl = new THREE.Vector3(); jo.arms[0].userData.hold.getWorldPosition(hl); const hr = new THREE.Vector3(); jo.arms[1].userData.hold.getWorldPosition(hr);
      cm.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 - .2, (hl.z + hr.z) / 2 + .04); cm.rotation.set(0, PI - .5, 0);
      jo.set(k.T, merge(t > tC - .1 ? pose.carry(1.25) : { armR: { fwd: 1.4 + Math.sin(k.T * 6) * .3, out: .3 }, armL: { fwd: .3 } }, { head: { pitch: t > tC ? .1 : -.3, yaw: t > tC ? -.1 : .1 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 9. I told it all about my day. Then, in the spring,
  S.shot('I told it all', k => {
    park(k, DUSK);
    const tr = faceTree(k, .3, -3.4, { seed: 8 });
    const jo = k.person('jonah', { x: -.5, z: -1.35, face: .2 });
    const tS = k.at('spring');
    const fl = []; const R = rng(9); for (let i = 0; i < 18; i++) { const f = flower(['#ff6b9a', '#ffd23f', '#ffffff', '#b197fc'][i % 4]); f.position.set(R.range(-4, 4), 0, R.range(-1.2, 2.4)); fxAll(f); k.add(f); fl.push(f); }
    const lb = label(k, 'SPRING', '#e64980', -.5, 2.3, -.6, .24);
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [-.3, 1.2, 3.6], look: [-.1, 1.3, -1.6], fov: 60 }, { t: 1, pos: [-.2, 1.3, 3.2], look: [-.1, 1.4, -1.6], fov: 60 }]);
    return t => {
      pop(lb, t, tS);
      fl.forEach((f, i) => { const u = clamp((t - tS + .2 - i * .03) / .4); f.scale.setScalar(Math.max(.01, ease.back(u))); f.visible = u > 0; });
      tr.setFace(k.T, { mood: 'happy', look: [-.3, -.6] });
      jo.set(k.T, merge(pose.sit(), { armR: { fwd: .9 + Math.sin(k.T * 4) * .3, out: .3 }, head: { yaw: .1, pitch: -.1 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 10. I planted a little seed right next to it. It grew, and grew.
  S.shot('I planted', k => {
    park(k, SPRING);
    const tr = faceTree(k, -.9, -3.6, { seed: 9, flowers: true, leaf: '#5cc95f' });
    const dirt = block(.8, .08, .8, '#6b4423', { x: 1.6, z: -1.6, r: .03 }); k.add(dirt, { col: 'dirt' });
    const sap = group(k.world, 1.6, .08, -1.6); block(.14, 1.0, .14, BARK, { parent: sap }); block(1.0, .8, 1.0, '#69db7c', { parent: sap, y: .85, r: .08 }); block(.6, .5, .6, '#8ce99a', { parent: sap, y: 1.5, r: .06 }); fxAll(sap); k.add(sap);
    const can = group(); block(.24, .2, .16, '#4dabf7', { parent: can, y: -.26 }); box(.04, .04, .22, '#4dabf7', { parent: can, y: -.18, z: .15, rx: -.6, r: 0 }); fxAll(can);
    const jo = k.person('jonah', { x: .45, z: -.6, face: .9 });
    inHand(jo, 'R', can);
    const drops = []; for (let i = 0; i < 6; i++) { const m = box(.03, .06, .03, '#74c0fc', { r: 0, cast: false }); fxAll(m); k.add(m); drops.push(m); }
    const tG = k.at('It grew');
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.6, 1.3, 3.2], look: [.9, 1.0, -1.4], fov: 60 }, { t: 1, pos: [.4, 1.5, 4.0], look: [.7, 1.4, -1.6], fov: 60 }]);
    return t => {
      const g = t < tG ? .06 : .06 + ease.out(clamp((t - tG) / (k.dur - (tG) - .2))) * .94; sap.scale.setScalar(g);
      can.visible = t < tG + .3;
      const hp = new THREE.Vector3(); can.getWorldPosition(hp);
      drops.forEach((d, i) => { const u = (k.T * 1.6 + i / 6) % 1; d.visible = t < tG + .3 && t > .3; d.position.set(1.45 + (i % 3) * .04, lerp(.75, .1, u), -1.45 + (i % 2) * .04); });
      tr.setFace(k.T, { mood: 'happy', look: [.8, -.6] });
      jo.set(k.T, merge(t < tG + .3 ? { armR: { fwd: 1.15, out: .05 }, torso: { lean: .1 } } : { armL: { fwd: 2.6, out: .1 }, armR: { fwd: 2.6, out: .1 } }, { head: { pitch: t < tG ? .3 : -.2, yaw: .2 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 11. Now there are two talking trees in the park. They talk all day long.
  S.shot('Now there are two', k => {
    park(k, SPRING);
    const t1 = faceTree(k, -2.2, -3.8, { seed: 10, flowers: true, leaf: '#5cc95f' });
    const t2 = faceTree(k, 2.4, -3.4, { seed: 11, s: .62, leaf: '#69db7c', face: -.25 });
    const jo = k.person('jonah', { x: .1, z: .2, face: 0 });
    const lb = label(k, 'TWO TALKING TREES', '#2b8a3e', .1, 2.25, -.2, .18);
    const tT = k.at('They talk');
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [0, 1.8, 6.2], look: [0, 2.0, -2.5], fov: 60 }, { t: 1, pos: [0, 1.7, 5.4], look: [0, 1.9, -2.5], fov: 60 }]);
    return t => {
      pop(lb, t, k.at('two'), tT);
      const a = Math.sin(k.T * 1.3) > 0;
      t1.setFace(k.T, { mood: 'happy', talk: t > tT && a ? Math.abs(Math.sin(k.T * 11)) * .7 : 0, look: [.7, -.2] });
      t2.setFace(k.T, { mood: 'happy', talk: t > tT && !a ? Math.abs(Math.sin(k.T * 12)) * .7 : 0, look: [-.7, -.2] });
      jo.set(k.T, merge(pose.armsOut(1.0), { head: { yaw: Math.sin(k.T * 1.3) * .5 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 12. Mostly, they tell each other jokes. Really bad ones.
  S.shot('Mostly, they', k => {
    park(k, SPRING);
    const t1 = faceTree(k, -1.7, -3.4, { seed: 12, flowers: true, leaf: '#5cc95f' });
    const t2 = faceTree(k, 2.0, -3.0, { seed: 13, s: .62, leaf: '#69db7c', face: -.3 });
    const jo = k.person('jonah', { x: .3, z: .5, face: .05 });
    const tJ = k.at('jokes'), tB = k.at('Really bad');
    const l1 = label(k, 'KNOCK KNOCK', '#1c7ed6', -1.0, 3.0, -1.2, .2), l2 = label(k, 'HA HA HA!', '#2b8a3e', 1.0, 2.75, -1.0, .2), l3 = label(k, 'UGH.', '#e8590c', .3, 2.0, .3, .26);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [.1, 1.6, 5.2], look: [.1, 1.8, -2], fov: 60 }, { t: 1, pos: [.2, 1.5, 4.4], look: [.2, 1.7, -2], fov: 60 }]);
    return t => {
      pop(l1, t, .3, tJ + .6); pop(l2, t, tJ + .6); pop(l3, t, tB + .3);
      const laugh = t > tJ + .4;
      t1.setFace(k.T, { mood: 'happy', talk: t < tJ + .4 ? Math.abs(Math.sin(k.T * 11)) * .6 : Math.abs(Math.sin(k.T * 15)) * .8, closed: laugh, look: [.7, -.2] });
      t2.setFace(k.T, { mood: 'happy', talk: laugh ? Math.abs(Math.sin(k.T * 16)) * .8 : 0, closed: laugh, look: [-.7, -.2] });
      jo.set(k.T, t > tB ? { armR: { fwd: 2.25, out: .02 }, armL: { fwd: .2 }, head: { pitch: .25 }, face: { mouth: 'flat', eyes: 'closed', brows: 'down' } } : { armL: { fwd: .3 }, armR: { fwd: .3 }, head: { yaw: Math.sin(k.T * 1.5) * .3 }, face: { mouth: 'grin', eyes: 'happy' } });
    };
  });

  S.music([{ at: 0, mood: 'warm' }, { at: 'But one day', mood: 'sad' }, { at: 'So I came back', mood: 'sweet' }, { at: 'Now there are two', mood: 'bouncy' }]);
  S.sfx('chime', 'can talk', { gain: .4 });
  S.sfx('rumble', 'rain', { gain: .3 });
  S.sfx('clunk', 'bridge', { gain: .3 });
  S.sfx('ding', 'keys', { gain: .5 });
  S.sfx('wind', 'quiet', { gain: .4 });
  S.sfx('aww', 'with me', { gain: .3 });
  S.sfx('pop', 'next day', { gain: .4 });
  S.sfx('pop', 'And the next', { gain: .4 });
  S.sfx('paper', 'comic', { gain: .5 });
  S.sfx('chime2', 'spring', { gain: .4 });
  S.sfx('choir', 'It grew', { gain: .4 });
  S.sfx('tada', 'two talking', { gain: .4 });
  S.sfx('drumroll', 'Mostly', { gain: .3 });
  S.sfx('slidedown', 'bad ones', { gain: .4 });
}
