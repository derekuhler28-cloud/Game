// Shared helpers for the v2 (avatar-style) videos, 21 and up.
import { THREE, box, block, group, ease, clamp, shade, mat } from './core.js';
import { text3D, ground } from './world.js';

export const fxAll = o => { o.traverse(m => { m.userData.fx = true; delete m.userData.col; }); return o; };

// floating 3D word(s) that pop in
export function label(k, str, c, x, y, z, s = .3, ry = 0) {
  const t = text3D(str, s, c, { ei: .3 }); t.position.set(x, y, z); t.rotation.y = ry; fxAll(t); k.add(t); return t;
}
export function pop(o, t, t0, t1 = 1e9) { o.visible = t > t0 && t < t1; o.scale.setScalar(Math.max(.01, ease.back(clamp((t - t0) / .3)))); }

// a cat that stands like a person (so it can copy poses): small avatar with ears, nose, whiskers and a tail
export function catSpec(name, c = '#ff9f43', o = {}) {
  const belly = o.belly || '#fff1de';
  return {
    name, age: o.age || 'small', skin: c, hair: { style: 'none' }, top: { type: 'apron', color: c, apron: belly }, pants: c, shoes: '#ffffff',
    blush: '#ff9db5', brow: shade(c, .6).getStyle(), talk: false,
    extras: p => {
      const d = p.d, hd = d.headD / 2;
      for (const s of [-1, 1]) {
        block(d.headW * .26, d.headH * .3, d.headD * .16, c, { parent: p.head, x: s * d.headW * .3, y: d.headH - .01, z: -.02 });
        box(d.headW * .13, d.headH * .16, .01, '#ffb3c7', { parent: p.head, x: s * d.headW * .3, y: d.headH + d.headH * .12, z: -.02 + d.headD * .08 + .006, r: 0, cast: false });
        for (const w of [-1, 1]) { const m = box(.16, .008, .008, '#ffffff', { parent: p.head, x: s * (d.headW * .36), y: d.headH * .32 + w * .02, z: hd + .012, rz: w * .12 * s, r: 0, cast: false }); m.userData.fx = true; }
      }
      box(.06, .04, .02, '#ff7a9c', { parent: p.head, y: d.headH * .36, z: hd + .01, r: .01, cast: false });
      const tail = group(p.torso, 0, d.torH * .12, -d.torD / 2 - .02);
      const tm = box(.08, .08, .42, c, { parent: tail, z: -.19, rx: -.9 }); tm.userData.fx = true;
      p.tail = tail;
    },
    ...o.spec,
  };
}

// put a prop in a hand (follows the hand, no collisions). The prop's local +y points along the arm.
export function inHand(person, side, obj, dy = 0) {
  fxAll(obj); const h = person.arms[side === 'L' ? 0 : 1].userData.hold; obj.position.y += dy; h.add(obj); return obj;
}

// an outdoor set: palette, backdrop town and grass
export function outdoor(k, P, o = {}) {
  k.palette(P); k.backdropOpts = { r0: o.r0 ?? 30, ...(o.bd || {}) };
  return ground(k, o.grass || '#7fd35e', { tile: o.tile ?? 4 });
}

// a ceiling for rooms (fx, no shadow)
export function ceiling(k, w = 12, d = 10, y = 4.1, c = '#ffffff') { const m = box(w, .2, d, c, { y: y + .1, cast: false }); m.userData.fx = true; k.add(m); return m; }

// world position of a person's hand end
export function handPos(person, side = 'R') { person.root.updateMatrixWorld(true); const v = new THREE.Vector3(); person.arms[side === 'L' ? 0 : 1].userData.hold.getWorldPosition(v); return v; }

// a hair bow for girls' avatars: extras: bowExtra('#ff5fa2')
export const bowExtra = (c = '#ff5fa2', side = 1) => p => {
  const d = p.d, x = side * d.headW * .22;
  for (const sx of [-1, 1]) box(.11, .1, .05, c, { parent: p.head, x: x + sx * .07, y: d.headH + .1, z: -.02, rz: sx * .3 });
  box(.05, .05, .055, shade(c, .8).getStyle(), { parent: p.head, x, y: d.headH + .1, z: -.02 });
};

// a fair tent with a striped roof. Front faces +z.
export function tent(c = '#ff5a4e', c2 = '#ffffff', w = 3, d = 2.6, h = 2.2) {
  const g = group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.1, h, .1, '#f4f4f4', { parent: g, x: sx * (w / 2 - .1), z: sz * (d / 2 - .1) });
  block(w, .7, .06, c, { parent: g, y: .1, z: -d / 2 + .05 });
  block(w, .9, d * .3, c2, { parent: g, y: .02, z: -d / 2 + d * .15 + .1 });
  for (let i = 0; i < 4; i++) { const f = 1 - i / 4; block(w * f + .2, .26, d * f + .2, i % 2 ? c2 : c, { parent: g, y: h + i * .26 }); }
  return g;
}
export function hay(w = 1.2, h = .6, d = .7) { const g = group(); block(w, h, d, '#e8c45a', { parent: g }); for (const s of [-1, 1]) box(.04, h + .01, d + .01, '#c9a03a', { parent: g, x: s * w * .25, y: h / 2, r: 0 }); return g; }
