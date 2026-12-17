// Reusable scene pieces shared by all videos: townsfolk, neighbourhoods, carrying, reveals.
import { THREE, box, block, group, mat, rng, clamp, lerp, ease, span, shade, collider } from './core.js';
import { Person, DIMS, SKINS, pose, merge } from './people.js';
import * as W from './world.js';
import * as F from './fx.js';

const HAIR = ['#2b1d14', '#5a3a22', '#8a5a2b', '#d9a35a', '#1a1a1a', '#b5462a', '#e8d08a', '#777777'];
const STYLES_G = ['bob', 'ponytail', 'bun', 'bigcurly', 'bob'];
const STYLES_B = ['short', 'messy', 'curly', 'spiky', 'bowl', 'short'];
const TOPS = ['tshirt', 'stripes', 'hoodie', 'sweater', 'jacket', 'vest', 'dress'];
const COLORS = ['#ef5350', '#ab47bc', '#5c6bc0', '#29b6f6', '#26a69a', '#9ccc65', '#ffca28', '#ff7043', '#ec407a', '#7e57c2', '#66bb6a', '#ffa726'];

// a random townsperson spec (deterministic from seed)
export function townsperson(seed, o = {}) {
  const R = rng(seed * 7919 + 13);
  const girl = o.girl ?? R() < .5;
  const age = o.age || R.pick(['adult', 'adult', 'kid', 'teen', 'adult', 'big', 'kid']);
  const old = age === 'adult' && R() < .25;
  const style = old ? (girl ? 'bun' : R.pick(['balding', 'short'])) : R.pick(girl ? STYLES_G : STYLES_B);
  const top = R.pick(TOPS.filter(t => girl || t !== 'dress'));
  return {
    name: o.name || 'p' + seed, age, skin: R.pick(SKINS),
    hair: { style, color: old ? '#d8d8d8' : R.pick(HAIR), mustache: !girl && age !== 'kid' && R() < .2 },
    top: { type: top, color: R.pick(COLORS), stripe: '#ffffff', shirt: '#f4f4f4' },
    pants: R.pick(['#34495e', '#3b3b46', '#5d4037', '#1e3a5f', '#6d6d78', '#2e4a3a']),
    shoes: R.pick(['#2b2b2b', '#f2f2f2', '#8a4b2a', '#d32f2f']),
    hat: o.hat ?? (R() < .12 ? R.pick(['cap', 'tophat']) : ''), hatColor: R.pick(COLORS),
    ...(o.spec || {}),
  };
}

// place people on a grid-ish area without overlaps. returns Person[]
export function crowd(k, n, o = {}) {
  const R = rng(o.seed ?? 5);
  const [x0, x1] = o.x || [-5, 5], [z0, z1] = o.z || [-4, 0];
  const gap = o.gap ?? 1.05;
  const pts = [];
  let tries = 0;
  while (pts.length < n && tries++ < 4000) {
    const p = [R.range(x0, x1), R.range(z0, z1)];
    if (o.avoid && o.avoid.some(a => Math.hypot(a[0] - p[0], a[1] - p[1]) < (a[2] ?? 1.2))) continue;
    if (pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) pts.push(p);
  }
  return pts.map((p, i) => {
    const spec = townsperson((o.seed ?? 5) * 100 + i, o.person || {});
    const face = o.face != null ? o.face : Math.atan2((o.look?.[0] ?? 0) - p[0], (o.look?.[1] ?? 10) - p[1]);
    const P = k.person(spec, { x: p[0], z: p[1], face });
    P.seed = i;
    return P;
  });
}

