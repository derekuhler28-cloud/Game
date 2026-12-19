// 26 The Treasure Map — every kid gets a treasure map on their eighth birthday. Ella's huge old map leads
// from the oak tree to a key, a box under the bridge, another map, and grandma's attic chest. Inside: grandma's
// own map from when she was eight. Together they follow it to the kitchen: fresh cookies.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, house, tree, fence, building, sign, table,
    burst, townsperson, street, label, pop, inHand, outdoor, fxAll, room, ceiling, glow, rng, bowExtra, cake, balloon, sock, key, bunting } = L;

  const DAY = { top: '#3a95ff', mid: '#c6e6ff', bot: '#f2fbff', sun: { color: '#fff2da', i: 2.6, dir: [.45, 1, .6] }, hemi: { sky: '#ffffff', ground: '#a8c88a', i: .95 }, fog: ['#d8ecff', 40, 180], exposure: 1.0 };
  const GOLDEN = { top: '#ff9e6b', mid: '#ffd1a1', bot: '#fff0d6', sun: { color: '#ffe0b0', i: 2.5, dir: [-.6, .8, .6] }, hemi: { sky: '#fff0dd', ground: '#a8b080', i: .95 }, fog: ['#ffe3c2', 40, 170], exposure: 1.0 };
  const ATTIC = { top: '#5a3d2a', mid: '#6b4a32', bot: '#7a5a40', sun: { color: '#ffe6b8', i: 1.6, dir: [.5, 1, .8] }, hemi: { sky: '#ffe8c8', ground: '#5a3d2a', i: 1.05 }, fog: ['#6b4a32', 20, 90], exposure: 1.05 };
  const HOME = { top: '#fff1d6', mid: '#fff6e6', bot: '#ffffff', sun: { color: '#fff0dc', i: 1.8, dir: [.3, 1, .9] }, hemi: { sky: '#fff8f0', ground: '#c09070', i: 1.2 }, fog: ['#fff6e6', 30, 120], exposure: 1.0 };
  S.palette = DAY;
  const GOLD = '#e8b84a', RED = '#e03131';

  S.cast('ella', { age: 'kid', girl: true, skin: '#f1c7a3', hair: { style: 'bob', color: '#a0522d' }, extras: bowExtra('#ff5fa2'), top: { type: 'vest', color: '#2bb673', shirt: '#ffffff' }, pants: '#3d4a8c', shoes: '#ffffff', speaker: 'ella' });
  const GRAN = { name: 'gran', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bun', color: '#e4e4ea' }, top: { type: 'sweater', color: '#b197fc' }, pants: '#5f4b8b', shoes: '#5a3a22' };
  const BRO = { name: 'bro', age: 'teen', skin: '#f1c7a3', hair: { style: 'messy', color: '#a0522d' }, top: { type: 'hoodie', color: '#ff922b' }, pants: '#34495e', shoes: '#2b2b2b' };
  const SOCKKID = { name: 'sockkid', age: 'kid', girl: true, skin: '#a8714c', hair: { style: 'bun', color: '#1b1b22' }, top: { type: 'stripes', color: '#ff6b9a', stripe: '#ffffff' }, pants: '#34495e', shoes: '#ffffff' };
  const BTNKID = { name: 'btnkid', age: 'kid', skin: '#e0ac85', hair: { style: 'short', color: '#2b1d14' }, top: { type: 'tshirt', color: '#1c7ed6' }, pants: '#5d4037', shoes: '#2b2b2b' };
  const MOM = { name: 'mom', age: 'adult', girl: true, skin: '#f1c7a3', hair: { style: 'bun', color: '#a0522d' }, extras: bowExtra('#4dabf7'), top: { type: 'dress', color: '#4dabf7' }, pants: '#4dabf7', shoes: '#5a3a22' };

  // the treasure map: parchment with paths and red X's. faces +z.
  const bigMap = (w = 1.1, h = .8, o = {}) => {
    const g = group(); const R = rng(o.seed ?? 26);
    box(w, h, .02, o.c || '#f3e4b5', { parent: g, r: 0, m: { rough: .9 } });
    box(w * .96, .03, .021, '#c9a86a', { parent: g, y: h / 2 - .02, r: 0 }); box(w * .96, .03, .021, '#c9a86a', { parent: g, y: -h / 2 + .02, r: 0 });
    box(w * .3, h * .25, .022, '#9ad57a', { parent: g, x: -w * .25, y: h * .18, r: 0 }); box(w * .12, h * .6, .022, '#74c0fc', { parent: g, x: w * .18, y: -h * .05, r: 0 });
    for (let i = 0; i < 9; i++) box(.05, .015, .023, '#8a5a3b', { parent: g, x: -w * .4 + i * w * .1, y: Math.sin(i * .9) * h * .2 - h * .1, r: 0 });
    const nx = o.xs ?? 6;
    for (let i = 0; i < nx; i++) { const x = R.range(-.42, .42) * w, y = R.range(-.38, .38) * h; for (const a of [-.785, .785]) box(.09 * (w / 1.1), .022, .024, RED, { parent: g, x, y, rz: a, r: 0, m: { emissive: '#ff0000', ei: .2 } }); }
    return fxAll(g);
  };
  const scroll = () => { const g = group(); block(.12, .5, .12, '#f3e4b5', { parent: g, r: .05 }); box(.13, .06, .13, RED, { parent: g, y: .22, r: .02 }); return fxAll(g); };
  const button = () => { const g = group(); box(.14, .14, .04, '#ffd23f', { parent: g, r: .05, m: { metal: .7, rough: .25, emissive: '#ffb000', ei: .4 } }); for (const [x, y] of [[-.025, -.025], [.025, -.025], [-.025, .025], [.025, .025]]) box(.02, .02, .045, '#b8860b', { parent: g, x, y, r: 0 }); return fxAll(g); };
  const sandwich = () => { const g = group(); block(.26, .05, .26, '#c9b37a', { parent: g, r: .02 }); block(.27, .03, .27, '#7a9a3a', { parent: g, y: .05, r: .01 }); block(.26, .05, .26, '#b8a060', { parent: g, y: .08, r: .02 }); for (let i = 0; i < 3; i++) box(.05, .05, .02, '#6f9a2a', { parent: g, x: -.06 + i * .06, y: .13, z: .13, r: .02 }); return fxAll(g); };
  const stink = (k) => { const ls = []; for (let i = 0; i < 3; i++) { const g = group(); for (let j = 0; j < 4; j++) box(.03, .1, .03, '#8fd14f', { parent: g, x: (j % 2 ? .03 : -.03), y: j * .09, r: 0, m: { emissive: '#5c940d', ei: .4, opacity: .8 } }); fxAll(g); k.add(g); ls.push(g); } return ls; };
  const oak = (k, x, z) => {
    const g = group(k.world, x, 0, z);
    block(1.0, 2.6, 1.0, '#7a4a2a', { parent: g, r: .06 });
    for (const [a, l] of [[0, 1.0], [1.4, .8], [2.6, .9], [3.9, .85], [5.1, .9]]) { const r = group(g, Math.cos(a) * .45, 0, Math.sin(a) * .45); r.rotation.y = -a; block(l, .22, .26, '#6b3f22', { parent: r, x: l / 2 }); }
    const R = rng(7);
    block(4.2, 1.8, 4.0, '#3f9e48', { parent: g, y: 2.4, r: .08 });
    for (let i = 0; i < 6; i++) block(R.range(1.4, 2.2), R.range(1.0, 1.5), R.range(1.4, 2.2), L.shade('#4caf50', R.range(.85, 1.1)).getStyle(), { parent: g, x: R.range(-1.4, 1.4), y: 3.6 + R.range(0, .8), z: R.range(-1.2, 1.2), r: .08 });
    k.add(g, { col: 'oak' }); return g;
  };
  const chest = (k, x, z, s = 1, face = 0) => {
    const g = group(k.world, x, 0, z); g.rotation.y = face; g.scale.setScalar(s);
    block(1.2, .55, .7, '#8a5a3b', { parent: g, r: .03 });
    for (const sx of [-1, 1]) box(.08, .56, .72, '#c8a000', { parent: g, x: sx * .45, y: .28, r: .01, m: { metal: .6, rough: .35 } });
    const lid = group(g, 0, .55, -.35);
    block(1.2, .22, .7, '#9a6a45', { parent: lid, z: .35, r: .05 });
    for (const sx of [-1, 1]) box(.08, .23, .72, '#c8a000', { parent: lid, x: sx * .45, y: .11, z: .35, r: .01, m: { metal: .6, rough: .35 } });
    box(.14, .14, .04, '#ffd23f', { parent: lid, y: .02, z: .71, r: .02, m: { metal: .7, rough: .25 } });
    fxAll(lid);
    k.add(g, { col: 'chest' }); g.lid = lid; return g;
  };
  const cookie = () => { const g = group(); block(.16, .045, .16, '#d9a05b', { parent: g, r: .02 }); for (const [x, z] of [[-.03, -.03], [.04, .01], [-.01, .05]]) box(.03, .015, .03, '#5a3a22', { parent: g, x, y: .045, z, r: 0, cast: false }); return fxAll(g); };
  const steam = (k, x, y, z) => { const ss = []; for (let i = 0; i < 6; i++) { const m = box(.06, .06, .06, '#ffffff', { cast: false, r: .02, m: { opacity: .7 } }); fxAll(m); k.add(m); ss.push({ m, s: i / 6 }); } return T => ss.forEach(o => { const u = (T * .5 + o.s) % 1; o.m.position.set(x + Math.sin(u * 8 + o.s * 9) * .12 + (o.s - .5) * .5, y + u * .7, z); o.m.scale.setScalar(.5 + u); o.m.material.opacity = .7 * (1 - u); }); };
  const backyard = (k, P = DAY) => {
    outdoor(k, P, { grass: '#7fd35e' });
    const h = house({ w: 6, d: 5, h: 3.2, wall: '#ffe0b2', roof: '#e57373' }); h.position.set(0, 0, -8); k.add(h, { col: 'house' });
    const f = fence(14, '#ffffff'); f.position.set(0, 0, -4.8); k.add(f, { col: 'fence' });
  };

  // ================= SHOTS =================

  // 0. In my town, every kid gets a treasure map on their eighth birthday.
  S.shot('In my town', k => {
    backyard(k);
    const bt = bunting(8); bt.position.set(0, 2.6, -3.6); fxAll(bt); k.add(bt);
    const tb = table(1.6, .9, .75, '#ffffff'); tb.position.set(.8, 0, -1.2); k.add(tb, { col: 'table' });
    const ck = cake({ candles: 8 }); ck.position.set(.8, .75, -1.2); fxAll(ck); k.add(ck);
    for (const [x, c] of [[-2.2, '#ff4d6d'], [2.4, '#4dabf7'], [2.8, '#ffd23f']]) { const b = balloon(c, 1.8); b.position.set(x, 0, -2.4); fxAll(b); k.add(b); }
    const mom = k.person(MOM, { x: 1.5, z: .15, face: -.9 });
    const ella = k.person('ella', { x: -.4, z: .5, face: .4 });
    const sc = scroll(); inHand(ella, 'R', sc, -.05);
    const tM = k.at('treasure map');
    const lb = label(k, '8', GOLD, -.4, 2.35, .3, .5);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.2, 1.45, 4.8], look: [.3, 1.05, -.6], fov: 58 }, { t: 1, pos: [.1, 1.4, 4.2], look: [.2, 1.05, -.6], fov: 58 }]);
    return t => {
      pop(lb, t, k.at('eighth'));
      sc.visible = t > tM - .2;
      mom.set(k.T, merge(t < tM ? { armL: { fwd: 1.2 } } : pose.wave(k.T, 'L'), { face: { mouth: 'smile', eyes: 'happy' } }));
      ella.set(k.T, merge(t > tM ? { armR: { fwd: 2.75, out: .15 }, armL: { fwd: .3, out: .3 } } : { armR: { fwd: 1.0 } }, { head: { yaw: -.15 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  // 1. Most maps lead to small things. A lost sock.
  S.shot('Most maps', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -8, spacing: 7, seed: 261 });
    const sk = k.person(SOCKKID, { x: .65, z: -.3, face: -.4 });
    const m1 = bigMap(.4, .3, { xs: 1, seed: 2 }); inHand(sk, 'L', m1); m1.rotation.x = -PI / 2;
    const so = sock('#ff6b9a', '#ffffff'); inHand(sk, 'R', so, .05); so.rotation.x = PI;
    const ella = k.person('ella', { x: -.65, z: .6, face: .45 });
    const tS = k.at('lost sock');
    const lb = label(k, 'A SOCK?', '#d6336c', .6, 2.1, -.3, .22);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [-.1, 1.4, 4.0], look: [0, 1.0, -.3], fov: 56 }, { t: 1, pos: [-.1, 1.35, 3.5], look: [0, 1.0, -.3], fov: 56 }]);
    return t => {
      pop(lb, t, tS + .2);
      so.visible = t > tS - .3;
      sk.set(k.T, merge(t > tS - .3 ? { armR: { fwd: 2.5, out: .1 } } : {}, { armL: { fwd: 1.1, out: .05 }, face: { mouth: t > tS ? 'grin' : 'smile', eyes: 'happy' } }));
      ella.set(k.T, { head: { yaw: .35 }, armL: { fwd: .2 }, armR: { fwd: .2 }, face: { mouth: t > tS ? 'flat' : 'smile', brows: t > tS ? 'up' : undefined } });
    };
  });

  // 2. A shiny button. My brother's map led to a very old sandwich.
  S.shot('A shiny button', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    street(k, { n: 4, z: -8, spacing: 7, seed: 262 });
    const bk = k.person(BTNKID, { x: -1.6, z: -.8, face: .4 });
    const bt = button(); inHand(bk, 'R', bt, .02);
    const gl = glow('#ffe08a', .6, .8); k.add(gl);
    const bro = k.person(BRO, { x: 1.35, z: -.7, face: -.45 });
    const sw = sandwich(); inHand(bro, 'R', sw, .02); sw.rotation.x = PI / 2;
    const st = stink(k);
    const ella = k.person('ella', { x: -.1, z: .6, face: .15 });
    const tB = k.at("brother's"), tS = k.at('sandwich');
    const lb = label(k, 'EWW!', '#5c940d', 1.0, 2.5, -.6, .26);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [-.7, 1.45, 4.0], look: [-.7, 1.05, -.6], fov: 58 }, { t: .3, pos: [-.6, 1.45, 3.9], look: [-.6, 1.05, -.6], fov: 58 }, { t: 1, pos: [.5, 1.45, 4.2], look: [.5, 1.1, -.5], fov: 58 }]);
    return t => {
      pop(lb, t, tS + .2);
      const hp = new THREE.Vector3(); bt.getWorldPosition(hp); gl.position.copy(hp); gl.position.z += .1; gl.scale.setScalar(.5 + Math.sin(k.T * 6) * .1);
      sw.visible = t > tB; st.forEach((g, i) => { g.visible = t > tS; const u = (k.T * .7 + i / 3) % 1; const p = new THREE.Vector3(); sw.getWorldPosition(p); g.position.set(p.x - .12 + i * .12, p.y + .1 + u * .4, p.z); g.scale.setScalar(Math.sin(u * PI) + .01); });
      bk.set(k.T, merge({ armR: { fwd: 2.4, out: .1 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      bro.set(k.T, merge(t > tB ? { armR: { fwd: 1.6, out: .1 } } : {}, { torso: { lean: -.05 }, face: t > tS ? { mouth: 'frown', eyes: 'squint', brows: 'sad' } : { mouth: 'smile' } }));
      const look = t < tB ? -.5 : .55;
      ella.set(k.T, t > tS ? { armR: { fwd: 2.25, out: .02 }, armL: { fwd: .3 }, head: { yaw: look * .7 }, face: { mouth: 'frown', eyes: 'squint', brows: 'down' } } : { head: { yaw: look }, face: { mouth: 'o', eyes: 'happy' } });
    };
  });

  // 3. But my map was different. It was huge, and very old, and covered in X's.
  S.shot('But my map', k => {
    backyard(k, GOLDEN);
    const ella = k.person('ella', { x: 0, z: 0, face: 0 });
    const mp = bigMap(1.3, .9, { xs: 8, seed: 263, c: '#ecd9a0' }); k.add(mp); mp.position.set(.7, 1.05, .3); mp.rotation.y = -.45;
    const tH = k.at('huge'), tX = k.at("X's");
    const lb = label(k, "X X X", RED, .6, 2.15, .1, .26);
    const gl = glow('#ffe08a', 1.8, .5); gl.position.set(.7, 1.05, .25); k.add(gl);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [.2, 1.35, 3.8], look: [.3, 1.1, 0], fov: 58 }, { t: 1, pos: [.25, 1.3, 3.3], look: [.3, 1.1, 0], fov: 58 }]);
    return t => {
      pop(lb, t, tX);
      const u = clamp((t - tH + .5) / .6); mp.scale.set(.3 + .7 * ease.back(u), .3 + .7 * ease.back(u), 1);
      gl.visible = u > 0; gl.material.opacity = .4 + .15 * Math.sin(k.T * 4);
      ella.set(k.T, { armR: { fwd: 1.45, out: .45 }, armL: { fwd: .3 }, head: { yaw: .55, pitch: .05 }, face: { mouth: t > tH ? 'o' : 'smile', eyes: 'wide', brows: 'up' } });
    };
  });

  // 4. I followed the first X to the old oak tree. Under the roots, there was a key.
  S.shot('I followed the first', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    oak(k, .8, -2.2);
    const ella = k.person('ella', { x: -2.6, z: .3, face: PI / 2 });
    const mp = bigMap(.45, .32, { xs: 3 }); inHand(ella, 'L', mp); mp.rotation.x = -PI / 2;
    const ky = key('#ffd23f'); ky.scale.setScalar(.8); inHand(ella, 'R', ky, .02); ky.rotation.x = PI;
    const gl = glow('#ffe08a', .7, .8); k.add(gl);
    const tO = k.at('oak tree'), tR = k.at('roots'), tK = k.at('key');
    const lb = label(k, 'A KEY!', GOLD, -.4, 2.1, -.2, .24);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [-1.6, 1.6, 4.2], look: [-1.2, 1.3, -.8], fov: 60 }, { t: 1, pos: [-.4, 1.4, 3.4], look: [-.3, .9, -.8], fov: 60 }]);
    return t => {
      pop(lb, t, tK + .1);
      const u = clamp(t / (tO + .3));
      const x = lerp(-2.6, -.45, ease.inOut(u)), z = lerp(.3, -.4, ease.inOut(u));
      ella.root.position.set(x, 0, z); ella.root.rotation.y = u < 1 ? PI / 2 - .3 : lerp(PI / 2 - .3, .25, clamp((t - tO - .3) / .4));
      ky.visible = t > tK - .2;
      const hp = new THREE.Vector3(); ky.getWorldPosition(hp); gl.position.copy(hp); gl.visible = ky.visible;
      const dig = t > tR && t < tK - .2;
      ella.set(k.T, merge(u < 1 ? pose.walk(k.T * 6, .35) : {}, dig ? { torso: { lean: .35 }, armR: { fwd: 1.1 + Math.sin(k.T * 12) * .15 }, armL: { fwd: .4 } } : t > tK - .2 ? { armR: { fwd: 2.4, out: .1 }, head: { pitch: .1 } } : { armL: { fwd: 1.0 } },
        { armL: { fwd: dig ? .4 : 1.0 }, face: t > tK ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'smile', eyes: 'open' } }));
    };
  });

  // 5. The key opened a little box under the bridge. Inside the box, there was another map.
  S.shot('The key opened', k => {
    outdoor(k, DAY, { grass: '#7fd35e' });
    const water = box(30, .03, 2.6, '#5fb8ff', { y: .02, z: -2.4, r: 0, cast: false, m: { rough: .1, emissive: '#2a7fd0', ei: .15 } }); fxAll(water); k.add(water);
    const br = group(k.world, .2, 0, -2.4);
    block(4.2, .24, 2.4, '#b08a63', { parent: br, y: 1.4, r: .04 });
    for (const sx of [-1, 1]) { block(.6, 1.4, 2.4, '#9aa0aa', { parent: br, x: sx * 2.3 }); block(.1, .5, .1, '#8a5a3b', { parent: br, x: sx * 1.9, y: 1.64, z: 1.1 }); }
    box(4.0, .08, .08, '#8a5a3b', { parent: br, y: 2.05, z: 1.1, r: .02 });
    k.add(br, { col: 'bridge' });
    const bx = chest(k, -.45, -.55, .42, .2);
    const mp = bigMap(.5, .36, { xs: 4, seed: 9 }); k.add(mp);
    const ella = k.person('ella', { x: .55, z: .25, face: -.35 });
    const ky = key('#ffd23f'); ky.scale.setScalar(.8); inHand(ella, 'R', ky, .02); ky.rotation.x = PI;
    const tO = k.at('opened'), tI = k.at('Inside'), tM = k.at('another map');
    const lb = label(k, 'ANOTHER MAP!', '#1c7ed6', -.1, 2.05, -.4, .2);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.6, 1.25, 3.4], look: [0, .75, -.6], fov: 58 }, { t: 1, pos: [.5, 1.2, 3.0], look: [0, .75, -.6], fov: 58 }]);
    return t => {
      pop(lb, t, tM + .2);
      bx.lid.rotation.x = -1.6 * ease.out(clamp((t - tO) / .6));
      ky.visible = t < tI;
      const up = ease.out(clamp((t - tM + .3) / .6));
      mp.visible = t > tM - .3; mp.position.set(-.3, .35 + up * 1.05, -.35 + up * .3); mp.rotation.set(0, .2, 0); mp.scale.setScalar(.4 + up * .6);
      ella.set(k.T, merge(t < tI ? { armR: { fwd: .9 + Math.sin(k.T * 8) * .05, out: .05 } } : { armR: { fwd: .4 }, armL: { fwd: .4 } }, { head: { yaw: -.25, pitch: .25 }, face: t > tM ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 6. I followed it up the hill, past the bakery, all the way to my grandma's attic.
  S.shot('I followed it up', k => {
    outdoor(k, GOLDEN, { grass: '#86cf6e' });
    const path = box(30, .03, 1.4, '#d9c5a0', { y: .015, z: 0, r: 0, cast: false }); fxAll(path); k.add(path);
    const bk = building({ w: 4, h: 3.4, d: 3.5, color: '#ffd6e0', sign: 'BAKERY', signFg: '#d6336c' }); bk.position.set(-1.0, 0, -3.6); k.add(bk, { col: 'bakery' });
    const gh = house({ w: 5, d: 4.5, h: 3.6, wall: '#e5dbff', roof: '#7950f2' }); gh.position.set(6.2, 0, -4.8); k.add(gh, { col: 'granhouse' });
    const sg = sign("GRANDMA'S", 1.8, .5, '#ffffff', '#7950f2'); sg.position.set(4.3, 0, -1.6); k.add(sg, { col: 'sign' });
    const ella = k.person('ella', { x: -3, z: .2, face: PI / 2 });
    const mp = bigMap(.45, .32, { xs: 3, seed: 9 }); inHand(ella, 'L', mp); mp.rotation.x = -PI / 2;
    k.shadow(0, 0, -1, 14);
    const X = t => lerp(-3.4, 3.6, t / k.dur);
    k.camFunc(t => { const x = X(t); return { pos: [x - .1, 1.45, 4.0], look: [x + .1, 1.05, -.6], fov: 60 }; });
    return t => {
      ella.root.position.x = X(t); ella.root.rotation.y = PI / 2 - .45;
      ella.set(k.T, merge(pose.walk(k.T * 6.5, .4), { armL: { fwd: 1.0 }, head: { yaw: -.4 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 7. In the corner, there was a big wooden chest. I opened it very slowly.
  S.shot('In the corner', k => {
    k.palette(ATTIC);
    room(k, { w: 7, d: 6, wall: '#b88a5e', floor: '#8a5a3b', tile: .5 });
    const cl = ceiling(k, 9, 8, 3.6); cl.material = L.mat('#a07a55', { emissive: '#a07a55', ei: .3 });
    for (const x of [-2, 0, 2]) { const b = box(.25, .25, 8, '#7a5236', { x, y: 3.5, cast: false }); fxAll(b); k.add(b); }
    const beam = glow('#ffe6b8', 3.5, .35); beam.position.set(-1.6, 2.6, -2.6); k.add(beam);
    const wnd = box(.8, .8, .05, '#ffe9b8', { x: -1.6, y: 2.5, z: -2.97, m: { emissive: '#ffd08a', ei: .9 } }); fxAll(wnd); k.add(wnd);
    for (const [x, z, s] of [[2.3, -2.2, .7], [2.0, -1.2, .5], [-2.5, -1.8, .6]]) { const c = block(s, s, s, '#c8a165', { x, z }); k.add(c, { col: 'box' }); }
    const ch = chest(k, .2, -1.9, 1, 0);
    const gl = glow('#ffd23f', 1.6, .0); gl.position.set(.2, .95, -1.9); k.add(gl);
    const dust = []; const R = rng(267); for (let i = 0; i < 20; i++) { const m = box(.02, .02, .02, '#fff3d6', { cast: false, r: 0, m: { emissive: '#ffe6b8', ei: .8 } }); fxAll(m); k.add(m); dust.push({ m, x: R.range(-2.4, .4), y: R.range(.6, 3), s: R() }); }
    const ella = k.person('ella', { x: -.75, z: -.35, face: .55 });
    const tO = k.at('opened'), tS = k.at('slowly');
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [-.6, 1.4, 3.4], look: [-.2, 1.0, -1.4], fov: 60 }, { t: 1, pos: [-.4, 1.25, 2.8], look: [-.1, .9, -1.4], fov: 60 }]);
    return t => {
      dust.forEach(o => o.m.position.set(o.x + Math.sin(k.T * .4 + o.s * 9) * .3, o.y + Math.sin(k.T * .3 + o.s * 5) * .2, -2.4 + o.s * 1.5));
      const u = clamp((t - tO) / (k.dur - (tO) - .2));
      ch.lid.rotation.x = -1.4 * ease.inOut(u);
      gl.material.opacity = .9 * u; gl.scale.setScalar(1 + u * 1.2);
      ella.root.rotation.y = t < tO ? .55 : lerp(.55, 1.15, clamp((t - tO) / .5));
      ella.set(k.T, merge(t > tO ? { armR: { fwd: 1.0 + u * .5, out: .05 }, torso: { lean: .1 } } : {}, { head: { yaw: t > tO ? -.6 : -.4 }, face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', eyes: 'open' } }));
    };
  });

  // 8. Inside, there was a treasure map, with my grandma's name on it, from when she was eight.
  S.shot('Inside, there', k => {
    k.palette(ATTIC);
    room(k, { w: 7, d: 6, wall: '#b88a5e', floor: '#8a5a3b', tile: .5 });
    const beam = glow('#ffe6b8', 3.5, .35); beam.position.set(-1.6, 2.6, -2.6); k.add(beam);
    const ch = chest(k, 1.0, -1.8, 1, -.3); ch.lid.rotation.x = -1.4;
    const ella = k.person('ella', { x: -.3, z: .1, face: .25 });
    const mp = bigMap(.9, .66, { xs: 1, seed: 33, c: '#e3c98a' }); k.add(mp);
    const name = label(k, 'ROSE, AGE 8', '#8a5a3b', 0, 0, 0, .085);
    const gl = glow('#ffd23f', 1.2, .5); k.add(gl);
    const tN = k.at("grandma's name"), tE = k.at('eight');
    const lb = label(k, 'AGE 8!', '#d6336c', -.3, 2.2, -.1, .22);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.1, 1.35, 3.2], look: [.15, 1.1, -.3], fov: 56 }, { t: 1, pos: [.1, 1.3, 2.8], look: [.15, 1.1, -.3], fov: 56 }]);
    return t => {
      pop(lb, t, tE);
      mp.position.set(.55, 1.05, .4); mp.rotation.y = -.35;
      name.position.set(.55 + .02, .87, .43); name.rotation.y = -.35; name.visible = t > tN - .2;
      gl.position.set(1.0, 1.0, -1.6);
      ella.set(k.T, { armR: { fwd: 1.4, out: .35 }, armL: { fwd: .3 }, head: { yaw: .5, pitch: .05 }, face: t > tE ? { mouth: 'grin', eyes: 'happy', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } });
    };
  });

  // 9. She smiled and said, I hid it for you. We followed her old map together.
  S.shot('She smiled', k => {
    k.palette(ATTIC);
    room(k, { w: 7, d: 6, wall: '#b88a5e', floor: '#8a5a3b', tile: .5 });
    const beam = glow('#ffe6b8', 3.5, .35); beam.position.set(-1.6, 2.6, -2.6); k.add(beam);
    const ch = chest(k, -1.9, -2.0, 1, .3); ch.lid.rotation.x = -1.4;
    const gran = k.person(GRAN, { x: .75, z: -.5, face: -.45 });
    const ella = k.person('ella', { x: -.5, z: .3, face: .5 });
    const mp = bigMap(.45, .32, { xs: 1, seed: 33, c: '#e3c98a' }); inHand(ella, 'R', mp); mp.rotation.x = -PI / 2;
    const tH = k.at('I hid'), tW = k.at('We followed');
    const lb = label(k, 'I HID IT FOR YOU', '#7950f2', .2, 2.45, -.4, .17);
    const ht = label(k, '<3', '#e64980', .15, 1.95, -.2, .2);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.1, 1.45, 3.9], look: [.1, 1.2, -.3], fov: 58 }, { t: 1, pos: [.1, 1.4, 3.4], look: [.1, 1.15, -.3], fov: 58 }]);
    return t => {
      pop(lb, t, tH, tW + .6); pop(ht, t, tW + .6);
      gran.set(k.T, merge(t > tW ? { armR: { fwd: .9, out: .05 } } : { armL: { fwd: .3 } }, { head: { yaw: .1, pitch: .25 }, face: { mouth: 'smile', eyes: 'happy', brows: 'up' } }));
      ella.set(k.T, merge(t > tW ? { armL: { fwd: .9, out: .05 } } : {}, { armR: { fwd: 1.2, out: .05 }, head: { yaw: -.3, pitch: -.25 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 10. It led to the kitchen. Fresh cookies.
  S.shot('It led', k => {
    k.palette(HOME);
    room(k, { w: 8, d: 6, wall: '#fff3d6', floor: '#f4f4f4', tile: .7 });
    const cl = ceiling(k, 10, 8); cl.material = L.mat('#fff3d6', { emissive: '#fff3d6', ei: .45 });
    const ct = group(k.world, 0, 0, -2.6); block(6, .9, .9, '#ffffff', { parent: ct }); block(6.1, .08, 1.0, '#b197fc', { parent: ct, y: .9 }); k.add(ct, { col: 'counter' });
    const ov = group(k.world, 2.1, 0, -2.6); block(1.0, .9, .92, '#3d4a5c', { parent: ov }); box(.7, .4, .02, '#ffb066', { parent: ov, y: .42, z: .47, r: .02, m: { emissive: '#ff8a1f', ei: .6 } }); k.add(ov, { col: 'oven' });
    const tray = group(k.world, .1, .98, -2.5); block(1.0, .04, .6, '#adb5bd', { parent: tray, m: { metal: .6, rough: .3 } }); for (let i = 0; i < 8; i++) { const c = cookie(); c.position.set((i % 4 - 1.5) * .22, .05, (i < 4 ? -1 : 1) * .14); tray.add(c); } fxAll(tray);
    const st = steam(k, .1, 1.1, -2.5);
    const gran = k.person(GRAN, { x: 1.0, z: -.9, face: -.45 });
    const ella = k.person('ella', { x: -.4, z: -.4, face: .3 });
    const ck = cookie(); ck.rotation.x = PI / 2; inHand(ella, 'R', ck, .02);
    const mp = bigMap(.45, .32, { xs: 1, seed: 33, c: '#e3c98a' }); inHand(gran, 'L', mp); mp.rotation.x = -PI / 2;
    const tC = k.at('Fresh');
    const lb = label(k, 'FRESH COOKIES!', '#e8590c', .25, 2.5, -1.2, .2);
    const bs = burst({ n: 30, colors: ['#ffd23f', '#ff922b', '#ffffff'], speed: 2, size: .06 }); bs.position.set(.1, 1.3, -2.3); k.add(bs);
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [.2, 1.5, 3.6], look: [.2, 1.2, -1.2], fov: 58 }, { t: 1, pos: [.2, 1.45, 3.1], look: [.2, 1.15, -1.2], fov: 58 }]);
    return t => {
      pop(lb, t, tC); bs.update(t - tC); st(k.T);
      ck.visible = t > tC + .3;
      gran.set(k.T, merge({ armL: { fwd: .9 } }, t > tC ? { armR: { fwd: 1.3, out: .1 } } : {}, { face: { mouth: 'smile', eyes: 'happy' } }));
      ella.set(k.T, merge(t > tC + .3 ? { armR: { fwd: 2.0 + Math.sin(k.T * 4) * .1, out: .02 } } : { armL: { fwd: 2.6 + Math.sin(k.T * 9) * .15, out: .05 }, armR: { fwd: 2.6 - Math.sin(k.T * 9) * .15, out: .05 } }, { head: { yaw: .1 }, face: { mouth: 'grin', eyes: 'happy', brows: 'up' } }));
    };
  });

  S.music([{ at: 0, mood: 'bouncy' }, { at: 'But my map', mood: 'adventure' }, { at: 'In the corner', mood: 'mystery' }, { at: 'She smiled', mood: 'sweet' }]);
  S.sfx('tada', 'birthday', { gain: .5 });
  S.sfx('pop', 'lost sock', { gain: .4 });
  S.sfx('ding', 'shiny', { gain: .4 });
  S.sfx('splat', 'sandwich', { gain: .4 });
  S.sfx('paper', 'huge', { gain: .6 });
  S.sfx('chime', 'key', { gain: .5 });
  S.sfx('clunk', 'opened', { gain: .4 });
  S.sfx('paper', 'another map', { gain: .5 });
  S.sfx('door', 'slowly', { gain: .4 });
  S.sfx('choir', 'treasure map, with', { gain: .4 });
  S.sfx('aww', 'for you', { gain: .3 });
  S.sfx('tada', 'Fresh', { gain: .5 });
}
