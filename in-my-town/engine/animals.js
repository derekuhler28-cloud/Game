// Blocky animals. Each moving part is its own collider group, with the same
// sliding-joint trick as people: after a joint rotates, the part slides away from its parent.
import { THREE, box, block, group, mat, rng, clamp, collider, shade, noise1 } from './core.js';

const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
const ids = new Map();
function uid(base) { const n = (ids.get(base) || 0) + 1; ids.set(base, n); return n === 1 ? base : base + n; }
export function resetAnimalIds() { ids.clear(); }

class Rig {
  constructor(name) { this.id = uid(name); this.root = new THREE.Group(); this.root.name = this.id; this.joints = {}; this.floor = 0; }
  joint(name, parent, x, y, z, mode = 'none') {
    const p = group(parent || this.root, x, y, z);
    this.joints[name] = { p, mode, base: new THREE.Vector3(x, y, z) };
    return p;
  }
  finalize() {
    // collider groups + local bounds per joint (meshes that belong to that joint only)
    const jointOf = new Map();
    for (const [n, j] of Object.entries(this.joints)) jointOf.set(j.p, n);
    this.root.updateMatrixWorld(true);
    const owner = o => { let x = o.parent; while (x && !jointOf.has(x)) x = x.parent; return x ? jointOf.get(x) : 'body'; };
    const bbs = {};
    this.root.traverse(o => {
      if (!o.isMesh || o.userData.fx) return;
      const n = owner(o);
      if (!o.userData.nocol) collider(o, `${this.id}:${n}`, true);
      const j = this.joints[n]; if (!j) return;
      const inv = new THREE.Matrix4().copy(j.p.matrixWorld).invert();
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      (bbs[n] ||= new THREE.Box3()).union(b);
    });
    for (const [n, j] of Object.entries(this.joints)) {
      const bb = bbs[n] || new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
      j.bb = bb; j.corners = [];
      for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) j.corners.push(new THREE.Vector3(x, y, z));
    }
  }
  rot(name, x = 0, y = 0, z = 0) {
    const j = this.joints[name]; if (!j) return;
    j.p.rotation.set(x, y, z);
    if (j.mode === 'none') return;
    _q.setFromEuler(j.p.rotation);
    let maxY = -1e9, minY = 1e9;
    for (const c of j.corners) { _v.copy(c).applyQuaternion(_q); maxY = Math.max(maxY, _v.y); minY = Math.min(minY, _v.y); }
    if (j.mode === 'down') j.p.position.y = j.base.y - Math.max(0, maxY - j.bb.max.y);
    if (j.mode === 'up') j.p.position.y = j.base.y + Math.max(0, j.bb.min.y - minY);
  }
  snap(floor = this.floor, lift = 0) {
    this.root.updateMatrixWorld(true);
    let minY = 1e9;
    this.root.traverse(o => { if (o.isMesh && !o.userData.fx && o.userData.col) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { _v.set(x, y, z).applyMatrix4(o.matrixWorld); minY = Math.min(minY, _v.y); } } });
    let fy = floor + lift, sy = 1;
    if (this.root.parent) { const pm = this.root.parent.matrixWorld; fy = _v.set(0, floor + lift, 0).applyMatrix4(pm).y; sy = new THREE.Vector3().setFromMatrixColumn(pm, 1).length(); }
    this.root.position.y += (fy - minY) / sy + .0005;
  }
  place(x, z, face = 0) { this.root.position.x = x; this.root.position.z = z; this.root.rotation.y = face; return this; }
}

function eyes(parent, w, y, z, s = .07, c = '#1d1a22', o = {}) {
  for (const sx of [-1, 1]) {
    box(s, s * 1.2, .02, o.glow ? mat(c, { emissive: c, ei: 1.2 }) : c, { parent, x: sx * w, y, z, r: 0, cast: false });
    if (!o.glow) box(s * .35, s * .35, .01, '#fff', { parent, x: sx * w + s * .18, y: y + s * .3, z: z + .012, r: 0, cast: false });
  }
}

