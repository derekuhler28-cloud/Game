// Blocky people. Square head, body, arms, legs, eyes. Original proportions:
// big toy head, short body, arms hung beside the body with a clear gap.
//
// Anti-phasing rules built into the rig:
//  * Arms hang in their own slab beside the body (gap = armGap), legs in their own slabs.
//  * Every joint pivots at the edge where the part meets its parent. After a joint
//    rotates, the part is slid along its parent (down for arms/legs, up for the head)
//    so no rotated corner can enter the parent. (joint compensation)
//  * After posing, the whole person is lifted so the lowest point sits exactly on the floor.
//  * Head turning is limited while an arm is raised next to the head.
import { THREE, box, group, mat, canvasTex, clamp, lerp, rng, noise1, collider, STYLE, boxGeo } from './core.js';

export const DIMS = {
  kid:   { legL: .46, legW: .21, legD: .26, hipX: .135, torW: .52, torH: .50, torD: .32, armL: .48, armW: .16, armD: .19, armGap: .05, headW: .56, headH: .54, headD: .52 },
  teen:  { legL: .62, legW: .23, legD: .28, hipX: .145, torW: .56, torH: .60, torD: .34, armL: .60, armW: .17, armD: .20, armGap: .05, headW: .56, headH: .55, headD: .52 },
  adult: { legL: .66, legW: .24, legD: .29, hipX: .155, torW: .62, torH: .66, torD: .36, armL: .64, armW: .18, armD: .21, armGap: .05, headW: .58, headH: .56, headD: .54 },
  big:   { legL: .62, legW: .27, legD: .32, hipX: .17,  torW: .78, torH: .70, torD: .48, armL: .62, armW: .19, armD: .22, armGap: .05, headW: .60, headH: .58, headD: .56 },
  small: { legL: .30, legW: .17, legD: .20, hipX: .11,  torW: .42, torH: .40, torD: .27, armL: .36, armW: .13, armD: .15, armGap: .06, headW: .50, headH: .48, headD: .46 },
  baby:  { legL: .16, legW: .13, legD: .15, hipX: .08,  torW: .32, torH: .30, torD: .22, armL: .24, armW: .11, armD: .12, armGap: .03, headW: .44, headH: .42, headD: .40 },
};

// v2 avatar proportions: legs side by side under a square torso, chunky arms right beside it, round-cornered head.
export const DIMS2 = {
  kid:   { legL: .52, legW: .25, legD: .25, hipX: .125, torW: .50, torH: .52, torD: .25, armL: .52, armW: .23, armD: .24, armGap: .015, headW: .44, headH: .42, headD: .42 },
  teen:  { legL: .66, legW: .27, legD: .27, hipX: .135, torW: .54, torH: .60, torD: .27, armL: .60, armW: .25, armD: .26, armGap: .015, headW: .46, headH: .44, headD: .44 },
  adult: { legL: .70, legW: .29, legD: .29, hipX: .145, torW: .58, torH: .66, torD: .29, armL: .66, armW: .27, armD: .28, armGap: .015, headW: .48, headH: .46, headD: .46 },
  big:   { legL: .66, legW: .32, legD: .34, hipX: .20,  torW: .80, torH: .70, torD: .44, armL: .64, armW: .28, armD: .30, armGap: .015, headW: .50, headH: .48, headD: .48 },
  small: { legL: .34, legW: .20, legD: .20, hipX: .10,  torW: .40, torH: .40, torD: .22, armL: .40, armW: .19, armD: .20, armGap: .015, headW: .40, headH: .38, headD: .38 },
  baby:  { legL: .18, legW: .14, legD: .15, hipX: .07,  torW: .30, torH: .30, torD: .20, armL: .26, armW: .13, armD: .14, armGap: .01,  headW: .36, headH: .34, headD: .34 },
};

let lipSource = () => 0;          // (speaker, T) -> 0..1
export function setLipSource(fn) { lipSource = fn; }
const ids = new Map();
export function resetIds() { ids.clear(); }

const SKINS = ['#f1c7a3', '#e0ac85', '#c98d63', '#a8714c', '#7d5137', '#5c3a26'];
export { SKINS };