// Carry something in front with both hands (palms on its sides). Call pose.carry(PI/2) on the person.
// The object is scaled so it fits exactly between the hands.
export function carry(person, obj, o = {}) {
  const d = person.d;
  const gapX = 2 * (d.torW / 2 + d.armGap) - .012;
  const g = group(person.torso, 0, 0, 0);
  g.add(obj);
  const bb = new THREE.Box3().setFromObject(obj, true);
  const w = bb.max.x - bb.min.x;
  const s = (o.fit ?? true) ? gapX / w : 1;
  obj.scale.multiplyScalar(s);
  const bb2 = new THREE.Box3().setFromObject(obj, true);
  const h = bb2.max.y - bb2.min.y, dep = bb2.max.z - bb2.min.z;
  // center height = middle of the horizontal arm; push forward so it sits in the hands
  const armY = d.torH - d.armD / 2;
  obj.position.y += armY - (bb2.min.y + h * (o.hy ?? .6));
  // keep it clear of the chest, and of the face if it reaches above the shoulders
  const topY = armY - h * (o.hy ?? .6) + h;
  const back = topY > d.torH - .005 ? d.headD / 2 + (o.clear ?? .1) : d.torD / 2 + .02;
  obj.position.z += Math.max(back + dep / 2, d.armL * .78) - (bb2.min.z + dep / 2);
  obj.traverse(m => { if (m.isMesh && !m.userData.fx) collider(m, person.id + ':carry', true); });
  return g;
}
export const CARRY = { armL: { fwd: Math.PI / 2, out: 0 }, armR: { fwd: Math.PI / 2, out: 0 } };

// a row of houses facing +z along x
export function street(k, o = {}) {
  const R = rng(o.seed ?? 21);
  const n = o.n ?? 5, z = o.z ?? -8, spacing = o.spacing ?? 7;
  const walls = o.walls || ['#ffe0b2', '#c8e6c9', '#bbdefb', '#f8bbd0', '#fff9c4', '#d1c4e9'];
  const roofs = o.roofs || ['#e57373', '#4db6ac', '#7986cb', '#ffb74d', '#a1887f', '#f06292'];
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * spacing + (o.x || 0);
    const h = W.house({ w: R.range(4.2, 5.4), d: 4.5, h: R.range(2.6, 3.4), wall: R.pick(walls), roof: R.pick(roofs), lit: o.lit ?? 0, chimney: R() < .6 });
    h.position.set(x, 0, z + (o.face === -1 ? 0 : 0)); if (o.face === -1) h.rotation.y = Math.PI;
    k.add(h, { col: 'house' + i });
    out.push(h);
    if (o.trees !== false) { const t = W.tree({ h: R.range(2.4, 3.6), seed: i + 3, leaf: o.leaf || R.pick(['#4caf50', '#66bb6a', '#43a047']), pine: R() < .3 }); t.position.set(x + spacing / 2, 0, z + R.range(-.5, 1)); k.add(t, { col: 'tree' + i }); }
  }
  return out;
}

// rarity reveal: column of light + floating label
export function reveal(k, color, label, x = 0, z = -1, o = {}) {
  const g = group(k.world, x, 0, z);
  const b = F.beam(color, o.h ?? 9, o.w ?? 1.6, o.op ?? .06); b.position.z = -.6; g.add(b);
  const gl = F.glow(color, o.glowSize ?? 4, .45); gl.position.y = 1.2; g.add(gl);
  const sz = o.size ?? .7;
  const t = o.plate === false ? W.text3D(label, sz, color, { ei: .9 }) : W.sign(label, sz * (label.length * .62 + 1.2), sz * 1.25, color, '#ffffff', { glow: .35, border: '#ffffff', scale: .7 });
  t.position.y = o.ty ?? 3.2; t.position.z = .9; g.add(t);
  t.traverse(m => m.userData.fx = true);
  const light = k.light(F.pointLight(color, 6, 10)); light.position.set(x, 2, z + 1);
  g.update = (t0) => { const u = ease.back(clamp(t0 / .4)); t.scale.setScalar(Math.max(.001, u)); b.scale.set(1, Math.max(.001, ease.out(clamp(t0 / .5))), 1); gl.material.opacity = .45 * clamp(t0 / .3); light.intensity = 6 * clamp(t0 / .3); };
  g.label = t; g.beam = b;
  return g;
}

