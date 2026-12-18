// 19 The Floaty Sneeze — sneezes make things float. Omar is allergic to his sister's cat,
// and one big sneeze gets the stuck hot air balloon (and the mayor, the popcorn stand and three cows) off the ground.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, flower, fence, room, table, chair, quadruped, bunting, bowl, statue } = L;

  const DAY = { top: '#4aa8ff', mid: '#cfe8ff', bot: '#fff4e0', sun: { color: '#fff4dc', i: 2.5, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#b8c890', i: 1.1 }, fog: ['#dcefff', 45, 190] };
  const FAIR = { top: '#3f9cf0', mid: '#bfeadf', bot: '#fff4d0', sun: { color: '#fff4d0', i: 2.6, dir: [.3, 1, .5] }, hemi: { sky: '#ffffff', ground: '#b8d090', i: 1.15 }, fog: ['#d8f2ea', 45, 190] };
  const HOME = { top: '#ffe0b0', mid: '#fff0d8', bot: '#fff8ec', sun: { color: '#fff0dc', i: 1.8, dir: [.4, 1, .8] }, hemi: { sky: '#fff8ec', ground: '#c0a080', i: 1.25 }, fog: ['#fff0dc', 30, 120] };
  S.palette = HOME;

  S.cast('omar', { age: 'kid', skin: '#8d5a3c', hair: { style: 'short', color: '#1b1b22' }, top: { type: 'hoodie', color: '#2bb673' }, pants: '#3b3b46', shoes: '#ffd23f', speaker: 'omar' });
  S.cast('sis', { age: 'small', girl: true, skin: '#8d5a3c', hair: { style: 'bun', color: '#1b1b22' }, top: { type: 'dress', color: '#ffd23f' }, pants: '#ffd23f', shoes: '#ff6fb5' });
  S.cast('dad', { age: 'adult', skin: '#8d5a3c', hair: { style: 'short', color: '#1b1b22', beard: true }, top: { type: 'sweater', color: '#3f7be0' }, pants: '#3b3b46', shoes: '#222' });
  S.cast('mayor', { age: 'adult', skin: '#f0c8a0', hair: { style: 'balding', color: '#e8e8ee', mustache: true }, hat: 'tophat', hatColor: '#2b2b36', top: { type: 'suit', color: '#8a2a4a', shirt: '#ffffff' }, pants: '#2b2b36', shoes: '#222' });
  S.cast('pilot', { age: 'adult', girl: true, skin: '#f5cfae', hair: { style: 'bob', color: '#b0703a' }, hat: 'cap', hatColor: '#e53935', top: { type: 'jacket', color: '#8d6e63', shirt: '#ffffff' }, pants: '#5d4037', shoes: '#222' });
  const GREEN = '#2bb673';

  // ---------- helpers ----------
  const label = (k, str, c, x, y, z, s = .4, ry = 0) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const bob = (o, T, base, amp = .08, sp = 2, ph = 0) => { o.position.y = base + Math.sin(T * sp + ph) * amp; o.rotation.z = Math.sin(T * sp * .7 + ph) * .1; };
  // a sneeze: a puff of particles and a word, from a person's face
  const sneeze = (k, p, t0, o = {}) => {
    const b = burst({ n: o.n ?? 30, colors: ['#ffffff', '#e8f4ff'], speed: o.speed ?? 3, gravity: -.5, life: 1.2, size: o.size ?? .07, elMin: -.3, elMax: .6, seed: o.seed ?? 3 }); k.add(b);
    const w = label(k, o.word || 'ACHOO!', o.color || '#3f7be0', 0, 0, 0, o.ws ?? .3);
    const v = new THREE.Vector3();
    return (t) => {
      p.limbs.head.p.getWorldPosition ? p.limbs.head.p.getWorldPosition(v) : p.root.getWorldPosition(v);
      const f = p.root.rotation.y;
      b.position.set(v.x + Math.sin(f) * .35, v.y, v.z + Math.cos(f) * .35);
      b.update(t - t0); b.visible = t > t0 && t < t0 + 1.4;
      w.position.set(v.x + (o.wx ?? 0), v.y + (o.wy ?? .7), v.z + (o.wz ?? 0)); pop(w, t, t0, t0 + (o.wdur ?? 1.6));
    };
  };
  const sneezePose = (t, t0) => { const a = span(t, t0 - .5, t0, ease.inOut), b = span(t, t0, t0 + .15); const back = a * (1 - b); return { head: { pitch: -.45 * back + .3 * b * (1 - span(t, t0 + .3, t0 + .8)) }, torso: { lean: -.12 * back + .15 * b * (1 - span(t, t0 + .3, t0 + .8)) }, face: { mouth: back > .2 ? 'o' : b > 0 && t < t0 + .6 ? 'scream' : 'smile', eyes: back > .2 || (b > 0 && t < t0 + .6) ? 'closed' : 'open' } }; };
  const kitchen = (k, o = {}) => {
    k.palette(HOME);
    room(k, { w: 10, d: 8, wall: '#d8f0e0', floor: '#d7b98e', window: [-2.6, 2.2] });
    const ce = box(10.6, .2, 8.6, '#fff8ee', { y: 4.1, r: 0, cast: false }); ce.userData.fx = true; k.add(ce);
    const lt = L.pointLight ? L.pointLight('#fff0d8', 1.2, 12) : null; if (lt) { lt.position.set(0, 3.4, 0); k.add(lt); }
    const ct = group(k.world, 2.2, 0, -3.5); block(3.2, .9, .8, '#ffffff', { parent: ct }); block(3.3, .06, .85, '#5a6070', { parent: ct, y: .9 }); ct.traverse(m => { if (m.isMesh) collider(m, 'counter', false); });
  };
  const fork = () => { const g = group(); box(.03, .3, .015, '#c8ccd4', { parent: g, r: 0, m: { metal: .6, rough: .3 } }); for (let i = 0; i < 3; i++) box(.01, .08, .015, '#c8ccd4', { parent: g, x: -.015 + i * .015, y: .18, r: 0 }); g.traverse(m => m.userData.fx = true); return g; };
  const spoon = () => { const g = group(); box(.03, .26, .015, '#c8ccd4', { parent: g, r: 0, m: { metal: .6, rough: .3 } }); box(.07, .09, .02, '#c8ccd4', { parent: g, y: .16, r: .02 }); g.traverse(m => m.userData.fx = true); return g; };
  const catMesh = (c = '#ff9a3c') => { const g = group(); block(.32, .24, .5, c, { parent: g }); block(.28, .26, .24, c, { parent: g, y: .22, z: .24 }); for (const sx of [-1, 1]) { block(.07, .1, .05, c, { parent: g, x: sx * .09, y: .48, z: .22 }); box(.04, .05, .02, '#1d1a22', { parent: g, x: sx * .07, y: .36, z: .365, r: 0 }); } box(.05, .03, .02, '#ff8fa8', { parent: g, y: .31, z: .365, r: 0 }); box(.06, .06, .34, c, { parent: g, y: .2, z: -.36, rx: .6 }); for (let i = 0; i < 3; i++) box(.33, .03, .06, '#d06a1a', { parent: g, y: .2, z: .1 - i * .12, r: 0 }); g.traverse(m => m.userData.fx = true); return g; };
  const fishBowl = () => { const g = group(); box(.4, .34, .4, '#bfe8ff', { parent: g, y: .17, r: .08, m: { opacity: .5, rough: .05 } }); box(.36, .24, .36, '#7fd0ff', { parent: g, y: .13, r: .06, m: { opacity: .6 } }); const f = box(.1, .06, .03, '#ff8a3d', { parent: g, y: .16, r: .01, m: { emissive: '#ff8a3d', ei: .2 } }); g.fish = f; g.traverse(m => m.userData.fx = true); return g; };
  const yard = (k, P = FAIR, o = {}) => { k.palette(P); k.backdropOpts = { r0: o.r0 ?? 34 }; ground(k, '#8fd46e', { tile: 3 }); };
  // hot air balloon: a basket and a striped envelope. Returns a group; g.basketTop is the floor height inside.
  const hotAir = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z);
    const bk = group(g);
    block(1.6, .12, 1.6, '#8a5a2a', { parent: bk });
    for (const [w, d, bx, bz] of [[1.6, .12, 0, .74], [1.6, .12, 0, -.74], [.12, 1.36, .74, 0], [.12, 1.36, -.74, 0]]) block(w, .9, d, '#c08a4a', { parent: bk, x: bx, z: bz, y: .12 });
    const env = group(g, 0, 3.9, 0);
    const cols = ['#e53935', '#ffd23f', '#3fb6e8', '#ffd23f'];
    for (let i = 0; i < 6; i++) { const w = [2.4, 3.2, 3.6, 3.6, 3.2, 2.2][i]; block(w, .55, w, cols[i % 4], { parent: env, y: i * .55, r: .2 }); }
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(.03, 2.9, .03, '#5a4030', { parent: g, x: sx * .74, y: 2.45, z: sz * .74, r: 0, rx: sz * -.12, rz: sx * .12 });
    const flame = glow('#ffb030', 1.2, 0); flame.position.set(0, 3.6, 0); g.add(flame);
    bk.traverse(m => { if (m.isMesh) collider(m, o.name || 'basket', true); });
    env.traverse(m => { if (m.isMesh) collider(m, (o.name || 'basket') + 'env', true); });
    g.traverse(m => { if (m.isMesh && !m.userData.col) m.userData.fx = true; });
    g.flame = flame; g.floorY = .12;
    return g;
  };
  const popcornStand = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z);
    block(1.4, .9, .8, '#ffffff', { parent: g });
    for (let i = 0; i < 4; i++) box(.18, .9, .02, '#e53935', { parent: g, x: -.52 + i * .35, y: .45, z: .41, r: 0 });
    block(1.2, .7, .7, '#e8f4ff', { parent: g, y: .9, m: { opacity: .6 } });
    for (let i = 0; i < 14; i++) box(.09, .09, .09, '#fff6c8', { parent: g, x: -.45 + (i % 7) * .15, y: .98 + Math.floor(i / 7) * .1, z: -.1 + (i % 3) * .1, r: .03 });
    block(1.5, .1, .9, '#e53935', { parent: g, y: 1.62 });
    g.traverse(m => { if (m.isMesh) collider(m, o.name || 'popcorn', !!o.dyn); });
    const sg = sign('POPCORN', 1.2, .3, '#ffd23f', '#e53935'); sg.position.set(0, 1.9, 0); sg.traverse(m => m.userData.fx = true); g.add(sg);
    return g;
  };
  const cow = (k, name, x, z, face) => { const c = quadruped('cow', { name }); c.place(x, z, face); k.add(c.root); return c; };

  // ================= SHOTS =================

  // 0. In my town, when you sneeze, things float. A little sneeze lifts a spoon.
  S.shot('In my town', k => {
    kitchen(k);
    const tb = table(1.6, 1.0, .75, '#c98d5a'); tb.position.set(-.4, 0, -1.6); k.add(tb, { col: 'table' });
    const bw = bowl('#ffffff', '#f0e0c0'); bw.position.set(-.6, .75, -1.5); bw.traverse(m => m.userData.fx = true); k.add(bw);
    const sp = spoon(); sp.rotation.z = PI / 2; k.add(sp);
    const omar = k.person('omar', { x: .85, z: -.55, face: -.7 });
    const tS = k.at('sneeze'), tL = k.at('little sneeze');
    const sz = sneeze(k, omar, tL + .3, { word: 'achoo', ws: .16, n: 14, speed: 2 });
    const fl = label(k, 'FLOAT!', GREEN, -.3, 2.3, -1.6, .2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.4, 1.45, 2.6], look: [.05, 1.2, -1.3], fov: 58 }, { t: 1, pos: [.35, 1.4, 2.2], look: [.05, 1.2, -1.3], fov: 58 }]);
    return t => {
      const up = span(t, tL + .4, tL + 1.4, ease.out);
      sp.position.set(-.1, .77 + up * .9 + (up > 0 ? Math.sin(k.T * 2) * .05 : 0), -1.5); sp.rotation.z = PI / 2 * (1 - up) + Math.sin(k.T * 1.5) * .2 * up;
      pop(fl, t, tS + .5, tL);
      sz(t);
      omar.set(k.T, merge(sneezePose(t, tL + .3), { head: { yaw: t > tL + 1 ? .3 : 0 } }));
    };
  });

  // 1. A big sneeze lifts a chair. That's why nobody keeps pepper in the house.
  S.shot('A big', k => {
    kitchen(k);
    const ch = chair('#e85d5d'); k.add(ch, { col: 'chair', dyn: true });
    const pep = group(k.world, 2.0, .93, -3.4); block(.12, .26, .12, '#2b2b36', { parent: pep }); box(.12, .06, .12, '#c8ccd4', { parent: pep, y: .29, r: .02 }); pep.traverse(m => m.userData.fx = true);
    const no = group(k.world, 2.0, 1.06, -3.2); box(.5, .06, .02, '#e53935', { parent: no, rz: .78, r: 0, m: { emissive: '#e53935', ei: .5 } }); box(.5, .06, .02, '#e53935', { parent: no, rz: -.78, r: 0, m: { emissive: '#e53935', ei: .5 } }); no.traverse(m => m.userData.fx = true);
    const omar = k.person('omar', { x: -.6, z: -.6, face: .7 });
    const tB = k.at('big sneeze'), tP = k.at('pepper');
    const sz = sneeze(k, omar, tB + .4, { word: 'ACHOO!', ws: .26, n: 40, speed: 3.6, wx: .5 });
    const pl = label(k, 'NO PEPPER', '#e53935', 1.4, 2.0, -3.0, .2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.4, 1.5, 3.0], look: [.3, 1.2, -1.4], fov: 60 }, { t: 1, pos: [.3, 1.45, 2.6], look: [.4, 1.25, -1.4], fov: 60 }]);
    return t => {
      const up = span(t, tB + .5, tB + 1.6, ease.out);
      ch.position.set(.7, up * 1.3 + (up > 0 ? Math.sin(k.T * 1.8) * .06 : 0), -1.2); ch.rotation.set(0, -.6, up * Math.sin(k.T * 1.2) * .15);
      sz(t); pop(pl, t, tP); no.visible = t > tP;
      omar.set(k.T, merge(sneezePose(t, tB + .4), t > tP ? pose.shrug() : {}, { head: { yaw: t > tP ? .6 : 0 } }));
    };
  });

  // 2. I'm allergic to cats. And my sister got a cat.
  S.shot("I'm allergic", k => {
    kitchen(k);
    const omar = k.person('omar', { x: -.7, z: -.4, face: .5 });
    const sis = k.person('sis', { x: .8, z: -.9, face: -.6 });
    const cat = catMesh(); k.add(cat);
    const al = label(k, 'ALLERGIC', '#e53935', -.5, 2.05, -.8, .18);
    const tC = k.at('got a cat');
    const v = new THREE.Vector3(), v2 = new THREE.Vector3();
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [0, 1.3, 3.0], look: [0, 1.0, -.7], fov: 58 }, { t: 1, pos: [0, 1.3, 2.6], look: [0, 1.0, -.7], fov: 58 }]);
    return t => {
      pop(al, t, .2, tC);
      sis.set(k.T, merge({ armL: { fwd: 1.2, out: .1 }, armR: { fwd: 1.2, out: .1 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      sis.root.updateMatrixWorld(true); sis.arms[0].userData.hold.getWorldPosition(v); sis.arms[1].userData.hold.getWorldPosition(v2); v.add(v2).multiplyScalar(.5);
      cat.position.set(v.x, v.y - .05, v.z); cat.rotation.y = sis.root.rotation.y + PI / 2.4;
      const tw = Math.sin(k.T * 18) * .03 * (t > tC ? 1 : .3);
      omar.set(k.T, { torso: { lean: -.08 }, head: { pitch: -.1 + tw, yaw: .35 }, face: { mouth: 'flat', eyes: t > tC ? 'squint' : 'open', brows: 'sad' } });
    };
  });

  // 3. So our house is always a little bit floaty. The forks live on the ceiling.
  S.shot('So our house', k => {
    kitchen(k);
    const tb = table(1.6, 1.0, .75, '#c98d5a'); tb.position.set(.2, 0, -1.9); k.add(tb, { col: 'table' });
    const things = [];
    const R = rng(7);
    for (let i = 0; i < 9; i++) { const f = fork(); f.position.set(R.range(-2.5, 2.5), 3.85, R.range(-3.2, -1)); f.rotation.z = PI; k.add(f); things.push(f); }
    const fl = [bowl('#ffffff', '#f0e0c0'), spoon(), L.book ? L.book() : spoon()]; fl.forEach((f, i) => { f.traverse(m => m.userData.fx = true); k.add(f); });
    const ch = chair('#3fb6e8'); k.add(ch, { col: 'fchair', dyn: true });
    const omar = k.person('omar', { x: -.8, z: -.2, face: .4 });
    const tF = k.at('forks');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.2, 1.3, 3.2], look: [0, 1.6, -1.2], fov: 64 }, { t: (tF - .2) / k.dur, pos: [.2, 1.3, 2.9], look: [0, 1.8, -1.2], fov: 64 }, { t: 1, pos: [.1, 1.25, 2.6], look: [-.1, 2.3, -1.4], fov: 64 }]);
    return t => {
      fl.forEach((f, i) => { f.position.x = [-1.6, 1.4, 2.0][i]; f.position.z = [-1.6, -1.3, -2.4][i]; bob(f, k.T, [2.1, 2.5, 2.8][i], .1, 1.6, i * 2); });
      ch.position.set(1.9, 1.0 + Math.sin(k.T * 1.3) * .08, -1.0); ch.rotation.set(.3, .6, Math.sin(k.T) * .1);
      things.forEach((f, i) => f.rotation.y = Math.sin(k.T + i) * .2);
      omar.set(k.T, { head: { pitch: t > tF ? -.55 : -.2, yaw: Math.sin(k.T * .7) * .3 }, face: { mouth: 'smile', eyes: 'happy' } });
    };
  });

  // 4. The goldfish bowl goes up and down. My dad drinks his coffee
  S.shot('The goldfish', k => {
    kitchen(k);
    const fb = fishBowl(); k.add(fb);
    const omar = k.person('omar', { x: -.6, z: -.3, face: .6 });
    const ud = label(k, 'UP', '#3f7be0', .6, 2.4, -1.2, .2), dn = label(k, 'DOWN', '#3f7be0', .6, 2.4, -1.2, .2);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.1, 1.4, 2.6], look: [.1, 1.3, -.9], fov: 58 }, { t: 1, pos: [.1, 1.35, 2.3], look: [.1, 1.3, -.9], fov: 58 }]);
    return t => {
      const y = 1.25 + Math.sin(k.T * 2.2) * .5;
      fb.position.set(.6, y, -1.1); fb.rotation.z = Math.sin(k.T * 1.7) * .1; fb.fish.position.x = Math.sin(k.T * 3) * .1; fb.fish.rotation.y = Math.cos(k.T * 3) > 0 ? 0 : PI;
      const goingUp = Math.cos(k.T * 2.2) > 0; ud.visible = goingUp; dn.visible = !goingUp;
      omar.set(k.T, { head: { pitch: -(y - 1.25) * .5, yaw: .6 }, face: { mouth: 'smile', eyes: 'open' } });
    };
  });

  // 5. ... standing on a chair. The cat thinks this is all very normal.
  S.shot('standing on', k => {
    kitchen(k);
    const ch = chair('#e85d5d'); ch.position.set(.9, 0, -1.6); ch.rotation.y = -.3; k.add(ch, { col: 'dchair' });
    const dad = k.person('dad', { x: .9, z: -1.6, face: -.3, floor: .46 });
    const mug = group(); box(.1, .12, .1, '#ffffff', { parent: mug, y: .06, r: .02 }); box(.08, .01, .08, '#6a4020', { parent: mug, y: .12, r: 0 }); mug.traverse(m => m.userData.fx = true); k.add(mug);
    const cat = quadruped('cat', { name: 'cat', color: '#ff9a3c', color2: '#fff0dc' }); cat.place(.1, -.6, .5); k.add(cat.root);
    const omar = k.person('omar', { x: -.85, z: .1, face: .6 });
    const tC = k.at('cat thinks');
    const nl = label(k, 'NORMAL', GREEN, -.3, 1.25, -.4, .16);
    const v = new THREE.Vector3();
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [-.3, 1.5, 3.4], look: [-.1, 1.45, -1.0], fov: 64 }, { t: (tC - .2) / k.dur, pos: [-.2, 1.4, 3.0], look: [0, 1.5, -1.0], fov: 62 }, { t: 1, pos: [-.4, 1.0, 2.4], look: [-.4, .8, -.6], fov: 60 }]);
    return t => {
      pop(nl, t, tC + .3);
      dad.set(k.T, merge({ armR: { fwd: 2.0, out: .1, twist: .3 } }, { floor: .46, head: { pitch: -.1 }, face: { mouth: 'smile', eyes: 'closed' } }));
      dad.root.updateMatrixWorld(true); dad.arms[1].userData.hold.getWorldPosition(v); mug.position.set(v.x, v.y - .05, v.z);
      cat.set(k.T, { wag: 2, yaw: Math.sin(k.T * .6) * .3 });
      omar.set(k.T, { head: { yaw: t > tC ? -.2 : .5, pitch: t > tC ? .3 : -.2 }, face: { mouth: 'smirk', brows: 'up' } });
    };
  });

  // 6. Then, at the town fair, the big hot air balloon got stuck.
  S.shot('Then, at the', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -16, spacing: 8, seed: 196 });
    if (bunting) { const bt = bunting(10); bt.position.set(-1, 3.2, -2.4); bt.traverse(m => m.userData.fx = true); k.add(bt); }
    const hb = hotAir(k, 2.6, -6.5);
    const pil = k.person('pilot', { x: 2.6, z: -6.5, face: -.2, floor: hb.floorY });
    const omar = k.person('omar', { x: -.7, z: .8, face: .35 });
    const folk = [[-2.6, -2.2], [.6, -3.2]].map(([x, z], i) => k.person(townsperson(1901 + i, { age: i ? 'kid' : 'adult' }), { x, z, face: i ? -2.6 : 2.4 }));
    const st = label(k, 'STUCK', '#e53935', 2.6, 8.6, -6.5, .6);
    const tS = k.at('got stuck');
    k.shadow(0, 0, -2, 18);
    k.cam([{ t: 0, pos: [-1.6, 1.4, 5.0], look: [1.4, 3.6, -5], fov: 64 }, { t: 1, pos: [-1.5, 1.35, 4.4], look: [1.5, 3.8, -5], fov: 64 }]);
    return t => {
      pop(st, t, tS);
      pil.set(k.T, { floor: hb.floorY, face: { mouth: t > tS ? 'frown' : 'smile', brows: t > tS ? 'sad' : 'up' } });
      folk.forEach((p, i) => p.set(k.T, { head: { pitch: -.3 }, face: { mouth: 'flat' } }));
      omar.set(k.T, { head: { yaw: .15, pitch: -.3 }, face: { mouth: 'flat', eyes: 'open' } });
    };
  });

  // 7. It wouldn't go up. The pilot tried everything. Hot air. More hot air. Yelling at it.
  S.shot("It wouldn't", k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -16, spacing: 8, seed: 197 });
    const hb = hotAir(k, .9, -3.2);
    const pil = k.person('pilot', { x: .9, z: -3.2, face: -.4, floor: hb.floorY });
    const omar = k.person('omar', { x: -1.1, z: .4, face: .35 });
    const tH = k.at('Hot air'), tM = k.at('More hot'), tY = k.at('Yelling');
    const yell = label(k, 'GO UP!!', '#e53935', .9, 2.8, -2.6, .3);
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-1.6, 1.5, 4.2], look: [.3, 2.2, -3], fov: 62 }, { t: 1, pos: [-1.5, 1.45, 3.8], look: [.3, 2.3, -3], fov: 62 }]);
    return t => {
      const fire = (t > tH && t < tH + .5) || (t > tM && t < tM + .9);
      hb.flame.material.opacity = fire ? .9 : 0; hb.flame.scale.setScalar(fire ? 1.4 + Math.sin(k.T * 30) * .3 : 1);
      pop(yell, t, tY);
      hb.children[0].position.y = fire ? Math.abs(Math.sin(k.T * 25)) * .015 : 0;
      pil.set(k.T, merge(t > tY ? { armL: { fwd: 1.6, out: .3 }, armR: { fwd: 1.6, out: .3 } } : fire ? { armR: { fwd: 2.8, out: .1 } } : {}, { floor: hb.floorY + hb.children[0].position.y, head: { pitch: t > tY ? -.4 : 0 }, face: t > tY ? { mouth: 'scream', eyes: 'squint', brows: 'down' } : { mouth: 'flat', brows: 'focus' } }));
      omar.set(k.T, { head: { yaw: .15, pitch: -.25 }, face: { mouth: t > tY ? 'o' : 'flat', brows: 'up' } });
    };
  });

  // 8. Everybody looked at me. So I hugged the cat.
  S.shot('Everybody looked', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -12, spacing: 8, seed: 198 });
    const omar = k.person('omar', { x: 0, z: .3, face: 0 });
    const sis = k.person('sis', { x: 1.0, z: -.2, face: -.6 });
    const folk = [[-1.8, -1.6], [-.6, -2.6], [2.2, -2.2], [1.0, -3.4]].map(([x, z], i) => k.person(townsperson(1910 + i, { age: i === 3 ? 'kid' : 'adult' }), { x, z, face: Math.atan2(-x, .3 - z) }));
    const cat = catMesh(); k.add(cat);
    const tH = k.at('hugged');
    const v = new THREE.Vector3(), v2 = new THREE.Vector3();
    k.shadow(0, 0, -1, 12);
    k.cam([{ t: 0, pos: [.3, 1.5, 3.8], look: [0, 1.15, -.6], fov: 58 }, { t: (tH - .2) / k.dur, pos: [.3, 1.45, 3.4], look: [0, 1.15, -.6], fov: 58 }, { t: 1, pos: [.2, 1.3, 2.6], look: [0, 1.05, 0], fov: 56 }]);
    return t => {
      const hug = t > tH;
      folk.forEach((p, i) => p.set(k.T, { face: { mouth: 'flat', eyes: 'open', brows: 'up' } }));
      sis.set(k.T, merge(hug ? {} : { armL: { fwd: 1.2, out: .1 }, armR: { fwd: 1.2, out: .1 } }, { head: { yaw: -.3 }, face: { mouth: 'smile', eyes: 'happy' } }));
      omar.set(k.T, merge(hug ? { armL: { fwd: 1.3, out: .02, twist: .3 }, armR: { fwd: 1.3, out: .02, twist: -.3 } } : {}, { face: hug ? { mouth: 'flat', eyes: 'squint', brows: 'focus' } : { mouth: 'o', eyes: 'wide', brows: 'up' }, head: { yaw: hug ? 0 : Math.sin(k.T * 2) * .4 } }));
      const p = hug ? omar : sis;
      p.root.updateMatrixWorld(true); p.arms[0].userData.hold.getWorldPosition(v); p.arms[1].userData.hold.getWorldPosition(v2); v.add(v2).multiplyScalar(.5);
      cat.position.set(v.x, v.y - .05, v.z + (hug ? .05 : 0)); cat.rotation.y = p.root.rotation.y + PI / 2.4;
    };
  });

  // 9. Achoo! The balloon went straight up.
  S.shot('Achoo', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -16, spacing: 8, seed: 199 });
    const hb = hotAir(k, 1.4, -4.4);
    const pil = k.person('pilot', { x: 1.4, z: -4.4, face: -.4, floor: hb.floorY });
    const omar = k.person('omar', { x: -1.2, z: .6, face: .55 });
    const cat = catMesh(); k.add(cat);
    const sz = sneeze(k, omar, .05, { word: 'ACHOO!!', ws: .5, n: 80, speed: 6, size: .1, wx: 1.4, wy: 1.2, wz: -2, color: '#e53935', wdur: 2.6 });
    const tU = k.at('straight up');
    const v = new THREE.Vector3(), v2 = new THREE.Vector3();
    k.shadow(0, 0, -2, 14);
    k.cam([{ t: 0, pos: [-2.4, 1.4, 4.0], look: [.4, 2.0, -3], fov: 64 }, { t: 1, pos: [-2.6, 1.2, 3.8], look: [.2, 4.2, -3], fov: 72 }]);
    return t => {
      const up = span(t, .5, k.dur, x => clamp(x) * clamp(x));
      hb.position.y = up * 9;
      pil.set(k.T, merge(up > 0 ? pose.cheer(k.T) : {}, { floor: hb.position.y + hb.floorY, face: { mouth: up > 0 ? 'scream' : 'flat', eyes: up > 0 ? 'wide' : 'open' } }));
      pil.root.position.y += 0;
      sz(t);
      omar.set(k.T, merge({ armL: { fwd: 1.3, out: .02, twist: .3 }, armR: { fwd: 1.3, out: .02, twist: -.3 } }, sneezePose(t, .05), { head: { yaw: t > tU ? -.3 : 0, pitch: t > tU ? -.4 : 0 } }));
      omar.root.updateMatrixWorld(true); omar.arms[0].userData.hold.getWorldPosition(v); omar.arms[1].userData.hold.getWorldPosition(v2); v.add(v2).multiplyScalar(.5);
      cat.position.set(v.x, v.y - .05, v.z); cat.rotation.y = omar.root.rotation.y + PI / 2.4;
    };
  });

  // 10. So did the mayor, the popcorn stand, and three cows.
  S.shot('So did the', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -16, spacing: 8, seed: 200 });
    const may = k.person('mayor', { x: -1.8, z: -2.4, face: .4 });
    const pc = popcornStand(k, 1.6, -3.0, { dyn: true });
    const cows = [[-3.6, -6.5, .5], [0, -7.5, -.2], [3.6, -6.8, -.6]].map(([x, z, f], i) => cow(k, 'cow' + i, x, z, f));
    const omar = k.person('omar', { x: -.2, z: 1.2, face: .3 });
    const tM = k.at('the mayor'), tP = k.at('popcorn'), tC = k.at('three cows');
    const pops = burst({ n: 50, colors: ['#fff6c8', '#ffe08a'], speed: 1.5, gravity: -.3, life: 3, size: .08, seed: 9 }); pops.position.set(1.6, 2, -3.0); k.add(pops);
    k.shadow(0, 0, -2, 16);
    k.cam([{ t: 0, pos: [.6, 1.0, 5.4], look: [0, 2.4, -3], fov: 66 }, { t: 1, pos: [.6, .95, 5.0], look: [0, 3.0, -3.5], fov: 70 }]);
    return t => {
      const um = span(t, tM, tM + 1.6, ease.out), up = span(t, tP, tP + 1.6, ease.out);
      may.set(k.T, merge(um > 0 ? { armL: { out: 1.2 + Math.sin(k.T * 8) * .3 }, armR: { out: 1.2 + Math.sin(k.T * 8) * .3 }, legL: { fwd: .3 }, legR: { fwd: -.2 } } : {}, { ground: false, y: um * 2.6 + (um > 0 ? Math.sin(k.T * 2) * .05 : 0), face: { mouth: um > 0 ? 'o' : 'smile', eyes: um > 0 ? 'wide' : 'open', brows: 'up' } }));
      pc.position.y = up * 2.2; pc.rotation.z = up * Math.sin(k.T * 1.5) * .12;
      pops.update(t - tP - .3); pops.visible = t > tP + .3;
      cows.forEach((c, i) => { const u = span(t, tC + i * .15, tC + 1.4 + i * .15, ease.out); c.set(k.T, { ground: false, y: u * (3 + i * .6) + (u > 0 ? Math.sin(k.T * 2 + i) * .08 : 0), walk: u > 0 ? k.T * 6 : null, amp: .3 }); });
      omar.set(k.T, { head: { pitch: -.6, yaw: Math.sin(k.T * .9) * .3 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' } });
    };
  });

  // 11. Everybody came back down eventually. The cows landed in the pond.
  S.shot('Everybody came', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -16, spacing: 8, seed: 201 });
    const pond = box(8, .03, 4.4, '#3fb6e8', { x: 0, y: .015, z: -5.4, r: 0, m: { rough: .1, emissive: '#1f7ab8', ei: .2 } }); pond.userData.fx = true; k.add(pond);
    const cows = [[-2.4, -5.0, .6], [0, -5.8, -.3], [2.6, -5.0, -.7]].map(([x, z, f], i) => cow(k, 'cow' + i, x, z, f));
    const sp = [0, 1, 2].map(i => { const b = burst({ n: 30, colors: ['#ffffff', '#9fdcff'], speed: 2.6, gravity: 5, life: 1.2, size: .1, seed: 30 + i }); k.add(b); return b; });
    const omar = k.person('omar', { x: -.45, z: 1.3, face: .1 });
    const tP = k.at('the pond');
    k.shadow(0, 0, -2, 16);
    k.cam([{ t: 0, pos: [.4, 1.3, 5.2], look: [0, 1.6, -3.5], fov: 64 }, { t: 1, pos: [.4, 1.3, 4.8], look: [0, 1.2, -3.5], fov: 62 }]);
    return t => {
      cows.forEach((c, i) => {
        const land = tP - .6 + i * .35;
        const u = span(t, 0, land, ease.inOut);
        if (u < 1) c.set(k.T, { ground: false, y: (1 - u) * (4 + i) + .12, walk: k.T * 6, amp: .3 }); else c.set(k.T, {});
        sp[i].position.set(c.root.position.x, .3, c.root.position.z); sp[i].update(t - land); sp[i].visible = t > land;
      });
      omar.set(k.T, { head: { pitch: t > tP ? 0 : -.5, yaw: .6 }, face: { mouth: t > tP ? 'grin' : 'o', eyes: t > tP ? 'happy' : 'wide' } });
    };
  });

  // 12. The popcorn landed everywhere. The mayor gave me a medal, from about twenty feet up.
  S.shot('The popcorn landed', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -12, spacing: 8, seed: 202 });
    const R = rng(12); const pc = group(k.world);
    for (let i = 0; i < 160; i++) box(.08, .08, .08, i % 3 ? '#fff6c8' : '#ffe08a', { parent: pc, x: R.range(-4, 4), y: .04, z: R.range(-4, 2), r: .03, ry: R.range(0, 3) });
    pc.traverse(m => m.userData.fx = true);
    const fall = L.precip({ n: 80, area: [6, 5, 5], color: '#fff6c8', size: .08, speed: 1.6, kind: 'snow', seed: 13 }); fall.position.set(0, 0, -1); k.add(fall);
    const may = k.person('mayor', { x: .9, z: -1.4, face: -.3 });
    const omar = k.person('omar', { x: -.4, z: .6, face: .2 });
    const medal = group(k.world); box(.22, .22, .03, '#ffd23f', { parent: medal, r: .04, m: { emissive: '#ffd23f', ei: .5, metal: .4 } }); box(.04, .5, .01, '#e53935', { parent: medal, y: .35, r: 0 }); medal.traverse(m => m.userData.fx = true);
    const tM = k.at('mayor gave'), tF = k.at('twenty feet');
    const ft = label(k, '20 FEET', '#3f7be0', -.6, 3.6, -1.4, .26);
    const MY = 5.6;
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [0, 1.4, 4.6], look: [0, 1.4, -.5], fov: 60 }, { t: (tM - .2) / k.dur, pos: [0, 1.35, 4.4], look: [0, 1.6, -.5], fov: 62 }, { t: 1, pos: [-.4, 1.0, 4.6], look: [.2, 3.4, -1], fov: 72 }]);
    return t => {
      fall.update(k.T); fall.visible = t < tM;
      pop(ft, t, tF);
      may.set(k.T, merge({ armR: { fwd: 1.5, out: .1 }, legL: { fwd: .2 } }, { ground: false, y: MY + Math.sin(k.T * 1.6) * .08, face: { mouth: 'grin', eyes: 'happy' } }));
      const dl = span(t, tM + .4, tM + 2.0, ease.inOut);
      const v = new THREE.Vector3(); may.root.updateMatrixWorld(true); may.arms[1].userData.hold.getWorldPosition(v);
      const o = new THREE.Vector3(); omar.root.updateMatrixWorld(true); omar.torso.getWorldPosition(o);
      medal.position.lerpVectors(v, o.add(new THREE.Vector3(0, .05, .2)), dl); medal.rotation.y = k.T * (1 - dl) * 3;
      omar.set(k.T, merge(dl >= 1 ? pose.cheer(k.T) : {}, { head: { pitch: -.5 * (1 - dl * .6) }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 13. Mostly.
  S.shot('Mostly', k => {
    yard(k, FAIR);
    street(k, { n: 4, z: -12, spacing: 8, seed: 203 });
    const c = cow(k, 'cowup', 1.4, -4.0, -.8);
    const omar = k.person('omar', { x: -.2, z: .6, face: .3 });
    const q = label(k, 'MOSTLY...', GREEN, -.1, 2.1, .2, .2);
    k.shadow(0, 0, -1, 14);
    k.cam([{ t: 0, pos: [-.2, 1.1, 4.4], look: [.2, 2.0, -1], fov: 64 }, { t: 1, pos: [-.25, 1.1, 4.0], look: [.3, 2.4, -1.5], fov: 66 }]);
    return t => {
      pop(q, t, .3);
      c.set(k.T, { ground: false, y: 4.2 + Math.sin(k.T * 1.2) * .2, walk: k.T * 3, amp: .25 }); c.root.rotation.z = Math.sin(k.T * .8) * .1;
      omar.set(k.T, merge(pose.shrug(), { head: { yaw: .5, pitch: -.35 }, face: { mouth: 'smirk', brows: 'up' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: "I'm allergic", mood: 'comedy' }, { at: 'town fair', mood: 'party' }, { at: "It wouldn't", mood: 'tense' }, { at: 'Achoo', mood: 'epic' }, { at: 'came back', mood: 'comedy' }]);
  S.sfx('pop', 'lifts a spoon', { gain: .4 }); S.sfx('whoosh', 'big sneeze', { gain: .5 }); S.sfx('aww', 'pepper', { gain: .3 });
  S.sfx('cluck', 'got a cat', { gain: .2 }); S.sfx('chime', 'forks', { gain: .4 }); S.sfx('splash', 'goldfish', { gain: .3 });
  S.sfx('drumroll', 'town fair', { gain: .3 }); S.sfx('zap', 'Hot air', { gain: .3 }); S.sfx('zap', 'More hot', { gain: .3 });
  S.sfx('gasp', 'looked at me', { gain: .4 }); S.sfx('thunder', 'Achoo', { gain: .5 }); S.sfx('swoosh', 'straight up');
  S.sfx('whoosh', 'the mayor', { gain: .4 }); S.sfx('honk', 'three cows', { gain: .4 }); S.sfx('splash', 'the pond');
  S.sfx('ding', 'medal', { gain: .5 }); S.sfx('pop', 'Mostly', { gain: .4 });
}
