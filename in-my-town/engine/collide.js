// Automatic phasing check.
// Every mesh marked as a collider (userData.col = group name) becomes an oriented box (OBB)
// from its geometry bounds and world matrix. Two boxes collide when they overlap deeper than
// TOL on every separating axis (touching is allowed). Pairs are skipped when:
//   * both boxes belong to the same rigid group (e.g. a head and its own hair/eyes/hat),
//   * both are static scenery (a house sitting on the ground is fine),
//   * the shot explicitly allows the pair (k.allow) - used only for non-solid things.
import { THREE } from './core.js';

export const TOL = 0.006;   // 6 mm of overlap is still "touching"

const _m = new THREE.Matrix4(), _c = new THREE.Vector3(), _ax = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

function obbOf(mesh) {
  const g = mesh.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox;
  const m = mesh.matrixWorld;
  const c = new THREE.Vector3().addVectors(bb.min, bb.max).multiplyScalar(.5).applyMatrix4(m);
  const he = new THREE.Vector3().subVectors(bb.max, bb.min).multiplyScalar(.5);
  const ax = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  m.extractBasis(ax[0], ax[1], ax[2]);
  const h = [];
  for (let i = 0; i < 3; i++) { const l = ax[i].length(); h.push(he.getComponent(i) * l); if (l > 0) ax[i].divideScalar(l); }
  const r = Math.hypot(h[0], h[1], h[2]);
  return { c, ax, h, r, mesh };
}

const _t = new THREE.Vector3(), _a = new THREE.Vector3();
function proj(o, n) { return o.h[0] * Math.abs(o.ax[0].dot(n)) + o.h[1] * Math.abs(o.ax[1].dot(n)) + o.h[2] * Math.abs(o.ax[2].dot(n)); }

// returns penetration depth (>0 overlap) or -1 when separated
export function obbDepth(A, B) {
  _t.subVectors(B.c, A.c);
  let minO = Infinity;
  const test = (n) => {
    const l = n.length(); if (l < 1e-6) return true;
    n.divideScalar(l);
    const o = proj(A, n) + proj(B, n) - Math.abs(_t.dot(n));
    if (o < minO) minO = o;
    return o > TOL;
  };
  for (let i = 0; i < 3; i++) if (!test(_a.copy(A.ax[i]))) return -1;
  for (let i = 0; i < 3; i++) if (!test(_a.copy(B.ax[i]))) return -1;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (!test(_a.crossVectors(A.ax[i], B.ax[j]))) return -1;
  return minO;
}

function visible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

// Collect colliders under root and test all pairs that matter.
export function checkScene(root, allow = []) {
  root.updateMatrixWorld(true);
  const list = [];
  root.traverse(o => {
    if (o.isMesh && o.userData.col && !o.userData.fx && visible(o)) list.push(o);
  });
  const obbs = list.map(obbOf);
  const dyn = [], stat = [];
  obbs.forEach(o => (o.mesh.userData.dyn ? dyn : stat).push(o));
  const hits = [];
  const allowed = (ga, gb) => allow.some(([a, b]) => (match(a, ga) && match(b, gb)) || (match(a, gb) && match(b, ga)));
  const test = (A, B) => {
    const ga = A.mesh.userData.col, gb = B.mesh.userData.col;
    if (ga === gb) return;
    if (A.c.distanceTo(B.c) > A.r + B.r) return;
    if (allowed(ga, gb)) return;
    const d = obbDepth(A, B);
    if (d > TOL) hits.push({ a: ga, b: gb, depth: +d.toFixed(4), at: A.c.toArray().map(v => +v.toFixed(2)) });
  };
  for (let i = 0; i < dyn.length; i++) {
    for (let j = i + 1; j < dyn.length; j++) test(dyn[i], dyn[j]);
    for (const s of stat) test(dyn[i], s);
  }
  // keep the deepest hit per group pair
  const best = new Map();
  for (const h of hits) { const k = [h.a, h.b].sort().join(' x '); if (!best.has(k) || best.get(k).depth < h.depth) best.set(k, h); }
  return [...best.values()];
}

function match(pat, g) {
  if (pat === g) return true;
  if (pat.endsWith('*')) return g.startsWith(pat.slice(0, -1));
  return false;
}