// ---------- four legged ----------
// kind: dog | wolf | fox | cow | cat | raccoon | horse
export function quadruped(kind = 'dog', o = {}) {
  const P = {
    dog: { c: '#c98d5a', c2: '#f3e2c7', L: 1.0, W: .5, H: .45, legH: .4, head: .48, snout: .2, ear: 'flop', tail: .4 },
    wolf: { c: '#8e9aa8', c2: '#e6eaef', L: 1.2, W: .52, H: .5, legH: .5, head: .5, snout: .26, ear: 'up', tail: .55 },
    fox: { c: '#ff8a3d', c2: '#fff4e6', L: 1.0, W: .42, H: .4, legH: .36, head: .44, snout: .24, ear: 'up', tail: .6 },
    cow: { c: '#ffffff', c2: '#2b2b2b', L: 1.8, W: .9, H: .85, legH: .7, head: .62, snout: .22, ear: 'side', tail: .4, horns: true, spots: true },
    cat: { c: '#808080', c2: '#e0e0e0', L: .8, W: .36, H: .34, legH: .3, head: .4, snout: .06, ear: 'up', tail: .55 },
    raccoon: { c: '#7d7d86', c2: '#2b2b2b', L: .8, W: .44, H: .38, legH: .26, head: .42, snout: .14, ear: 'up', tail: .5, mask: true },
  }[kind];
  const c = o.color || P.c, c2 = o.color2 || P.c2;
  const look = o.look; // 'ice' | 'shadow'
  const M = (col) => look === 'ice' ? mat('#9fe3ff', { emissive: '#4fc3ff', ei: .6, rough: .15, opacity: .82 }) : look === 'shadow' ? mat('#101018', { rough: 1 }) : mat(col);
  const R = new Rig(o.name || kind);
  const body = R.joint('body', null, 0, P.legH, 0);
  block(P.W, P.H, P.L, M(c), { parent: body });
  block(P.W * .8, .05, P.L * .5, M(c2), { parent: body, y: -.01 });
  if (P.spots && !look) for (const [x, y, z] of [[.46, .5, .3], [-.46, .3, -.4], [.46, .25, -.5], [-.46, .55, .5]]) box(.02, .3, .35, '#2b2b2b', { parent: body, x: x * P.W / .9, y: y * P.H, z: z * P.L / 1.8, r: 0, cast: false });
  // legs
  const lw = P.W * .28;
  R.legs = [];
  for (const [i, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, 1, -1], [3, -1, -1]]) {
    const leg = R.joint('leg' + i, body, sx * (P.W / 2 - lw / 2), 0, sz * (P.L / 2 - lw / 2 - .02), 'down');
    box(lw, P.legH, lw, M(c), { parent: leg, y: -P.legH / 2 });
    box(lw * 1.02, P.legH * .2, lw * 1.02, M(kind === 'cow' ? '#3a2a20' : kind === 'fox' || kind === 'wolf' ? shade(c, .55).getStyle() : c2), { parent: leg, y: -P.legH * .9, r: .01 });
    R.legs.push('leg' + i);
  }
  // head sits above the front of the body
  const hs = P.head;
  const head = R.joint('head', body, 0, P.H + .005, P.L / 2 - hs * .35, 'up');
  block(hs, hs * .9, hs * .9, M(c), { parent: head });
  if (P.snout) block(hs * .55, hs * .38, P.snout, M(kind === 'cow' ? '#ffb3c1' : c2), { parent: head, z: hs * .45 + P.snout / 2 - .005 });
  box(hs * .2, hs * .14, .04, M('#222'), { parent: head, y: hs * .3, z: hs * .45 + P.snout + .01, r: .01 });
  if (P.mask && !look) box(hs * .9, hs * .2, .02, '#2b2b2b', { parent: head, y: hs * .58, z: hs * .45 + .005, r: 0, cast: false });
  eyes(head, hs * .22, hs * .58, hs * .45 + .012, hs * .14, look === 'ice' ? '#e8fbff' : look === 'shadow' ? '#f4f4ff' : '#1d1a22', { glow: !!look });
  for (const sx of [-1, 1]) {
    if (P.ear === 'up') block(hs * .22, hs * .3, hs * .12, M(c), { parent: head, x: sx * hs * .3, y: hs * .9, z: -hs * .1 });
    if (P.ear === 'flop') box(hs * .1, hs * .4, hs * .26, M(shade(c, .75).getStyle()), { parent: head, x: sx * (hs * .5 + .05), y: hs * .6, z: 0 });
    if (P.ear === 'side') box(hs * .3, hs * .12, hs * .18, M(c), { parent: head, x: sx * (hs * .5 + hs * .15), y: hs * .7, z: -hs * .1 });
    if (P.horns) block(hs * .1, hs * .25, hs * .1, M('#f5f0e1'), { parent: head, x: sx * hs * .35, y: hs * .9 });
  }
  // tail behind the body with a gap
  const tw = kind === 'fox' ? .2 : kind === 'cow' ? .06 : .1;
  const tail = R.joint('tail', body, 0, P.H * .8, -P.L / 2 - tw * .35 - .03);
  box(tw, tw, P.tail, M(c), { parent: tail, z: -P.tail / 2, rx: kind === 'cow' ? -1.1 : .5 });
  if (kind === 'fox') box(tw * 1.05, tw * 1.05, P.tail * .3, M(c2), { parent: tail, z: -P.tail * .85, y: P.tail * .2, rx: .5 });
  if (kind === 'raccoon') for (let i = 0; i < 3; i++) box(tw * 1.1, tw * 1.1, .05, '#2b2b2b', { parent: tail, z: -P.tail * (.3 + i * .25), y: P.tail * (.12 + i * .1), rx: .5, r: 0 });
  R.finalize();
  R.P = P;
  R.set = (T, s = {}) => {
    const ph = s.walk ?? null; const amp = s.amp ?? .45;
    R.legs.forEach((n, i) => R.rot(n, ph == null ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * amp, 0, 0));
    R.rot('head', s.pitch ?? 0, s.yaw ?? noise1(T * .4, R.id.length) * .15, 0);
    R.rot('tail', 0, Math.sin(T * (s.wag ?? 3)) * (s.wagAmp ?? .35), 0);
    R.root.position.y = 0;
    if (s.ground !== false) R.snap(s.floor ?? R.floor, s.y || 0); else R.root.position.y = s.y || 0;
  };
  return R;
}