// floor with simple walls for interiors (back wall at z=-d/2, side walls)
export function room(k, o = {}) {
  const w = o.w ?? 10, d = o.d ?? 8, h = o.h ?? 4;
  const floor = W.ground(k, o.floor || '#d7b98e', { size: Math.max(w, d) * 3, tile: o.tile ?? 1.2, check: .93, backdrop: false });
  k.__room = { w, d };
  const wall = o.wall || '#fbe9d0';
  k.add(block(w, h, .3, wall, { z: -d / 2 - .15 }), { col: 'wall' });
  if (o.sides !== false) for (const s of [-1, 1]) k.add(block(.3, h, d, shade(wall, .95).getStyle(), { x: s * (w / 2 + .15) }), { col: 'wall' });
  k.add(block(w, .25, .32, o.trim || '#ffffff', { z: -d / 2 + .02 }), { col: 'wall' });
  if (o.window) {
    const win = box(2, 1.4, .1, o.windowColor || '#9fd3ff', { x: o.window[0], y: o.window[1], z: -d / 2 + .02, m: o.night ? { emissive: '#1d2a55', ei: .6 } : { emissive: '#cfeaff', ei: .5 } });
    k.add(win); k.add(box(2.2, .12, .2, '#fff', { x: o.window[0], y: o.window[1] - .76, z: -d / 2 + .05 }));
    k.add(box(.08, 1.4, .14, '#fff', { x: o.window[0], y: o.window[1], z: -d / 2 + .06 }));
  }
  return floor;
}

// put an object right next to a person's head (for "ear on the egg"): returns world position x where it should start
export function headSide(person, side = 1) {
  const head = person.limbs.head;
  person.root.updateMatrixWorld(true);
  let ext = side > 0 ? -1e9 : 1e9; const v = new THREE.Vector3(); let ys = [];
  for (const c of head.corners) { v.copy(c).applyMatrix4(head.p.matrixWorld); ext = side > 0 ? Math.max(ext, v.x) : Math.min(ext, v.x); ys.push(v.y); }
  return { x: ext, yMin: Math.min(...ys), yMax: Math.max(...ys) };
}

export { pose, merge };

// Lean a person's ear onto an egg. Poses the person fully leaned, then puts the egg just touching
// the side of the head, above the shoulder, on a slim stand that clears the arm.
// Returns {x, y, stand}. eggS = egg() size argument.
export function earEgg(k, person, leanPose, eggObj, eggS, o = {}) {
  person.set(0, { ...leanPose, still: true });
  person.root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  const ext = (limb) => { let mx = -1e9, ymx = -1e9, ymn = 1e9; for (const c of limb.corners) { v.copy(c).applyMatrix4(limb.p.matrixWorld); mx = Math.max(mx, v.x); ymx = Math.max(ymx, v.y); ymn = Math.min(ymn, v.y); } return { mx, ymx, ymn }; };
  const hd = ext(person.limbs.head), arm = ext(person.limbs.armL);
  const R = .5 * eggS, Hh = 1.24 * eggS;
  const x = hd.mx + R + .008;
  const ear = hd.ymn + (hd.ymx - hd.ymn) * .38;
  let y = ear - Hh * .42;
  if (x - R < arm.mx + .01) y = Math.max(y, arm.ymx + .012);
  const w = Math.max(.14, Math.min(.5, 2 * (x - arm.mx - .025)));
  const stand = block(w, y, w, o.color || '#8e6bd6', { x, z: person.z });
  k.add(stand, { col: 'stand' });
  eggObj.position.set(x, y, person.z);
  k.add(eggObj, { col: 'egg' });
  return { x, y, stand };
}