// ---------- clothes ----------
function shirtTex(spec) {
  const t = spec.top || {};
  const base = t.color || '#4a90d9', dark = new THREE.Color(base).multiplyScalar(.72).getStyle();
  const light = new THREE.Color(base).lerp(new THREE.Color('#fff'), .35).getStyle();
  const hi = STYLE.v2 ? 4 : 1;
  return canvasTex(32 * hi, 32 * hi, (g) => {
    g.scale(hi, hi);
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(base, 0, 0, 32, 32);
    switch (t.type) {
      case 'hoodie': R(dark, 8, 20, 16, 8); R('#f3f3f3', 12, 2, 2, 9); R('#f3f3f3', 18, 2, 2, 9); R(dark, 10, 0, 12, 2); break;
      case 'raincoat': R(dark, 0, 0, 32, 4); R(dark, 15, 0, 2, 32); for (let y = 8; y < 30; y += 7) R('#333', 18, y, 3, 3); break;
      case 'overalls': R(t.shirt || '#f5f5f5', 0, 0, 32, 32); R(base, 7, 12, 18, 20); R(base, 0, 26, 32, 6); R(base, 7, 0, 4, 13); R(base, 21, 0, 4, 13); R('#ffd34d', 8, 12, 2, 2); R('#ffd34d', 22, 12, 2, 2); R(dark, 12, 17, 8, 5); break;
      case 'jacket': R(t.shirt || '#222', 11, 0, 10, 32); R('#ddd', 15, 0, 2, 32); R(dark, 0, 0, 11, 3); R(dark, 21, 0, 11, 3); R(dark, 3, 20, 6, 2); R(dark, 23, 20, 6, 2); break;
      case 'stars': for (let i = 0; i < 9; i++) { const x = (i * 11) % 28 + 2, y = (i * 7) % 26 + 3; R('#fff6a8', x + 1, y, 1, 3); R('#fff6a8', x, y + 1, 3, 1); } R(dark, 0, 0, 32, 3); break;
      case 'stripes': for (let y = 0; y < 32; y += 6) R(t.stripe || '#fff', 0, y, 32, 3); break;
      case 'vest': R(t.shirt || '#f0e6d0', 0, 0, 32, 32); R(base, 0, 0, 12, 32); R(base, 20, 0, 12, 32); R(dark, 2, 14, 7, 6); R(dark, 23, 14, 7, 6); R(dark, 2, 24, 7, 5); R(dark, 23, 24, 7, 5); break;
      case 'robe': R('#1b1b22', 0, 0, 32, 32); R('#f4f4f4', 11, 0, 10, 6); R('#f4f4f4', 13, 6, 6, 3); R('#2c2c36', 15, 9, 2, 23); break;
      case 'horse': R('#ff8a1f', 0, 0, 32, 32); R('#c85a00', 0, 0, 32, 3); R('#c85a00', 0, 29, 32, 3);
        // little blocky horse
        R('#6b3b1a', 9, 13, 13, 7); R('#6b3b1a', 20, 8, 4, 8); R('#6b3b1a', 22, 7, 5, 4); R('#3a1f0c', 19, 8, 2, 5);
        R('#6b3b1a', 10, 20, 2, 6); R('#6b3b1a', 19, 20, 2, 6); R('#3a1f0c', 7, 13, 2, 5); break;
      case 'dino': for (let x = 2; x < 32; x += 8) { R(light, x, 6, 4, 4); R(light, x + 1, 4, 2, 2); } R(dark, 6, 16, 4, 4); R(dark, 20, 22, 5, 4); R(dark, 12, 25, 3, 3); break;
      case 'suit': R(t.shirt || '#fff', 12, 0, 8, 22); R(t.tie || '#c0272d', 15, 2, 3, 16); R(dark, 0, 0, 12, 2); R(dark, 20, 0, 12, 2); R('#e8c45a', 6, 12, 3, 3); break;
      case 'nurse': R('#ffffff', 0, 0, 32, 32); R(base, 0, 0, 32, 4); R(base, 13, 10, 6, 14); R(base, 9, 14, 14, 6); break;
      case 'apron': R(t.apron || '#fff', 7, 6, 18, 26); R(t.apron || '#fff', 12, 0, 8, 6); break;
      case 'dress': R(dark, 0, 18, 32, 3); R(light, 12, 0, 8, 3); break;
      case 'sweater': for (let y = 6; y < 32; y += 10) R(light, 0, y, 32, 3); break;
      case 'tshirt': default: R(dark, 10, 0, 12, 2); break;
    }
    if (t.badge) { R(t.badge, 21, 9, 5, 5); }
  }, { smooth: STYLE.v2 });
}

function skinOf(spec) { return spec.skin || '#e0ac85'; }