// ---------- birds ----------
// kind: chicken | goose | bird
export function bird(kind = 'chicken', o = {}) {
  const P = {
    chicken: { c: '#ffffff', beak: '#ffb020', L: .5, W: .38, H: .4, legH: .22, neck: .12, head: .26, comb: '#e8343a' },
    goose: { c: '#f4f4f4', beak: '#ff8c1a', L: .7, W: .42, H: .38, legH: .26, neck: .42, head: .24 },
    bird: { c: o.color || '#4fa3ff', beak: '#ffb020', L: .3, W: .22, H: .2, legH: .06, neck: .02, head: .18 },
  }[kind];
  const c = o.color || P.c;
  const R = new Rig(o.name || kind);
  const body = R.joint('body', null, 0, P.legH, 0);
  block(P.W, P.H, P.L, c, { parent: body });
  box(P.W * .5, P.H * .3, .1, shade(c, .9).getStyle(), { parent: body, y: P.H * .75, z: -P.L / 2 - .04, rx: -.5 });
  R.legs = [];
  for (const [i, sx] of [[0, 1], [1, -1]]) {
    const leg = R.joint('leg' + i, body, sx * Math.max(P.W * .22, .085), 0, 0, 'down');
    box(.05, P.legH, .05, P.beak, { parent: leg, y: -P.legH / 2, r: 0 });
    box(.12, .03, .14, P.beak, { parent: leg, y: -P.legH + .015, z: .04, r: 0 });
    R.legs.push('leg' + i);
  }
  const neck = R.joint('neck', body, 0, P.H + .004, P.L / 2 - .12, 'up');
  block(P.W * .45, P.neck, P.W * .45, c, { parent: neck });
  const head = R.joint('head', neck, 0, P.neck + .004, 0, 'up');
  block(P.head, P.head, P.head, c, { parent: head });
  block(P.head * .5, P.head * .25, .14, P.beak, { parent: head, y: P.head * .35, z: P.head / 2 + .07 - .005 });
  eyes(head, P.head * .26, P.head * .7, P.head / 2 + .011, P.head * .17);
  if (P.comb) { block(.06, .1, .16, P.comb, { parent: head, y: P.head }); box(.07, .08, .05, P.comb, { parent: head, y: P.head * .2, z: P.head / 2 + .03 }); }
  for (const [n, sx] of [['wingL', 1], ['wingR', -1]]) {
    const w = R.joint(n, body, sx * (P.W / 2 + .035), P.H * .85, 0);
    box(.05, P.H * .7, P.L * .7, shade(c, .92).getStyle(), { parent: w, x: sx * .03, y: -P.H * .35 });
  }
  R.finalize();
  R.set = (T, s = {}) => {
    const ph = s.walk ?? null;
    R.legs.forEach((n, i) => R.rot(n, ph == null ? 0 : Math.sin(ph + i * Math.PI) * .5, 0, 0));
    const fl = s.flap ? Math.sin(T * (s.flapSpeed ?? 14)) * .5 + .6 : (s.wings ?? 0);
    R.rot('wingL', 0, 0, fl); R.rot('wingR', 0, 0, -fl);
    R.rot('neck', s.neckPitch ?? 0, 0, 0);
    R.rot('head', s.pitch ?? 0, s.yaw ?? Math.sin(T * 2.3 + R.id.length) * .25, 0);
    R.root.position.y = 0;
    if (s.ground !== false) R.snap(s.floor ?? R.floor, s.y || 0); else R.root.position.y = s.y || 0;
  };
  return R;
}

