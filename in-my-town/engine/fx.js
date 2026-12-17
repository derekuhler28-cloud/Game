// Effects: glows, sound waves, sparkles, snow/rain, lightning, light beams, dust.
// Effects are not solid (userData.fx) so the collision check ignores them.
// All effects are pure functions of time: call .update(t) every frame.
import { THREE, box, group, mat, rng, clamp, lerp, ease, fx, canvasTex } from './core.js';

export function tickFx() {}

let glowTex = null;
function gtex() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}
// soft additive glow sprite
export function glow(color = '#ffd86b', size = 2, opacity = .8) {
  const m = new THREE.SpriteMaterial({ map: gtex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); s.userData.fx = true; s.renderOrder = 5;
  return s;
}

// expanding square rings (sound waves / magic pulses) from a point, facing the camera axis z
export function waves(color = '#7ee8ff', o = {}) {
  const g = group(); g.userData.fx = true;
  const n = o.n ?? 4, period = o.period ?? 1.2, maxS = o.size ?? 1.6;
  const rings = [];
  for (let i = 0; i < n; i++) {
    const r = group(g); const th = o.th ?? .05;
    const m = mat(color, { basic: true, opacity: 1, additive: true, depthWrite: false });
    for (const [x, y, w, h] of [[0, .5, 1, th], [0, -.5, 1, th], [.5, 0, th, 1], [-.5, 0, th, 1]]) { const b = box(w, h, .01, m, { parent: r, x, y, r: 0, cast: false, receive: false }); b.userData.fx = true; }
    rings.push(r);
  }
  g.update = (t, on = 1) => {
    rings.forEach((r, i) => {
      const u = ((t / period + i / n) % 1 + 1) % 1;
      const s = .2 + u * maxS; r.scale.set(s, s, 1);
      r.rotation.z = o.spin ? u * .6 : 0;
      r.children.forEach(b => { b.material = b.material; });
      r.visible = on > 0.01;
      r.userData.op = (1 - u) * on;
      r.children.forEach(b => { b.scale.set(1, 1, 1); });
      r.traverse(b => { if (b.isMesh) { b.material = mat(color, { basic: true, opacity: +(clamp((1 - u) * on)).toFixed(2), additive: true, depthWrite: false }); } });
    });
  };
  return g;
}

// burst of little cubes (sparkles, confetti, dust, shell bits). Positions are a function of time.
export function burst(o = {}) {
  const g = group(); g.userData.fx = true;
  const R = rng(o.seed ?? 7); const n = o.n ?? 30;
  const colors = o.colors || ['#fff6a8'];
  const parts = [];
  for (let i = 0; i < n; i++) {
    const s = R.range(.5, 1) * (o.size ?? .08);
    const c = colors[i % colors.length];
    const m = box(s, s, s, o.glow ? mat(c, { emissive: c, ei: 1.5 }) : mat(c), { parent: g, r: 0, cast: !!o.shadow, receive: false });
    m.userData.fx = true;
    const a = R.range(0, Math.PI * 2), el = R.range(o.elMin ?? .2, o.elMax ?? 1.3), sp = R.range(.5, 1) * (o.speed ?? 3);
    parts.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(a) * Math.cos(el) * sp), spin: R.range(-8, 8) });
  }
  const grav = o.gravity ?? 6, life = o.life ?? 1.5, floor = o.floor ?? -100;
  g.update = (t) => {
    const on = t >= 0 && t <= life;
    g.visible = on;
    if (!on) return;
    for (const p of parts) {
      const y = p.v.y * t - .5 * grav * t * t;
      p.m.position.set(p.v.x * t, Math.max(floor, y), p.v.z * t);
      p.m.rotation.set(p.spin * t, p.spin * t * .7, 0);
      const f = 1 - clamp((t - life * .6) / (life * .4));
      p.m.scale.setScalar(Math.max(.001, f));
    }
  };
  return g;
}