// ---------- hair ----------
function addHair(spec, head, d) {
  const h = spec.hair || {}; const c = h.color || '#3b2a1e';
  const hw = d.headW / 2, hh = d.headH, hd = d.headD / 2;
  const R = rng(spec.name || 'x');
  const P = { parent: head };
  const hat = (spec.hat || '') !== '';
  const top = (ext = .02, th = .1) => box(d.headW + ext * 2, th, d.headD + ext * 2, c, { ...P, y: hh + th / 2 - .02 });
  const side = (yb, yt, th = .025) => { for (const s of [-1, 1]) box(th, yt - yb, d.headD * .8, c, { ...P, x: s * (hw + th / 2), y: (yb + yt) / 2, z: -d.headD * .1 }); };
  const back = (yb, yt = hh, th = .03, w = d.headW) => box(w, yt - yb, th, c, { ...P, y: (yb + yt) / 2, z: -(hd + th / 2) });
  const fringe = (yb, w = d.headW + .04, th = .04) => box(w, hh - yb + .02, th, c, { ...P, y: (yb + hh + .02) / 2, z: hd + th / 2 });
  switch (h.style) {
    case 'messy': {
      top(.02, .11); side(hh * .5, hh, .024); back(hh * .25);
      for (let i = 0; i < 7; i++) box(R.range(.1, .16), R.range(.07, .15), R.range(.1, .16), c, { ...P, x: R.range(-hw * .7, hw * .7), y: hh + .08 + R.range(0, .04), z: R.range(-hd * .7, hd * .7), ry: R.range(-.6, .6) });
      for (let i = 0; i < 4; i++) box(R.range(.11, .17), R.range(.09, .15), .05, c, { ...P, x: -hw * .6 + i * hw * .42, y: hh - .06, z: hd + .025, rz: R.range(-.25, .25) });
      break;
    }
    case 'braids': {
      top(.02, .1); side(hh * .45, hh, .022); back(hh * .3);
      box(d.headW + .04, .05, .03, c, { ...P, y: hh - .03, z: hd + .015 });
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++) box(.1, .11, .09, c, { ...P, x: s * hw * .55, y: hh * .45 - i * .115, z: -(hd + .065), rz: (i % 2 ? .08 : -.08) });
        box(.07, .05, .07, h.tie || '#ffd23f', { ...P, x: s * hw * .55, y: hh * .45 - 5 * .115 + .02, z: -(hd + .065) });
      }
      break;
    }
    case 'curly': {
      top(.02, .08);
      for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) box(.15, R.range(.1, .17), .15, c, { ...P, x: ix * hw * .4, y: hh + .08, z: iz * hd * .4, ry: R.range(-.3, .3) });
      side(hh * .55, hh, .024); back(hh * .3);
      for (let i = 0; i < 5; i++) box(.12, .1, .05, c, { ...P, x: -hw * .75 + i * hw * .38, y: hh - .03, z: hd + .025 });
      break;
    }
    case 'ponytail': {
      top(.02, .1); side(hh * .45, hh, .022); back(hh * .3);
      box(d.headW + .04, .07, .035, c, { ...P, y: hh - .04, z: hd + .017 });
      box(.12, .08, .08, h.tie || '#ff4d6d', { ...P, y: hh * .82, z: -(hd + .07) });
      box(.15, .34, .13, c, { ...P, y: hh * .82 - .12, z: -(hd + .14), rx: .5 });
      break;
    }
    case 'spiky': {
      top(.02, .07);
      for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) box(.12, R.range(.2, .32), .12, c, { ...P, x: ix * hw * .6, y: hh + .14, z: iz * hd * .6, rz: ix * .12, rx: -iz * .12 });
      side(hh * .6, hh, .022); back(hh * .4);
      break;
    }
    case 'bob': {
      top(.02, .1); side(hh * .2, hh, .025); back(hh * .1, hh, .035);
      fringe(hh * .72);
      break;
    }
    case 'bowl': {
      top(.025, .13); side(hh * .5, hh, .026); back(hh * .35, hh, .035);
      fringe(hh * .7, d.headW + .05, .045);
      break;
    }
    case 'long': {
      top(.02, .1); side(.04, hh, .025); back(-0.28, hh, .04, d.headW * .9);
      box(d.headW * .5, .08, .04, c, { ...P, x: -hw * .3, y: hh - .05, z: hd + .02, rz: .15 });
      break;
    }
    case 'bigcurly': {
      top(.02, .08);
      for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) if (!hat || iz < -1) box(.16, R.range(.08, .14), .16, c, { ...P, x: ix * hw * .4, y: hh + .06, z: iz * hd * .4 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(.025, .12, .14, c, { ...P, x: s * (hw + .0125), y: hh * .4 + i * .12, z: -.05 + (i % 2) * .08 });
      back(.02, hh, .045);
      for (let i = 0; i < 4; i++) box(.06, .07, .05, c, { ...P, x: -hw * .9 + i * .02 + (i < 2 ? 0 : hw * 1.7 - .04), y: hh * .3 - (i % 2) * .06, z: -(hd + .07) });
      break;
    }
    case 'bun': {
      top(.02, .1); side(hh * .45, hh, .022); back(hh * .3);
      box(.2, .16, .2, c, { ...P, y: hh + .14, z: -.06 });
      break;
    }
    case 'side-only': side(hh * .5, hh * .85, .022); back(hh * .3, hh * .85); break;
    case 'balding': side(hh * .4, hh * .8, .022); back(hh * .3, hh * .8); break;
    case 'none': break;
    case 'short': default: {
      top(.02, .09); side(hh * .55, hh, .022); back(hh * .35);
      box(d.headW * .7, .06, .035, c, { ...P, x: hw * .1, y: hh - .03, z: hd + .017 });
      break;
    }
  }
  if (h.mustache) box(.2, .045, .03, h.mustache === true ? c : h.mustache, { ...P, y: hh * .34, z: hd + .015 });
  if (h.beard) { box(d.headW * .85, hh * .22, .035, c, { ...P, y: hh * .12, z: hd + .017 }); }
}