export function frog(o = {}) {
  const c = o.color || '#5fcf5a';
  const R = new Rig(o.name || 'frog');
  const body = R.joint('body', null, 0, 0, 0);
  block(.5, .26, .5, c, { parent: body, y: .08 });
  block(.42, .06, .44, '#d9f7a8', { parent: body, y: .05, z: .02 });
  for (const sx of [-1, 1]) {
    block(.16, .14, .16, c, { parent: body, x: sx * .16, y: .34, z: .12 });
    box(.08, .09, .02, '#1d1a22', { parent: body, x: sx * .16, y: .42, z: .205, r: 0 });
    block(.14, .1, .3, shade(c, .85).getStyle(), { parent: body, x: sx * .32, z: -.05 });
    block(.1, .08, .14, shade(c, .85).getStyle(), { parent: body, x: sx * .2, z: .26 });
  }
  box(.3, .02, .02, '#2d6b2a', { parent: body, y: .2, z: .255, r: 0 });
  R.finalize();
  R.set = (T, s = {}) => { R.root.position.y = 0; R.snap(s.floor ?? 0, s.y || 0); };
  return R;
}

export function snail(o = {}) {
  const R = new Rig(o.name || 'snail');
  const body = R.joint('body', null, 0, 0, 0);
  block(.18, .1, .6, '#c9b29b', { parent: body });
  block(.16, .22, .14, '#c9b29b', { parent: body, z: .24 });
  for (const sx of [-1, 1]) { block(.03, .14, .03, '#c9b29b', { parent: body, x: sx * .05, y: .22, z: .27, r: 0 }); box(.05, .05, .05, '#1d1a22', { parent: body, x: sx * .05, y: .38, z: .27, r: 0 }); }
  block(.24, .34, .34, o.shell || '#e07a5f', { parent: body, y: .1, z: -.08 });
  box(.25, .16, .16, '#f2cc8f', { parent: body, y: .27, z: -.08, r: .02 });
  R.finalize();
  R.set = (T, s = {}) => { R.root.position.y = 0; R.snap(s.floor ?? 0); };
  return R;
}

