// Core of the In My Town engine: renderer, materials, block helpers, easing, random.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

export const W = 1080, H = 1920, FPS = 30;
// Look of the video. v2 (videos 21+): avatar-style people, softer rounded blocks, plastic shine, env light.
export const STYLE = { v2: false };

// ---------- math ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const ease = {
  linear: t => clamp(t),
  in: t => { t = clamp(t); return t * t * t; },
  out: t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); },
  inOut: t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  back: t => { t = clamp(t); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => { t = clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1; },
  bounce: t => { t = clamp(t); const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
// value that goes 0->1 between a and b (seconds), eased
export const span = (t, a, b, e = ease.inOut) => e((t - a) / Math.max(1e-6, b - a));
export const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const deg = d => d * Math.PI / 180;
export const PI = Math.PI;

export function rng(seed = 1) {
  let a = typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 7) : seed >>> 0;
  const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  return f;
}
// smooth 1D noise, deterministic
export function noise1(x, seed = 0) {
  const h = i => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}

// ---------- materials ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = JSON.stringify([color, o]);
  if (matCache.has(key)) return matCache.get(key);
  let m;
  if (o.basic) m = new THREE.MeshBasicMaterial({ color, transparent: o.opacity != null, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: o.fog ?? true });
  else m = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? (STYLE.v2 ? 0.5 : 0.72), metalness: o.metal ?? 0,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
    transparent: o.opacity != null, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? (o.opacity == null),
    flatShading: !!o.flat, side: o.side ?? THREE.FrontSide,
  });
  matCache.set(key, m);
  return m;
}

// ---------- geometry ----------
const geoCache = new Map();
export function boxGeo(w, h, d, r = null) {
  const v2 = STYLE.v2;
  const R = r == null ? (v2 ? Math.min(0.08, Math.min(w, h, d) * 0.24) : Math.min(0.035, Math.min(w, h, d) * 0.18)) : r;
  const seg = v2 ? 3 : 2;
  const key = [w, h, d, R].map(v => v.toFixed(4)).join(',') + ':' + seg;
  if (geoCache.has(key)) return geoCache.get(key);
  const g = R > 0.002 ? new RoundedBoxGeometry(w, h, d, seg, R) : new THREE.BoxGeometry(w, h, d);
  g.computeBoundingBox();
  geoCache.set(key, g);
  return g;
}

// A block. Every visible solid thing in these videos is made of these.
// opts: x,y,z (center), rx,ry,rz, parent, color material or mat, col (collider group), dyn, r (corner radius)
export function box(w, h, d, color, o = {}) {
  const m = o.mat || (typeof color === 'object' && color.isMaterial ? color : mat(color, o.m || {}));
  const mesh = new THREE.Mesh(boxGeo(w, h, d, o.r), m);
  mesh.position.set(o.x || 0, o.y || 0, o.z || 0);
  mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = o.receive ?? true;
  if (o.col) collider(mesh, o.col, o.dyn);
  if (o.nocol) mesh.userData.nocol = true;
  if (o.parent) o.parent.add(mesh);
  return mesh;
}
// box placed by its bottom (y = bottom)
export const block = (w, h, d, color, o = {}) => box(w, h, d, color, { ...o, y: (o.y || 0) + h / 2 });

export function collider(obj, group, dyn = false) {
  obj.userData.col = group;
  obj.userData.dyn = !!dyn;
  return obj;
}
// mark every mesh under obj as a collider of one group
export function colliderAll(obj, group, dyn = false) {
  obj.traverse(o => { if (o.isMesh && !o.userData.nocol && !o.userData.fx) collider(o, group, dyn); });
  return obj;
}
export function fx(obj) { obj.traverse(o => { o.userData.fx = true; o.castShadow = false; delete o.userData.col; }); return obj; }

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g;
}

// Canvas texture with crisp pixels (for clothes, signs, faces on things)
export function canvasTex(w, h, draw, { smooth: sm = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (!sm) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
  else t.anisotropy = 4;
  return t;
}

export const color = c => new THREE.Color(c);
export function shade(c, k) { const col = new THREE.Color(c); col.multiplyScalar(k); return col; }
export function mix(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t); }