function addHat(spec, head, d) {
  const hw = d.headW / 2, hh = d.headH, hd = d.headD / 2;
  const P = { parent: head };
  switch (spec.hat) {
    case 'hardhat':
      box(d.headW + .1, .15, d.headD + .1, spec.hatColor || '#ffcc1a', { ...P, y: hh + .09, m: { rough: .4 } });
      box(d.headW * .5, .06, d.headD + .12, spec.hatColor || '#ffcc1a', { ...P, y: hh + .19, m: { rough: .4 } });
      box(d.headW + .1, .03, .1, spec.hatColor || '#ffcc1a', { ...P, y: hh + .02, z: hd + .09, m: { rough: .4 } });
      break;
    case 'helmet':
      box(d.headW + .08, .14, d.headD + .08, spec.hatColor || '#3fa7ff', { ...P, y: hh + .07, m: { rough: .35 } });
      box(.08, .04, d.headD + .1, '#ffffff', { ...P, y: hh + .155 });
      break;
    case 'crown': {
      const g = spec.hatColor || '#ffd23f';
      box(d.headW + .04, .1, d.headD + .04, g, { ...P, y: hh + .06, m: { metal: .6, rough: .3, emissive: g, ei: .25 } });
      for (let i = -2; i <= 2; i++) box(.07, .12, .07, g, { ...P, x: i * hw * .42, y: hh + .17, z: hd - .01, m: { metal: .6, rough: .3, emissive: g, ei: .25 } });
      for (let i = -2; i <= 2; i++) box(.07, .12, .07, g, { ...P, x: i * hw * .42, y: hh + .17, z: -hd + .01, m: { metal: .6, rough: .3, emissive: g, ei: .25 } });
      box(.06, .06, .02, '#e23b5a', { ...P, y: hh + .07, z: hd + .03, m: { emissive: '#e23b5a', ei: .4 } });
      break;
    }
    case 'cap':
      box(d.headW + .04, .12, d.headD + .04, spec.hatColor || '#d33', { ...P, y: hh + .05 });
      box(d.headW * .8, .03, .18, spec.hatColor || '#d33', { ...P, y: hh + .01, z: hd + .09 });
      break;
    case 'tophat':
      box(d.headW + .12, .03, d.headD + .12, '#1a1a1a', { ...P, y: hh + .015 });
      box(d.headW * .78, .32, d.headD * .78, '#1a1a1a', { ...P, y: hh + .19 });
      box(d.headW * .79, .05, d.headD * .79, '#b22', { ...P, y: hh + .06 });
      break;
    case 'party': {
      const c = spec.hatColor || '#ff5fa2';
      for (let i = 0; i < 4; i++) box(.26 - i * .06, .07, .26 - i * .06, i % 2 ? '#ffe14d' : c, { ...P, y: hh + .03 + i * .07 });
      break;
    }
    case 'nurse': box(.3, .1, .2, '#ffffff', { ...P, y: hh + .05, z: .05 }); box(.06, .04, .01, '#e33', { ...P, y: hh + .06, z: .155 }); break;
    case 'police': box(d.headW + .04, .1, d.headD + .04, '#1d2d5c', { ...P, y: hh + .05 }); box(d.headW * .8, .03, .16, '#111', { ...P, y: hh + .01, z: hd + .08 }); box(.08, .06, .01, '#ffd23f', { ...P, y: hh + .07, z: hd + .025 }); break;
    case 'chef': box(d.headW * .8, .26, d.headD * .8, '#fff', { ...P, y: hh + .13 }); break;
  }
}

// ---------- face ----------
function addFace(spec, head, d0, look) {
  const fk = STYLE.v2 ? d0.headW / .56 : 1;
  const d = fk === 1 ? d0 : { ...d0, headW: .56, headH: d0.headH / fk, headD: d0.headD / fk };
  const hh = d.headH, hd = d.headD / 2;
  const face = group(head, 0, 0, d0.headD / 2);
  face.scale.setScalar(fk);
  const ec = look.eyes;
  const eyeY = hh * .52, eyeX = d.headW * .19;
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const eg = group(face, s * eyeX, eyeY, .006);
    const e = box(STYLE.v2 ? .09 : .085, STYLE.v2 ? .125 : .11, .02, ec, { parent: eg, r: STYLE.v2 ? .009 : 0.008, cast: false });
    const hl = box(.026, .026, .01, '#ffffff', { parent: eg, x: .018, y: .026, z: .012, r: 0, cast: false, m: { emissive: '#ffffff', ei: .3 } });
    if (look.eyeGlow) { e.material = mat(ec, { emissive: ec, ei: 1.2 }); hl.visible = false; }
    eyes.push(eg);
    const bg = group(face, s * eyeX, eyeY + .095, .008);
    box(.13, .028, .02, look.brow, { parent: bg, r: 0, cast: false });
    brows.push(bg);
  }
  if (look.blush) for (const s of [-1, 1]) box(.07, .035, .01, look.blush, { parent: face, x: s * (eyeX + .05), y: eyeY - .085, z: .004, r: 0, cast: false });
  const mouth = group(face, 0, hh * .24, .008);
  const mid = box(.14, .03, .02, look.mouth, { parent: mouth, r: 0, cast: false });
  const teeth = box(.12, .02, .021, '#ffffff', { parent: mouth, r: 0, cast: false }); teeth.visible = false;
  const cL = box(.03, .03, .02, look.mouth, { parent: mouth, x: .085, r: 0, cast: false });
  const cR = box(.03, .03, .02, look.mouth, { parent: mouth, x: -.085, r: 0, cast: false });
  return { face, eyes, brows, mouth, mid, teeth, cL, cR };
}

function limbBox(pivot, only = null) {
  const bb = new THREE.Box3();
  pivot.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(pivot.matrixWorld).invert();
  pivot.traverse(o => {
    if (!o.isMesh) return;
    if (only && o !== only) return;
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    bb.union(b);
  });
  const c = [];
  for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) c.push(new THREE.Vector3(x, y, z));
  return { bb, corners: c };
}

const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _e = new THREE.Euler();