// falling particles in a box area: snow, rain cubes, items. kind: 'snow' | 'rain'
export function precip(o = {}) {
  const g = group(); g.userData.fx = true;
  const R = rng(o.seed ?? 11); const n = o.n ?? 120;
  const [w, h, d] = o.area || [10, 8, 10];
  const c = o.color || '#ffffff';
  const parts = [];
  const m = o.mat || mat(c, o.glow ? { emissive: c, ei: .6 } : { rough: .9 });
  for (let i = 0; i < n; i++) {
    const s = (o.size ?? .07) * R.range(.6, 1.2);
    const b = box(s * (o.kind === 'rain' ? .5 : 1), s * (o.kind === 'rain' ? 2.2 : 1), s * (o.kind === 'rain' ? .5 : 1), m, { parent: g, r: 0, cast: false, receive: false });
    b.userData.fx = true;
    parts.push({ b, x: R.range(-w / 2, w / 2), y: R.range(0, h), z: R.range(-d / 2, d / 2), sp: R.range(.7, 1.3) * (o.speed ?? 1.2), ph: R.range(0, 6.28) });
  }
  g.update = (t, freeze = null) => {
    for (const p of parts) {
      const tt = freeze != null ? freeze : t;
      const y = ((p.y - tt * p.sp) % h + h) % h;
      p.b.position.set(p.x + (o.kind === 'snow' ? Math.sin(tt * 1.3 + p.ph) * .15 : 0), y, p.z);
    }
  };
  return g;
}

// lightning bolt from a to b (THREE.Vector3 or arrays), jagged glowing blocks
export function lightning(a, b, o = {}) {
  const g = group(); g.userData.fx = true;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const R = rng(o.seed ?? 3); const n = o.seg ?? 9;
  const pts = [A.clone()];
  for (let i = 1; i < n; i++) { const p = A.clone().lerp(B, i / n); p.x += R.range(-1, 1) * (o.jag ?? .6); p.z += R.range(-1, 1) * (o.jag ?? .6) * .3; pts.push(p); }
  pts.push(B.clone());
  const c = o.color || '#fff7b0';
  const coreM = mat('#ffffff', { basic: true }), glowM = mat(c, { basic: true, opacity: .55, additive: true, depthWrite: false });
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1], mid = p.clone().add(q).multiplyScalar(.5), len = p.distanceTo(q);
    const s = group(g, mid.x, mid.y, mid.z);
    s.lookAt(q); s.rotateX(Math.PI / 2);
    box(o.w ?? .12, len + .05, o.w ?? .12, coreM, { parent: s, r: 0, cast: false, receive: false });
    box((o.w ?? .12) * 3.5, len + .2, (o.w ?? .12) * 3.5, glowM, { parent: s, r: 0, cast: false, receive: false });
  }
  fx(g);
  return g;
}

// vertical soft beam of light (rarity reveals, spotlight)
export function beam(color = '#ffd23f', h = 8, w = 1.2, op = .35) {
  const g = group(); g.userData.fx = true;
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w * (1 - i * .28), h, w * (1 - i * .28)), m); b.position.y = h / 2; b.userData.fx = true; g.add(b); }
  g.setOpacity = v => { m.opacity = v; };
  return g;
}

// a point light helper (no shadows: too slow on CPU)
export function pointLight(color = '#ffd27a', i = 3, dist = 8) { const l = new THREE.PointLight(color, i, dist, 1.6); l.castShadow = false; return l; }

// little "zzz" or "!" floating text using blocks
export function zzz(color = '#ffffff') {
  const g = group(); g.userData.fx = true;
  const letters = [];
  for (let i = 0; i < 3; i++) {
    const L = group(g); const s = .25 + i * .12;
    const m = mat(color, { emissive: color, ei: .4 });
    box(s, s * .18, .05, m, { parent: L, y: s * .41, r: 0, cast: false });
    box(s, s * .18, .05, m, { parent: L, y: -s * .41, r: 0, cast: false });
    box(s * 1.15, s * .18, .05, m, { parent: L, rz: .78, r: 0, cast: false });
    letters.push(L);
  }
  fx(g);
  g.update = t => letters.forEach((L, i) => { const u = ((t * .5 + i / 3) % 1); L.position.set(u * .8, u * 1.6, 0); L.scale.setScalar(.6 + u * .6); L.visible = u < .92; });
  return g;
}
