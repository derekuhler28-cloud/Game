// 06 The Red Door — the door in Ivy's basement opens onto another Ivy's basement.
export default function (S, L) {
  const { THREE, box, block, group, mat, ease, span, lerp, clamp, PI, pose, merge, walkPath, ground, house, text3D, sign,
    glow, burst, pointLight, townsperson, door, stairs, crate, paper, bookStack, street, fence, streetlight, collider, rng } = L;

  const DUSK = { top: '#3b3f8f', mid: '#c97fa8', bot: '#ffcf9a', sun: { color: '#ffc8a0', i: 1.9, dir: [-.7, .8, .5] }, hemi: { sky: '#ffd6e8', ground: '#5a4a6a', i: 1.0 }, fog: ['#c98fb0', 30, 140] };
  const DAY = { top: '#58b4ff', mid: '#c9ecff', bot: '#fff3d9', sun: { color: '#fff2d6', i: 2.4, dir: [.6, 1, .7] }, hemi: { sky: '#ffffff', ground: '#a7a08f', i: 1.15 }, fog: ['#d6efff', 35, 170] };
  const NIGHT = { top: '#070b26', mid: '#1f2a66', bot: '#33285a', stars: 1, sun: { color: '#a9b8ff', i: .8, dir: [-.5, 1, .6] }, hemi: { sky: '#7b88e0', ground: '#2b2542', i: .9 }, fog: ['#1f2a66', 26, 110], exposure: 1.35, fill: .35 };
  S.palette = DUSK;

  const IVY = S.cast('ivy', { age: 'kid', girl: true, skin: '#f2c6a0', hair: { style: 'bob', color: '#6a2f1a' }, top: { type: 'stars', color: '#7fb3ff' }, pants: '#7fb3ff', shoes: '#ff9ec4', speaker: 'ivy' });
  const IVY2 = S.cast('ivy2', { ...IVY, name: 'ivy2', speaker: 'ivy2' });
  const MOM = S.cast('mom', { age: 'adult', skin: '#f2c6a0', hair: { style: 'long', color: '#6a2f1a' }, top: { type: 'sweater', color: '#5fa86a' }, pants: '#3b3b46' });
  const DAD = S.cast('dad', { age: 'adult', skin: '#f2c6a0', hair: { style: 'short', color: '#3a2a1e', beard: true }, top: { type: 'jacket', color: '#c0504d', shirt: '#f0e6d0' }, pants: '#34446b' });
  const RED = '#ff4d4d', GOLD = '#ffd86b';

  // ---------- helpers ----------
  // the glowing key mark on the back of the right hand
  const keyMark = (k, p) => {
    const d = p.d, arm = p.arms[1];
    const g = group(arm, 0, -d.armL + .1, d.armD / 2 + .004);
    const km = mat(GOLD, { emissive: '#ffb300', ei: 1.4 });
    box(.03, .08, .006, km, { parent: g, r: 0, cast: false }); box(.06, .05, .006, km, { parent: g, y: .05, r: 0, cast: false }); box(.03, .015, .006, km, { parent: g, x: .02, y: -.03, r: 0, cast: false });
    const gl = glow(GOLD, .5, .5); g.add(gl);
    g.traverse(m => { m.userData.fx = true; });
    g.setGlow = u => { km.emissiveIntensity = .6 + u * 2; gl.material.opacity = .15 + .6 * u; gl.scale.setScalar(.6 + u * 1.2); };
    return g;
  };
  const W = 8, D = 7, H = 3.4, WALLC = '#a69a8e', FLOORC = '#8a7e72';
  // a basement. zs = 1: our basement (back wall with the red door at z=-D/2). zs = -1: the mirrored basement behind the door.
  const basement = (k, o = {}) => {
    const zs = o.zs ?? 1, z0 = zs === 1 ? 0 : -D - .3; // mirror room centre
    const Z = z => z0 + zs * z;
    const tag = zs === 1 ? 'a' : 'b';
    if (zs === 1) ground(k, FLOORC, { tile: 1.2, check: .93 });
    const night = o.night;
    // side walls with a high window each (showing the street outside)
    for (const sx of [-1, 1]) {
      const x = sx * (W / 2 + .15);
      k.add(block(.3, 2.0, D, WALLC, { x, z: Z(0) }), { col: 'wall' + tag });
      k.add(block(.3, .6, D, WALLC, { x, y: 2.8, z: Z(0) }), { col: 'wall' + tag });
      k.add(block(.3, .8, 2.3, WALLC, { x, y: 2.0, z: Z(-2.35) }), { col: 'wall' + tag });
      k.add(block(.3, .8, 2.7, WALLC, { x, y: 2.0, z: Z(2.15) }), { col: 'wall' + tag });
      const glass = box(.04, .8, 2.0, '#cfeaff', { x, y: 2.4, z: Z(-.2), r: 0, cast: false, m: { opacity: .18, rough: .05 } }); glass.userData.fx = true; k.add(glass);
    }
    // front wall (behind camera) for the mirror room only, so the far side is closed
    if (zs === -1) k.add(block(W + .6, H, .3, WALLC, { z: Z(D / 2 + .15) }), { col: 'wall' + tag });
    // ceiling (lets the sun in through the windows, not through itself)
    const ceil = block(W + .6, .2, D, '#d8cfc4', { y: H, z: Z(0) }); ceil.castShadow = true; k.add(ceil, { col: 'ceil' + tag });
    // stairs coming down on the left
    const st = stairs(10, 1.1, .32, .3, '#8a6a4a'); st.position.set(-3.3, 0, Z(2.0)); if (zs === -1) st.rotation.y = PI; k.add(st, { col: 'stairs' + tag });
    // boxes on the right
    [[2.9, -2.4, .8], [3.2, -1.4, .7], [2.95, -2.35, .6, .8]].forEach(([x, z, s, y], i) => { const c = crate(s, '#c8a165'); c.position.set(x, y ?? 0, Z(z)); k.add(c, { col: 'box' + tag + i }); });
    // broken bike
    const bike = group(k.world, 1.6, 0, Z(1.4)); bike.rotation.y = zs === 1 ? .5 : -.5 + PI;
    for (const s of [-1, 1]) { const wh = group(bike, 0, .32, s * .5); box(.06, .6, .6, '#2b2b33', { parent: wh, r: .02 }); wh.rotation.x = s * .25; }
    box(.06, .06, 1.0, RED, { parent: bike, y: .62, r: 0 }); box(.06, .4, .06, RED, { parent: bike, y: .62, z: -.35, r: 0 }); box(.3, .05, .1, '#222', { parent: bike, y: .84, z: -.35, r: 0 });
    bike.rotation.z = .35; bike.position.y = .12;
    bike.traverse(m => { if (m.isMesh) collider(m, 'bike' + tag, false); });
    // bare bulb
    const bulb = box(.12, .16, .12, '#fff3c4', { x: 0, y: H - .25, z: Z(0), r: .03, m: { emissive: '#ffe9a8', ei: 2 } }); k.add(bulb);
    const bl = pointLight('#ffe2b0', o.bulb ?? (night ? 3 : 5), 11); bl.position.set(0, H - .5, Z(.2)); k.light(bl);
    return { stairs: st, bulbLight: bl };
  };
  // the shared back wall with the red door in it
  const redWall = (k, o = {}) => {
    const z = -D / 2 - .15;
    k.add(block(W / 2 - .7, H, .3, WALLC, { x: -(W / 2 + .7) / 2 - .0, z }), { col: 'backwall' });
    if (!o.cut) k.add(block(W / 2 - .7, H, .3, WALLC, { x: (W / 2 + .7) / 2, z }), { col: 'backwall' });
    k.add(block(1.4, H - 2.15, .3, WALLC, { y: 2.15, z }), { col: 'backwall' });
    const dr = door({ color: '#c62828', w: 1.1, h: 2.1 }); dr.position.set(0, 0, z); k.add(dr, { col: 'door' });
    const panel = dr.userData.panel; panel.position.y = .045; panel.children.forEach(c => { const bb = c.geometry && c.geometry.boundingBox; if (bb && bb.max.y - bb.min.y > 1.9) { c.scale.y = (2.1 - .05) / 2.08; c.position.y *= c.scale.y; } });
    // remove the knob: these doors have no keyhole or handle
    panel.children.filter(c => c.geometry && c.geometry.boundingBox && (c.geometry.boundingBox.max.x - c.geometry.boundingBox.min.x) < .15).forEach(c => panel.remove(c));
    panel.traverse(m => { if (m.isMesh) collider(m, 'panel', true); });
    k.allow('panel', 'door');
    const gl = glow(RED, 3.2, 0); gl.position.set(0, 1.1, z + .5); k.add(gl);
    const pl = pointLight('#ff6a5a', 0, 6); pl.position.set(0, 1.2, z + .9); k.light(pl);
    const pm = panel.children[0].material;
    dr.setGlow = u => { gl.material.opacity = .45 * u; pl.intensity = 5 * u; pm.emissive = pm.emissive || new THREE.Color(); pm.emissive.set('#ff2020'); pm.emissiveIntensity = .6 * u; };
    dr.setGlow(0);
    return dr;
  };
  const knock = (dr, t, times) => { const hit = times.some(s => t >= s && t < s + .12); dr.userData.panel.rotation.y = hit ? -.015 : 0; dr.userData.panel.position.z = hit ? -.01 : 0; };
  const town = (k, night, o = {}) => {
    ground(k, night ? '#3d5a4e' : '#86cf6e', { tile: 3 });
    street(k, { len: 50 });
    const cols = [['#ffe2b8', '#e0604f', '#3fa7ff'], ['#d6ecff', '#4d7fd6', '#5fd068'], ['#d8f5c8', '#ff9a3c', '#ab47bc'], ['#ffd2dc', '#6c58b8', '#ffd23f'], ['#fff3b0', '#5aa86a', '#26a69a']];
    const doors = [];
    (o.spots || [[-6.5, -6.5], [0, -7.5], [6.5, -6.5]]).forEach(([x, z], i) => {
      const [w, r, dc] = cols[i % cols.length];
      const h = house({ w: 5, d: 4.5, h: 3, wall: w, roof: r, lit: night ? 1.6 : 0 }); h.position.set(x, 0, z); k.add(h, { col: 'house' + i });
      const dr = door({ color: i === (o.mine ?? -1) ? '#c62828' : dc, w: .9, h: 1.8 }); dr.position.set(x + 2.65, 0, z + .4); dr.rotation.y = PI / 2; k.add(dr, { col: 'sdoor' + i });
      dr.userData.panel.children.filter(c => c.geometry && c.geometry.boundingBox && (c.geometry.boundingBox.max.x - c.geometry.boundingBox.min.x) < .15).forEach(c => dr.userData.panel.remove(c));
      doors.push(dr);
    });
    return doors;
  };

  // ================= SHOTS =================

  // 0. In my town, every house has one door you're not allowed to open.
  S.shot('In my town', k => {
    k.palette(DUSK);
    const doors = town(k, false, { spots: [[-7, -6.5], [0, -7.5], [7, -6.5]], mine: 1 });
    const ivy = k.person('ivy', { x: -1.8, z: 2.6, face: PI / 2 });
    const km = keyMark(k, ivy);
    const signs = doors.map((d, i) => { const s = sign('NO!', .8, .4, '#ffffff', RED); s.position.copy(d.position).add(new THREE.Vector3(.22, 2.25, 0)); s.rotation.y = PI / 2; k.add(s, { col: 'nosign' + i }); return s; });
    k.shadow(0, 0, -2, 16);
    k.cam([{ pos: [-2.4, 2.6, 8.6], look: [-2.2, 1.5, -5], fov: 54 }, { pos: [1.8, 2.3, 7.6], look: [2.0, 1.4, -4.6], fov: 52 }]);
    return t => {
      const u = span(t, 0, k.dur);
      ivy.root.position.x = lerp(-1.8, 1.6, u);
      ivy.set(k.T, merge(pose.walk(k.T * 6.5, .4), { head: { yaw: -.6 }, face: { mouth: 'smile', brows: 'up' } }));
      km.setGlow(.3);
    };
  });

  // 1. Ours is red, and it's in the basement.
  S.shot('Ours is red', k => {
    k.palette(DAY);
    basement(k);
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -3.3, z: .8, face: 0, floor: 1.6 });
    const km = keyMark(k, ivy);
    k.shadow(0, 0, -1, 10);
    k.cam([{ t: 0, pos: [.4, 1.9, 3.8], look: [-3.0, 2.0, 1.0], fov: 60 }, { t: .45, pos: [.8, 1.8, 3.7], look: [-2.8, 1.4, 1.8], fov: 60 }, { t: 1, pos: [1.1, 1.7, 3.6], look: [-1.25, 1.1, -1.2], fov: 62 }]);
    return t => {
      // down the stairs, one step every 0.4 s, from step 4 to the floor
      const n = Math.floor(t / .28), step = 4 - n;
      const tw = 1.4, u2 = ease.inOut(clamp((t - tw) / 1.1));
      if (step >= 0) { ivy.root.position.set(-3.3, 0, 2.0 - step * .3); ivy.root.rotation.y = 0; }
      else { const a1 = clamp(u2 / .4), a2 = clamp((u2 - .4) / .6); ivy.root.position.set(lerp(lerp(-3.3, -2.1, a1), -1.6, a2), 0, lerp(2.55, .3, a2)); ivy.root.rotation.y = t > tw + 1.1 ? lerp(2.4, PI - .2, clamp((t - tw - 1.1) / .3)) : lerp(.5, 2.4, clamp((t - tw) / .4)); }
      ivy.set(k.T, merge(step < 0 && t < tw + 1.1 ? pose.walk(t * 9, .35) : {}, { floor: step >= 0 ? .32 * (step + 1) : 0, face: { mouth: 'smile' } }));
      km.setGlow(.4);
      dr.setGlow(.2 + .15 * Math.sin(k.T * 3));
    };
  });

  // 2. Nobody knows what's behind them, because none of the doors have a keyhole.
  S.shot('Nobody knows', k => {
    k.palette(DAY);
    basement(k, { bulb: 3 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -.75, z: -2.45, face: .5 });
    const km = keyMark(k, ivy);
    const tK = k.at('keyhole');
    const q = text3D('?', .5, GOLD, { ei: .6 }); q.position.set(.15, 1.25, -3.25); k.add(q); q.traverse(m => m.userData.fx = true);
    k.shadow(0, 0, -2, 8);
    k.cam([{ t: 0, pos: [0, 1.5, 1.8], look: [-.2, 1.2, -3.5], fov: 50 }, { t: (tK - .3) / k.dur, pos: [.3, 1.35, -.2], look: [-.4, 1.1, -3.6], fov: 58 }, { t: 1, pos: [.3, 1.3, -.5], look: [-.4, 1.1, -3.6], fov: 58 }]);
    return t => {
      ivy.set(k.T, merge(pose.shrug(), { head: { yaw: -.6 }, face: { mouth: 'flat', brows: 'up', look: [-1, 0] } }));
      km.setGlow(.3);
      q.visible = t > tK; q.scale.setScalar(Math.max(.01, ease.back(clamp((t - tK) / .3))));
    };
  });

  // 3. But I was born with a little mark on my hand, shaped like a key.
  S.shot('But I was born', k => {
    k.palette(DAY);
    basement(k, { bulb: 3 });
    redWall(k);
    const ivy = k.person('ivy', { x: 0, z: 1.0, face: 0 });
    const km = keyMark(k, ivy);
    const tM = k.at('little mark'), tK = k.at('shaped like');
    const sp = burst({ n: 16, colors: [GOLD, '#ffffff'], glow: true, speed: .8, gravity: -.5, life: 1.2, size: .04, seed: 3 }); k.add(sp);
    k.shadow(0, 0, 0, 8);
    k.cam([{ t: 0, pos: [0, 1.4, 4.4], look: [0, 1.1, 1], fov: 48 }, { t: (tM + .2) / k.dur, pos: [-.2, 1.2, 3.3], look: [-.15, 1.0, 1.0], fov: 42 }, { t: 1, pos: [-.25, 1.15, 3.0], look: [-.2, 1.0, 1.0], fov: 40 }]);
    return t => {
      const lift = ease.inOut(span(t, tM - .5, tM + .3));
      ivy.set(k.T, merge({ armR: { fwd: 1.5 * lift, out: .05 - .35 * lift }, head: { pitch: .25 * lift } }, { face: { mouth: t > tK ? 'grin' : 'smile', eyes: t > tK ? 'happy' : 'open', look: [0, -1] } }));
      km.setGlow(.4 + .6 * span(t, tK - .2, tK + .4));
      const v = new THREE.Vector3(); km.getWorldPosition(v); sp.position.copy(v); sp.update(t - tK);
    };
  });

  // 4. And when I walk past the red door, it glows.
  S.shot('And when I walk past', k => {
    k.palette(DAY);
    basement(k, { bulb: 2.5 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -1.5, z: -2.2, face: PI / 2 });
    const km = keyMark(k, ivy);
    const tG = k.at('it glows');
    k.shadow(0, 0, -2, 9);
    k.cam([{ pos: [0, 1.6, 3.4], look: [0, 1.2, -3], fov: 56 }, { pos: [0, 1.5, 3.0], look: [0, 1.2, -3], fov: 56 }]);
    return t => {
      const w = walkPath(ivy, [[-1.5, -2.2], [1.5, -2.2]], t, 0, k.dur, { stride: 1.0 });
      const near = 1 - clamp(Math.abs(ivy.root.position.x) / 2.2);
      ivy.set(k.T, merge(pose.walk(w.phase, .4), { head: { yaw: -.5 * near }, face: { mouth: t > tG ? 'o' : 'smile', eyes: t > tG ? 'wide' : 'open', look: [-near, 0] } }));
      const g = Math.max(near, t > tG ? .7 : 0); dr.setGlow(g * (.85 + .15 * Math.sin(k.T * 8))); km.setGlow(g);
    };
  });

  // 5. My parents said, never touch that door.
  S.shot('My parents said', k => {
    k.palette(DAY);
    basement(k, { bulb: 3 });
    const dr = redWall(k);
    const mom = k.person('mom', { x: -1.2, z: .4, face: PI - .5 }), dad = k.person('dad', { x: 1.3, z: .3, face: PI + .5 });
    const ivy = k.person('ivy', { x: 0, z: -1.7, face: 0 });
    const km = keyMark(k, ivy);
    k.shadow(0, 0, -1, 9);
    k.cam([{ pos: [0, 1.6, 3.2], look: [0, 1.1, -1.6], fov: 52 }, { pos: [0, 1.5, 2.8], look: [0, 1.1, -1.6], fov: 50 }]);
    return t => {
      mom.set(k.T, merge({ armR: { fwd: 1.5 + Math.sin(k.T * 9) * .12, out: .1 } }, { face: { mouth: 'flat', brows: 'down' } }));
      dad.set(k.T, merge({ armL: { out: .8 }, armR: { out: .8 } }, { face: { mouth: 'frown', brows: 'down' } }));
      ivy.set(k.T, { head: { pitch: -.25 }, face: { mouth: 'flat', brows: 'sad', look: [0, 1] } });
      km.setGlow(.4); dr.setGlow(.3);
    };
  });

  // 6. And every night, something behind it knocks. Three times. Very politely.
  S.shot('And every night', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.2 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -1.4, z: -.3, face: PI - .3 });
    const km = keyMark(k, ivy);
    const kn = [k.at('knocks'), k.at('Three times'), k.at('Three times') + .35, k.at('Very politely'), k.at('Very politely') + .4, k.at('Very politely') + .8];
    const bangs = kn.map((s, i) => { const b = text3D('KNOCK', .3, '#ffffff', { ei: .6 }); b.position.set(-.3 + (i % 3) * .3, 1.6 + (i % 2) * .4, -3.1); b.rotation.z = (i % 2 ? .15 : -.15); k.add(b); b.traverse(m => m.userData.fx = true); return [b, s]; });
    const tP = k.at('Very politely');
    const flash = pointLight('#fff1c0', 3, 7); k.light(flash);
    k.shadow(0, 0, -1, 9);
    k.cam([{ pos: [1.8, 1.7, 2.6], look: [-1.3, 1.3, -2.2], fov: 60 }, { pos: [1.6, 1.6, 2.2], look: [-1.3, 1.3, -2.2], fov: 58 }]);
    return t => {
      knock(dr, t, kn);
      bangs.forEach(([b, s]) => { b.visible = t > s && t < s + .5; b.scale.setScalar(Math.max(.01, ease.back(clamp((t - s) / .15)))); });
      ivy.set(k.T, merge(t > tP ? { armR: { fwd: 1.2 } } : pose.scared(), { face: t > tP ? { mouth: 'smile', brows: 'up' } : { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      ivy.root.updateMatrixWorld(true); const v = new THREE.Vector3(); km.getWorldPosition(v); flash.position.set(v.x + .3, v.y + .4, v.z - .6);
      km.setGlow(.5); dr.setGlow(.25);
    };
  });

  // 7. Last Friday, I knocked back. It went quiet.
  S.shot('Last Friday', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.6 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -.05, z: -2.9, face: PI });
    const km = keyMark(k, ivy);
    const tK = k.at('knocked back'), tQ = k.at('went quiet');
    const kn = [tK, tK + .3, tK + .6];
    k.shadow(0, 0, -2, 8);
    k.cam([{ pos: [1.6, 1.4, -.8], look: [0, 1.2, -3.3], fov: 50 }, { pos: [1.3, 1.3, -1.2], look: [0, 1.2, -3.3], fov: 46 }]);
    return t => {
      const hit = kn.some(s => t >= s - .1 && t < s + .1);
      ivy.set(k.T, merge({ armL: { fwd: hit ? 1.25 : 1.05, out: .05 } }, { face: t > tQ ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat', brows: 'focus' } }));
      km.setGlow(.6); dr.setGlow(t > tQ ? .1 : .35);
    };
  });

  // 8. Then a voice said, oh, finally.
  S.shot('Then a voice said', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -.9, z: -2.4, face: PI * .8 });
    const km = keyMark(k, ivy);
    const tF = k.at('oh, finally');
    k.shadow(0, 0, -2, 8);
    k.cam([{ pos: [.6, 1.4, .3], look: [-.8, 1.2, -2.9], fov: 54 }, { pos: [.5, 1.4, -.1], look: [-.75, 1.2, -2.9], fov: 52 }]);
    return t => {
      ivy.set(k.T, merge(pose.scared(), { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      const g = t > tF ? .6 + .3 * Math.sin(k.T * 10) : .15; dr.setGlow(g); km.setGlow(.5 + g * .5);
    };
  });

  // 9. So I put my hand on the door, and it opened.
  S.shot('So I put my hand', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.4 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: .05, z: -2.75, face: PI });
    const km = keyMark(k, ivy);
    const tH = k.at('my hand on'), tO = k.at('it opened');
    const beam = glow('#fff1c0', 3, 0); beam.position.set(0, 1.1, -3.6); k.add(beam);
    k.shadow(0, 0, -2, 8);
    k.cam([{ t: 0, pos: [1.5, 1.5, -.6], look: [0, 1.1, -3.5], fov: 48 }, { t: 1, pos: [1.0, 1.4, .4], look: [0, 1.2, -3.6], fov: 52 }]);
    return t => {
      const reach = ease.inOut(span(t, tH - .4, tH + .2));
      const open = ease.inOut(span(t, tO - .1, tO + .9));
      ivy.root.position.z = -2.75 + open * .3;
      ivy.set(k.T, merge({ armR: { fwd: 1.45 * reach * (1 - open * .6), out: -.02 } }, { face: open > .3 ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'flat', brows: 'focus' } }));
      dr.userData.panel.rotation.y = open * 1.7;
      dr.setGlow(clamp(reach * 1.2)); km.setGlow(.4 + reach * .6);
      beam.material.opacity = .5 * open;
    };
  });

  // 10. And on the other side was my basement. Same stairs.
  S.shot('And on the other side', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.6 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: .6, z: -2.45, face: PI + .25 });
    const km = keyMark(k, ivy);
    k.shadow(0, 0, -5, 12);
    k.cam([{ pos: [.1, 1.75, .1], look: [.3, .9, -7], fov: 58 }, { pos: [.05, 1.7, -.2], look: [.25, .9, -8], fov: 58 }]);
    return t => {
      ivy.set(k.T, merge({ head: { yaw: Math.sin(t * 1.4) * .3 } }, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      km.setGlow(.6); dr.setGlow(.4);
    };
  });

  // 11. Same boxes. Same broken bike.
  S.shot('Same boxes', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const tB = k.at('broken bike');
    const ivy = k.person('ivy', { x: .5, z: -5.75, face: PI / 2 + .3 });
    const km = keyMark(k, ivy);
    k.shadow(0, 0, -6, 12);
    k.cam([{ t: 0, pos: [-2.6, 1.8, -5.8], look: [2.9, 1.0, -5.0], fov: 58 }, { t: (tB - .2) / k.dur, pos: [-2.6, 1.8, -5.9], look: [2.6, .9, -5.4], fov: 58 }, { t: (tB + .1) / k.dur, pos: [-2.6, 1.8, -5.9], look: [2.5, .9, -5.6], fov: 58 }, { t: (tB + .12) / k.dur, pos: [2.5, 1.25, -10.3], look: [.8, .9, -6.2], fov: 54 }, { t: 1, pos: [2.4, 1.25, -10.1], look: [.8, .9, -6.2], fov: 52 }]);
    return t => {
      ivy.root.rotation.y = t > tB ? lerp(PI / 2 + .3, PI * .75, ease.inOut(clamp((t - tB) / .5))) : PI / 2 + .3;
      ivy.set(k.T, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }); km.setGlow(.5); dr.setGlow(.4);
    };
  });

  // 12. And standing there was me. Same hair, same pajamas, same glowing hand.
  S.shot('And standing there', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: .35, z: -2.1, face: PI - .15 });
    const iv2 = k.person('ivy2', { x: 0, z: -3.75, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    const tHair = k.at('Same hair'), tPj = k.at('same pajamas'), tHand = k.at('glowing hand');
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ t: 0, pos: [1.3, 1.55, -.2], look: [0, 1.15, -3.75], fov: 48 }, { t: tHair / k.dur, pos: [1.4, 1.5, -.6], look: [-.1, 1.35, -3.4], fov: 44 }, { t: (tPj + .3) / k.dur, pos: [1.4, 1.3, -.6], look: [-.1, .9, -3.4], fov: 46 }, { t: 1, pos: [2.6, 1.3, -.8], look: [.1, 1.0, -2.9], fov: 50 }]);
    return t => {
      const hand = ease.inOut(span(t, tHand - .4, tHand + .2));
      ivy.set(k.T, merge({ armR: { fwd: 1.3 * hand, out: -.05 } }, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      iv2.set(k.T, merge({ armR: { fwd: 1.3 * hand, out: -.05 } }, { face: { mouth: 'o', eyes: 'wide', brows: 'up' } }));
      km.setGlow(.4 + .6 * hand); km2.setGlow(.4 + .6 * hand); dr.setGlow(.3);
    };
  });

  // 13. She looked at me and said, in my town, every house
  S.shot('She looked at me', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: -.05, z: -1.4, face: PI });
    const iv2 = k.person('ivy2', { x: .05, z: -2.6, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ pos: [2.4, 1.5, .4], look: [-.3, 1.2, -2.0], fov: 50 }, { pos: [2.2, 1.45, .2], look: [-.3, 1.25, -2.0], fov: 48 }]);
    return t => {
      ivy.set(k.T, { face: { mouth: 'flat', eyes: 'wide', brows: 'up' } });
      iv2.root.position.z = lerp(-3.75, -2.6, ease.inOut(clamp(t / 1.0)));
      iv2.set(k.T, merge({ head: { roll: .1 } }, { face: { mouth: 'smile', brows: 'up' } }));
      km.setGlow(.6); km2.setGlow(.6); dr.setGlow(.3);
    };
  });

  // 14. has one door you're not allowed to open.
  S.shot('has one door', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.4 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: -.05, z: -1.4, face: PI });
    const iv2 = k.person('ivy2', { x: .05, z: -2.6, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ pos: [1.0, 1.45, .3], look: [-.2, 1.3, -2.4], fov: 44 }, { pos: [.95, 1.45, .1], look: [-.2, 1.3, -2.4], fov: 42 }]);
    return t => {
      ivy.set(k.T, { face: { mouth: 'flat', eyes: 'wide', brows: 'up' } });
      iv2.set(k.T, merge(pose.point('L', 0), { face: { mouth: 'smile', brows: 'up' } }));
      km.setGlow(.6); km2.setGlow(.6); dr.setGlow(.3);
    };
  });

  // 15. We both screamed. Then we both laughed.
  S.shot('We both screamed', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.6 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: -.05, z: -1.4, face: PI });
    const iv2 = k.person('ivy2', { x: .05, z: -2.6, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    const tL = k.at('both laughed');
    k.shake(0, .4, .08);
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ pos: [-3.6, 1.45, -2.0], look: [0, 1.15, -2.0], fov: 54 }, { pos: [-3.4, 1.45, -2.0], look: [0, 1.15, -2.0], fov: 54 }]);
    return t => {
      const sc = t < tL;
      const p = sc ? pose.scared() : merge(pose.cheer(k.T), {});
      ivy.set(k.T, merge(p, { face: sc ? { mouth: 'scream', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      iv2.set(k.T, merge(p, { face: sc ? { mouth: 'scream', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      km.setGlow(.6); km2.setGlow(.6); dr.setGlow(.3);
    };
  });

  // 16. Then we both asked the same question at the exact same time. Are you good at math?
  S.shot('Then we both asked', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.6 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: -.05, z: -1.4, face: PI });
    const iv2 = k.person('ivy2', { x: .05, z: -2.6, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    const tM = k.at('Are you good');
    const qs = [-1.4].map((z, i) => { const q = text3D('MATH?', .2, GOLD, { ei: .6 }); q.position.set(-.05, 1.95, z); q.rotation.y = PI; k.add(q); q.traverse(m => m.userData.fx = true); return q; });
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ pos: [-.95, 1.65, -3.35], look: [0, 1.45, -1.3], fov: 56 }, { pos: [-.9, 1.65, -3.3], look: [0, 1.45, -1.3], fov: 54 }]);
    return t => {
      const p = t > tM ? pose.point('R', .1) : {};
      ivy.set(k.T, merge(p, { face: { mouth: 'smile', brows: 'up' } })); iv2.set(k.T, merge(p, { face: { mouth: 'smile', brows: 'up' } }));
      qs.forEach(q => { q.visible = t > tM; q.scale.setScalar(Math.max(.01, ease.back(clamp((t - tM) / .3)))); });
      km.setGlow(.6); km2.setGlow(.6); dr.setGlow(.3);
    };
  });

  // 17. She is. I'm not. But I'm amazing at history, and she's terrible.
  S.shot('She is.', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.6 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k); dr.userData.panel.rotation.y = 1.7;
    const ivy = k.person('ivy', { x: -.05, z: -1.4, face: PI });
    const iv2 = k.person('ivy2', { x: .05, z: -2.6, face: 0 });
    const km = keyMark(k, ivy), km2 = keyMark(k, iv2);
    const tN = k.at("I'm not"), tH = k.at('amazing at history'), tT = k.at("she's terrible");
    const mk = (txt, c, x, z) => { const [sub, gr] = txt.split(' '); const s = group(k.world, x, 2.3, z); s.rotation.y = -PI / 2; const a = text3D(gr, .36, c, { ei: .7 }); const b2 = text3D(sub, .13, '#ffffff', { ei: .5 }); b2.position.y = .42; s.add(a); s.add(b2); s.traverse(m => m.userData.fx = true); return s; };
    const marks = [[mk('MATH A+', '#5fd068', .05, -2.6), 0, tN], [mk('MATH F', RED, -.05, -1.4), tN, tH], [mk('HISTORY A+', '#5fd068', -.05, -1.4), tH, 99], [mk('HISTORY F', RED, .05, -2.6), tT, 99]];
    k.shadow(0, 0, -3.6, 10);
    k.cam([{ pos: [-3.7, 1.7, -2.0], look: [0, 1.6, -2.0], fov: 56 }, { pos: [-3.55, 1.7, -2.0], look: [0, 1.6, -2.0], fov: 56 }]);
    return t => {
      ivy.set(k.T, merge(t > tH ? pose.cheer(k.T) : t > tN ? pose.shrug() : {}, { face: t > tH ? { mouth: 'grin', eyes: 'happy' } : t > tN ? { mouth: 'frown', brows: 'sad' } : { mouth: 'smile' } }));
      iv2.set(k.T, merge(t < tN ? pose.cheer(k.T) : t > tT ? pose.shrug() : {}, { face: t > tT ? { mouth: 'frown', brows: 'sad' } : { mouth: 'grin', eyes: 'happy' } }));
      marks.forEach(([m, a, b]) => { const on = t >= a && t < b; m.visible = on; m.scale.setScalar(Math.max(.01, ease.back(clamp((t - a) / .25)))); });
      km.setGlow(.6); km2.setGlow(.6); dr.setGlow(.3);
    };
  });

  // 18. So now, every night at eight, we slide our homework under the door.
  S.shot('So now, every night', k => {
    k.palette(NIGHT);
    basement(k, { night: true, bulb: 1.8 });
    basement(k, { zs: -1, night: true, bulb: 1.8 });
    const dr = redWall(k);
    const ivy = k.person('ivy', { x: -.9, z: -1.6, face: PI + .5 });
    const km = keyMark(k, ivy);
    const tS = k.at('slide our homework');
    const clockT = text3D('8:00', .45, GOLD, { ei: .7 }); clockT.position.set(-1.2, 2.35, -3.45); k.add(clockT); clockT.traverse(m => m.userData.fx = true);
    const papers = [0, 1, 2].map(i => { const p = paper('#ffffff'); p.scale.setScalar(.55); p.position.set(-.3 + i * .3, .006, -4.4); p.rotation.y = 0; k.add(p, { col: 'paper' + i, dyn: true }); return p; });
    k.allow('paper*', 'floor*');
    k.shadow(0, 0, -3, 8);
    k.cam([{ pos: [2.2, 1.7, 1.4], look: [-.5, .7, -2.9], fov: 56 }, { pos: [2.0, 1.5, 1.0], look: [-.4, .5, -3.0], fov: 54 }]);
    return t => {
      papers.forEach((p, i) => { const u = ease.out(span(t, tS + i * .4, tS + i * .4 + .8)); p.position.z = lerp(-4.4, -2.9, u); });
      ivy.set(k.T, { head: { pitch: .4 }, face: { mouth: 'grin', eyes: 'happy', look: [0, -1] } });
      km.setGlow(.6); dr.setGlow(.3 + .2 * Math.sin(k.T * 2));
    };
  });

  // 19. We both have straight A's. But last night, every other door in town started knocking, too.
  S.shot('We both have straight', k => {
    k.palette(NIGHT);
    const doors = town(k, true, { spots: [[-7, -6.5], [0, -7.5], [7, -6.5], [-12, -2], [12, -2]], mine: 1 });
    const ivy = k.person('ivy', { x: 0, z: 1.2, face: .3 });
    const km = keyMark(k, ivy);
    const tK = k.at('every other door'), tL = k.at('last night');
    const card = group(); block(.62, .44, .03, '#ffffff', { parent: card, r: .02 }); const ta = text3D('AAAA', .12, '#2fb36b', { ei: .3 }); ta.position.set(0, .14, .02); card.add(ta); ta.traverse(m => m.userData.fx = true);
    L.carry(ivy, card, { fit: true, hy: .05 });
    card.traverse(m => { if (m.isMesh && !m.userData.fx) collider(m, 'card', true); }); k.allow('card', ivy.id + ':*');
    const bangs = doors.map((d, i) => { const b = text3D('KNOCK', .35, '#ffffff', { ei: .7 }); b.position.copy(d.position).add(new THREE.Vector3(.6, 2.3, 0)); b.rotation.y = .6; k.add(b); b.traverse(m => m.userData.fx = true); return b; });
    k.shadow(0, 0, -2, 16);
    k.cam([{ t: 0, pos: [0, 1.4, 4.0], look: [0, 1.2, 1.2], fov: 46 }, { t: (tL - .1) / k.dur, pos: [0, 1.5, 4.4], look: [0, 1.3, 1.2], fov: 48 }, { t: (tK + .4) / k.dur, pos: [1.3, 1.25, 3.8], look: [-1.6, 2.2, -4], fov: 60 }, { t: 1, pos: [1.25, 1.25, 3.6], look: [-1.6, 2.2, -4], fov: 60 }]);
    return t => {
      ivy.set(k.T, merge(t > tL ? {} : L.CARRY, { face: t > tK ? { mouth: 'o', eyes: 'wide', brows: 'up' } : { mouth: 'grin', eyes: 'happy' } }));
      card.visible = t < tL;
      doors.forEach((d, i) => { const ph = (t - tK - i * .13); const on = ph > 0 && (ph % .5) < .1; d.userData.panel.rotation.y = on ? -.03 : 0; bangs[i].visible = t > tK + i * .13 && (ph % 1) < .55; });
      km.setGlow(t > tK ? .7 + .3 * Math.sin(k.T * 9) : .5);
    };
  });

  // 20. And I've got the only key.
  S.shot("And I've got", k => {
    k.palette(NIGHT);
    const doors = town(k, true, { spots: [[-7, -6.5], [0, -7.5], [7, -6.5], [-12, -2], [12, -2]], mine: 1 });
    const ivy = k.person('ivy', { x: 0, z: 1.2, face: 0 });
    const km = keyMark(k, ivy);
    const tK = k.at('only key');
    const sp = burst({ n: 26, colors: [GOLD, '#ffffff'], glow: true, speed: 1.4, gravity: -.4, life: 1.5, size: .05, seed: 8 }); k.add(sp);
    const hl = pointLight(GOLD, 0, 5); k.light(hl);
    k.shadow(0, 0, -1, 12);
    k.cam([{ pos: [.4, 1.5, 4.0], look: [0, 1.5, 0], fov: 50 }, { pos: [.2, 1.5, 3.4], look: [0, 1.6, 0], fov: 48 }]);
    return t => {
      const up = ease.inOut(span(t, 0, .6));
      ivy.set(k.T, merge({ armR: { fwd: 2.6 * up, out: -.05 } }, { face: { mouth: 'grin', brows: 'up', eyes: t > tK ? 'happy' : 'open' } }));
      doors.forEach((d, i) => { d.userData.panel.rotation.y = ((t + i * .17) % .5) < .1 ? -.03 : 0; });
      km.setGlow(1); const v = new THREE.Vector3(); km.getWorldPosition(v); sp.position.copy(v); sp.update(t - tK); hl.position.copy(v).add(new THREE.Vector3(0, 0, .5)); hl.intensity = 4;
    };
  });

  // ---------- sound ----------
  S.music([{ at: 0, mood: 'mystery' }, { at: 'Last Friday', mood: 'spooky' }, { at: 'We both screamed', mood: 'comedy' }, { at: 'But last night', mood: 'mystery' }]);
  S.sfx('magic', 'shaped like a key', { gain: .6 });
  S.sfx('chime', 'it glows');
  S.sfx('knock', 'knocks'); S.sfx('knock', 'Three times'); S.sfx('knock', 'Three times', { at: .35 });
  S.sfx('knock', 'Very politely', { gain: .6 }); S.sfx('knock', 'Very politely', { at: .4, gain: .6 }); S.sfx('knock', 'Very politely', { at: .8, gain: .6 });
  S.sfx('knock', 'knocked back'); S.sfx('knock', 'knocked back', { at: .3 }); S.sfx('knock', 'knocked back', { at: .6 });
  S.sfx('whisper', 'went quiet', { gain: .5 });
  S.sfx('door', 'it opened'); S.sfx('magic', 'it opened', { at: .2, gain: .6 });
  S.sfx('gasp', 'standing there was me', { gain: .6 });
  S.sfx('chime2', 'glowing hand');
  S.sfx('crash', 'both screamed', { gain: .4 }); S.sfx('gasp', 'both screamed');
  S.sfx('ding', 'good at math');
  S.sfx('coin', 'She is.'); S.sfx('slidedown', "I'm not.", { gain: .5 }); S.sfx('tada', 'amazing at history', { gain: .5 });
  S.sfx('paper', 'slide our homework'); S.sfx('paper', 'under the door');
  S.sfx('ding', 'straight');
  S.sfx('knock', 'started knocking'); S.sfx('knock', 'started knocking', { at: .2 }); S.sfx('knock', 'started knocking', { at: .45 }); S.sfx('knock', 'too.');
  S.sfx('magic', 'only key');
}