export class Person {
  // spec: { name, age, skin, hair:{style,color,...}, top:{type,color,...}, pants, shoes, hat, hatColor,
  //         look:'normal'|'shadow'|'gold'|'stone'|'ice', speaker, eyes, sleeves:'long'|'short', shorts }
  constructor(spec, o = {}) {
    this.spec = spec;
    const base = spec.name || 'person';
    const n = (ids.get(base) || 0) + 1; ids.set(base, n);
    this.id = n === 1 ? base : base + n;
    this.speaker = spec.speaker || null;
    this.talkEnabled = spec.talk ?? true;
    const d = this.d = { ...(STYLE.v2 ? DIMS2 : DIMS)[spec.age || 'kid'], ...(spec.dims || {}) };
    const s = spec.scale || 1;
    const lookKind = spec.look || 'normal';
    const flat = { shadow: '#101018', gold: '#ffc83a', stone: '#9a9aa2', ice: '#bfe8ff', bronze: '#b07a3a' }[lookKind];
    const flatMat = flat ? mat(flat, lookKind === 'gold' ? { emissive: '#ffb000', ei: .55, rough: .4, metal: .3 } : lookKind === 'shadow' ? { rough: 1 } : lookKind === 'bronze' ? { metal: .55, rough: .35 } : lookKind === 'ice' ? { opacity: .8, rough: .1 } : { rough: .9 }) : null;
    const M = c => flatMat || mat(c);
    const skin = skinOf(spec);
    const look = {
      eyes: lookKind === 'shadow' ? (spec.eyeColor || '#f4f4ff') : lookKind === 'gold' ? '#fff6d0' : flat ? '#555' : (spec.eyes || '#1d1a22'),
      eyeGlow: lookKind === 'shadow' || lookKind === 'gold',
      brow: flat ? (lookKind === 'shadow' ? '#101018' : '#777') : (spec.brow || (spec.hair && spec.hair.color) || '#3b2a1e'),
      mouth: lookKind === 'shadow' ? '#26263a' : flat ? '#666' : '#5a1f1f',
      blush: flat ? null : (spec.blush === false ? null : '#ff8d8d'),
    };
    if (flat) { look.brow = lookKind === 'shadow' ? '#101018' : flat; }

    this.root = new THREE.Group(); this.root.name = this.id;
    this.root.scale.setScalar(s);
    this.scale = s;
    const hips = this.hips = group(this.root, 0, d.legL, 0);
    const col = (m, part) => { m.traverse(o => { if (o.isMesh) collider(o, `${this.id}:${part}`, true); }); };

    // legs
    const shoeH = .08 * (d.legL / .46) ** .3;
    const pants = spec.pants || '#34495e', shoes = spec.shoes || '#2b2b2b';
    this.legs = [];
    for (const sd of [1, -1]) {
      const p = group(hips, sd * d.hipX, 0, 0);
      const legLen = d.legL - shoeH;
      if (spec.shorts) {
        box(d.legW, legLen * .4, d.legD, M(pants), { parent: p, y: -legLen * .2 });
        box(d.legW * .92, legLen * .6, d.legD * .92, M(skin), { parent: p, y: -legLen * .4 - legLen * .3 });
      } else box(d.legW, legLen, d.legD, M(spec.top?.type === 'overalls' ? spec.top.color : pants), { parent: p, y: -legLen / 2 });
      box(d.legW, shoeH, d.legD + .05, M(shoes), { parent: p, y: -d.legL + shoeH / 2, z: .025 });
      col(p, sd > 0 ? 'legL' : 'legR');
      this.legs.push(p);
    }
    // torso
    const torso = this.torso = group(hips, 0, 0, 0);
    const topColor = spec.top?.color || '#4a90d9';
    const tex = flat ? null : shirtTex(spec);
    const side = M(spec.top?.type === 'overalls' ? (spec.top.shirt || '#f5f5f5') : spec.top?.type === 'robe' ? '#1b1b22' : spec.top?.type === 'horse' ? '#ff8a1f' : topColor);
    const tm = flat ? flatMat : [side, side, side, side, new THREE.MeshStandardMaterial({ map: tex, roughness: STYLE.v2 ? .5 : .75 }), side];
    const torsoMesh = new THREE.Mesh(STYLE.v2 ? boxGeo(d.torW, d.torH, d.torD, .035) : new THREE.BoxGeometry(d.torW, d.torH, d.torD), tm);
    torsoMesh.position.y = d.torH / 2; torsoMesh.castShadow = torsoMesh.receiveShadow = true;
    torso.add(torsoMesh);
    col(torso, 'torso');
    this.torsoMesh = torsoMesh;
    // arms
    const sleeve = M(spec.sleeve || (spec.top?.type === 'overalls' ? (spec.top.shirt || '#f5f5f5') : spec.top?.type === 'robe' ? '#1b1b22' : spec.top?.type === 'horse' ? '#ff8a1f' : spec.top?.type === 'vest' ? (spec.top.shirt || '#f0e6d0') : spec.top?.type === 'jacket' ? topColor : topColor));
    this.arms = []; this.hands = [];
    const ax = d.torW / 2 + d.armGap + d.armW / 2;
    for (const sd of [1, -1]) {
      const p = group(torso, sd * ax, d.torH, 0);
      const handL = d.armL * .22;
      const sl = spec.sleeves === 'short' ? .4 : 1;
      const upper = (d.armL - handL) * sl;
      box(d.armW, upper, d.armD, sleeve, { parent: p, y: -upper / 2 });
      if (sl < 1) box(d.armW * .9, d.armL - handL - upper, d.armD * .9, M(skin), { parent: p, y: -upper - (d.armL - handL - upper) / 2 });
      const hand = box(d.armW * .94, handL, d.armD * .94, spec.gloves ? M(spec.gloves) : M(skin), { parent: p, y: -d.armL + handL / 2 });
      this.hands.push(hand);
      const hold = group(p, 0, -d.armL, 0); p.userData.hold = hold;
      col(p, sd > 0 ? 'armL' : 'armR');
      this.arms.push(p);
    }
    // head
    const headP = this.headPivot = group(torso, 0, d.torH, 0);
    headP.rotation.order = 'YXZ';
    const head = this.head = group(headP, 0, 0, 0);
    box(d.headW, d.headH, d.headD, M(skin), { parent: head, y: d.headH / 2, r: STYLE.v2 ? d.headW * .2 : .04 });
    if (!flat || lookKind === 'shadow' || lookKind === 'gold' || lookKind === 'stone' || lookKind === 'bronze' || lookKind === 'ice') {
      // hair uses the flat material when flat
      const hairSpec = flat ? { ...spec, hair: { ...(spec.hair || {}), color: flat, mustache: spec.hair?.mustache ? flat : false } } : spec;
      if (spec.hat !== 'hardhat' && spec.hat !== 'helmet' || (spec.hair && spec.hair.style === 'bigcurly')) addHair(hairSpec, head, d);
      else addHair({ ...hairSpec, hair: { ...(hairSpec.hair || {}), style: 'side-only' } }, head, d);
      if (spec.hat) addHat(flat ? { ...spec, hatColor: spec.hat === 'crown' ? (spec.hatColor || '#ffd23f') : flat } : spec, head, d);
      if (flat) head.traverse(o => { if (o.isMesh && !(spec.hat === 'crown' && o.material.metalness > .5)) o.material = flatMat; });
    }
    this.faceParts = addFace(spec, head, d, look);
    col(headP, 'head');
    if (spec.extras) spec.extras(this);

    this.limbs = {
      legL: { p: this.legs[0], base: 0, mode: 'down', ...limbBox(this.legs[0]) },
      legR: { p: this.legs[1], base: 0, mode: 'down', ...limbBox(this.legs[1]) },
      armL: { p: this.arms[0], base: d.torH, mode: 'down', ...limbBox(this.arms[0]) },
      armR: { p: this.arms[1], base: d.torH, mode: 'down', ...limbBox(this.arms[1]) },
      head: { p: headP, base: d.torH, mode: 'up', ...limbBox(headP) },
      torso: { p: torso, base: 0, mode: 'up', ...limbBox(torso, torsoMesh) },
    };
    this.floor = 0;
    this.blinkSeed = rng(this.id).range(0, 10);
    if (o.parent) o.parent.add(this.root);
    if (o.x != null) this.place(o.x, o.z || 0, o.face || 0);
  }