// ---------- the dragon ----------
// A big friendly blocky dragon. Default size: body ~6 long, wings ~7 each.
export function dragon(o = {}) {
  const c = o.color || '#5b4fd6', belly = o.belly || '#ffd56b', wingC = o.wing || '#8a7dff', horn = '#fff1c9';
  const R = new Rig(o.name || 'dragon');
  const s = o.size ?? 1;
  const BL = 5.2 * s, BW = 2.4 * s, BH = 2.0 * s, LH = 1.0 * s;
  const body = R.joint('body', null, 0, LH, 0);
  block(BW, BH, BL, c, { parent: body, r: .12 * s });
  block(BW * .7, .08 * s, BL * .8, belly, { parent: body, y: .001, r: .02 });
  box(BW * .02 + .04, BH * .8, BL * .6, belly, { parent: body, y: BH * .45, z: .2 * s, x: 0, r: 0, cast: false, nocol: true }).visible = false;
  for (let i = 0; i < 5; i++) block(.35 * s, .4 * s, .5 * s, horn, { parent: body, y: BH, z: BL * .3 - i * BL * .17 });
  // legs
  R.legs = [];
  const lw = .7 * s;
  for (const [i, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, 1, -1], [3, -1, -1]]) {
    const leg = R.joint('leg' + i, body, sx * (BW / 2 - lw / 2), 0, sz * (BL / 2 - lw / 2 - .2 * s), 'down');
    box(lw, LH, lw, c, { parent: leg, y: -LH / 2 });
    box(lw * 1.05, .2 * s, lw * 1.25, shade(c, .7).getStyle(), { parent: leg, y: -LH + .1 * s, z: .1 * s, r: .02 });
    for (const cx of [-.22, 0, .22]) box(.12 * s, .1 * s, .14 * s, horn, { parent: leg, x: cx * s, y: -LH + .05 * s, z: lw * .62 + .1 * s + .07 * s, r: .01 });
    R.legs.push('leg' + i);
  }
  // neck in two parts, head on top. Each part sits clear of the one below.
  const n1 = R.joint('neck1', body, 0, BH * .5, BL / 2 + .07 * s);
  box(1.1 * s, 1.2 * s, 1.0 * s, c, { parent: n1, y: .6 * s, z: .56 * s });
  const n2 = R.joint('neck2', n1, 0, 1.21 * s, .5 * s, 'up');
  box(1.0 * s, 1.1 * s, .9 * s, c, { parent: n2, y: .55 * s, z: .5 * s });
  const head = R.joint('head', n2, 0, 1.11 * s, .35 * s, 'up');
  const HS = 1.7 * s;
  box(HS, HS * .85, HS, c, { parent: head, y: HS * .425, z: HS * .35, r: .1 * s });
  box(HS * .75, HS * .4, HS * .7, shade(c, 1.1).getStyle(), { parent: head, y: HS * .22, z: HS * 1.1, r: .08 * s });
  box(HS * .65, HS * .12, HS * .6, belly, { parent: head, y: HS * .06 + .01, z: HS * 1.08, r: .02 });
  for (const sx of [-1, 1]) {
    box(.12 * s, .1 * s, .04, '#2b1d3a', { parent: head, x: sx * .2 * s, y: HS * .35, z: HS * 1.45 + .02, r: 0, cast: false });
    box(.25 * s, .7 * s, .25 * s, horn, { parent: head, x: sx * .5 * s, y: HS * .95, z: 0, rx: -.6 });
    box(.18 * s, .5 * s, .18 * s, horn, { parent: head, x: sx * .55 * s, y: HS * .9, z: .5 * s, rx: -.4 });
  }
  // eyes on a little group so they can close
  const eyeG = group(head, 0, HS * .58, HS * .85 + .01);
  R.eyes = [];
  for (const sx of [-1, 1]) {
    const e = group(eyeG, sx * .45 * s, 0, 0);
    box(.36 * s, .42 * s, .04, '#1a1030', { parent: e, r: 0, cast: false });
    box(.12 * s, .12 * s, .02, '#ffffff', { parent: e, x: .08 * s, y: .1 * s, z: .03, r: 0, cast: false });
    R.eyes.push(e);
  }
  R.blush = [];
  for (const sx of [-1, 1]) { const b = box(.4 * s, .15 * s, .02, '#ff7aa8', { parent: head, x: sx * .62 * s, y: HS * .33, z: HS * .85 + .012, r: 0, cast: false }); R.blush.push(b); }
  // wings
  R.wingSpan = o.span ?? 7 * s;
  for (const [n, sx] of [['wingL', 1], ['wingR', -1]]) {
    const w = R.joint(n, body, sx * (BW / 2 + .22 * s), BH * .92, BL * .12);
    w.rotation.order = 'YXZ';
    const span = R.wingSpan;
    // bone along the top
    box(span, .3 * s, .3 * s, c, { parent: w, x: sx * span / 2, r: .05 });
    // membrane: stepped panels hanging back from the bone
    const panels = 5;
    for (let i = 0; i < panels; i++) {
      const len = span * (1 - i * .15);
      box(len, .1 * s, 1.0 * s, i % 2 ? wingC : shade(wingC, .9).getStyle(), { parent: w, x: sx * (len / 2), y: -.02, z: -.55 * s - i * 1.0 * s, r: .02 });
    }
    for (let i = 0; i < 4; i++) box(.18 * s, .32 * s, .4 * s, horn, { parent: w, x: sx * (span - .1 * s), y: .25 * s, z: .1 * s - i * .02, r: .02 });
  }
  // tail: segments with clear gaps so they can swing
  let prev = body; const segs = 4; const G = .18 * s;
  for (let i = 0; i < segs; i++) {
    const len = 1.25 * s * (1 - i * .12), plen = 1.25 * s * (1 - (i - 1) * .12);
    const t = R.joint('tail' + i, prev, 0, i === 0 ? BH * .45 : 0, i === 0 ? -BL / 2 - G : -plen - G);
    const sz = (1.1 - i * .2) * s;
    box(sz, sz, len, c, { parent: t, z: -len / 2 });
    if (i === segs - 1) box(.8 * s, .5 * s, .6 * s, horn, { parent: t, z: -len - .3 * s });
    prev = t;
  }
  R.finalize();
  R.size = s;
  R.dims = { BL, BW, BH, LH, HS };
  // state: wings (0 folded .. 1 spread), flap, headPitch, headYaw, neck, eyes 'open'|'closed'|'happy', tail
  R.set = (T, st = {}) => {
    const spread = st.wings ?? 0;
    const flap = st.flap ? Math.sin(T * (st.flapSpeed ?? 4)) * .35 : 0;
    // folded: wings swept back along the body and tilted down; spread: out flat
    const fold = 1 - spread;
    const lift = .12 * spread + flap * spread + (st.wingLift ?? 0);
    // folding: the membrane flips over (rx -> PI) first, then the wing sweeps back and lies flat like a cape
    const up = Math.PI * Math.min(1, fold * 1.6), sw = Math.PI / 2 * .92 * clamp((fold - .3) / .7);
    R.rot('wingL', up, sw, lift);
    R.rot('wingR', up, -sw, -lift);
    if (st.wingOverride) st.wingOverride(R);
    R.rot('neck1', st.neck ?? 0, (st.headYaw ?? 0) * .4, 0);
    R.rot('neck2', (st.neck ?? 0) * .6, (st.headYaw ?? 0) * .3, 0);
    R.rot('head', st.headPitch ?? 0, (st.headYaw ?? 0) * .3, st.headRoll ?? 0);
    const e = st.eyes || 'open';
    const blink = (T % 4.3) < .15;
    R.eyes.forEach(x => x.scale.y = e === 'closed' ? .12 : e === 'happy' ? .3 : blink ? .15 : 1);
    R.blush.forEach(b => b.visible = st.blush ?? true);
    for (let i = 0; i < segs; i++) R.rot('tail' + i, i === 0 ? -.15 : .05, Math.sin(T * 1.2 - i * .6) * (st.tail ?? .12), 0);
    const ph = st.walk ?? null;
    R.legs.forEach((n, i) => R.rot(n, ph == null ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * .35, 0, 0));
    if (st.legsFwd) R.legs.forEach(n => R.rot(n, -1.35, 0, 0));
    R.root.position.y = 0;
    if (st.ground !== false) R.snap(st.floor ?? R.floor, st.y || 0); else R.root.position.y = st.y || 0;
  };
  return R;
}

