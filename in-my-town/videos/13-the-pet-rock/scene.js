// 13 The Pet Rock — every kid gets a pet rock. Sami's rolls after him, fetches, grows, and turns out to be a baby mountain.
export default function (S, L) {
  const { THREE, box, block, group, ease, span, lerp, clamp, PI, pose, merge, ground, house, text3D, sign,
    glow, burst, townsperson, street, room, bed, fence, tree, collider, rng, rock } = L;

  const SUN = { top: '#4aa8ff', mid: '#c4e8ff', bot: '#fff1d6', sun: { color: '#fff1d6', i: 2.5, dir: [.4, 1, .5] }, hemi: { sky: '#ffffff', ground: '#c8b890', i: 1.1 }, fog: ['#dceeff', 35, 170] };
  const QUARRY = { top: '#5ab0f0', mid: '#d6ecff', bot: '#ffeccc', sun: { color: '#ffeed0', i: 2.6, dir: [-.4, 1, .4] }, hemi: { sky: '#fff6e8', ground: '#b8a070', i: 1.1 }, fog: ['#f0e4cc', 30, 150] };
  const ROOM = { top: '#bfe6ff', mid: '#eaf6ff', bot: '#ffffff', sun: { color: '#fff1dc', i: 1.8, dir: [.5, 1, .8] }, hemi: { sky: '#ffffff', ground: '#e8d8c0', i: 1.3 }, fog: ['#eaf6ff', 30, 120] };
  const WINTER = { top: '#5aa8f0', mid: '#d4ecff', bot: '#ffffff', sun: { color: '#ffffff', i: 2.4, dir: [.3, 1, .6] }, hemi: { sky: '#ffffff', ground: '#c8d8e8', i: 1.2 }, fog: ['#e4f0fb', 50, 220] };
  S.palette = SUN;

  const SAMI = S.cast('sami', { age: 'kid', skin: '#e0ac7e', hair: { style: 'spiky', color: '#3a2a1a' }, top: { type: 'tshirt', color: '#ff9f43' }, pants: '#2f4a6a', shoes: '#ffffff', speaker: 'sami' });
  const FRIEND = S.cast('friend', { age: 'kid', skin: '#f5cfae', hair: { style: 'bowl', color: '#e0b25a' }, top: { type: 'stripes', color: '#5fd068', stripe: '#ffffff' }, pants: '#3b3b46', shoes: '#ff6b4a' });
  const MOM = S.cast('mom', { age: 'adult', girl: true, skin: '#e0ac7e', hair: { style: 'long', color: '#3a2a1a' }, top: { type: 'sweater', color: '#7c5cff' }, pants: '#3b3b46', shoes: '#ffffff' });
  const MAYOR = S.cast('mayor', { age: 'adult', skin: '#c98d63', hair: { style: 'short', color: '#2b1d14', mustache: true }, hat: 'tophat', hatColor: '#222', top: { type: 'suit', color: '#3a4a6a' }, pants: '#3a4a6a', shoes: '#111' });
  const ROCKC = '#8f8a99', ORANGE = '#ff9f43';

  // ---------- helpers ----------
  // a pet rock with a little face. s = size (1 ≈ a big melon... it grows)
  let rid = 0;
  const pet = (k, x, z, s = .3, o = {}) => {
    const g = group(k.world, x, 0, z); g.rotation.y = o.face ?? 0;
    const body = block(1, .72, .9, o.color || ROCKC, { parent: g, r: .3, m: { rough: .95 } });
    const sp = block(.3, .12, .25, '#a39eae', { parent: g, x: -.2, y: .66, z: .1, r: .05 }); sp.userData.fx = true;
    const face = group(g, 0, .42, .45);
    const eyes = [-1, 1].map(sx => { const e = group(face, sx * .17, 0, 0); box(.17, .17, .04, '#ffffff', { parent: e, r: .03, cast: false }); box(.08, .09, .04, '#1b1b22', { parent: e, z: .02, y: -.02, r: .01, cast: false }); return e; });
    const mouth = box(.12, .04, .03, '#4a4555', { parent: face, y: -.15, r: .01, cast: false });
    face.traverse(m => m.userData.fx = true);
    if (!o.fx) collider(body, o.name || 'rock' + (rid++), !!o.dyn); else body.userData.fx = true;
    g.size = s0 => g.scale.setScalar(s0);
    g.size(s);
    g.blink = (T, ph = 0) => { const b = (T * .6 + ph) % 2.9 < .12; eyes.forEach(e => e.scale.y = b ? .15 : 1); };
    g.look = (dx) => eyes.forEach(e => e.children[1].position.x = dx * .04);
    g.happy = on => { mouth.scale.set(on ? 1.8 : 1, on ? 2.2 : 1, 1); };
    return g;
  };
  // a rope between two moving points (fx)
  const rope = (k, c = '#e53935') => { const m = box(.025, .025, 1, c, { r: 0, cast: false }); m.userData.fx = true; k.add(m); const d = new THREE.Vector3(); return (a, b) => { d.copy(b).sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.z = Math.max(.01, d.length()); m.lookAt(b); }; };
  const handPos = (p, v, side = 1) => { p.root.updateMatrixWorld(true); p.arms[side].userData.hold.getWorldPosition(v); return v; };
  const label = (k, str, c, x, y, z, s = .5) => { const t = text3D(str, s, c, { ei: .7 }); t.position.set(x, y, z); t.traverse(m => m.userData.fx = true); k.add(t); return t; };
  const pop = (o, t, t0) => { o.visible = t > t0; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); };
  const town = (k, P = SUN, o = {}) => {
    k.palette(P);
    if (o.bd) k.backdropOpts = o.bd;
    ground(k, o.color || '#a8d86e', { tile: 3 });
    if (o.street !== false) street(k, { n: o.n ?? 4, z: o.z ?? -9, spacing: 7.5, seed: o.seed ?? 61 });
  };
  // the baby mountain: stepped tiers with the rock's face on the front. Base at z, front face toward +z.
  const mountain = (k, x, z, o = {}) => {
    const g = group(k.world, x, 0, z);
    const tiers = o.tiers ?? 5, W0 = o.w ?? 26, H = o.th ?? 2.6;
    const ts = [];
    for (let i = 0; i < tiers; i++) {
      const w = W0 * (1 - i / (tiers + .6)), snow = o.snow && i >= tiers - 2;
      const t = block(w, H, w * .8, snow ? '#f4f8fc' : (i % 2 ? '#8f8a99' : '#9a95a6'), { parent: g, y: i * H, r: .4, m: { rough: .95 } });
      collider(t, 'mtn', false); ts.push(t);
      if (o.snow && i === tiers - 3) { const cap = block(w + .1, .25, w * .8 + .1, '#f4f8fc', { parent: g, y: (i + 1) * H - .25, r: .1 }); cap.userData.fx = true; }
    }
    const face = group(g, 0, H * 1.6, W0 * .4 + .05);
    const eyes = [-1, 1].map(sx => { const e = group(face, sx * W0 * .14, 0, 0); box(W0 * .1, W0 * .1, .2, '#ffffff', { parent: e, r: .2, cast: false }); box(W0 * .045, W0 * .05, .2, '#1b1b22', { parent: e, z: .08, y: -W0 * .012, r: .1, cast: false }); return e; });
    const mouth = box(W0 * .1, W0 * .03, .15, '#4a4555', { parent: face, y: -W0 * .08, r: .05, cast: false });
    face.traverse(m => m.userData.fx = true);
    g.ts = ts; g.H = H; g.W0 = W0;
    g.blink = T => { const b = (T * .5) % 3.1 < .14; eyes.forEach(e => e.scale.y = b ? .15 : 1); };
    g.happy = on => mouth.scale.set(on ? 1.6 : 1, on ? 2.4 : 1, 1);
    return g;
  };
  const skis = (k, p) => { const g = group(); for (const sx of [-1, 1]) box(.09, .03, .9, ORANGE, { parent: g, x: sx * .12, r: .01 }); g.traverse(m => m.userData.fx = true); k.add(g); return () => { g.position.set(p.root.position.x, p.root.position.y + .015, p.root.position.z); g.rotation.y = p.root.rotation.y; }; };

  // ================= SHOTS =================

  // 0. In my town, every kid gets a pet rock. On your seventh birthday, you pick one at the quarry.
  S.shot('In my town', k => {
    town(k);
    const sami = k.person('sami', { x: .4, z: 1.2, face: -.2 });
    const r0 = pet(k, -.35, 1.7, .3, { name: 'myrock', dyn: true });
    const kids = [[-2.2, -1.2], [2.4, -1.6], [-.6, -2.8]].map(([x, z], i) => { const p = k.person(townsperson(1301 + i, { age: 'kid' }), { x, z, face: .4 - i * .4 }); const r = pet(k, x + .7, z + .3, .26 + i * .03, { name: 'krock' + i }); return [p, r]; });
    const ropes = kids.map(() => rope(k, '#ffd23f'));
    const myRope = rope(k);
    const tB = k.at('seventh'), tQ = k.at('quarry');
    const seven = label(k, '7', ORANGE, 1.4, 2.4, .6, .7);
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [.4, 1.3, 4.6], look: [0, 1.0, -.4], fov: 50 }, { t: 1, pos: [.6, 1.5, 5.6], look: [0, 1.0, -.8], fov: 54 }]);
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    return t => {
      sami.set(k.T, merge({ armR: { fwd: .5, out: .1 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
      r0.blink(k.T); handPos(sami, a); myRope(a, b.set(r0.position.x, .12, r0.position.z + .1));
      kids.forEach(([p, r], i) => { p.set(k.T, merge({ armL: { fwd: .5, out: .1 } }, { face: { mouth: 'smile' } })); r.blink(k.T, i); handPos(p, a, 0); ropes[i](a, b.set(r.position.x, .1, r.position.z + .1)); });
      pop(seven, t, tB); seven.visible = t > tB && t < tQ + .3; seven.rotation.y = Math.sin(k.T * 2) * .3;
    };
  });

  // 1. That's it. That's the pet. They don't bark. They don't fetch. They just sit there.
  S.shot("That's it", k => {
    k.palette(QUARRY);
    k.backdropOpts = { r0: 30 };
    ground(k, '#d8c49a', { tile: 3 });
    [[-4, -5, 2.2], [3.6, -6, 2.8], [-1, -8, 3.2], [5.5, -2, 1.6], [-5.5, -1.5, 1.4]].forEach(([x, z, s], i) => { const r = rock(s, i % 2 ? '#9a95a6' : '#a8a2b4'); r.position.set(x, 0, z); k.add(r, { col: 'boulder' + i }); });
    const sami = k.person('sami', { x: .5, z: .6, face: -.35 });
    const r0 = pet(k, -.5, .2, .3, { face: .4, name: 'myrock' });
    const tB = k.at("don't bark"), tF = k.at("don't fetch"), tS = k.at('just sit');
    const stick = group(k.world, -.05, .03, .55); box(.5, .04, .04, '#8a5a3b', { parent: stick, r: 0 }); stick.rotation.y = .5; stick.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [.4, 1.4, 4.8], look: [0, .75, 0], fov: 50 }, { t: 1, pos: [.2, 1.25, 4.2], look: [-.1, .7, .1], fov: 50 }]);
    return t => {
      r0.blink(k.T);
      stick.visible = t > tF - .2;
      const pt = t > tB - .2 && t < tS;
      sami.set(k.T, merge(t > tS ? pose.shrug() : pt ? pose.point('R', -.5) : { armL: { fwd: .3 }, armR: { fwd: .3 } }, { head: { pitch: .25, yaw: -.4 }, face: t > tS ? { mouth: 'flat', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 2. My best friend's rock is named Steve. Steve has never done anything.
  S.shot("My best friend's", k => {
    town(k, SUN, { seed: 62 });
    const fr = k.person('friend', { x: -.9, z: .3, face: .35 });
    const steve = pet(k, -.25, 1.0, .32, { name: 'steve', color: '#7d7a88' });
    const pillow = block(.6, .1, .5, '#ff6b9a', { x: -.25, z: 1.0, r: .04 }); k.add(pillow, { col: 'pillow' }); steve.position.y = .1;
    const sami = k.person('sami', { x: .75, z: .5, face: -.4 });
    const nm = label(k, 'STEVE', '#7d7a88', -.25, .75, 1.3, .16);
    const tN = k.at('Steve'), tD = k.at('never done');
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [0, 1.35, 4.8], look: [-.05, .8, .3], fov: 54 }, { t: 1, pos: [0, 1.2, 4.3], look: [-.05, .7, .4], fov: 54 }]);
    return t => {
      pop(nm, t, tN);
      fr.set(k.T, merge(pose.point('L', -.6), { head: { pitch: .2 }, face: { mouth: 'grin', eyes: 'happy' } }));
      sami.set(k.T, merge(t > tD ? pose.shrug() : {}, { head: { yaw: -.3, pitch: .2 }, face: t > tD ? { mouth: 'flat', eyes: 'squint' } : { mouth: 'smile' } }));
    };
  });

  // 3. But my rock was different. When I walked away, it rolled after me.
  S.shot('But my rock', k => {
    town(k, SUN, { seed: 63 });
    const sami = k.person('sami', { x: -1.4, z: .4, face: PI / 2 });
    const r0 = pet(k, -2.4, .4, .3, { face: PI / 2, name: 'myrock', dyn: true });
    const tW = k.at('walked away'), tR = k.at('rolled');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-1.9, 1.3, 4.4], look: [-1.9, .8, 0], fov: 56 }, { t: .35, pos: [-1.7, 1.3, 4.4], look: [-1.7, .8, 0], fov: 56 }, { t: 1, pos: [1.0, 1.3, 4.4], look: [1.0, .8, 0], fov: 56 }]);
    return t => {
      const u = span(t, tW - .2, k.dur, x => clamp(x));
      const sx = lerp(-1.4, 1.6, u);
      sami.root.position.x = sx;
      sami.set(k.T, merge(u > 0 && u < 1 ? pose.walk(k.T * 7, .4) : {}, { head: { yaw: t > tR ? 1.2 : 0 }, face: t > tR + .3 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
      const ru = span(t, tR - .1, k.dur, x => clamp(x));
      r0.position.x = lerp(-2.4, .5, ru);
      r0.children[0].rotation.x = 0;
      r0.rotation.z = 0; r0.position.y = Math.abs(Math.sin(k.T * 9)) * .04 * (ru > 0 && ru < 1);
      r0.blink(k.T); r0.happy(t > tR);
    };
  });

  // 4. When I threw a stick, it brought it back. Slowly. Like, twenty minutes slowly.
  S.shot('When I threw', k => {
    town(k, SUN, { seed: 64, z: -11 });
    const sami = k.person('sami', { x: .3, z: 1.0, face: -.9 });
    const r0 = pet(k, -2.6, -1.0, .3, { face: 2.0, name: 'myrock', dyn: true });
    const stick = group(k.world, 0, 0, 0); box(.5, .04, .04, '#8a5a3b', { parent: stick, r: 0 }); stick.traverse(m => m.userData.fx = true); k.add(stick);
    const tB = k.at('brought'), tM = k.at('twenty');
    const clock = label(k, '20 MIN', ORANGE, -.4, 2.2, -.6, .4);
    k.shadow(0, 0, -.5, 10);
    k.cam([{ t: 0, pos: [.5, 1.4, 4.8], look: [-1.0, .8, -.5], fov: 58 }, { t: 1, pos: [.4, 1.35, 4.5], look: [-.8, .8, -.4], fov: 58 }]);
    const a = new THREE.Vector3();
    return t => {
      const th = clamp(t / .5);
      if (th < 1) { sami.set(k.T, merge({ armR: { fwd: 2.6 - th * 1.6 } }, { face: { mouth: 'grin' } })); }
      else sami.set(k.T, merge(t > tM ? { armL: { fwd: 1.3, out: .1, twist: .5 }, armR: { fwd: 1.3, out: .1, twist: -.5 } } : {}, { head: { yaw: -.5 }, face: t > tM ? { mouth: 'flat', eyes: 'squint', brows: 'down' } : { mouth: 'smile' } }));
      // stick flies to the rock, then rides back on the rock's front
      const fl = span(t, .2, 1.0, x => clamp(x));
      r0.updateMatrixWorld(true);
      if (t < 1.0) { handPos(sami, a); stick.position.set(lerp(a.x, -2.4, fl), Math.max(.03, lerp(a.y, .03, fl) + Math.sin(fl * PI) * 1.4), lerp(a.z, -.6, fl)); stick.rotation.set(0, 0, k.T * 8); }
      else { stick.rotation.set(0, PI / 2 + 2.0 - PI / 2, 0); r0.localToWorld(stick.position.set(0, .35, .58)); }
      const back = span(t, tB, k.dur + 6, x => clamp(x));
      r0.position.x = lerp(-2.6, -.4, back); r0.position.z = lerp(-1.0, -.2, back);
      r0.blink(k.T); r0.happy(true);
      pop(clock, t, tM);
    };
  });

  // 5. And every night, it got a little bigger. First it was the size of an egg. Then a melon. Then a car.
  S.shot('And every night', k => {
    k.palette(ROOM);
    room(k, { w: 8, d: 6, h: 3.4, wall: '#d8eaff', floor: '#c9a77a', window: [1.8, 2.0], night: true });
    const b = bed ? bed('#7c5cff') : null; if (b) { b.position.set(2.4, 0, -1.6); k.add(b, { col: 'bed' }); }
    const r0 = pet(k, -1.0, -1.4, .14, { face: .3, name: 'myrock', dyn: true });
    const sami = k.person('sami', { x: .6, z: -.15, face: -.9 });
    const tE = k.at('egg'), tM = k.at('melon'), tC = k.at('car');
    const lbl = ['EGG', 'MELON', 'CAR'].map(s => label(k, s, ORANGE, -.6, 2.6, -1.0, .32));
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [0, 1.0, 2.4], look: [-.2, .55, -1.2], fov: 60 }, { t: .55, pos: [0, 1.2, 3.0], look: [-.2, .7, -1.2], fov: 60 }, { t: 1, pos: [0, 1.6, 4.4], look: [-.1, 1.0, -1.0], fov: 62 }]);
    return t => {
      const s = t < tE ? .14 : t < tM ? lerp(.14, .32, span(t, tE, tE + .4)) : t < tC ? lerp(.32, .75, span(t, tM, tM + .4)) : lerp(.75, 2.0, span(t, tC, tC + .5));
      r0.size(s); r0.blink(k.T); r0.happy(true);
      lbl.forEach((l, i) => { const t0 = [tE, tM, tC][i], t1 = [tM, tC, 99][i]; pop(l, t, t0); l.visible = t > t0 && t < t1; });
      sami.set(k.T, merge(t > tC ? pose.scared() : {}, { head: { yaw: -.3 }, face: t > tC ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile', eyes: 'happy' } }));
    };
  });

  // 6. My mom said the rock was not sleeping in my room anymore.
  S.shot('My mom said', k => {
    k.palette(ROOM);
    room(k, { w: 8, d: 6, h: 3.4, wall: '#d8eaff', floor: '#c9a77a', window: [1.8, 2.0], night: true });
    const b = bed ? bed('#7c5cff') : null; if (b) { b.position.set(2.4, 0, -1.6); k.add(b, { col: 'bed' }); }
    const r0 = pet(k, -1.0, -1.4, 2.0, { face: .3, name: 'myrock' });
    const sami = k.person('sami', { x: .2, z: .7, face: -.2 });
    const mom = k.person('mom', { x: 1.5, z: .9, face: -1.2 });
    k.shadow(0, 0, -1, 8);
    k.cam([{ t: 0, pos: [0, 1.6, 5.2], look: [-.3, 1.2, -.6], fov: 72 }, { t: 1, pos: [.1, 1.55, 4.9], look: [-.2, 1.2, -.5], fov: 72 }]);
    return t => {
      r0.blink(k.T); r0.look(-.5);
      mom.set(k.T, merge(pose.point('R', .1), { torso: { lean: -.05 }, face: { mouth: 'frown', brows: 'down' } }));
      sami.set(k.T, merge({ armL: { fwd: 1.2, out: .2 }, armR: { fwd: 1.2, out: .2 } }, { head: { yaw: .7 }, face: { mouth: 'frown', brows: 'sad' } }));
    };
  });

  // 7. So it slept in the yard. Then it took up the whole yard. Then it took up the whole park.
  S.shot('So it slept', k => {
    town(k, SUN, { seed: 65, z: -24, n: 5, bd: { r0: 44 } });
    const h = house({ w: 5, d: 4, h: 3, wall: '#ffe0b2', roof: '#e57373' }); h.position.set(-7.5, 0, 2); h.rotation.y = PI / 2; k.add(h, { col: 'home' });
    const r0 = pet(k, 0, -6, 2.2, { name: 'myrock', dyn: true });
    const sami = k.person('sami', { x: .9, z: 2.6, face: -.3 });
    const tY = k.at('whole yard'), tP = k.at('whole park');
    k.shadow(0, 0, -4, 22);
    k.cam([{ t: 0, pos: [1.2, 1.4, 6.0], look: [0, 1.6, -4], fov: 56 }, { t: (tY + .3) / k.dur, pos: [1.4, 1.6, 7.2], look: [0, 2.6, -5], fov: 60 }, { t: 1, pos: [1.6, 1.4, 7.6], look: [0, 4.2, -6], fov: 66 }]);
    return t => {
      const s = t < tY ? 2.2 : t < tP ? lerp(2.2, 6, span(t, tY, tY + .6)) : lerp(6, 11, span(t, tP, tP + .7));
      r0.size(s); r0.position.z = -6 - (s - 2.2) * .45; r0.blink(k.T); r0.happy(true);
      sami.set(k.T, merge(t > tP ? pose.armsOut(1.0) : {}, { head: { yaw: -.3, pitch: -.15 - (t > tP ? .25 : 0) }, face: t > tY ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } }));
    };
  });

  // 8. The mayor put up a sign that said, please do not feed the rock.
  S.shot('The mayor', k => {
    town(k, SUN, { seed: 66, z: -26, bd: { r0: 44 } });
    const r0 = pet(k, 0, -12, 11, { name: 'bigrock' });
    const sg = sign('PLEASE DO NOT FEED THE ROCK', 2.8, .9, '#ffffff', '#d63a3a'); sg.position.set(-.6, 1.5, -.4); k.add(sg, { col: 'sign' });
    k.add(block(.12, 1.1, .12, '#8a5a3b', { x: -.6, z: -.46 }), { col: 'post' });
    const mayor = k.person('mayor', { x: -1.9, z: .4, face: .5 });
    const sami = k.person('sami', { x: .75, z: 1.0, face: -.5 });
    const tS = k.at('sign'), tF = k.at('please');
    k.shadow(0, 0, 0, 10);
    k.cam([{ t: 0, pos: [-.4, 1.5, 5.6], look: [-.4, 1.9, -2], fov: 62 }, { t: 1, pos: [-.4, 1.4, 5.1], look: [-.45, 1.6, -1], fov: 62 }]);
    return t => {
      pop(sg, t, tS - .3);
      r0.blink(k.T); r0.happy(true);
      mayor.set(k.T, merge(pose.point('L', .2), { head: { yaw: .4 }, face: { mouth: 'flat', brows: 'down' } }));
      sami.set(k.T, merge(t > tF ? pose.shrug() : {}, { head: { yaw: -.4 }, face: t > tF ? { mouth: 'grin', eyes: 'squint' } : { mouth: 'smile' } }));
    };
  });

  // 9. Turns out, my rock wasn't a rock. It was a baby mountain.
  S.shot('Turns out', k => {
    town(k, SUN, { seed: 67, z: -30, n: 6, bd: { r0: 50 } });
    const m = mountain(k, 0, -26, { tiers: 5, w: 22, th: 2.6 });
    const sami = k.person('sami', { x: .5, z: 2.0, face: -.25 });
    const tB = k.at('baby mountain');
    const lb = label(k, 'BABY MOUNTAIN', ORANGE, 0, 15.5, -14, 1.3);
    const conf = burst({ n: 60, colors: [ORANGE, '#ffffff', '#ffd23f'], speed: 3, gravity: 2.5, life: 2, seed: 13 }); conf.position.set(0, 4, -4); k.add(conf);
    k.shadow(0, 0, -6, 30);
    k.cam([{ t: 0, pos: [.8, 1.2, 5.2], look: [0, 3.5, -14], fov: 60 }, { t: 1, pos: [.9, .9, 6.0], look: [0, 6.5, -16], fov: 64 }]);
    return t => {
      const u = ease.out(span(t, 0, tB + .2));
      m.ts.forEach((ti, i) => { ti.scale.y = clamp(u * 5 - i, .05, 1); ti.position.y = i * m.H * Math.min(1, u * 1.3); ti.visible = u * 5 - i > 0 || i === 0; });
      m.blink(k.T); m.happy(t > tB);
      pop(lb, t, tB); conf.update(t - tB);
      sami.set(k.T, merge(t > tB ? pose.cheer(k.T) : {}, { head: { pitch: -.35 }, face: t > tB ? { mouth: 'grin', eyes: 'happy' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
    };
  });

  // 10. Now it's the biggest thing in town, with snow on top, and everybody goes skiing on it.
  S.shot("Now it's", k => {
    town(k, WINTER, { seed: 68, z: -36, n: 6, color: '#e8f0f6', bd: { r0: 50 } });
    const m = mountain(k, 0, -24, { tiers: 5, w: 22, th: 2.6, snow: true });
    // skiers on the lowest two tier tops, sliding sideways
    const sk = [[0, 0, -15.85], [1, 1, -17.45], [2, 2, -19.05]].map(([i, tier, z]) => { const p = k.person(townsperson(1331 + i, { age: i === 1 ? 'kid' : 'adult', hat: 'cap' }), { x: 0, z, face: PI / 2, floor: (tier + 1) * 2.6 }); return [p, skis(k, p), tier, z, i]; });
    const sami = k.person('sami', { x: .6, z: 2.4, face: -.3 });
    const skS = skis(k, sami);
    const tS = k.at('snow on top'), tK = k.at('skiing');
    k.shadow(0, 0, -6, 30);
    k.cam([{ t: 0, pos: [1.2, 1.4, 6.4], look: [0, 4.5, -14], fov: 62 }, { t: 1, pos: [1.1, 1.3, 5.6], look: [0, 4.0, -12], fov: 60 }]);
    return t => {
      m.blink(k.T); m.happy(true);
      sk.forEach(([p, up, tier, z, i]) => { const w = 22 * (1 - tier / 5.6) / 2 - 1; const x = -w + ((k.T * (1.6 + i * .3) + i * 2.3) % (2 * w)); p.root.position.x = x; p.set(k.T, merge({ armL: { fwd: .7, out: .12 }, armR: { fwd: .7, out: .12 }, torso: { lean: .25 }, legL: { fwd: .25 }, legR: { fwd: .25 } }, { face: { mouth: 'grin', eyes: 'happy' }, floor: (tier + 1) * 2.6 })); up(); });
      skS();
      sami.set(k.T, merge(t > tK ? pose.cheer(k.T) : { armL: { fwd: .4 }, armR: { fwd: .4 } }, { face: { mouth: 'grin', eyes: 'happy' } }));
    };
  });

  // 11. And when I yell good boy from the bottom, the whole town shakes a little.
  S.shot('when I yell', k => {
    town(k, WINTER, { seed: 69, z: -14, n: 6, color: '#e8f0f6', bd: { r0: 50 } });
    const m = mountain(k, 0, -30, { tiers: 5, w: 22, th: 2.6, snow: true });
    const sami = k.person('sami', { x: .7, z: 1.4, face: -1.2 });
    const folk = [[-2.6, -1.2], [2.8, -.8]].map(([x, z], i) => k.person(townsperson(1341 + i, { age: 'adult' }), { x, z, face: .3 - i * .6 }));
    const tG = k.at('good boy'), tS = k.at('shakes');
    const gb = label(k, 'GOOD BOY!', ORANGE, -.6, 2.6, .2, .4); gb.rotation.y = .3;
    const snow = burst({ n: 80, colors: ['#ffffff', '#e8f4ff'], speed: 2.4, gravity: 1.2, life: 2.5, size: .08, seed: 21 }); snow.position.set(0, 12, -24); k.add(snow);
    k.shadow(0, 0, -4, 24);
    const base = [{ t: 0, pos: [1.9, 1.3, 4.0], look: [-.6, 1.9, -6], fov: 54 }, { t: (tS - .2) / k.dur, pos: [1.9, 1.25, 4.4], look: [-.6, 2.6, -8], fov: 58 }, { t: 1, pos: [1.8, 1.1, 5.4], look: [-.4, 4.0, -12], fov: 62 }];
    k.cam(base);
    const houses = []; k.world.traverse(o => { if (o.name === 'backdrop') houses.push(o); });
    return t => {
      m.blink(k.T); m.happy(t > tG);
      pop(gb, t, tG); gb.visible = t > tG && t < tS - .3;
      const sh = t > tS ? Math.sin(k.T * 40) * .06 * (1 - span(t, tS + 1.2, k.dur)) : 0;
      k.world.position.x = sh;
      snow.update(t - tS);
      sami.set(k.T, merge(t > tG && t < tS ? { armL: { fwd: 1.9, out: .3, twist: .4 }, armR: { fwd: 1.9, out: .3, twist: -.4 } } : t > tS ? pose.cheer(k.T) : {}, { head: { pitch: t > tS ? 0 : -.2, yaw: t > tS ? -.8 : -.3 }, face: t > tG && t < tS ? { mouth: 'scream', eyes: 'closed' } : { mouth: 'grin', eyes: 'happy' } }));
      folk.forEach((p, i) => p.set(k.T, merge(t > tS ? pose.armsOut(1.1) : {}, { face: t > tS ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'smile' } })));
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'bouncy' }, { at: 'But my rock', mood: 'comedy' }, { at: 'And every night', mood: 'mystery' }, { at: 'Turns out', mood: 'epic' }, { at: "Now it's", mood: 'adventure' }]);
  S.sfx('pop', 'pet rock', { gain: .4 }); S.sfx('ding', 'seventh'); S.sfx('clunk', 'just sit', { gain: .4 });
  S.sfx('chime', 'Steve has', { gain: .3 }); S.sfx('slide', 'rolled'); S.sfx('swoosh', 'threw');
  S.sfx('step', 'Slowly', { gain: .3 }); S.sfx('clunk', 'egg', { gain: .3 }); S.sfx('clunk', 'melon', { gain: .4 }); S.sfx('crack', 'car', { gain: .5 });
  S.sfx('rumble', 'whole yard', { gain: .5 }); S.sfx('rumble', 'whole park', { gain: .7 }); S.sfx('paper', 'sign', { gain: .4 });
  S.sfx('tada', 'baby mountain'); S.sfx('whoosh', 'skiing', { gain: .5 }); S.sfx('rumble', 'shakes', { gain: .8 });
}