  place(x, z, face = this.root.rotation.y, y = null) {
    this.root.position.x = x; this.root.position.z = z; this.root.rotation.y = face;
    if (y != null) this.baseY = y;
    return this;
  }
  get x() { return this.root.position.x; }
  get z() { return this.root.position.z; }

  // Attach a prop to a hand. The prop's top (local +y) touches the hand's end.
  // o.at: 'end' (sticks out past the fingers) | 'under'
  hold(obj, side = 'R', o = {}) {
    const arm = side === 'L' ? this.arms[0] : this.arms[1];
    const holder = arm.userData.hold;
    const g = group(holder, 0, 0, 0);
    g.add(obj);
    obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj, true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    bb.applyMatrix4(inv);
    obj.position.y -= bb.max.y + (o.gap ?? .004);
    obj.position.z += o.z || 0; obj.position.x += o.x || 0;
    obj.traverse(m => { if (m.isMesh && !m.userData.fx) collider(m, `${this.id}:hold${side}`, true); });
    this['held' + side] = g;
    return g;
  }
  drop(side = 'R') { const g = this['held' + side]; if (g) g.parent.remove(g); this['held' + side] = null; }

  // pose: everything optional. Angles in radians.
  //  legL/legR/armL/armR: {fwd, out}   head: {yaw, pitch, roll}   torso: {lean, twist, side}
  //  face: {mouth, brows, eyes, look:[x,y]}   talk: 0..1 (overrides lip sync)   y: lift   ground: bool
  set(T, p = {}) {
    const d = this.d, L = this.limbs;
    const lim = (k, def = {}) => ({ fwd: 0, out: 0, ...def, ...(p[k] || {}) });
    // idle life: breathing sway
    const idle = p.still ? 0 : 1;
    const br = Math.sin(T * 2.1 + this.blinkSeed) * .03 * idle;
    const aL = lim('armL', { out: .06 + br * .5, fwd: br }), aR = lim('armR', { out: .06 + br * .5, fwd: -br });
    const lL = lim('legL'), lR = lim('legR');
    const hd = { yaw: 0, pitch: 0, roll: 0, ...(p.head || {}) };
    if (!p.still) { hd.yaw += noise1(T * .35, this.blinkSeed) * .06; hd.pitch += noise1(T * .3, this.blinkSeed + 3) * .03; }
    const ts = { lean: 0, twist: 0, side: 0, ...(p.torso || {}) };

    // a raised arm next to the head limits head turning
    const raised = Math.max(Math.abs(aL.out) > 1.2 || aL.fwd > 1.9 ? 1 : 0, Math.abs(aR.out) > 1.2 || aR.fwd > 1.9 ? 1 : 0);
    if (raised) { hd.yaw = clamp(hd.yaw, -.04, .04); hd.roll = clamp(hd.roll, -.05, .05); }

    L.legL.p.rotation.set(-lL.fwd, 0, lL.out, 'XYZ');
    L.legR.p.rotation.set(-lR.fwd, 0, -lR.out, 'XYZ');
    L.armL.p.rotation.set(-aL.fwd, aL.twist || 0, Math.max(0, aL.out), 'XYZ');
    L.armR.p.rotation.set(-aR.fwd, -(aR.twist || 0), -Math.max(0, aR.out), 'XYZ');
    L.head.p.rotation.set(hd.pitch, hd.yaw, hd.roll, 'YXZ');
    L.torso.p.rotation.set(ts.lean, ts.twist, ts.side, 'XYZ');
    for (const k of ['legL', 'legR', 'armL', 'armR', 'head', 'torso']) this._comp(L[k]);
    // legs spread outward: keep them in their slabs (only outward allowed)
    this._face(T, p);
    this.root.position.y = (this.baseY || 0) + (p.y || 0);
    if (p.ground !== false) this.snap(p.floor ?? this.floor, p.y || 0);
  }