// ---------- giant turtle (a town lives on her back) ----------
export function turtle(o = {}) {
  const s = o.size ?? 1;
  const shell = o.shell || '#5c8f4a', skin = o.skin || '#8fbf6a', rim = o.rim || '#c9a86a';
  const R = new Rig(o.name || 'turtle');
  const L = 40 * s, W = 30 * s, LH = 6 * s;
  const body = R.joint('body', null, 0, LH, 0);
  block(W, 2.5 * s, L, rim, { parent: body, r: .3 * s });
  const layers = 4;
  for (let i = 0; i < layers; i++) block(W * (.95 - i * .12), 2.2 * s, L * (.95 - i * .12), i % 2 ? shell : shade(shell, .9).getStyle(), { parent: body, y: 2.5 * s + i * 2.2 * s, r: .3 * s });
  R.top = LH + 2.5 * s + layers * 2.2 * s; // top of the shell (flat town area)
  R.topW = W * (.95 - (layers - 1) * .12); R.topL = L * (.95 - (layers - 1) * .12);
  // scute pattern on the sides
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) box(.2 * s, 2.2 * s, 4 * s, shade(shell, .75).getStyle(), { parent: body, x: sx * W * .475, y: 3.6 * s, z: -L * .35 + i * L * .14, r: 0, nocol: true });
  R.legs = [];
  const lw = 7 * s;
  for (const [i, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, 1, -1], [3, -1, -1]]) {
    const leg = R.joint('leg' + i, body, sx * (W / 2 - lw / 2 + 1.5 * s), 0, sz * (L / 2 - lw / 2 - 3 * s), 'down');
    box(lw, LH, lw, skin, { parent: leg, y: -LH / 2 });
    for (const cx of [-2, 0, 2]) box(1 * s, .8 * s, 1 * s, '#e8e0c8', { parent: leg, x: cx * s, y: -LH + .4 * s, z: lw / 2 + .5 * s, r: .1 * s });
    R.legs.push('leg' + i);
  }
  const head = R.joint('head', body, 0, -1 * s, L / 2 + .3 * s);
  const HS = 12 * s;
  box(HS, HS * .75, HS * 1.1, skin, { parent: head, y: HS * .3, z: HS * .6, r: .4 * s });
  R.headTop = { y: LH - 1 * s + HS * .3 + HS * .375, z: L / 2 + .3 * s + HS * .6 };
  R.eyeL = []; R.eyes = [];
  for (const sx of [-1, 1]) {
    const e = group(head, sx * HS * .36, HS * .45, HS * 1.15 + .02);
    box(HS * .22, HS * .26, .1 * s, '#1d1a22', { parent: e, r: .05 * s, cast: false });
    box(HS * .07, HS * .07, .05 * s, '#ffffff', { parent: e, x: HS * .05, y: HS * .06, z: .07 * s, r: 0, cast: false });
    R.eyes.push(e);
  }
  box(HS * .45, HS * .03, .1 * s, '#3c5a2a', { parent: head, y: HS * .05, z: HS * 1.15 + .02, r: 0 });
  for (const sx of [-1, 1]) box(HS * .14, HS * .06, .05 * s, '#ff9aa8', { parent: head, x: sx * HS * .37, y: HS * .2, z: HS * 1.15 + .03, r: 0 });
  const tail = R.joint('tail', body, 0, 0, -L / 2 - .2 * s);
  box(4 * s, 3 * s, 6 * s, skin, { parent: tail, z: -3 * s, y: 0 });
  R.finalize();
  R.size = s;
  R.set = (T, st = {}) => {
    const ph = st.walk ?? null;
    R.legs.forEach((n, i) => R.rot(n, ph == null ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * .22, 0, 0));
    R.rot('head', st.headPitch ?? 0, st.headYaw ?? 0, 0);
    const blink = ((T + (st.blinkOff ?? 0)) % 5) < .2;
    R.eyes.forEach(e => e.scale.y = st.eyes === 'closed' ? .12 : st.eyes === 'happy' ? .35 : blink ? .15 : 1);
    R.root.position.y = 0;
    if (st.ground !== false) R.snap(st.floor ?? 0, st.y || 0);
  };
  return R;
}

// a whale (for the kid who talks to whales)
export function whale(o = {}) {
  const c = o.color || '#4a74c9';
  const R = new Rig(o.name || 'whale');
  const body = R.joint('body', null, 0, 0, 0);
  block(2.2, 1.8, 4, c, { parent: body });
  block(2, .3, 3.6, '#dfe8f7', { parent: body, y: -.02 });
  box(2.6, .25, 1, c, { parent: body, y: .6, z: -2.4, r: .05 });
  for (const sx of [-1, 1]) { box(.1, .2, .2, '#111', { parent: body, x: sx * 1.11, y: 1.1, z: 1.3, r: 0 }); box(1, .15, .6, c, { parent: body, x: sx * 1.5, y: .4, z: .6, rz: sx * -.4 }); }
  R.finalize();
  R.set = (T, s = {}) => { R.root.position.y = s.y ?? 0; R.root.rotation.z = Math.sin(T) * .05; };
  return R;
}
