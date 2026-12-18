// 12 The Sleepy Moon — the moon sleeps on the park hill every night. One morning it won't go up, and Ada sings it the duck song.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, text3D, sign,
    glow, burst, zzz, pointLight, townsperson, collider, rng, tree, bush, streetlight } = L;

  const NIGHT = { top: '#0a0f33', mid: '#24307a', bot: '#3b2f6a', stars: 1, sun: { color: '#b9c6ff', i: .9, dir: [-.4, 1, .7] }, hemi: { sky: '#7f8ce0', ground: '#2b2a52', i: .95 }, fog: ['#24307a', 30, 130], exposure: 1.35, fill: .35 };
  const DAWN = { top: '#4a5bb5', mid: '#f29bb0', bot: '#ffd59a', sun: { color: '#ffc8a0', i: 1.9, dir: [.8, .45, .5] }, hemi: { sky: '#ffe0ea', ground: '#6a5a7a', i: 1.05 }, fog: ['#e8a0b8', 30, 140], exposure: 1.1 };
  const DAY = { top: '#4fb4ff', mid: '#c8ecff', bot: '#fff6dc', sun: { color: '#fff4dc', i: 2.5, dir: [.3, 1, .5] }, hemi: { sky: '#ffffff', ground: '#a8c890', i: 1.1 }, fog: ['#d6efff', 35, 170] };
  S.palette = NIGHT;

  const ADA = S.cast('ada', { age: 'kid', girl: true, skin: '#8d5a3c', hair: { style: 'curly', color: '#1b1b22' }, top: { type: 'stars', color: '#3b4cc0' }, pants: '#3b4cc0', shoes: '#ffe58a', speaker: 'ada' });
  const MAYOR = S.cast('mayor', { age: 'adult', skin: '#f0c8a0', hair: { style: 'balding', color: '#8a8a8a', mustache: true }, hat: 'tophat', hatColor: '#222', top: { type: 'suit', color: '#2f2f3a' }, pants: '#2f2f3a', shoes: '#111' });
  const FIRE = (n, skin) => ({ name: n, age: 'adult', skin, hair: { style: 'short', color: '#3a2a1a' }, hat: 'helmet', hatColor: '#e53935', top: { type: 'jacket', color: '#e53935', shirt: '#ffd23f' }, pants: '#2f2f3a', shoes: '#111' });
  const MOONC = '#fff1b0';
  const HILL = .6;

  // ---------- helpers ----------
  // the moon: a big round-ish glowing block with a sleepy face (faces +z)
  const moon = (k, x, y, z, o = {}) => {
    const R = o.r ?? 1.3, g = group(k.world, x, y, z);
    const body = block(R * 2, R * 2, R * 2, MOONC, { parent: g, r: R * .55, m: { emissive: '#ffe58a', ei: .55, rough: .8 } });
    const rr = rng(3);
    for (let i = 0; i < 5; i++) { const a = rr.range(-1, 1), b = rr.range(.3, 1.7), c = rr.range(.16, .32) * R; const cr = box(c, c, .04, '#f2dc8a', { parent: g, x: a * R * .7, y: b * R, z: R + .005, r: .02, cast: false }); cr.userData.fx = true; if (Math.abs(a) < .55 && b > .75 && b < 1.35) cr.visible = false; }
    const face = group(g, 0, R, R + .02);
    const eyes = [-1, 1].map(sx => box(.34 * R, .07 * R, .04, '#6b5a2a', { parent: face, x: sx * .32 * R, y: .15 * R, r: .01, cast: false }));
    const open = [-1, 1].map(sx => box(.18 * R, .22 * R, .04, '#3a2f18', { parent: face, x: sx * .32 * R, y: .15 * R, r: .02, cast: false }));
    const mouth = box(.22 * R, .08 * R, .04, '#6b5a2a', { parent: face, y: -.22 * R, r: .01, cast: false });
    const cheeks = [-1, 1].map(sx => box(.16 * R, .08 * R, .03, '#ffb3a0', { parent: face, x: sx * .55 * R, y: -.08 * R, r: .01, cast: false }));
    face.traverse(m => m.userData.fx = true);
    body.userData.fx = false; collider(body, 'moon', true);
    const gl = glow('#ffe58a', R * 6, .45); gl.position.set(0, R, -.2); g.add(gl);
    const z3 = zzz('#ffe58a'); z3.position.set(R * .7, R * 1.8, R * .4); g.add(z3);
    const light = pointLight('#ffe9a8', 3, 14); light.position.set(0, R, R + 1.5); g.add(light);
    g.R = R; g.face = face;
    // state: sleep (0..1 snore), awake, sad, wink
    g.mood = (T, m) => {
      const awake = m !== 'sleep';
      eyes.forEach((e, i) => { e.visible = !awake || (m === 'wink' && i === 1); });
      open.forEach((e, i) => { e.visible = awake && !(m === 'wink' && i === 1); e.scale.y = m === 'sad' ? .7 : 1; });
      if (m === 'sleep') { const s = .5 + .5 * Math.sin(T * 2.2); g.scale.set(1 + s * .025, 1 + s * .035, 1 + s * .025); mouth.scale.set(.8 + s * .4, 1 + s * 1.5, 1); }
      else { g.scale.setScalar(1); mouth.scale.set(m === 'happy' || m === 'wink' ? 1.6 : 1, m === 'sad' ? 1 : 1.6, 1); mouth.position.y = (m === 'sad' ? -.28 : -.22) * R; }
      z3.visible = m === 'sleep'; z3.update(T);
    };
    g.talk = (on, T) => { if (on) mouth.scale.y = 1 + Math.abs(Math.sin(T * 14)) * 2.5; };
    g.lip = T => { const a = S.data.env.speakers.moon; const v = a ? (a[Math.floor(T * S.data.env.fps)] || 0) : 0; mouth.scale.y = 1 + v * 4; };
    return g;
  };
  const park = (k, P, o = {}) => {
    k.palette(P);
    if (P === NIGHT) k.backdropOpts = { r0: 30 }; else k.backdropOpts = { r0: 30 };
    ground(k, P === NIGHT ? '#3f7a52' : '#7cc95e', { tile: 3 });
    // the big hill: a wide flat-topped mound
    k.add(block(18, HILL, 8, P === NIGHT ? '#4f8f5e' : '#8fd46e', { z: o.hz ?? -6, r: .25 }), { col: 'hill' });
    if (o.trees !== false) [[-7.5, -8.5], [7.5, -8], [-8.5, 1.5], [8.5, 2]].forEach(([x, z], i) => { const t = tree({ h: 3.2, seed: 40 + i, leaf: P === NIGHT ? '#2f6a48' : '#4caf50' }); t.position.set(x, z < -6 ? HILL : 0, z); if (z < -6) t.position.y = HILL; k.add(t, { col: 'ptree' + i }); });
  };
  const slide = (k, x, z, face = 0) => {
    const g = group(k.world, x, HILL, z); g.rotation.y = face;
    const C = '#ff6b4a', C2 = '#ffd23f';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.12, 2.2, .12, C2, { parent: g, x: sx * .5, z: sz * .5 });
    block(1.2, .12, 1.2, C, { parent: g, y: 2.0 });
    for (const sx of [-1, 1]) block(.08, .5, 1.2, C2, { parent: g, x: sx * .56, y: 2.12 });
    const ch = block(.8, .08, 2.6, C, { parent: g, y: 0, r: .02 }); ch.position.set(0, 1.05, 1.65); ch.rotation.x = .7;
    for (let i = 0; i < 6; i++) block(.9, .06, .1, C2, { parent: g, y: .3 + i * .32, z: -.62 });
    g.traverse(m => { if (m.isMesh) collider(m, 'slide', false); });
    return g;
  };
  const note = (k, c = '#ffe58a') => { const g = group(); box(.14, .1, .08, c, { parent: g, r: .03, m: { emissive: c, ei: .8 } }); box(.03, .3, .03, c, { parent: g, x: .06, y: .15, r: 0, m: { emissive: c, ei: .8 } }); box(.1, .04, .03, c, { parent: g, x: .1, y: .29, r: 0, m: { emissive: c, ei: .8 } }); g.traverse(m => { m.userData.fx = true; m.castShadow = false; }); k.add(g); return g; };
  const notes = (k, n = 6) => { const ns = Array.from({ length: n }, (_, i) => note(k, i % 2 ? '#ffe58a' : '#ffffff')); return (T, x, y, z, on = true) => ns.forEach((m, i) => { const u = (T * .45 + i / n) % 1; m.visible = on && u < .9; m.position.set(x + Math.sin(u * 6 + i) * .25 + u * .6, y + u * 1.6, z + u * .3); m.rotation.z = Math.sin(T * 3 + i) * .3; }); };
  const label = (k, str, c, x, y, z, s = .5) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const sunDisc = (k, y = 4) => { const g = glow('#ffd27a', 10, .7); g.position.set(14, y, -34); k.add(g); return g; };
  const hum = (p, T, on) => ({ face: on ? { mouth: (T * 4 % 1) < .5 ? 'o' : 'smile', eyes: 'closed' } : {} });

  // ================= SHOTS =================

  // 0. In my town, the moon comes down every night to sleep in the park.
  S.shot('In my town', k => {
    park(k, NIGHT);
    const m = moon(k, 0, 10, -5);
    const ada = k.person('ada', { x: .6, z: 3.2, face: -.3 });
    const lamp = streetlight({ lit: 1 }); if (lamp) { lamp.position.set(-1.8, 0, 2.6); k.add(lamp, { col: 'lamp' }); }
    const tS = k.at('sleep');
    k.shadow(0, 0, 0, 12);
    k.cam([{ t: 0, pos: [1.2, 1.1, 6.4], look: [0, 3.2, -3], fov: 58 }, { t: 1, pos: [1.0, 1.2, 6.0], look: [0, 2.2, -3], fov: 58 }]);
    return t => {
      const u = ease.inOut(clamp(t / (tS + .4)));
      m.position.y = lerp(9, 3.5, u); m.mood(k.T, 'sleep');
      ada.set(k.T, merge({ head: { pitch: -.35 + u * .2, yaw: -.25 } }, { face: { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 1. Around midnight, it floats down onto the big hill, and it snores. Softly. Like a cat.
  S.shot('Around midnight', k => {
    park(k, NIGHT);
    const m = moon(k, 0, HILL, -5);
    const ada = k.person('ada', { x: .55, z: 2.6, face: -.5 });
    const tH = k.at('big hill'), tC = k.at('Like a cat');
    const clock = label(k, '12:00', '#ffe58a', -1.3, 3.6, -4, .4);
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [.4, 1.6, 6.6], look: [0, 2.2, -4], fov: 56 }, { t: 1, pos: [.6, 1.3, 5.4], look: [.2, 1.6, -4], fov: 54 }]);
    return t => {
      const u = ease.out(clamp(t / (tH + .3)));
      m.position.y = lerp(3.5, HILL, u); m.mood(k.T, 'sleep');
      pop(clock, t, .1); clock.visible = t > .1 && t < tH + 1;
      ada.set(k.T, merge(t > tC ? { armL: { fwd: 1.7, out: .1 } } : {}, { head: { yaw: -.3, pitch: -.1 }, face: t > tC ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'smile' } }));
    };
  });

  // 2. Everybody tiptoes past. And at sunrise, it floats back up.
  S.shot('Everybody tiptoes', k => {
    park(k, DAWN);
    sunDisc(k, 2);
    const m = moon(k, -1.0, HILL, -5.5);
    const folk = [0, 1, 2].map(i => k.person(townsperson(1201 + i, { age: i === 1 ? 'kid' : 'adult' }), { x: 0, z: 0, face: PI / 2 }));
    const ada = k.person('ada', { x: 1.0, z: 2.8, face: -.5 });
    const tR = k.at('sunrise'), tU = k.at('floats back');
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [1.2, 1.4, 6.6], look: [0, 1.6, -3], fov: 56 }, { t: 1, pos: [1.0, 1.5, 6.6], look: [-.4, 2.8, -4], fov: 58 }]);
    return t => {
      const u = ease.inOut(span(t, tU - .2, k.dur));
      m.position.y = HILL + u * 4; m.mood(k.T, 'sleep');
      folk.forEach((p, i) => { const x = -4.5 + i * 1.3 + t * .55; p.root.position.set(x, 0, .6 - i * .25); p.set(k.T, merge(pose.walk(k.T * 3 + i, .25), { armL: { fwd: .6, out: .4 }, armR: { fwd: .6, out: .4 }, torso: { lean: .12 }, legL: { fwd: .25 * Math.sin(k.T * 3 + i) }, y: Math.max(0, Math.sin(k.T * 3 + i)) * .04, face: { mouth: 'o', eyes: 'wide', brows: 'up' } })); });
      ada.set(k.T, merge({ armR: { fwd: 2.5, out: .15 } }, { head: { yaw: -.4, pitch: t > tU ? -.3 : 0 }, face: { mouth: 'smile', eyes: t > tR ? 'happy' : 'open' } }));
    };
  });

  // 3. Except one morning, it didn't. The sun came up,
  S.shot('Except one', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -1.0, HILL, -5.5);
    const ada = k.person('ada', { x: .9, z: 2.0, face: -.3 });
    const tD = k.at("didn't");
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [1.6, 1.4, 6.6], look: [-.2, 1.6, -3], fov: 54 }, { t: 1, pos: [1.4, 1.3, 5.9], look: [-.2, 1.5, -3], fov: 52 }]);
    return t => {
      m.mood(k.T, 'sleep');
      ada.set(k.T, merge(t > tD ? pose.shrug() : {}, { head: { yaw: -.3 }, face: t > tD ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 4. and the moon just lay there, hiding behind the slide.
  S.shot('and the moon just', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const sl = slide(k, .2, -2.6, 0);
    const m = moon(k, -.1, HILL, -5.3);
    const ada = k.person('ada', { x: .95, z: 1.8, face: -.5 });
    const tB = k.at('behind');
    k.shadow(0, 0, -2, 10);
    k.cam([{ t: 0, pos: [.9, 1.4, 5.6], look: [0, 1.9, -3], fov: 54 }, { t: 1, pos: [.8, 1.3, 4.8], look: [0, 1.9, -3], fov: 54 }]);
    return t => {
      const pk = span(t, tB - .3, tB + .4);
      m.position.x = -.1 - pk * 1.5;
      m.mood(k.T, t > tB - .3 ? 'sad' : 'sleep');
      ada.set(k.T, merge(pose.point('R', .3), { head: { yaw: -.3, pitch: -.1 }, face: { mouth: 'o', brows: 'up' } }));
    };
  });

  // 5. The mayor tried a ladder. The firemen tried a rope. Nothing worked.
  S.shot('The mayor', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -.4, HILL, -5.4);
    // ladder leaning on the moon's left side
    const lad = group(k.world, -2.75, HILL, -5.0); for (const sx of [-1, 1]) block(.08, 2.6, .08, '#b0763a', { parent: lad, x: sx * .25 }); for (let i = 0; i < 6; i++) box(.5, .05, .05, '#b0763a', { parent: lad, y: .3 + i * .42, r: 0 }); lad.rotation.z = -.28; lad.traverse(mm => { if (mm.isMesh) collider(mm, 'ladder', false); });
    const mayor = k.person('mayor', { x: -3.45, z: -4.3, face: .9, floor: HILL });
    const f1 = k.person(FIRE('f1', '#c98d63'), { x: 2.6, z: -3.4, face: -1.9, floor: HILL });
    const f2 = k.person(FIRE('f2', '#f0c8a0'), { x: 3.5, z: -3.0, face: -1.9, floor: HILL });
    const rope = box(.04, .04, 1, '#e8d8a0', { r: 0, cast: false }); rope.userData.fx = true; k.add(rope);
    const ada = k.person('ada', { x: -.4, z: 1.6, face: .05 });
    const tR = k.at('firemen'), tN = k.at('Nothing worked');
    k.shadow(0, 0, -2, 12);
    k.cam([{ t: 0, pos: [-1.2, 1.6, 5.4], look: [-1.2, 1.8, -4], fov: 56 }, { t: (tR - .1) / k.dur, pos: [-.4, 1.6, 5.6], look: [-.4, 1.8, -4], fov: 58 }, { t: 1, pos: [.6, 1.6, 5.8], look: [.6, 1.8, -4], fov: 58 }]);
    const a = new THREE.Vector3(), b = new THREE.Vector3(.85, HILL + 1.3, -5.1);
    return t => {
      m.mood(k.T, 'sad');
      mayor.set(k.T, merge({ armL: { fwd: 1.6 + Math.sin(k.T * 6) * .1 }, armR: { fwd: 1.6 - Math.sin(k.T * 6) * .1 } }, { face: t > tN ? { mouth: 'frown', brows: 'sad' } : { mouth: 'flat', brows: 'focus' } }));
      const pull = Math.sin(k.T * 5) * .05;
      [f1, f2].forEach((p, i) => p.set(k.T, merge({ armL: { fwd: 1.4 }, armR: { fwd: 1.4 }, torso: { lean: -.15 + pull } }, { face: { mouth: 'scream', eyes: 'squint', brows: 'focus' } })));
      rope.visible = t > tR - .2;
      f2.root.updateMatrixWorld(true); f2.arms[0].userData.hold.getWorldPosition(a);
      const d = b.clone().sub(a); rope.position.copy(a).add(b).multiplyScalar(.5); rope.scale.z = d.length(); rope.lookAt(b);
      ada.set(k.T, merge(t > tN ? pose.shrug() : {}, { head: { yaw: t < tR ? -.4 : .4 }, face: { mouth: t > tN ? 'frown' : 'o', brows: 'sad' } }));
    };
  });

  // 6. So I walked up the hill and asked it what was wrong. It whispered,
  S.shot('So I walked', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -.6, HILL, -5.4);
    const ada = k.person('ada', { x: 2.6, z: -3.4, face: -1.87, floor: HILL });
    const tA = k.at('asked'), tW = k.at('whispered');
    k.shadow(0, -0, -3, 10);
    k.cam([{ t: 0, pos: [1.4, 1.6, 1.8], look: [1.3, 1.5, -4.4], fov: 58 }, { t: 1, pos: [1.2, 1.6, 1.4], look: [1.0, 1.5, -4.4], fov: 58 }]);
    return t => {
      const u = clamp(t / (tA - .1));
      ada.root.position.set(lerp(2.6, 1.5, u), HILL, lerp(-3.4, -3.75, u));
      ada.set(k.T, merge(u < 1 ? pose.walk(k.T * 7, .4) : {}, { head: { pitch: -.15, yaw: .1 }, face: { mouth: 'smile', brows: 'up' }, floor: HILL }));
      m.mood(k.T, t > tW ? 'sad' : 'sad');
      m.rotation.y = t > tA ? .25 * span(t, tA, tA + .6) : 0;
    };
  });

  // 7. "I had a bad dream. I don't want to go up alone."
  S.shot('I had a', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -.6, HILL, -5.4);
    m.rotation.y = .25;
    const ada = k.person('ada', { x: 1.35, z: -2.9, face: -.45, floor: HILL });
    k.shadow(0, 0, -4, 8);
    k.cam([{ t: 0, pos: [2.6, 1.6, .6], look: [.1, 1.7, -4.2], fov: 56 }, { t: 1, pos: [2.4, 1.6, .2], look: [.1, 1.7, -4.2], fov: 56 }]);
    return t => {
      m.mood(k.T, 'sad'); m.lip(k.T);
      ada.set(k.T, merge({ armL: { fwd: .2, out: .15 }, armR: { fwd: .2, out: .15 } }, { head: { pitch: -.2, yaw: -.7 }, face: { mouth: 'frown', brows: 'sad' }, floor: HILL }));
    };
  });

  // 8. So I did what my dad does for me. I sang it a song.
  S.shot('So I did', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -.6, HILL, -5.4); m.rotation.y = .25;
    const ada = k.person('ada', { x: 1.2, z: -2.7, face: -2.0, floor: HILL });
    const nt = notes(k);
    const tS = k.at('sang');
    k.shadow(0, 0, -4, 8);
    k.cam([{ t: 0, pos: [-.6, 1.6, -3.4], look: [1.2, 1.3, -2.7], fov: 70 }, { t: 1, pos: [-.5, 1.6, -3.5], look: [1.2, 1.35, -2.7], fov: 66 }]);
    return t => {
      m.mood(k.T, t > tS + .5 ? 'happy' : 'sad');
      nt(k.T, 1.0, HILL + 1.3, -2.9, t > tS);
      ada.set(k.T, merge(t > tS ? { armL: { out: .8, fwd: .6 }, armR: { out: .8, fwd: .6 } } : {}, { head: { pitch: -.15, roll: t > tS ? Math.sin(k.T * 3) * .12 : 0 }, face: t > tS ? hum(ada, k.T, true).face : { mouth: 'smile', eyes: 'happy' }, floor: HILL }));
    };
  });

  // 9. The one about the duck. And slowly, the moon started to rise,
  S.shot('The one about', k => {
    park(k, DAY);
    sunDisc(k, 9);
    const m = moon(k, -.6, HILL, -5.4); m.rotation.y = .25;
    const ada = k.person('ada', { x: 1.2, z: -2.7, face: -2.0, floor: HILL });
    const nt = notes(k);
    const tD = k.at('duck'), tR = k.at('started to rise');
    const duck = group(k.world, 1.3, HILL + 2.0, -2.4); block(.4, .3, .5, '#ffe14a', { parent: duck, r: .1, m: { emissive: '#ffe14a', ei: .4 } }); block(.24, .24, .24, '#ffe14a', { parent: duck, y: .28, z: .18, r: .08, m: { emissive: '#ffe14a', ei: .4 } }); box(.12, .06, .1, '#ff8a1f', { parent: duck, y: .38, z: .34, r: .02 }); duck.traverse(q => q.userData.fx = true);
    k.shadow(0, 0, -4, 10);
    k.cam([{ t: 0, pos: [3.2, 1.3, .6], look: [-.2, 1.9, -4.8], fov: 56 }, { t: 1, pos: [3.4, 1.1, 1.2], look: [-.3, 2.6, -4.8], fov: 58 }]);
    return t => {
      const u = ease.inOut(span(t, tR - .2, k.dur + 1.5));
      m.position.y = HILL + u * 2.2; m.mood(k.T, 'happy');
      nt(k.T, 1.0, HILL + 1.3, -2.9, true);
      pop(duck, t, tD - .1); duck.rotation.y = Math.sin(k.T * 4) * .4; duck.position.y = HILL + 2.0 + Math.sin(k.T * 5) * .08;
      ada.set(k.T, merge({ armL: { out: .8, fwd: .6 }, armR: { out: .8, fwd: .6 } }, { head: { pitch: -.15 - u * .3, roll: Math.sin(k.T * 3) * .12 }, face: hum(ada, k.T, true).face, floor: HILL }));
    };
  });

  // 10. all the way up, glowing like a night light. Now I'm the moon's official babysitter.
  S.shot('all the way', k => {
    park(k, NIGHT);
    const m = moon(k, -1.5, 6.5, -9);
    const ada = k.person('ada', { x: .5, z: 1.2, face: -.2 });
    const tB = k.at('babysitter');
    const badge = group(k.world, 0, 0, 0); block(.18, .18, .03, '#ffe58a', { parent: badge, r: .03, m: { emissive: '#ffe58a', ei: .9 } }); badge.traverse(q => q.userData.fx = true);
    const bs = label(k, 'BABYSITTER', '#ffe58a', .3, 2.75, .8, .26);
    const sp = burst({ n: 40, colors: ['#ffe58a', '#ffffff'], glow: true, speed: 1.6, gravity: .6, life: 1.4, size: .05, seed: 7 }); sp.position.set(.5, 1.4, 1.3); k.add(sp);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [1.2, .9, 4.6], look: [-.6, 3.6, -4], fov: 58 }, { t: (tB - .6) / k.dur, pos: [1.0, 1.0, 4.2], look: [0, 2.0, -2], fov: 56 }, { t: 1, pos: [.8, 1.1, 3.6], look: [.3, 1.4, .5], fov: 52 }]);
    const v = new THREE.Vector3();
    return t => {
      m.position.y = 6.5 + Math.sin(k.T * .8) * .1; m.mood(k.T, 'happy');
      pop(bs, t, tB); sp.update(t - tB);
      ada.root.updateMatrixWorld(true); ada.torso.localToWorld(v.set(.12, ada.d.torH * .7, ada.d.torD / 2 + .02)); badge.position.copy(v); badge.rotation.y = ada.root.rotation.y;
      ada.set(k.T, merge(t > tB ? pose.cheer(k.T) : {}, { head: { pitch: t < tB - .6 ? -.45 : 0, yaw: t < tB - .6 ? -.3 : 0 }, face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 11. Every night, I sing the duck song on the hill. And every night, the moon asks for one more.
  S.shot('Every night, I', k => {
    park(k, NIGHT);
    const m = moon(k, -.8, 3.2, -7.2);
    const ada = k.person('ada', { x: .6, z: -2.4, face: -.4, floor: HILL });
    const nt = notes(k);
    const tM = k.at('asks'), tO = k.at('one more');
    const om = label(k, 'ONE MORE?', '#ffe58a', -.8, 5.2, -6.8, .36);
    k.shadow(0, 0, -3, 10);
    k.cam([{ t: 0, pos: [1.6, 1.4, 1.6], look: [-.2, 2.2, -5], fov: 56 }, { t: 1, pos: [1.4, 1.3, 1.0], look: [-.2, 2.3, -5], fov: 56 }]);
    return t => {
      m.position.y = 3.2 + Math.sin(k.T * .9) * .1; m.mood(k.T, t > tM ? 'happy' : 'sleep');
      if (t > tM) m.talk(t < tO + .6, k.T);
      nt(k.T, .7, HILL + 1.3, -2.6, t < tM);
      pop(om, t, tO);
      ada.set(k.T, merge(t < tM ? { armL: { out: .8, fwd: .6 }, armR: { out: .8, fwd: .6 } } : pose.shrug(), { head: { pitch: -.2, yaw: -.25 }, face: t < tM ? hum(ada, k.T, true).face : { mouth: 'flat', brows: 'up' }, floor: HILL }));
    };
  });

  // 12. I'm starting to think there was never a bad dream.
  S.shot("I'm starting", k => {
    park(k, NIGHT);
    const m = moon(k, -1.2, 3.4, -7.4);
    const ada = k.person('ada', { x: .5, z: -2.6, face: .3, floor: HILL });
    const tN = k.at('never'), tD = k.at('bad dream');
    k.shadow(0, 0, -3, 10);
    k.cam([{ t: 0, pos: [1.0, 1.7, 1.0], look: [.1, 1.5, -3], fov: 50 }, { t: (tD + .2) / k.dur, pos: [.9, 1.75, .4], look: [.1, 1.6, -3], fov: 48 }, { t: 1, pos: [1.2, 1.6, 1.6], look: [-.4, 2.6, -4.5], fov: 56 }]);
    return t => {
      m.position.y = 3.4 + Math.sin(k.T * .9) * .1;
      m.mood(k.T, t > tD + .3 ? 'wink' : 'happy');
      ada.set(k.T, merge({ armL: { fwd: .9, out: .3 }, armR: { fwd: .9, out: .3 } }, { head: { yaw: t > tN ? -.6 : 0, pitch: -.1 }, face: { mouth: 'flat', eyes: 'squint', brows: 'down' }, floor: HILL }));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'dreamy' }, { at: 'Except one', mood: 'mystery' }, { at: 'So I walked', mood: 'sweet' }, { at: 'all the way', mood: 'magic' }, { at: 'Every night, I', mood: 'dreamy' }]);
  S.sfx('chime', 'sleep in the park', { gain: .5 }); S.sfx('snore', 'snores'); S.sfx('step', 'tiptoes', { gain: .3 });
  S.sfx('whoosh', 'floats back', { gain: .4 }); S.sfx('gasp', "didn't", { gain: .5 }); S.sfx('slide', 'behind', { gain: .4 });
  S.sfx('clunk', 'ladder', { gain: .5 }); S.sfx('swoosh', 'rope', { gain: .5 }); S.sfx('aww', 'Nothing worked', { gain: .4 });
  S.sfx('whisper', 'whispered', { gain: .5 }); S.sfx('chime2', 'the duck'); S.sfx('choir', 'started to rise', { gain: .4 });
  S.sfx('tada', 'babysitter', { gain: .5 }); S.sfx('ding', 'one more'); S.sfx('pop', 'never', { gain: .4 });
}