  _comp(l) {
    const p = l.p;
    _q.setFromEuler(p.rotation);
    let maxY = -1e9, minY = 1e9, oMax = l.bb.max.y, oMin = l.bb.min.y;
    for (const c of l.corners) { _v.copy(c).applyQuaternion(_q); maxY = Math.max(maxY, _v.y); minY = Math.min(minY, _v.y); }
    if (l.mode === 'down') p.position.y = l.base - Math.max(0, maxY - oMax);
    else p.position.y = l.base + Math.max(0, oMin - minY);
  }

  // lift the person so the lowest point rests on the floor (+ extra lift y)
  snap(floor = 0, lift = 0) {
    this.root.updateMatrixWorld(true);
    let minY = 1e9;
    for (const k of ['legL', 'legR', 'armL', 'armR', 'torso', 'head']) {
      const l = this.limbs[k];
      const m = l.p.matrixWorld;
      for (const c of l.corners) { _v.copy(c).applyMatrix4(m); minY = Math.min(minY, _v.y); }
    }
    // floor/lift are in the parent's space
    let fy = floor + lift, sy = 1;
    if (this.root.parent) {
      const pm = this.root.parent.matrixWorld;
      fy = _v.set(0, floor + lift, 0).applyMatrix4(pm).y;
      sy = new THREE.Vector3().setFromMatrixColumn(pm, 1).length();
    }
    this.root.position.y += (fy - minY) / sy + 0.0005;
    this.root.updateMatrixWorld(true);
  }

  _face(T, p) {
    const F = this.faceParts; const f = p.face || {};
    // blink
    let eyeH = 1, eyeW = 1, eyeY = 0;
    const bt = (T + this.blinkSeed) % 3.7;
    const blinking = !p.noBlink && bt < .14;
    const eyes = f.eyes || 'open';
    if (eyes === 'wide') { eyeH = 1.3; eyeW = 1.15; }
    if (eyes === 'happy') { eyeH = .3; eyeY = .015; }
    if (eyes === 'closed' || eyes === 'sleep') { eyeH = .18; eyeY = -.02; }
    if (eyes === 'squint') { eyeH = .45; }
    if (blinking && eyes !== 'closed' && eyes !== 'sleep') eyeH = .15;
    const lx = (f.look || [0, 0])[0] * .025, ly = (f.look || [0, 0])[1] * .02;
    F.eyes.forEach((e, i) => { e.scale.set(eyeW, eyeH, 1); e.position.x = (i ? 1 : -1) * this.d.headW * .19 + lx; e.position.y = this.d.headH * .52 + eyeY + ly; });
    // brows
    const b = f.brows || 'neutral';
    F.brows.forEach((g, i) => {
      const s = i ? 1 : -1;
      let y = this.d.headH * .52 + .095, r = 0;
      if (b === 'up') y += .035;
      if (b === 'angry') { r = s * .35; y -= .01; }
      if (b === 'sad' || b === 'worried') { r = -s * .3; y += .01; }
      if (b === 'focus') { r = s * .15; y -= .012; }
      g.position.y = y + (eyes === 'wide' ? .02 : 0); g.rotation.z = r;
    });
    // mouth
    let shape = f.mouth || 'smile';
    let talk = p.talk;
    if (talk == null && this.speaker && this.talkEnabled && p.lip !== false) talk = lipSource(this.speaker, T);
    const { mid, teeth, cL, cR } = F;
    teeth.visible = false; cL.visible = cR.visible = true;
    mid.scale.set(1, 1, 1); mid.position.y = 0; cL.position.y = cR.position.y = 0;
    const mc = this.spec.look === 'shadow' ? '#3a3a55' : '#5a1f1f';
    if (talk && talk > .04) {
      const a = clamp(talk);
      mid.scale.set(.85 + .25 * a, 1 + 3.2 * a, 1); mid.position.y = -.045 * a;
      cL.position.y = cR.position.y = .01; cL.visible = cR.visible = shape === 'smile' || shape === 'grin';
      return;
    }
    switch (shape) {
      case 'flat': cL.visible = cR.visible = false; break;
      case 'smile': cL.position.y = cR.position.y = .024; break;
      case 'grin': mid.scale.set(1.35, 2.2, 1); mid.position.y = -.01; teeth.visible = true; teeth.position.y = .008; cL.position.set(.11, .03, 0); cR.position.set(-.11, .03, 0); break;
      case 'frown': cL.position.y = cR.position.y = -.024; break;
      case 'open': mid.scale.set(1, 3.2, 1); mid.position.y = -.04; cL.visible = cR.visible = false; break;
      case 'o': mid.scale.set(.5, 3.2, 1); mid.position.y = -.04; cL.visible = cR.visible = false; break;
      case 'scream': mid.scale.set(1.1, 5, 1); mid.position.y = -.07; cL.visible = cR.visible = false; break;
      case 'smirk': cL.position.y = .026; cR.position.y = 0; mid.position.x = .01; break;
      case 'wobbly': cL.position.y = cR.position.y = -.015; mid.scale.set(.8, 1, 1); break;
    }
    if (shape !== 'grin') { cL.position.x = .085; cR.position.x = -.085; }
  }
}

