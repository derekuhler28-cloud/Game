// 18 The Snail Mail — the mail comes by snail. Rosa's sorry letter has been stuck on the sidewalk for two months,
// so she carries the snail to Tom's house herself. Tom's sorry letter was stuck too.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, collider, rng, tree, flower, fence, room, desk, lamp, backpack, balloon, bush } = L;

  const DAY = { top: '#4aa8ff', mid: '#cfe8ff', bot: '#fff0e8', sun: { color: '#fff4dc', i: 2.5, dir: [.4, 1, .6] }, hemi: { sky: '#ffffff', ground: '#c0c890', i: 1.1 }, fog: ['#e0eeff', 40, 180] };
  const AFTER = { top: '#5a8ae0', mid: '#ffd0d8', bot: '#fff0d8', sun: { color: '#ffe0c0', i: 2.2, dir: [-.6, .7, .5] }, hemi: { sky: '#fff0f4', ground: '#b0a080', i: 1.1 }, fog: ['#ffe0e8', 35, 160] };
  const ROOM = { top: '#ffd0e0', mid: '#ffe8f0', bot: '#fff4f0', sun: { color: '#fff0e0', i: 1.7, dir: [.4, 1, .8] }, hemi: { sky: '#fff4f8', ground: '#c09080', i: 1.25 }, fog: ['#ffe8f0', 30, 120] };
  S.palette = DAY;

  S.cast('rosa', { age: 'kid', girl: true, skin: '#a86a45', hair: { style: 'curly', color: '#1b1b22' }, top: { type: 'dress', color: '#e85d9a' }, pants: '#e85d9a', shoes: '#ffffff', speaker: 'rosa' });
  S.cast('tom', { age: 'kid', skin: '#f5cfae', hair: { style: 'messy', color: '#e0b25a' }, top: { type: 'tshirt', color: '#5fd068' }, pants: '#3b5bdb', shoes: '#ff4d4d' });
  const PINK = '#e85d9a';

  // ---------- helpers ----------
  const label = (k, str, c, x, y, z, s = .4, ry = 0) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.rotation.y = ry; t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0, t1 = 1e9) => { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const envelope = (c = '#ffffff') => { const g = group(); box(.3, .2, .02, c, { parent: g, r: 0 }); box(.06, .06, .025, '#e53935', { parent: g, x: .1, y: .05, r: 0 }); box(.3, .02, .022, '#dddddd', { parent: g, y: .02, r: 0, rz: .5 }); return g; };
  // a mail snail: shell with a little letter, a mail cap. s = scale. Faces +z.
  const mailSnail = (k, x, z, face = 0, o = {}) => {
    const s = o.s ?? 1.4, g = group(k.world, x, 0, z); g.rotation.y = face;
    const b = group(g); b.scale.setScalar(s);
    block(.2, .1, .62, '#c9b29b', { parent: b, z: .02 });
    const head = group(b, 0, 0, .26); block(.17, .22, .14, '#c9b29b', { parent: head });
    for (const sx of [-1, 1]) { block(.03, .14, .03, '#c9b29b', { parent: head, x: sx * .05, y: .22, r: 0 }); box(.05, .05, .05, '#1d1a22', { parent: head, x: sx * .05, y: .38, r: 0 }); box(.05, .025, .02, '#ffffff', { parent: head, x: sx * .05, y: .38, z: .03, r: 0 }); }
    block(.2, .03, .16, '#3a5fb0', { parent: head, y: .22 }); block(.2, .01, .08, '#2f3f6a', { parent: head, y: .225, z: .1 });
    box(.06, .02, .02, '#8a3a2a', { parent: head, y: .1, z: .075, r: 0 });
    block(.26, .36, .36, o.shell || '#e07a5f', { parent: b, y: .1, z: -.1 });
    for (const sx of [-1, 1]) { box(.01, .26, .26, '#8a3a2a', { parent: b, x: sx * .13, y: .28, z: -.1, r: 0 }); box(.015, .18, .18, o.shell || '#e07a5f', { parent: b, x: sx * .13, y: .28, z: -.1, r: 0 }); box(.02, .1, .1, '#8a3a2a', { parent: b, x: sx * .13, y: .28, z: -.1, r: 0 }); box(.025, .04, .04, '#f2cc8f', { parent: b, x: sx * .13, y: .28, z: -.1, r: 0 }); }
    const env = envelope(); env.scale.setScalar(.7); env.position.set(0, .54, -.1); b.add(env);
    g.traverse(m => { if (m.isMesh) { if (o.fx) m.userData.fx = true; else collider(m, o.name || 'snail', !!o.dyn); } });
    const trail = box(.18 * s, .004, 1.2 * s, '#cfe8ff', { x: 0, y: .003, z: -.9 * s, r: 0, cast: false, m: { rough: .05, opacity: .6 } }); trail.userData.fx = true; g.add(trail);
    g.head = head; g.trail = trail;
    g.anim = T => { head.position.z = .26 + Math.sin(T * 2) * .015; head.rotation.x = Math.sin(T * 1.3) * .05; };
    return g;
  };
  // a sidewalk of squares along x at z; returns the squares
  const sidewalk = (k, z = 0, n = 14, w = 1.2) => {
    const sq = [];
    for (let i = 0; i < n; i++) { const t = box(w - .06, .04, 1.6, '#d8d4cc', { x: -n * w / 2 + w / 2 + i * w, y: .02, z, r: 0, m: { rough: .9 } }); t.userData.fx = true; k.add(t); sq.push(t); }
    const curb = box(n * w, .08, .12, '#bdb8ae', { y: .04, z: z + .86, r: 0 }); curb.userData.fx = true; k.add(curb);
    return sq;
  };
  const town = (k, P = DAY, o = {}) => {
    k.palette(P);
    k.backdropOpts = { r0: o.r0 ?? 30 };
    ground(k, '#8fd46e', { tile: 3 });
    const rd = block(60, .02, 3.2, '#9a9aa6', { y: -.016, z: o.roadZ ?? 3.0, r: 0 }); rd.userData.fx = true; k.add(rd);
  };
  const kite = (broken = true) => { const g = group(); box(.5, .5, .02, '#ffd23f', { parent: g, rz: PI / 4, r: 0 }); box(.02, .68, .025, '#8a5a3b', { parent: g, r: 0, rz: broken ? .3 : 0 }); box(.68, .02, .025, '#8a5a3b', { parent: g, r: 0 }); if (broken) box(.04, .3, .03, '#ffd23f', { parent: g, x: .35, y: -.3, rz: .9, r: 0 }); return g; };
  const lettuce = () => { const g = group(); box(.18, .04, .16, '#7fd36b', { parent: g, y: .02, r: .01 }); box(.12, .04, .12, '#a8e88a', { parent: g, y: .05, x: .03, r: .01, ry: .5 }); g.traverse(m => m.userData.fx = true); return g; };

  // ================= SHOTS =================

  // 0. In my town, the mail comes by snail. Real snails.
  S.shot('In my town', k => {
    town(k);
    street(k, { n: 4, z: -6.5, spacing: 7.5, seed: 181 });
    sidewalk(k, 0);
    const rosa = k.person('rosa', { x: -.65, z: .35, face: .5 });
    const sn = mailSnail(k, .5, -.1, -PI / 2);
    const lb = label(k, 'SNAIL MAIL', PINK, -.1, 2.2, -.4, .26);
    const tS = k.at('by snail');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.2, 1.3, 4.2], look: [-.1, .8, 0], fov: 56 }, { t: 1, pos: [.1, 1.25, 3.7], look: [-.1, .8, 0], fov: 56 }]);
    return t => {
      pop(lb, t, tS);
      sn.anim(k.T); sn.position.x = .5 - t * .02;
      rosa.set(k.T, merge(t > tS ? pose.point('L', .5) : {}, { torso: { lean: .08 }, head: { pitch: .3, yaw: .5 }, face: { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 1. Small and very slow. A letter to your neighbor takes about three weeks.
  S.shot('Small and', k => {
    town(k);
    street(k, { n: 4, z: -6.5, spacing: 7.5, seed: 182 });
    sidewalk(k, 0);
    const sn = mailSnail(k, .1, .2, -PI / 2 + .3, { s: 1.6 });
    const rosa = k.person('rosa', { x: -1.0, z: -.3, face: .9 });
    const tW = k.at('three weeks');
    const lb = label(k, '3 WEEKS', '#3f7be0', -.4, 1.9, -.4, .26);
    const cal = ['WEEK 1', 'WEEK 2', 'WEEK 3'].map(s2 => label(k, s2, '#3f7be0', -.4, 1.9, -.4, .22));
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.9, .6, 2.6], look: [-.3, .6, 0], fov: 56 }, { t: 1, pos: [.8, .65, 2.3], look: [-.35, .65, 0], fov: 56 }]);
    return t => {
      sn.anim(k.T);
      const st = k.at('takes');
      const ci = Math.floor(clamp((t - st) / (tW - st), 0, .999) * 3);
      cal.forEach((c, i) => c.visible = t > st && t < tW && i === ci);
      pop(lb, t, tW);
      rosa.set(k.T, { torso: { lean: .15 }, head: { pitch: .35, yaw: -.2 }, face: { mouth: t > tW ? 'grin' : 'smile', eyes: 'happy' } });
    };
  });

  // 2. A birthday card usually shows up on your next birthday. Nobody minds.
  S.shot('A birthday card', k => {
    town(k, DAY, { roadZ: 3.6 });
    const h = house({ wall: '#ffe0b2', roof: '#5fa8d3' }); h.position.set(.6, 0, -4.8); k.add(h, { col: 'house' });
    sidewalk(k, .4);
    const sn = mailSnail(k, .6, -1.2, .1);
    const card = group(k.world); box(.36, .26, .03, '#ffd23f', { parent: card, r: 0 }); box(.2, .03, .032, '#e53935', { parent: card, y: .05, r: 0 }); card.traverse(m => m.userData.fx = true);
    const nb = k.person(townsperson(1801, { age: 'adult', girl: true }), { x: 1.4, z: -1.9, face: -.5 });
    const bl = balloon('#ff6fb5', 1.4); bl.traverse(m => m.userData.fx = true); k.add(bl);
    const rosa = k.person('rosa', { x: -.9, z: .5, face: .4 });
    const tN = k.at('next birthday'), tM = k.at('Nobody minds');
    const lb = label(k, 'NEXT YEAR', '#ff8a3d', .4, 2.9, -1.6, .26), ok = label(k, 'NOBODY MINDS', '#2bb673', .4, 2.9, -1.6, .2);
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [-.4, 1.5, 4.6], look: [.2, 1.1, -.8], fov: 60 }, { t: 1, pos: [-.3, 1.45, 4.1], look: [.2, 1.1, -.8], fov: 60 }]);
    return t => {
      sn.anim(k.T);
      pop(lb, t, tN, tM); pop(ok, t, tM);
      const got = t > tN;
      nb.set(k.T, merge(got ? { armR: { fwd: 1.4, out: .1 } } : {}, { face: { mouth: got ? 'grin' : 'smile', eyes: 'happy' } }));
      nb.root.updateMatrixWorld(true);
      const v = new THREE.Vector3(); nb.arms[1].userData.hold.getWorldPosition(v);
      if (got) card.position.copy(v); else card.position.set(.6, .55 * 1.4 + .05, -1.25);
      bl.position.set(2.2, 0, -2.3); bl.visible = got;
      rosa.set(k.T, merge(t > tM ? pose.shrug() : pose.wave(k.T, 'R', 6), { head: { yaw: .3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 3. But I had a problem. I wrote a letter to my best friend Tom.
  S.shot('But I had', k => {
    k.palette(ROOM);
    room(k, { w: 8, d: 7, wall: '#ffe0ec', floor: '#c9a27a', window: [2.2, 2.2] });
    const dk = desk('#c98d5a'); dk.position.set(-.2, 0, -2.0); k.add(dk, { col: 'desk' });
    const lp = lamp(true); lp.position.set(-.6, .72, -2.1); k.add(lp, { col: 'lamp' });
    const env = envelope(); env.rotation.x = -PI / 2; env.position.set(.05, .735, -1.85); env.traverse(m => m.userData.fx = true); k.add(env);
    const rosa = k.person('rosa', { x: .3, z: -.6, face: -.2 });
    const tT = k.at('Tom');
    const lb = label(k, 'TO: TOM', '#3f7be0', .15, 2.15, -1.0, .16);
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.7, 1.4, 2.5], look: [.1, 1.15, -.9], fov: 56 }, { t: 1, pos: [.6, 1.35, 2.1], look: [.1, 1.15, -.9], fov: 56 }]);
    return t => {
      pop(lb, t, tT);
      rosa.set(k.T, merge({ armR: { fwd: 1.1 + Math.sin(k.T * 8) * .05, out: .2 } }, { torso: { lean: .1 }, head: { pitch: .35 }, face: { mouth: 'frown', eyes: 'open', brows: 'sad' } }));
    };
  });

  // 4. It said, sorry I broke your kite. That was two months ago.
  S.shot('It said', k => {
    k.palette(ROOM);
    room(k, { w: 8, d: 7, wall: '#ffe0ec', floor: '#c9a27a', window: [-2.2, 2.2] });
    const kt = kite(true); kt.position.set(1.3, 1.6, -3.3); kt.traverse(m => m.userData.fx = true); k.add(kt);
    const rosa = k.person('rosa', { x: -.3, z: -.6, face: .15 });
    const s1 = label(k, 'SORRY I BROKE', PINK, .15, 2.25, -1.2, .12), s2 = label(k, 'YOUR KITE', PINK, .15, 2.07, -1.2, .12);
    const mo = label(k, '2 MONTHS AGO', '#3f7be0', .15, 2.2, -1.2, .13);
    const tS = k.at('sorry'), tA = k.at('That was');
    k.shadow(0, 0, -1, 9);
    k.cam([{ t: 0, pos: [.3, 1.4, 2.6], look: [.2, 1.4, -1.2], fov: 58 }, { t: 1, pos: [.25, 1.35, 2.2], look: [.2, 1.4, -1.2], fov: 58 }]);
    return t => {
      pop(s1, t, tS, tA); pop(s2, t, tS, tA); pop(mo, t, tA);
      kt.rotation.z = Math.sin(k.T * 1.5) * .05;
      rosa.set(k.T, merge(t > tA ? {} : { armL: { fwd: .3, out: .1 } }, { head: { yaw: t < tA ? .4 : 0, pitch: .1 }, face: { mouth: 'frown', brows: 'sad', eyes: t > tA ? 'squint' : 'open' } }));
    };
  });

  // 5. The snail is still on our sidewalk. Every day after school, I check on him.
  S.shot('The snail is', k => {
    town(k, AFTER);
    const h = house({ wall: '#fff3c4', roof: '#e85d9a' }); h.position.set(-1.4, 0, -6); k.add(h, { col: 'house' });
    sidewalk(k, 0);
    const sn = mailSnail(k, .6, 0, -PI / 2);
    const rosa = k.person('rosa', { x: -.6, z: .35, face: .7 });
    const bp = backpack ? backpack('#3f7be0') : null; if (bp) { bp.traverse(m => m.userData.fx = true); rosa.torso.add(bp); bp.position.set(0, -.05, -.25); }
    const tE = k.at('Every day');
    const st = label(k, 'STILL HERE', '#ff8a3d', .4, 1.4, -.2, .2);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.6, 1.3, 4.0], look: [.1, .8, 0], fov: 56 }, { t: 1, pos: [.5, 1.25, 3.5], look: [.1, .8, 0], fov: 56 }]);
    return t => {
      sn.anim(k.T); pop(st, t, .3, tE);
      rosa.set(k.T, merge(t > tE ? { armL: { fwd: .4, out: .1 }, armR: { fwd: .4, out: .1 } } : {}, { torso: { lean: t > tE ? .25 : 0 }, head: { pitch: .35, yaw: .2 }, face: { mouth: t > tE ? 'smile' : 'flat', eyes: 'open', brows: t > tE ? 'up' : 'sad' } }));
    };
  });

  // 6. His name is Sir Slowly. I bring him lettuce. I tell him he's doing great.
  S.shot('His name', k => {
    town(k, AFTER);
    street(k, { n: 4, z: -6.5, spacing: 7.5, seed: 186 });
    sidewalk(k, 0);
    const sn = mailSnail(k, .3, .1, -PI / 2 + .5, { s: 1.6 });
    const lt = lettuce(); lt.position.set(.3, 0, .1); k.add(lt);
    const rosa = k.person('rosa', { x: -.75, z: .25, face: 1.1 });
    const nm = label(k, 'SIR SLOWLY', '#3f7be0', .25, 1.75, -.3, .14);
    const gr = label(k, "YOU'RE DOING GREAT!", PINK, .2, 1.75, -.3, .09);
    const tL = k.at('lettuce'), tG = k.at('tell him');
    const crown = group(k.world); for (let i = 0; i < 4; i++) box(.05, .08, .05, '#ffd23f', { parent: crown, x: Math.cos(i * PI / 2) * .08, z: Math.sin(i * PI / 2) * .08, y: .04, r: 0, m: { emissive: '#ffd23f', ei: .4 } }); crown.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.9, 1.0, 3.4], look: [-.2, .8, 0], fov: 56 }, { t: 1, pos: [.8, 1.0, 3.0], look: [-.2, .8, 0], fov: 56 }]);
    return t => {
      sn.anim(k.T); pop(nm, t, .2, tG); pop(gr, t, tG);
      lt.visible = t > tL; lt.position.set(-.22, 0, .42);
      crown.position.set(.3, .78, .1);
      rosa.set(k.T, merge(t > tG ? pose.cheer(k.T) : t > tL ? { armL: { fwd: .9, out: .1 } } : {}, { torso: { lean: t > tG ? 0 : .2 }, head: { pitch: .3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 7. Yesterday, he moved one whole sidewalk square.
  S.shot('Yesterday, he', k => {
    town(k, AFTER);
    street(k, { n: 4, z: -6.5, spacing: 7.5, seed: 187 });
    const sq = sidewalk(k, 0);
    const sn = mailSnail(k, .55, 0, -PI / 2);
    const rosa = k.person('rosa', { x: -.95, z: .25, face: .6 });
    const tO = k.at('one whole');
    const lb = label(k, '1 SQUARE!', '#2bb673', -.3, 1.8, -.3, .18);
    const hl = box(1.14, .045, 1.6, '#ffd23f', { x: 0, y: .025, z: 0, r: 0, m: { emissive: '#ffd23f', ei: .3, opacity: .7 } }); hl.userData.fx = true; k.add(hl);
    const conf = burst({ n: 40, colors: ['#ffd23f', '#e85d9a', '#3fb6e8'], speed: 2.6, gravity: 4, life: 1.6, size: .06, seed: 4 }); conf.position.set(0, .6, 0); k.add(conf);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.1, 1.25, 3.9], look: [-.3, .75, 0], fov: 56 }, { t: 1, pos: [-.15, 1.25, 3.5], look: [-.3, .75, 0], fov: 56 }]);
    return t => {
      sn.anim(k.T); pop(lb, t, tO + .2); hl.visible = t > tO; conf.update(t - tO - .2); conf.visible = t > tO;
      sn.position.x = .55 - clamp(t / k.dur) * .1;
      rosa.set(k.T, merge(t > tO ? pose.cheer(k.T) : {}, { head: { pitch: .25, yaw: .3 }, face: { mouth: 'grin', eyes: t > tO ? 'happy' : 'open', brows: 'up' } }));
    };
  });

  // 8. So yesterday, I picked up Sir Slowly, very gently, and I carried him all the way to Tom's house.
  S.shot('So yesterday', k => {
    town(k, AFTER, { roadZ: 3.4 });
    street(k, { n: 6, z: -6.5, spacing: 7.5, seed: 188 });
    sidewalk(k, .2, 30);
    const tom = house({ wall: '#c8e6c9', roof: '#5fd068' }); tom.position.set(9.5, 0, -3.2); k.add(tom, { col: 'tomhouse' });
    const rosa = k.person('rosa', { x: -2.4, z: .2, face: PI / 2 });
    const sn = mailSnail(k, 0, 0, 0, { fx: true, s: 1.0 });
    const tP = k.at('picked up'), tC = k.at('carried');
    const carry = { armL: { fwd: 1.45, out: .02, twist: .2 }, armR: { fwd: 1.45, out: .02, twist: -.2 } };
    const v = new THREE.Vector3(), v2 = new THREE.Vector3();
    k.camFunc(t => { const x = rosa.root.position.x; return { pos: [x - .4, 1.4, 3.6], look: [x + .5, 1.0, 0], fov: 58 }; });
    k.shadow(2, 0, 0, 16);
    return t => {
      const walking = t > tC - .4;
      const x = -2.4 + Math.max(0, t - (tC - .4)) * 1.4;
      rosa.root.position.x = x;
      const lift = span(t, tP, tP + .6, ease.inOut);
      rosa.set(k.T, merge(walking ? pose.walk(k.T * 5, .2) : {}, lift > 0 ? carry : {}, { torso: { lean: lift > 0 && lift < 1 ? .2 : 0 }, head: { pitch: .3 }, face: { mouth: 'smile', eyes: 'happy', brows: 'up' } }));
      rosa.root.updateMatrixWorld(true);
      rosa.arms[0].userData.hold.getWorldPosition(v); rosa.arms[1].userData.hold.getWorldPosition(v2); v.add(v2).multiplyScalar(.5);
      const ground0 = new THREE.Vector3(-1.75, 0, .2);
      sn.position.lerpVectors(ground0, v.add(new THREE.Vector3(0, .02, 0)), lift);
      sn.rotation.y = PI / 2; sn.anim(k.T);
    };
  });

  // 9. Tom read the letter and smiled.
  S.shot('Tom read', k => {
    town(k, AFTER, { roadZ: 3.6 });
    const tom = house({ wall: '#c8e6c9', roof: '#5fd068' }); tom.position.set(.4, 0, -4.6); k.add(tom, { col: 'tomhouse' });
    sidewalk(k, .4);
    const tm = k.person('tom', { x: .8, z: -1.2, face: -.3 });
    const rosa = k.person('rosa', { x: -.8, z: -.1, face: .9 });
    const env = envelope(); const hold = (() => { k.add(env); env.traverse(m => m.userData.fx = true); const v = new THREE.Vector3(); return () => { tm.root.updateMatrixWorld(true); tm.arms[1].userData.hold.getWorldPosition(v); env.position.copy(v); env.rotation.y = tm.root.rotation.y; }; })();
    const sn = mailSnail(k, -1.1, 1.0, .6);
    const tS = k.at('smiled');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.3, 1.35, 3.6], look: [.1, 1.05, -.6], fov: 58 }, { t: 1, pos: [-.2, 1.3, 3.2], look: [.1, 1.05, -.6], fov: 58 }]);
    return t => {
      sn.anim(k.T);
      tm.set(k.T, merge({ armR: { fwd: 1.3, out: .05 } }, { head: { pitch: .3 }, face: t > tS ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'flat', eyes: 'open' } }));
      hold();
      rosa.set(k.T, { armL: { fwd: .3 }, armR: { fwd: .3 }, head: { yaw: .1 }, face: { mouth: t > tS ? 'grin' : 'flat', eyes: t > tS ? 'happy' : 'open', brows: 'up' } });
    };
  });

  // 10. Then he gave me a letter too. It said, sorry I lost your kite.
  S.shot('letter too', k => {
    town(k, AFTER, { roadZ: 3.6 });
    const tom = house({ wall: '#c8e6c9', roof: '#5fd068' }); tom.position.set(.4, 0, -4.6); k.add(tom, { col: 'tomhouse' });
    sidewalk(k, .4);
    const tm = k.person('tom', { x: .75, z: -.9, face: -.9 });
    const rosa = k.person('rosa', { x: -.65, z: -.2, face: 1.0 });
    const env = envelope('#fff4b0'); k.add(env); env.traverse(m => m.userData.fx = true);
    const s1 = label(k, 'SORRY I LOST', '#2bb673', 0, 2.3, -.8, .18), s2 = label(k, 'YOUR KITE', '#2bb673', 0, 2.06, -.8, .18);
    const tS = k.at('sorry I lost');
    const v = new THREE.Vector3();
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.1, 1.35, 3.4], look: [0, 1.15, -.5], fov: 58 }, { t: 1, pos: [.1, 1.3, 3.0], look: [0, 1.15, -.5], fov: 58 }]);
    return t => {
      pop(s1, t, tS); pop(s2, t, tS);
      const give = span(t, 0, .9, ease.inOut);
      tm.set(k.T, merge({ armR: { fwd: 1.0 + give * .4, out: .05 } }, { face: { mouth: 'smile', eyes: 'happy', brows: 'up' } }));
      rosa.set(k.T, merge(give >= 1 ? { armR: { fwd: 1.35, out: .05 } } : {}, { head: { pitch: .2 }, face: { mouth: t > tS ? 'o' : 'smile', eyes: t > tS ? 'wide' : 'open', brows: 'up' } }));
      const p = give >= 1 ? rosa : tm; p.root.updateMatrixWorld(true); p.arms[1].userData.hold.getWorldPosition(v);
      env.position.copy(v); env.rotation.y = p.root.rotation.y;
    };
  });

  // 11. Turns out, his snail was stuck on the sidewalk too.
  S.shot('Turns out', k => {
    town(k, AFTER, { roadZ: 3.6 });
    street(k, { n: 4, z: -7, spacing: 7.5, seed: 191 });
    sidewalk(k, .4);
    const s1 = mailSnail(k, -.45, .5, PI / 2, { name: 'snail1' });
    const s2 = mailSnail(k, .45, .5, -PI / 2, { name: 'snail2', shell: '#5fa8d3' });
    const rosa = k.person('rosa', { x: -1.2, z: -.5, face: .7 });
    const tm = k.person('tom', { x: 1.2, z: -.6, face: -.7 });
    const heart = label(k, '\u2665', '#e85d9a', 0, 1.2, .5, .3);
    const tS = k.at('stuck');
    const lb = label(k, 'STUCK TOO', '#ff8a3d', 0, 2.5, -.4, .22);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [0, 1.45, 4.8], look: [0, .9, -.2], fov: 60 }, { t: 1, pos: [0, 1.4, 4.3], look: [0, .9, -.2], fov: 60 }]);
    return t => {
      s1.anim(k.T); s2.anim(k.T + 1); pop(lb, t, tS); heart.visible = false;
      rosa.set(k.T, merge(t > tS ? pose.cheer(k.T) : {}, { head: { pitch: .2, yaw: .3 }, face: { mouth: 'grin', eyes: 'happy' } }));
      tm.set(k.T, merge(t > tS ? pose.cheer(k.T + .5) : {}, { head: { pitch: .2, yaw: -.3 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'But I had', mood: 'sad' }, { at: 'His name', mood: 'sweet' }, { at: 'So yesterday', mood: 'adventure' }, { at: 'Tom read', mood: 'warm' }, { at: 'Turns out', mood: 'comedy' }]);
  S.sfx('chime', 'by snail', { gain: .4 }); S.sfx('ding', 'three weeks', { gain: .4 }); S.sfx('pop', 'next birthday', { gain: .4 });
  S.sfx('paper', 'wrote a letter', { gain: .5 }); S.sfx('aww', 'two months', { gain: .4 }); S.sfx('chime2', 'Sir Slowly', { gain: .4 });
  S.sfx('tada', 'sidewalk square', { gain: .5 }); S.sfx('step', 'carried him', { gain: .4 }); S.sfx('paper', 'read the letter', { gain: .5 });
  S.sfx('gasp', 'sorry I lost', { gain: .4 }); S.sfx('ding', 'stuck', { gain: .5 });
}