// ---------- backdrop + atmosphere (added automatically to every shot by the director) ----------
// Outdoor shots (anything that calls ground()) get a ring of cheap background houses and trees, far hills,
// clouds, depth haze and drifting particles (pollen by day, fireflies by night). Rooms get dust in the light.
// A scene can set k.backdropStyle = 'town' (default) | 'woods' | 'none', and k.backdropOpts = {...}.
const BG_WALLS = ['#ffe0b2', '#c8e6c9', '#bbdefb', '#f8bbd0', '#fff9c4', '#d1c4e9', '#ffccbc', '#e0f2f1'];
const BG_ROOFS = ['#e57373', '#4db6ac', '#7986cb', '#ffb74d', '#a1887f', '#f06292', '#9575cd'];
function cheapHouse(R, night, o = {}) {
  const g = group();
  const w = R.range(3.5, 6), d = R.range(3.5, 5), h = R.range(2.6, 4.2) * (R() < .2 ? 1.8 : 1);
  const wall = o.wall || R.pick(BG_WALLS), roof = o.roof || R.pick(BG_ROOFS);
  const wm = mat(night ? shade(wall, .55).getStyle() : wall, { rough: .95 });
  block(w, h, d, wm, { parent: g, r: .04, cast: false });
  const rh = Math.min(w, d) * .4;
  for (let i = 0; i < 3; i++) block(w + .3, rh / 3, (d + .3) * (1 - i / 3), mat(night ? shade(roof, .55).getStyle() : roof, { rough: .9 }), { parent: g, y: h + i * rh / 3, r: .03, cast: false });
  const lit = night ? (R() < .75) : false;
  const winM = lit ? mat('#ffd98a', { emissive: '#ffc85a', ei: 1.6 }) : mat(night ? '#2a3150' : '#9fd3ff', { rough: .2 });
  const floors = h > 5 ? 2 : 1;
  for (let f = 0; f < floors; f++) for (const sx of [-1, 1]) { const wb = box(.7, .7, .06, winM, { parent: g, x: sx * w * .27, y: h * (floors > 1 ? (.3 + f * .4) : .55), z: d / 2 + .03, r: 0, cast: false }); if (lit) wb.userData.litWin = true; }
  box(.8, 1.5, .06, mat(night ? '#3a2416' : '#8a4b2a'), { parent: g, y: .75, z: d / 2 + .03, r: 0, cast: false });
  return g;
}
function cheapTree(R, night, pine) {
  const g = group(); const h = R.range(3, 6);
  const leaf = night ? R.pick(['#25486e', '#2c5a7e', '#1f3d5c']) : R.pick(['#4caf50', '#66bb6a', '#43a047', '#5ea64a']);
  block(.35 * h / 3, h * .5, .35 * h / 3, mat(night ? '#3a3050' : '#8a5a3b'), { parent: g, cast: false });
  if (pine) for (let i = 0; i < 3; i++) block((2 - i * .55) * h / 3, h * .25, (2 - i * .55) * h / 3, mat(leaf), { parent: g, y: h * (.35 + i * .22), cast: false });
  else block(1.9 * h / 3, 1.5 * h / 3, 1.9 * h / 3, mat(leaf), { parent: g, y: h * .48, cast: false });
  return g;
}
export function backdrop(k, style = 'town', o = {}) {
  if (style === 'none') return;
  const pal = k.stage.palette || {};
  const night = !!pal.stars || (pal.sun?.i ?? 2.2) < 1.4;
  const R = rng(o.seed ?? (k.idx * 31 + 7));
  const cx = o.x ?? 0, cz = o.z ?? 0;
  const r0 = o.r0 ?? 24, r1 = o.r1 ?? 50;
  const bg = group(k.world, 0, 0, 0); bg.name = 'backdrop';
  const placed = [];
  const free = (x, z, r) => placed.every(([a, b, c]) => Math.hypot(a - x, b - z) > c + r);
  // houses (or a forest) on a ring around the action, facing it
  const nH = style === 'woods' ? 0 : (o.houses ?? 34), nT = style === 'woods' ? (o.trees ?? 70) : (o.trees ?? 26);
  for (let i = 0, tries = 0; i < nH && tries < 900; tries++) {
    const a = R.range(0, Math.PI * 2), rr = R.range(r0, r1), x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr;
    if (!free(x, z, 4.2)) continue;
    const h = cheapHouse(R, night); h.position.set(x, 0, z); h.rotation.y = Math.atan2(cx - x, cz - z) + R.range(-.25, .25);
    bg.add(h); placed.push([x, z, 4.2]); i++;
  }
  for (let i = 0, tries = 0; i < nT && tries < 900; tries++) {
    const a = R.range(0, Math.PI * 2), rr = R.range(r0 - 2, r1 + 8), x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr;
    if (!free(x, z, 1.6)) continue;
    const t = cheapTree(R, night, style === 'woods' ? R() < .75 : R() < .35); t.position.set(x, 0, z); t.scale.setScalar(style === 'woods' ? R.range(1, 1.6) : 1);
    bg.add(t); placed.push([x, z, 1.6]); i++;
  }
  bg.traverse(m => { if (m.isMesh) { m.receiveShadow = false; collider(m, 'backdrop', false); } });
  // o.lit === false: every window dark (power cut); o.litAt = seconds: dark until then, then they all come on
  const wins = []; bg.traverse(m => { if (m.userData.litWin) wins.push([m, m.material]); });
  const darkWin = mat('#2a3150', { rough: .2 });
  const setLit = on => wins.forEach(([m, onM]) => { m.material = on ? onM : darkWin; });
  if (o.lit === false) setLit(false);
  // far hills, faded by the haze
  const fogC = new THREE.Color((pal.fog || [pal.mid || '#bfe6ff'])[0]);
  for (let i = 0; i < (o.hills === false ? 0 : 9); i++) {
    const a = i / 9 * Math.PI * 2 + R.range(-.2, .2), rr = R.range(85, 110);
    const hc = night ? '#24305c' : shade('#7fae7a', R.range(.85, 1.05)).getStyle();
    const m = W.mountain(R.range(26, 40), hc, night ? '#3a4a80' : '#eef4f0'); m.position.set(cx + Math.sin(a) * rr, 0, cz + Math.cos(a) * rr);
    m.traverse(x => { if (x.isMesh) { x.castShadow = false; x.receiveShadow = false; x.userData.fx = true; } });
    bg.add(m);
  }
  // clouds drifting high up (day) — kept far above and out of the way
  const clouds = [];
  if (!night && o.clouds !== false) for (let i = 0; i < 10; i++) {
    const c = W.cloud(R.range(2.2, 3.8), '#ffffff', i + 3); const a = R.range(0, Math.PI * 2), rr = R.range(30, 70);
    c.position.set(cx + Math.sin(a) * rr, R.range(18, 30), cz + Math.cos(a) * rr); bg.add(c); clouds.push(c);
  }
  // depth haze: bring the fog in so the far ring melts into the sky
  const f = k.stage.scene.fog;
  if (o.haze !== false) { f.near = Math.min(f.near, o.fogNear ?? (night ? 16 : 20)); f.far = Math.min(f.far, o.fogFar ?? (night ? 75 : 95)); }
  // drifting particles near the camera
  const parts = F.precip({ n: o.particles ?? 70, area: [16, 7, 16], kind: 'snow', glow: true, size: night ? .05 : .035, speed: night ? .12 : .08,
    color: night ? '#fff3a0' : '#fffbe6', seed: k.idx + 3 });
  parts.traverse(m => { if (m.isMesh) { m.material = mat(night ? '#fff3a0' : '#fffbe6', { emissive: night ? '#ffe46a' : '#fff6d0', ei: night ? 1.4 : .5, opacity: night ? .95 : .55 }); m.userData.fx = true; } });
  k.world.add(parts);
  k.tick((t) => {
    const cam = k.stage.camera.position;
    parts.position.set(cam.x * .6, 0, cam.z * .6 - 3); parts.update(t);
    clouds.forEach((c, i) => { c.position.x = (c.userData.x0 ??= c.position.x) + t * (.25 + i * .03); });
    if (typeof o.litAt === 'number') setLit(t >= o.litAt);
  });
  return bg;
}
// indoor atmosphere: dust motes floating in the light
export function roomAir(k, o = {}) {
  const parts = F.precip({ n: o.n ?? 50, area: [o.w ?? 8, 3.5, o.d ?? 6], kind: 'snow', glow: true, size: .03, speed: .05, color: '#fff6dc', seed: k.idx + 11 });
  parts.traverse(m => { if (m.isMesh) { m.material = mat('#fff6dc', { emissive: '#fff0c0', ei: .6, opacity: .5 }); m.userData.fx = true; } });
  parts.position.set(o.x ?? 0, .3, o.z ?? 0);
  k.world.add(parts);
  k.tick(t => parts.update(t));
}
// a single low-detail house (same look as the backdrop ring) for neighbours close to the action
export function lowHouse(seed = 1, night = false, o = {}) { const h = cheapHouse(rng(seed), night, o); h.traverse(m => { if (m.isMesh) m.castShadow = true; }); return h; }