// ---------- pose helpers (return partial poses) ----------
export const pose = {
  walk(phase, amp = .5) {
    const s = Math.sin(phase);
    return { legL: { fwd: amp * s }, legR: { fwd: -amp * s }, armL: { fwd: -amp * .8 * s, out: .08 }, armR: { fwd: amp * .8 * s, out: .08 }, head: { pitch: -.02 } };
  },
  run(phase, amp = .85) {
    const s = Math.sin(phase);
    return { legL: { fwd: amp * s }, legR: { fwd: -amp * s }, armL: { fwd: -amp * s, out: .15 }, armR: { fwd: amp * s, out: .15 }, torso: { lean: .12 } };
  },
  wave(T, side = 'R', speed = 9) {
    const a = { out: 2.45 + Math.sin(T * speed) * .3, fwd: .15 };
    return side === 'R' ? { armR: a } : { armL: a };
  },
  cheer(T) { const w = Math.sin(T * 10) * .12; return { armL: { out: 2.5 + w, fwd: .1 }, armR: { out: 2.5 - w, fwd: .1 }, face: { mouth: 'grin', eyes: 'happy' } }; },
  point(side = 'R', up = 0) { const a = { fwd: 1.5 + up, out: .05 }; return side === 'R' ? { armR: a } : { armL: a }; },
  carry(a = 1.25) { return { armL: { fwd: a, out: .02 }, armR: { fwd: a, out: .02 } }; },
  armsOut(a = 1.3) { return { armL: { out: a }, armR: { out: a } }; },
  sit() { return { legL: { fwd: Math.PI / 2 }, legR: { fwd: Math.PI / 2 }, armL: { fwd: .35, out: .05 }, armR: { fwd: .35, out: .05 } }; },
  float(T, seed = 0) {
    const n = k => Math.sin(T * (1.3 + k * .2) + seed * 3 + k);
    return { armL: { out: 1.1 + .4 * n(1), fwd: .3 * n(2) }, armR: { out: 1.1 + .4 * n(3), fwd: .3 * n(4) }, legL: { fwd: .25 * n(5), out: .05 }, legR: { fwd: .25 * n(6), out: .05 }, face: { mouth: 'o', eyes: 'wide', brows: 'up' }, ground: false };
  },
  shrug() { return { armL: { out: .55, fwd: .5 }, armR: { out: .55, fwd: .5 }, head: { roll: .12 }, face: { mouth: 'flat', brows: 'up' } }; },
  scared() { return { armL: { out: 1.0, fwd: .9 }, armR: { out: 1.0, fwd: .9 }, face: { mouth: 'scream', eyes: 'wide', brows: 'up' } }; },
  jumpHeight(t, dur = .6, h = .5) { if (t < 0 || t > dur) return 0; const u = t / dur; return 4 * h * u * (1 - u); },
};
export const merge = (...ps) => {
  const out = {};
  for (const p of ps) for (const k in p) out[k] = (typeof p[k] === 'object' && p[k] && !Array.isArray(p[k]) && typeof out[k] === 'object') ? { ...out[k], ...p[k] } : p[k];
  return out;
};

// walk along a list of [x,z] points between local times t0..t1. Returns phase.
export function walkPath(person, pts, t, t0, t1, { stride = .9, turn = true } = {}) {
  const lens = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); tot += l; }
  const u = clamp((t - t0) / Math.max(1e-6, t1 - t0));
  let dist = u * tot, i = 0;
  while (i < lens.length - 1 && dist > lens[i]) { dist -= lens[i]; i++; }
  const a = pts[i], b = pts[i + 1] || pts[i], k = lens[i] ? dist / lens[i] : 0;
  person.root.position.x = lerp(a[0], b[0], k); person.root.position.z = lerp(a[1], b[1], k);
  if (turn && (b[0] !== a[0] || b[1] !== a[1])) person.root.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const moving = t > t0 && t < t1;
  return { phase: (u * tot) / stride * Math.PI * 2, moving };
}
