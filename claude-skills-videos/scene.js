import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const outBack = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const glow = (color, k = 1.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 });
function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  if (parent) parent.add(o); return o;
}
function textTex(draw, w = 512, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData = { canvas: c, g }; return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// ---------- renderer / scene ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = textTex((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#F7B89A'); gr.addColorStop(0.55, '#F6D5C3'); gr.addColorStop(1, '#E9C9E8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, 16, 512);
scene.fog = new THREE.Fog(0xF3CDBF, 14, 30);
const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 100);

scene.add(new THREE.HemisphereLight(0xFFF3EA, 0xC9A0B5, 1.4));
const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2);
sun.position.set(3, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
sun.shadow.radius = 6; sun.shadow.bias = -0.0005; scene.add(sun);
const rim = new THREE.DirectionalLight(0xFFC6A8, 1.2); rim.position.set(-5, 4, -4); scene.add(rim);

// Ground: round stage + floor
const floor = mesh(new THREE.CircleGeometry(30, 64), mat(0xF2C9B4), 0, 0, 0, scene); floor.rotation.x = -Math.PI / 2;
const stage = mesh(new THREE.CylinderGeometry(3.4, 3.55, 0.16, 64), mat(0xFBE7DA), 0, 0.08, 0, scene);
const rug = mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.02, 64), mat(0xF4A98A), 0, 0.17, 0.2, scene);

// Background floating décor
const decor = [];
const decorCols = [0xFFD6A5, 0xFDFFB6, 0xCAFFBF, 0x9BF6FF, 0xBDB2FF, 0xFFC6FF, 0xFFADAD];
for (let i = 0; i < 16; i++) {
  const r = 0.18 + (i * 37 % 10) / 30;
  const geo = i % 3 === 0 ? new THREE.TorusGeometry(r, r * 0.35, 16, 32) : i % 3 === 1 ? new THREE.SphereGeometry(r, 24, 16) : new RoundedBoxGeometry(r * 1.6, r * 1.6, r * 1.6, 4, r * 0.4);
  const m = mesh(geo, mat(decorCols[i % decorCols.length], { roughness: 0.35 }), ((i * 53) % 17 - 8) * 1.1, 1.2 + (i * 29 % 9) * 0.55, -4 - (i * 31 % 7), scene);
  m.castShadow = false; decor.push({ m, ph: i * 1.7, y: m.position.y });
}

// ---------- Claude bot (original cute design) ----------
const C = { body: 0xD9734E, head: 0xFBF4EC, screen: 0x2A2530, eye: 0xFFC39E, cheek: 0xFF8FA3 };
const bot = new THREE.Group(); scene.add(bot);
const botInner = new THREE.Group(); bot.add(botInner);
mesh(new THREE.CapsuleGeometry(0.42, 0.32, 8, 24), mat(C.body), 0, 0.72, 0, botInner).scale.set(1, 1, 0.9);
mesh(new THREE.TorusGeometry(0.3, 0.06, 12, 32), mat(C.head), 0, 1.02, 0, botInner).rotation.x = Math.PI / 2;
const belly = mesh(new THREE.CircleGeometry(0.16, 32), glow(0xFFB07C, 0.8), 0, 0.72, 0.39, botInner);
const head = new THREE.Group(); head.position.set(0, 1.5, 0); botInner.add(head);
mesh(new RoundedBoxGeometry(1.2, 0.88, 0.82, 6, 0.3), mat(C.head, { roughness: 0.35 }), 0, 0, 0, head);
mesh(new RoundedBoxGeometry(0.94, 0.62, 0.1, 5, 0.12), mat(C.screen, { roughness: 0.2, metalness: 0.2 }), 0, -0.02, 0.38, head);
const eyes = [-0.2, 0.2].map(x => { const e = mesh(new THREE.CapsuleGeometry(0.065, 0.11, 6, 12), glow(C.eye, 2.2), x, 0.04, 0.44, head); return e; });
const cheeks = [-0.34, 0.34].map(x => mesh(new THREE.CircleGeometry(0.06, 24), glow(C.cheek, 0.9), x, -0.12, 0.435, head));
const smile = mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 24, Math.PI), glow(C.eye, 2.2), 0, -0.12, 0.44, head); smile.rotation.z = Math.PI;
const botMouth = mesh(new THREE.SphereGeometry(0.1, 24, 12), glow(C.eye, 2.0), 0, -0.14, 0.43, head);
[-0.62, 0.62].forEach(x => { const ear = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 24), mat(C.body), x, 0, 0, head); ear.rotation.z = Math.PI / 2; });
mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), mat(0x8a7a78), 0, 0.57, 0, head);
const antBall = mesh(new THREE.SphereGeometry(0.08, 20, 14), glow(0xFF9F6B, 2), 0, 0.75, 0, head);
const botArms = [-1, 1].map(s => {
  const pivot = new THREE.Group(); pivot.position.set(s * 0.45, 0.95, 0); botInner.add(pivot);
  mesh(new THREE.CapsuleGeometry(0.09, 0.3, 6, 12), mat(C.body), 0, -0.22, 0, pivot);
  mesh(new THREE.SphereGeometry(0.12, 16, 12), mat(C.head), 0, -0.45, 0, pivot);
  return pivot;
});
bot.position.set(1.25, 0.17, 0);

// ---------- Person (stylized) ----------
const P = { skin: 0xF1C3A0, hair: 0x3D2A22, hoodie: 0x5B8DEF, pants: 0x34405C, shoe: 0xFFFFFF };
const person = new THREE.Group(); scene.add(person);
const pInner = new THREE.Group(); person.add(pInner);
[-0.16, 0.16].forEach(x => {
  mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 12), mat(P.pants), x, 0.28, 0, pInner);
  mesh(new RoundedBoxGeometry(0.22, 0.12, 0.34, 3, 0.05), mat(P.shoe), x, 0.06, 0.05, pInner);
});
mesh(new THREE.CapsuleGeometry(0.36, 0.42, 8, 24), mat(P.hoodie), 0, 0.85, 0, pInner).scale.set(1.05, 1, 0.85);
mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 24), mat(0x4A78D6), 0, 1.22, 0.02, pInner).rotation.x = Math.PI / 2;
const pPocket = mesh(new RoundedBoxGeometry(0.36, 0.14, 0.04, 3, 0.03), mat(0x4A78D6), 0, 0.7, 0.3, pInner);
const pHead = new THREE.Group(); pHead.position.set(0, 1.66, 0); pInner.add(pHead);
mesh(new THREE.SphereGeometry(0.47, 32, 24), mat(P.skin, { roughness: 0.6 }), 0, 0, 0, pHead);
const hair = mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(P.hair, { roughness: 0.8 }), 0, 0.04, -0.04, pHead);
hair.rotation.x = -0.35;
for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(P.hair, { roughness: 0.8 }), -0.26 + i * 0.13, 0.3 - Math.abs(i - 2) * 0.03, 0.3, pHead);
[-0.44, 0.44].forEach(x => mesh(new THREE.SphereGeometry(0.09, 16, 12), mat(P.skin), x, -0.03, 0, pHead));
const pEyes = [-0.16, 0.16].map(x => {
  const e = mesh(new THREE.SphereGeometry(0.06, 16, 12), mat(0x1d1716, { roughness: 0.2 }), x, 0.0, 0.42, pHead);
  mesh(new THREE.SphereGeometry(0.018, 8, 8), glow(0xffffff, 1), 0.02, 0.025, 0.05, e);
  return e;
});
const pBrows = [-0.16, 0.16].map(x => mesh(new RoundedBoxGeometry(0.14, 0.035, 0.03, 2, 0.015), mat(P.hair), x, 0.13, 0.43, pHead));
mesh(new THREE.SphereGeometry(0.045, 12, 10), mat(0xE6A887), 0, -0.08, 0.47, pHead);
[-0.27, 0.27].forEach(x => mesh(new THREE.CircleGeometry(0.06, 20), mat(0xF59A9A, { transparent: true, opacity: 0.6 }), x, -0.12, 0.395, pHead).lookAt(x * 3, -0.36, 3));
const pSmile = mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20, Math.PI), mat(0x8E3B3B), 0, -0.18, 0.44, pHead); pSmile.rotation.z = Math.PI;
const pMouth = mesh(new THREE.SphereGeometry(0.08, 20, 12), mat(0x7A2E35), 0, -0.2, 0.43, pHead);
const pArms = [-1, 1].map(s => {
  const pivot = new THREE.Group(); pivot.position.set(s * 0.38, 1.14, 0); pInner.add(pivot);
  mesh(new THREE.CapsuleGeometry(0.1, 0.36, 6, 12), mat(P.hoodie), 0, -0.25, 0, pivot);
  mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(P.skin), 0, -0.52, 0, pivot);
  return pivot;
});
person.position.set(-1.25, 0.17, 0);

// ---------- 3D punctuation (? and !) ----------
let qMark, exMark;
const marks = new THREE.Group(); scene.add(marks);

// ---------- Props ----------
function label(text, { w = 512, h = 256, bg = '#ffffff', fg = '#2a2220', size = 80, font = '800', mono = false, align = 'center', radius = 40 } = {}) {
  return textTex((g) => {
    if (bg) { g.fillStyle = bg; rr(g, 0, 0, w, h, radius); g.fill(); }
    g.fillStyle = fg; g.font = `${font} ${size}px ${mono ? 'JetBrains Mono' : 'Inter'}`;
    g.textAlign = align; g.textBaseline = 'middle';
    String(text).split('\n').forEach((ln, i, a) => g.fillText(ln, align === 'center' ? w / 2 : 40, h / 2 + (i - (a.length - 1) / 2) * size * 1.2));
  }, w, h);
}
function plane(tex, w, h, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true }));
  m.position.set(x, y, z); if (parent) parent.add(m); return m;
}
function gear(r, teeth, color) {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(r, r, 0.16, 32), mat(color, { metalness: 0.3, roughness: 0.35 }), 0, 0, 0, g);
  body.rotation.x = Math.PI / 2;
  for (let i = 0; i < teeth; i++) {
    const a = i / teeth * Math.PI * 2;
    const t = mesh(new RoundedBoxGeometry(0.14, 0.16, 0.16, 2, 0.04), mat(color, { metalness: 0.3, roughness: 0.35 }), Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0, g);
    t.rotation.z = a;
  }
  mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.2, 24), mat(0xFFF4E6), 0, 0, 0, g).rotation.x = Math.PI / 2;
  return g;
}
function checkMesh(color = 0x3DBE7A, s = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.5, 0.05); sh.lineTo(-0.15, -0.3); sh.lineTo(0.55, 0.4); sh.lineTo(0.42, 0.53); sh.lineTo(-0.15, -0.04); sh.lineTo(-0.37, 0.18); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
  geo.center(); const m = new THREE.Mesh(geo, glow(color, 0.6)); m.scale.setScalar(s); m.castShadow = true; return m;
}
function paper(lines, title, w = 0.95, h = 1.2) {
  return textTex((g, W, H) => {
    g.fillStyle = '#FFFFFF'; rr(g, 0, 0, W, H, 30); g.fill();
    g.fillStyle = '#D9734E'; g.font = '800 54px JetBrains Mono'; g.fillText(title, 40, 80);
    lines.forEach((ln, i) => { g.fillStyle = ln.c || '#C9BEB8'; rr(g, 40, 130 + i * 62, ln.w * (W - 80), 30, 15); g.fill(); });
  }, 512, 640);
}

const props = {
  folder() {
    const g = new THREE.Group();
    mesh(new RoundedBoxGeometry(1.3, 0.95, 0.08, 3, 0.04), mat(0xF2B544), 0, 0, -0.06, g);
    mesh(new RoundedBoxGeometry(0.5, 0.18, 0.08, 3, 0.04), mat(0xF2B544), -0.38, 0.52, -0.06, g);
    const sheet = new THREE.Group(); g.add(sheet);
    mesh(new RoundedBoxGeometry(1.0, 1.2, 0.02, 2, 0.01), mat(0xffffff), 0, 0, 0, sheet);
    plane(paper([{ w: .8 }, { w: .6 }, { w: .9 }, { w: .5, c: '#F2B544' }, { w: .7 }, { w: .8 }, { w: .55 }], 'SKILL.md'), 0.96, 1.16, sheet, 0, 0, 0.012);
    const front = new THREE.Group(); front.position.set(0, -0.475, 0.06); g.add(front);
    mesh(new RoundedBoxGeometry(1.3, 0.82, 0.07, 3, 0.04), mat(0xFFC85A), 0, 0.41, 0, front);
    plane(label('my-skill/', { w: 512, h: 160, bg: null, fg: '#8A5A12', size: 70, mono: true }), 0.9, 0.28, front, 0, 0.41, 0.04);
    return { g, update(t, a, b) { sheet.position.y = lerp(-0.1, 0.45, smooth(a * 1.5)) + smooth(b) * 0.25; sheet.rotation.z = smooth(b) * 0.08; front.rotation.x = -0.18 - smooth(a) * 0.12; } };
  },
  cards() {
    const g = new THREE.Group(); const cards = [];
    const names = ['report-style', 'brand-kit', 'pdf', 'data-viz', 'pptx', 'meeting-notes'];
    names.forEach((n, i) => {
      const c = new THREE.Group(); g.add(c);
      mesh(new RoundedBoxGeometry(1.15, 0.36, 0.04, 2, 0.02), mat(0xffffff), 0, 0, 0, c);
      plane(label(`${n}\nname + description`, { w: 640, h: 200, bg: '#ffffff', size: 40, mono: true, fg: '#5a4a44', radius: 20 }), 1.1, 0.34, c, 0, 0, 0.025);
      c.position.set(0, -0.6 + i * 0.24, -i * 0.02); cards.push(c);
    });
    const big = new THREE.Group(); g.add(big);
    mesh(new RoundedBoxGeometry(1.25, 1.55, 0.05, 3, 0.03), glow(0xFFF0E5, 0.25), 0, 0, 0, big);
    plane(paper([{ w: .8 }, { w: .9 }, { w: .7, c: '#D9734E' }, { w: .85 }, { w: .6 }, { w: .9 }, { w: .75 }], 'full skill'), 1.2, 1.5, big, 0, 0, 0.03);
    big.position.set(0.15, 0.1, 0.4);
    return { g, update(t, a, b) {
      cards.forEach((c, i) => { c.rotation.y = Math.sin(t * 2 + i) * 0.08; c.scale.setScalar(1 - smooth(b * 2) * (i === 4 ? 0 : 0.15)); c.visible = !(i === 4 && b > 0.3); });
      big.scale.setScalar(Math.max(0.001, outBack(b * 1.6))); big.rotation.y = Math.sin(t * 1.5) * 0.12;
    } };
  },
  tag() {
    const g = new THREE.Group();
    const tag = new THREE.Group(); g.add(tag);
    mesh(new RoundedBoxGeometry(1.5, 0.95, 0.06, 3, 0.12), mat(0xFFF6EC), 0, 0, 0, tag);
    plane(textTex((x, W, H) => {
      x.fillStyle = '#9A8A84'; x.font = '700 38px JetBrains Mono'; x.fillText('description:', 30, 70);
      x.fillStyle = '#2a2220'; x.font = '800 40px JetBrains Mono';
      ['Formats weekly', 'reports. Use when', 'asked for a report.'].forEach((l, i) => x.fillText(l, 30, 140 + i * 56));
    }, 512, 330), 1.4, 0.9, tag, 0.05, -0.02, 0.035);
    mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), mat(0xB9A39A), -0.62, 0.32, 0.04, tag);
    const glass = new THREE.Group(); g.add(glass);
    mesh(new THREE.TorusGeometry(0.24, 0.05, 12, 32), mat(0x4C7FE0, { metalness: 0.4 }), 0, 0, 0, glass);
    mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, transparent: true, opacity: 0.35 }), 0, 0, 0, glass);
    const handle = mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 10), mat(0x2a2530), 0.26, -0.26, 0, glass); handle.rotation.z = Math.PI / 4;
    return { g, update(t, a, b) { tag.rotation.z = Math.sin(t * 1.8) * 0.06; glass.visible = a > 0.2; glass.position.set(Math.sin(t * 2) * 0.35, Math.cos(t * 2.6) * 0.15 - 0.05, 0.35); glass.scale.setScalar(outBack(a * 2) * (1 + smooth(b) * 0.25)); } };
  },
  gears() {
    const g = new THREE.Group();
    const doc = new THREE.Group(); g.add(doc); doc.position.set(-0.15, 0.1, -0.3);
    mesh(new RoundedBoxGeometry(1.0, 1.25, 0.03, 2, 0.02), mat(0x2A2530), 0, 0, 0, doc);
    plane(textTex((x, W, H) => {
      x.fillStyle = '#2A2530'; x.fillRect(0, 0, W, H); x.font = '700 40px JetBrains Mono';
      [['#FF9F6B', 'script.py'], ['#9BF6FF', 'def total(x):'], ['#CAFFBF', '  return sum(x)'], ['#BDB2FF', '# same result'], ['#BDB2FF', '# every time']].forEach(([c, l], i) => { x.fillStyle = c; x.fillText(l, 30, 70 + i * 70); });
    }, 512, 640), 0.95, 1.2, doc, 0, 0, 0.02);
    const g1 = gear(0.36, 10, 0xD9734E); g1.position.set(0.45, -0.45, 0.25); g.add(g1);
    const g2 = gear(0.24, 7, 0x4CC3B5); g2.position.set(0.95, -0.05, 0.25); g.add(g2);
    const ok = checkMesh(0x3DBE7A, 0.55); ok.position.set(-0.55, -0.7, 0.4); g.add(ok);
    let ang = 0;
    return { g, update(t, a, b) { const sp = t * 1.6 + smooth(b) * 6; g1.rotation.z = sp; g2.rotation.z = -sp * 1.43 + 0.2; ok.scale.setScalar(0.55 * Math.max(0.001, outBack(b * 2.2))); ok.rotation.y = Math.sin(t * 3) * 0.3; } };
  },
  files() {
    const g = new THREE.Group(); const tiles = [];
    [['W', '#2B579A', 'Word'], ['X', '#217346', 'Excel'], ['P', '#D24726', 'PowerPoint'], ['PDF', '#D93636', 'PDF']].forEach(([l, c, n], i) => {
      const f = new THREE.Group(); g.add(f);
      mesh(new RoundedBoxGeometry(0.62, 0.78, 0.1, 3, 0.07), mat(new THREE.Color(c)), 0, 0, 0, f);
      plane(label(l, { w: 256, h: 256, bg: null, fg: '#ffffff', size: l.length > 1 ? 90 : 150, font: '900' }), 0.5, 0.5, f, 0, 0.06, 0.06);
      plane(label(n, { w: 384, h: 96, bg: null, fg: '#ffffffcc', size: 48 }), 0.5, 0.125, f, 0, -0.27, 0.06);
      f.position.set((i % 2 - 0.5) * 0.78, (0.5 - Math.floor(i / 2)) * 0.95, 0); tiles.push(f);
    });
    const arrow = new THREE.Group(); g.add(arrow);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 16), glow(0x3DBE7A, 0.5), 0, 0.12, 0, arrow);
    mesh(new THREE.ConeGeometry(0.18, 0.22, 24), glow(0x3DBE7A, 0.5), 0, -0.12, 0, arrow).rotation.x = Math.PI;
    arrow.position.set(0, -1.15, 0.3);
    return { g, update(t, a, b) {
      tiles.forEach((f, i) => { const k = outBack(a * 2.5 - i * 0.25); f.scale.setScalar(Math.max(0.001, k)); f.position.z = Math.max(0, Math.sin(t * 4 - i * 1.2)) * 0.15; f.rotation.y = Math.sin(t * 2 + i) * 0.12; });
      arrow.scale.setScalar(Math.max(0.001, outBack(b * 2))); arrow.position.y = -1.15 + Math.abs(Math.sin(t * 5)) * -0.12;
    } };
  },
  pencil() {
    const g = new THREE.Group();
    const sheet = new THREE.Group(); g.add(sheet);
    mesh(new RoundedBoxGeometry(1.1, 1.4, 0.03, 2, 0.02), mat(0xffffff), 0, 0, 0, sheet);
    const tex = textTex(() => {}, 512, 640); plane(tex, 1.06, 1.36, sheet, 0, 0, 0.02);
    const pen = new THREE.Group(); g.add(pen);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), mat(0xFFC93C), 0, 0.4, 0, pen);
    mesh(new THREE.ConeGeometry(0.06, 0.16, 6), mat(0xF3D9B1), 0, -0.08, 0, pen).rotation.x = Math.PI;
    mesh(new THREE.ConeGeometry(0.022, 0.06, 6), mat(0x333333), 0, -0.14, 0, pen).rotation.x = Math.PI;
    mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.1, 12), mat(0xBFC3C8, { metalness: 0.6 }), 0, 0.84, 0, pen);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), mat(0xFF8FA3), 0, 0.94, 0, pen);
    pen.rotation.z = -0.5;
    const lines = [0.8, 0.6, 0.9, 0.7, 0.85, 0.5, 0.75];
    let last = -1;
    return { g, update(t, a, b) {
      const p = clamp(a * 0.55 + b * 0.6) * lines.length;
      const key = Math.round(p * 40);
      if (key !== last) {
        last = key; const x = tex.userData.g;
        x.clearRect(0, 0, 512, 640); x.fillStyle = '#D9734E'; x.font = '800 54px JetBrains Mono'; x.fillText('SKILL.md', 40, 80);
        lines.forEach((w, i) => { const f = clamp(p - i); if (f > 0) { x.fillStyle = i === 0 ? '#2a2220' : '#B9AAA2'; rr(x, 40, 140 + i * 64, f * w * 432, 26, 13); x.fill(); } });
        tex.needsUpdate = true;
      }
      const i = Math.min(lines.length - 1, Math.floor(p)), f = p - Math.floor(p);
      const px = -0.53 + 0.04 + (p >= lines.length ? lines[i] : f * lines[i]) * 0.9, py = 0.68 - 0.17 - (140 + i * 64 + 13) / 640 * 1.36 + 0.17;
      pen.position.set(px + 0.12, py + 0.12 + Math.abs(Math.sin(t * 18)) * 0.02, 0.15);
    } };
  },
  devices() {
    const g = new THREE.Group(); const screens = [];
    const scr = (txt, w, h, parent, y = 0) => { const m = new THREE.MeshStandardMaterial({ map: label(txt, { w: 512, h: Math.round(512 * h / w), bg: '#2A2530', fg: '#FFC39E', size: 64, radius: 20 }), emissive: 0xffffff, emissiveIntensity: 0.0 });
      m.emissiveMap = m.map; const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, y, 0.051); parent.add(p); screens.push(m); };
    const phone = new THREE.Group(); g.add(phone); phone.position.set(-0.95, -0.5, 0);
    mesh(new RoundedBoxGeometry(0.5, 0.95, 0.1, 3, 0.08), mat(0x3A3440), 0, 0, 0, phone); scr('Claude\napp', 0.42, 0.82, phone);
    const lap = new THREE.Group(); g.add(lap); lap.position.set(0.1, -0.65, 0);
    mesh(new RoundedBoxGeometry(1.0, 0.65, 0.1, 3, 0.05), mat(0x3A3440), 0, 0.33, 0, lap); scr('Claude\nCode', 0.9, 0.55, lap, 0.33);
    mesh(new RoundedBoxGeometry(1.1, 0.05, 0.5, 2, 0.02), mat(0xBFC3C8, { metalness: 0.5 }), 0, -0.02, 0.25, lap);
    const srv = new THREE.Group(); g.add(srv); srv.position.set(1.0, -0.45, 0);
    mesh(new RoundedBoxGeometry(0.5, 0.9, 0.5, 3, 0.06), mat(0x4CC3B5), 0, 0, 0, srv); scr('API', 0.4, 0.3, srv, 0.2);
    const cube = new THREE.Group(); g.add(cube); cube.position.set(0.05, 0.5, 0);
    mesh(new RoundedBoxGeometry(0.55, 0.55, 0.55, 4, 0.1), glow(0xF2B544, 0.5), 0, 0, 0, cube);
    const beams = [phone, lap, srv].map(d => {
      const from = cube.position.clone(), to = d.position.clone().add(new THREE.Vector3(0, d === lap ? 0.6 : 0.5, 0));
      const len = from.distanceTo(to); const m = mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 8), glow(0xFFB07C, 1.5), 0, 0, 0, g);
      m.position.copy(from).lerp(to, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); return m;
    });
    return { g, update(t, a, b) {
      cube.rotation.set(t * 0.8, t * 1.1, 0);
      beams.forEach((m, i) => { const k = smooth(a * 2.5 - i * 0.35); m.scale.set(1, Math.max(0.001, k), 1); });
      screens.forEach((m, i) => { m.emissiveIntensity = 0.15 + smooth(b * 3 - i * 0.5) * 0.45; });
      [phone, lap, srv].forEach((d, i) => d.position.z = Math.max(0, Math.sin(t * 3 - i)) * 0.08);
    } };
  },
  terminal(o = {}) {
    const T1 = o.l1 || '/report-style', T2 = o.l2 || '~/.claude/skills/';
    const g = new THREE.Group();
    mesh(new RoundedBoxGeometry(1.7, 1.2, 0.14, 4, 0.08), mat(0x3A3440), 0, 0.1, 0, g);
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.35, 16), mat(0xBFC3C8, { metalness: 0.5 }), 0, -0.65, -0.05, g);
    mesh(new RoundedBoxGeometry(0.7, 0.06, 0.35, 2, 0.03), mat(0xBFC3C8, { metalness: 0.5 }), 0, -0.83, -0.05, g);
    const tex = textTex(() => {}, 768, 512);
    const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.04), m); p.position.set(0, 0.1, 0.075); g.add(p);
    let last = '';
    return { g, update(t, a, b) {
      const l1 = T1.slice(0, Math.floor(clamp(a * 1.6) * T1.length));
      const b2 = o.l1 ? Math.max(b, (a - 0.65) * 3) : b;
      const l2 = T2.slice(0, Math.floor(clamp(b2 * 1.6) * T2.length));
      const cur = Math.floor(t * 2.5) % 2 ? '▌' : ' ';
      const key = l1 + '|' + l2 + cur; if (key === last) return; last = key;
      const x = tex.userData.g; x.fillStyle = '#1E1A22'; x.fillRect(0, 0, 768, 512);
      x.fillStyle = '#FF5F57'; x.beginPath(); x.arc(40, 36, 12, 0, 7); x.fill(); x.fillStyle = '#FEBC2E'; x.beginPath(); x.arc(76, 36, 12, 0, 7); x.fill(); x.fillStyle = '#28C840'; x.beginPath(); x.arc(112, 36, 12, 0, 7); x.fill();
      const fs1 = Math.min(54, Math.floor(660 / (0.6 * (T1.length + 1))));
      x.font = `700 ${fs1}px JetBrains Mono`; x.fillStyle = '#9A8A84'; x.fillText('>', 36, 150); x.fillStyle = '#FFC39E'; x.fillText(l1 + (b2 > 0 ? '' : cur), 36 + fs1 * 0.9, 150);
      if (b2 > 0) {
        const fs2 = Math.min(50, Math.floor(690 / (0.6 * (T2.length + 1))));
        if (!o.l1) { x.fillStyle = '#9A8A84'; x.font = '700 40px JetBrains Mono'; x.fillText('personal skills:', 36, 290); }
        x.fillStyle = '#CAFFBF'; x.font = `700 ${fs2}px JetBrains Mono`; x.fillText(l2 + cur, 36, o.l1 ? 300 : 370);
      }
      tex.needsUpdate = true;
    } };
  },
  card(o = { title: '', lines: [] }) {
    const g = new THREE.Group();
    mesh(new RoundedBoxGeometry(1.75, 1.35, 0.08, 4, 0.1), mat(0xFFFFFF, { roughness: 0.4 }), 0, 0, 0, g);
    mesh(new RoundedBoxGeometry(1.79, 1.39, 0.05, 4, 0.11), mat(0xD9734E), 0, 0, -0.03, g);
    const tex = textTex(() => {}, 768, 592);
    const pl = plane(tex, 1.68, 1.295, g, 0, 0, 0.045);
    pl.material.transparent = false;
    let last = -1;
    return { g, update(t, a, b) {
      const n = o.lines.length, shown = Math.min(n, Math.floor(clamp(a * 1.5 + b) * n + 0.999));
      const cur = Math.floor(t * 2.5) % 2;
      const key = shown * 2 + cur; if (key === last) return; last = key;
      const x = tex.userData.g; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 768, 592);
      x.fillStyle = '#FBE7DA'; x.fillRect(0, 0, 768, 112);
      x.fillStyle = '#D9734E'; x.font = '900 60px Inter'; x.fillText(o.title, 40, 78);
      const longest = Math.max(1, ...o.lines.map(l => l.length));
      const fsz = Math.min(52, Math.floor(690 / (0.6 * longest)));
      x.font = `700 ${fsz}px JetBrains Mono`;
      o.lines.slice(0, shown).forEach((ln, i) => {
        x.fillStyle = /^(NO|NEVER)\b/.test(ln) ? '#C8483E' : /^YES\b/.test(ln) ? '#2F9E5B' : '#2a2220';
        x.fillText(ln, 40, 182 + i * Math.min(78, 440 / Math.max(4, n)));
      });
      if (shown < n && cur) { x.fillStyle = '#D9734E'; x.fillRect(40, 150 + shown * Math.min(78, 440 / Math.max(4, n)), fsz * 0.6, fsz); }
      tex.needsUpdate = true;
    } };
  },
  blocks() {
    const g = new THREE.Group();
    const mk = (txt, col, y) => { const b = new THREE.Group(); g.add(b); mesh(new RoundedBoxGeometry(1.2, 0.45, 0.6, 4, 0.1), mat(col), 0, 0, 0, b);
      plane(label(txt, { w: 512, h: 160, bg: null, fg: '#ffffff', size: 70, font: '900' }), 1.1, 0.34, b, 0, 0, 0.305); b.position.y = y; return b; };
    const A = mk('Brand', 0x8E7CE8, -0.55), B = mk('PowerPoint', 0xD24726, 0.6);
    const slide = new THREE.Group(); g.add(slide);
    mesh(new RoundedBoxGeometry(1.3, 0.78, 0.04, 2, 0.03), mat(0xffffff), 0, 0, 0, slide);
    plane(textTex((x, W, H) => { x.fillStyle = '#8E7CE8'; x.fillRect(0, 0, W, 70); x.fillStyle = '#ffffff'; x.font = '900 44px Inter'; x.fillText('Q4 Plan', 24, 50);
      [[40, 150, 90, '#8E7CE8'], [150, 110, 130, '#D24726'], [260, 70, 170, '#8E7CE8'], [370, 130, 110, '#F2B544']].forEach(([px, py, h, c]) => { x.fillStyle = c; x.fillRect(px, py + 60, 80, h); }); }, 512, 300), 1.26, 0.74, slide, 0, 0, 0.025);
    slide.position.set(0, 0.75, 0.3);
    return { g, update(t, a, b) {
      const k = smooth(a * 1.8); B.position.y = lerp(0.6, -0.1, k) + (1 - k) * Math.sin(t * 3) * 0.05; B.position.x = lerp(0.35, 0, k); B.rotation.z = lerp(0.25, 0, k);
      A.position.y = -0.55; slide.scale.setScalar(Math.max(0.001, outBack(b * 2))); slide.rotation.y = Math.sin(t * 2) * 0.15;
    } };
  },
  shield() {
    const g = new THREE.Group();
    const sh = new THREE.Shape(); sh.moveTo(0, 0.8); sh.bezierCurveTo(0.35, 0.65, 0.55, 0.62, 0.7, 0.62); sh.bezierCurveTo(0.72, 0.0, 0.5, -0.55, 0, -0.85); sh.bezierCurveTo(-0.5, -0.55, -0.72, 0.0, -0.7, 0.62); sh.bezierCurveTo(-0.55, 0.62, -0.35, 0.65, 0, 0.8);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 24 }); geo.center();
    g.scale.setScalar(0.8); const shield = mesh(geo, mat(0x4CC3B5, { roughness: 0.3, metalness: 0.2 }), 0, 0, 0, g);
    const inner = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }).center(), mat(0xEFFFFB), 0, 0, 0.13, g); inner.scale.setScalar(0.78);
    const ok = checkMesh(0x2FAE6A, 0.75); ok.position.set(0, 0, 0.25); g.add(ok);
    const file = new THREE.Group(); g.add(file); file.position.set(-0.95, -0.55, 0.2);
    mesh(new RoundedBoxGeometry(0.5, 0.62, 0.04, 2, 0.03), mat(0xffffff), 0, 0, 0, file);
    plane(label('code', { w: 256, h: 100, bg: null, fg: '#D9734E', size: 56, mono: true }), 0.4, 0.16, file, 0, 0.14, 0.025);
    g.position.y = -0.15; const outer = new THREE.Group(); outer.add(g);
    return { g: outer, update(t, a, b) { g.rotation.y = Math.sin(t * 1.3) * 0.25; ok.scale.setScalar(0.75 * Math.max(0.001, outBack(b * 2.2))); file.scale.setScalar(Math.max(0.001, outBack(a * 2) * (1 - smooth(b * 3) * 0.3))); file.rotation.z = Math.sin(t * 2) * 0.1; } };
  },
};

// Sparkles that pop when the prop appears
const sparkles = new THREE.Group(); scene.add(sparkles);
for (let i = 0; i < 14; i++) {
  const s = mesh(new THREE.OctahedronGeometry(0.06), glow([0xFFD166, 0xFF9F6B, 0xFFFFFF, 0x9BF6FF][i % 4], 2), 0, 0, 0, sparkles);
  s.userData = { a: i / 14 * Math.PI * 2, r: 0.9 + (i % 3) * 0.25, z: (i % 5 - 2) * 0.15 };
}

// ---------- camera shots ----------
const PERSON_X = -1.25, BOT_X = 1.25;
const shots = {
  wide: { p: [0, 2.3, 9.8], t: [0, 0.85, 0] },
  person: { p: [-0.2, 2.0, 6.0], t: [-1.25, 1.6, 0] },
  personClose: { p: [-0.6, 2.0, 3.7], t: [-1.25, 1.85, 0] },
  bot: { p: [0.4, 2.1, 6.6], t: [1.25, 1.75, 0] },
  bot2: { p: [-0.5, 2.35, 6.4], t: [1.2, 1.85, 0] },
  botClose: { p: [0.9, 2.0, 4.6], t: [1.25, 1.8, 0] },
  botProp: { p: [0.55, 2.55, 7.6], t: [1.2, 2.25, 0] },
  botProp2: { p: [-0.35, 2.7, 7.3], t: [1.2, 2.3, 0] },
};
let D = null, schedule = [], propTL = [], LONG = false;
const $ = id => document.getElementById(id);

window.setup = async (data) => {
  D = data; LONG = !!D.hook;
  await document.fonts.load('800 60px Inter'); await document.fonts.load('900 60px Inter'); await document.fonts.load('700 40px "JetBrains Mono"');
  const font = await new FontLoader().loadAsync('/node_modules/three/examples/fonts/helvetiker_bold.typeface.json');
  const tg = (s, c) => { const geo = new TextGeometry(s, { font, size: 0.55, depth: 0.16, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 8 }); geo.center(); const m = new THREE.Mesh(geo, glow(c, 0.35)); m.castShadow = true; return m; };
  qMark = tg('?', 0x4C7FE0); exMark = tg('!', 0xD9734E); marks.add(qMark, exMark);
  const segs = D.segments;
  // Props: one per segment that names one (long format), or the single prop at the first bot line (short format).
  const propIdx = LONG ? segs.map((s, i) => s.prop ? i : -1).filter(i => i >= 0) : [segs.findIndex(s => s.who === 'bot')];
  propTL = propIdx.map((i, k) => {
    const s = segs[i], name = LONG ? s.prop : D.prop;
    const inst = props[name](name === 'card' ? s.card : name === 'terminal' ? (s.terminal || {}) : undefined);
    inst.g.position.set(BOT_X - 0.05, 2.85, 0.35); inst.g.visible = false; scene.add(inst.g);
    const until = k + 1 < propIdx.length ? propIdx[k + 1] : segs.length;
    const j = segs.findIndex((g, jj) => jj > i && jj < until && g.who === 'bot');
    return { start: s.start, aSeg: s, bSeg: j >= 0 ? segs[j] : null, inst, next: k + 1 < propIdx.length ? segs[propIdx[k + 1]].start : Infinity };
  });
  // Camera plan
  if (!LONG) {
    schedule = [{ t: 0, s: 'wide' }];
    segs.forEach(s => schedule.push({ t: s.start - 0.4, s: s.who }));
  } else {
    schedule = [{ t: 0, s: 'person' }];
    let pAlt = 0, bAlt = 0;
    segs.forEach((s, i) => {
      if (i === 0) return;
      let shot;
      if (s.who === 'person') shot = s.emote === 'shocked' || pAlt++ % 2 ? 'personClose' : 'person';
      else {
        const propOut = propIdx.some(pi => segs[pi].start <= s.start + 0.05);
        shot = propOut ? (bAlt++ % 2 ? 'botProp2' : 'botProp') : 'botClose';
      }
      const lastS = schedule[schedule.length - 1].s;
      if (shot === lastS) shot = { botProp: 'botProp2', botProp2: 'botProp', botClose: 'bot', person: 'personClose', personClose: 'person' }[shot] || shot;
      schedule.push({ t: s.start - 0.38, s: shot });
    });
  }
  const last = segs[segs.length - 1];
  schedule.push({ t: last.end + 0.1, s: 'wide' });
  $('pill').textContent = LONG ? `CLAUDE SKILLS · PART ${D.part}` : `CLAUDE SKILLS · TIP ${D.id}`;
  $('title').textContent = LONG ? D.hook : D.title;
  if (LONG) $('title').classList.add('hook');
  if (LONG) {
    $('outbig').innerHTML = D.part < 12 ? `Follow for<br>Part ${D.part + 1}` : 'Follow for more<br>Claude skill tips';
    $('next').textContent = D.part < 12 ? 'Comment which tip helped most' : 'Comment what you want next';
  } else $('next').textContent = `Tip ${D.id + 1} is next`;
  segs.forEach(s => { s.words = s.text.split(' '); const tot = s.text.length; let acc = 0; s.wordT = s.words.map(w => { const a = acc / tot; acc += w.length + 1; return a; }); });
  return true;
};

function shotAt(t) {
  let i = 0; while (i + 1 < schedule.length && schedule[i + 1].t <= t) i++;
  const cur = shots[schedule[i].s], prev = i > 0 ? shots[schedule[i - 1].s] : cur;
  const k = i > 0 ? smooth((t - schedule[i].t) / (LONG ? 0.38 : 0.75)) : 1;
  const hold = Math.max(0, t - schedule[i].t);
  const p = cur.p.map((v, j) => lerp(prev.p[j], v, k)), tg = cur.t.map((v, j) => lerp(prev.t[j], v, k));
  const push = Math.min(hold, 6) * (LONG ? 0.08 : 0.06);
  return { p: [p[0], p[1], p[2] - push], t: tg };
}

function emoteAt(segs, who, t) {
  const s = segs.find(g => g.who === who && g.emote && t >= g.start - 0.1 && t <= g.end + 0.3);
  return s ? { e: s.emote, k: t - s.start + 0.1, s } : { e: null, k: 0 };
}

window.renderAt = (t) => {
  const fps = D.fps, f = Math.min(D.env.bot.length - 1, Math.round(t * fps));
  const envAvg = (arr) => (arr[f] + (arr[f - 1] || 0) * 0.6 + (arr[f + 1] || 0) * 0.6) / 2.2;
  const eb = envAvg(D.env.bot), ep = envAvg(D.env.person);
  const segs = D.segments, first = segs[0], botSegs = segs.filter(s => s.who === 'bot');
  const outroT = segs[segs.length - 1].end + 0.25;
  const seg = segs.find(s => t >= s.start && t <= s.end);
  const botTalking = seg && seg.who === 'bot', personTalking = seg && seg.who === 'person';
  const BE = emoteAt(segs, 'bot', t), PE = emoteAt(segs, 'person', t);

  // Camera
  const sh = shotAt(t);
  camera.position.set(sh.p[0] + Math.sin(t * 0.7) * 0.05, sh.p[1] + Math.sin(t * 0.9) * 0.03, sh.p[2]);
  camera.lookAt(sh.t[0], sh.t[1], sh.t[2]);

  decor.forEach(d => { d.m.position.y = d.y + Math.sin(t * 0.8 + d.ph) * 0.2; d.m.rotation.set(t * 0.3 + d.ph, t * 0.4, 0); });

  // ---- Bot ----
  const intro = outBack(clamp(t / 0.8));
  let hop = 0;
  if (BE.e === 'excited') hop = Math.max(0, Math.sin(Math.min(BE.k, 0.9) * Math.PI * 2.2)) * 0.12 * (1 - clamp(BE.k / 0.9));
  botInner.position.y = 0.12 + Math.sin(t * 2.4) * 0.05 + hop;
  botInner.scale.setScalar(0.85 + 0.15 * intro);
  bot.rotation.y = t > outroT ? lerp(-0.35, -0.15, smooth((t - outroT) / 0.6)) : lerp(-0.7, -0.35, smooth((t - botSegs[0].start + 0.4) / 0.6));
  head.rotation.z = Math.sin(t * 1.7) * 0.06 + (personTalking ? 0.12 : 0) + (BE.e === 'think' ? 0.16 : 0);
  head.rotation.x = botTalking ? Math.sin(t * 5) * 0.04 * eb : 0;
  const blinkB = ((t + 0.4) % 3.3) < 0.13 ? 0.12 : 1;
  eyes.forEach((e, i) => {
    let sy = blinkB * (botTalking ? 1 : 1.05);
    if (BE.e === 'excited' || t > outroT) sy = Math.min(sy, 0.42);
    if (BE.e === 'wink' && i === 0) { const w = BE.s ? (BE.k - 0.1) / Math.max(0.5, BE.s.end - BE.s.start) : 0; if (w > 0.35 && w < 0.75) sy = 0.12; }
    e.scale.y = sy; e.position.y = 0.04 + (BE.e === 'think' ? 0.06 : 0);
  });
  const open = botTalking ? clamp(eb * 1.4) : 0;
  botMouth.visible = open > 0.08; smile.visible = !botMouth.visible;
  botMouth.scale.set(1 + open * 0.3, 0.25 + open * 0.95, 0.3);
  smile.scale.setScalar(BE.e === 'excited' || t > outroT ? 1.35 : 1);
  cheeks.forEach(c => c.material.emissiveIntensity = 0.7 + (t > outroT || BE.e === 'excited' ? 0.7 : 0));
  antBall.position.y = 0.75 + Math.sin(t * 6) * 0.03; antBall.material.emissiveIntensity = 1.5 + Math.sin(t * 5) * 0.8 + eb * 2 + (BE.e === 'excited' ? 1.5 : 0);
  belly.material.emissiveIntensity = 0.6 + eb * 1.5;
  const wave = t < 1.2 && !LONG ? 1 - smooth((t - 0.8) / 0.4) : smooth((t - outroT) / 0.4);
  botArms.forEach((a, i) => {
    const s = i === 0 ? -1 : 1;
    let rz = s * 0.35 + (botTalking ? s * (0.5 + Math.sin(t * 4 + i * 2) * 0.35 * (0.4 + eb)) : 0);
    let rx = botTalking ? -0.4 - Math.sin(t * 3 + i) * 0.2 : 0;
    if (BE.e === 'excited') { rz = s * (2.2 + Math.sin(t * 11 + i) * 0.25); rx = 0; }
    if (i === 1) { rz = lerp(rz, 2.6 + Math.sin(t * 12) * 0.35, wave); rx = lerp(rx, 0, wave); }
    a.rotation.set(rx, 0, rz);
  });

  // ---- Person ----
  let pj = 0;
  if (PE.e === 'shocked') pj = Math.max(0, Math.sin(Math.min(PE.k, 0.45) / 0.45 * Math.PI)) * 0.1;
  if (PE.e === 'happy') pj = Math.abs(Math.sin(t * 7)) * 0.04;
  pInner.position.y = Math.abs(Math.sin(t * 1.6)) * 0.015 + pj;
  const together = smooth((t - outroT) / 0.8);
  bot.position.x = lerp(BOT_X, 1.0, together); person.position.x = lerp(PERSON_X, -1.0, together);
  person.rotation.y = t > outroT ? lerp(0.65, 0.3, smooth((t - outroT) / 0.6)) : 0.65;
  pHead.rotation.z = personTalking ? Math.sin(t * 2.2) * 0.08 - 0.05 : (botTalking ? 0.1 + Math.sin(t * 1.1) * 0.03 : 0);
  if (PE.e === 'think') pHead.rotation.z = 0.18;
  pHead.rotation.x = botTalking ? Math.sin(t * 2.0) * 0.05 + 0.03 : 0;
  pHead.rotation.y = 0.1 + (PE.e === 'frustrated' && PE.k < 1.0 ? Math.sin(PE.k * 16) * 0.14 * (1 - PE.k) : 0);
  const blinkP = ((t + 1.7) % 3.9) < 0.13 ? 0.1 : 1;
  pEyes.forEach(e => { const big = PE.e === 'shocked' ? 1.35 : 1; e.scale.set(big, blinkP * big, big); });
  const qLift = personTalking ? 0.06 : 0;
  pBrows.forEach((b, i) => {
    const sgn = i === 0 ? 1 : -1;
    let y = 0.13 + qLift + (t > outroT ? 0.03 : 0), rz = sgn * (personTalking ? -0.15 : 0.05);
    if (PE.e === 'shocked') y += 0.06;
    if (PE.e === 'frustrated') { y -= 0.04; rz = sgn * 0.35; }
    b.position.y = y; b.rotation.z = rz;
  });
  let pOpen = personTalking ? clamp(ep * 1.4) : 0;
  if (PE.e === 'shocked') pOpen = Math.max(pOpen, 0.6);
  pMouth.visible = pOpen > 0.08; pSmile.visible = !pMouth.visible;
  pMouth.scale.set(1 + pOpen * 0.2, 0.2 + pOpen * 0.9, 0.35);
  pSmile.scale.setScalar(t > outroT || PE.e === 'happy' ? 1.45 : 1);
  pArms.forEach((a, i) => {
    const s = i === 0 ? -1 : 1;
    let rz = s * 0.15, rx = 0;
    if (personTalking) { rz = s * (0.55 + Math.sin(t * 3 + i) * 0.12); rx = -0.9 - Math.sin(t * 2.5 + i * 1.5) * 0.25; }
    else if (botTalking) { rz = s * 0.12; rx = -0.1 + (i === 0 ? Math.sin(t * 2) * 0.05 : 0); }
    if (PE.e === 'shocked') { rz = s * 1.0; rx = -1.2; }
    if (PE.e === 'think' && i === 1) { rz = 0.5; rx = -2.1; }
    if (i === 1 && t > outroT) { const k = smooth((t - outroT) / 0.4); rz = lerp(rz, 2.3 + Math.sin(t * 10) * 0.25, k); rx = lerp(rx, 0, k); }
    a.rotation.set(rx, 0, rz);
  });

  // ---- ? over the person on questions, ! when a prop appears ----
  const qs = segs.find(g => g.who === 'person' && g.text.includes('?') && t >= g.start - 0.1 && t <= g.end + 0.35);
  const qOn = qs ? clamp((t - qs.start + 0.1) / 0.35) * (1 - clamp((t - qs.end - 0.05) / 0.3)) : 0;
  qMark.visible = qOn > 0.01; qMark.scale.setScalar(Math.max(0.001, outBack(qOn)));
  qMark.position.set(person.position.x + 0.45, 2.6 + Math.sin(t * 4) * 0.08, 0.2); qMark.rotation.set(0, Math.sin(t * 2.5) * 0.5, Math.sin(t * 3) * 0.15);
  const pe = [...propTL].reverse().find(e => t >= e.start - 0.15);
  const eOn = pe ? clamp((t - pe.start + 0.15) / 0.3) * (1 - clamp((t - pe.start - 0.9) / 0.3)) : 0;
  exMark.visible = eOn > 0.01; exMark.scale.setScalar(Math.max(0.001, outBack(eOn)));
  exMark.position.set(bot.position.x + 0.75, 2.35 + Math.sin(t * 6) * 0.05, 0.3); exMark.rotation.y = Math.sin(t * 3) * 0.4;

  // ---- Props ----
  propTL.forEach(e => {
    const appear = outBack(clamp((t - e.start + 0.1) / 0.5));
    const vanish = e.next === Infinity ? (t > outroT ? 1 - smooth((t - outroT - 0.6) / 0.5) * 0.25 : 1) : 1 - smooth((t - e.next + 0.4) / 0.3);
    const sc = appear * vanish;
    e.inst.g.visible = sc > 0.01;
    if (!e.inst.g.visible) return;
    e.inst.g.scale.setScalar(Math.max(0.001, sc * 0.72));
    e.inst.g.position.x = bot.position.x - 0.05;
    e.inst.g.position.y = 2.85 + Math.sin(t * 1.8) * 0.06;
    e.inst.g.rotation.y = -0.3 + Math.sin(t * 0.9) * 0.15;
    const a = clamp((t - e.aSeg.start) / Math.max(1, e.aSeg.end - e.aSeg.start));
    const b = e.bSeg ? clamp((t - e.bSeg.start) / Math.max(1, e.bSeg.end - e.bSeg.start)) : (LONG ? clamp(a * 1.2 - 0.2) : 0);
    e.inst.update(t, a, b);
  });

  // Sparkles on every prop entrance
  const sp = pe ? clamp((t - pe.start + 0.05) / 0.9) : 0;
  sparkles.visible = sp > 0 && sp < 1;
  if (pe) sparkles.position.copy(pe.inst.g.position);
  sparkles.children.forEach(s => { const u = s.userData, r = u.r * (0.4 + sp * 0.9); s.position.set(Math.cos(u.a) * r, Math.sin(u.a) * r, u.z); s.scale.setScalar(Math.max(0.001, Math.sin(sp * Math.PI) * 1.4)); s.rotation.set(t * 4, t * 3, 0); });

  renderer.render(scene, camera);

  // ---------- UI overlay ----------
  const b0 = botSegs[0];
  const titleOut = smooth((t - b0.start + 0.35) / 0.35);
  const shake = LONG && t < 1.2 ? Math.sin(t * 40) * 3 * (1 - t / 1.2) : 0;
  const titleIn = outBack(clamp((t - (LONG ? 0 : 0.1)) / (LONG ? 0.3 : 0.5))) * (1 - titleOut);
  $('title').style.transform = `scale(${Math.max(0, titleIn)}) translateY(${-titleOut * 40}px) rotate(${shake * 0.3}deg)`; $('title').style.opacity = clamp(t / (LONG ? 0.08 : 0.2)) * (1 - titleOut);
  $('pill').style.transform = `translateY(${(1 - smooth(t / (LONG ? 0.25 : 0.4))) * -60}px)`;
  $('prog').style.width = LONG ? `${clamp(t / D.duration) * 1080}px` : '0px';
  const st = [...segs].reverse().find(g => g.step && t >= g.start - 0.05);
  const stepEl = $('step');
  if (LONG && st && t < outroT) {
    stepEl.style.display = 'block';
    $('stepnum').textContent = `#${st.step}`; $('steplab').textContent = st.stepLabel || '';
    stepEl.style.transform = `scale(${outBack(clamp((t - st.start + 0.05) / 0.35))})`;
  } else stepEl.style.display = 'none';
  let cs = null;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i], nxt = segs[i + 1];
    const endShow = nxt ? nxt.start - 0.08 : s.end + 0.3;
    if (t >= s.start - 0.12 && t < endShow) cs = s;
  }
  const capEl = $('cap');
  if (cs) {
    capEl.style.display = 'block';
    const k = outBack(clamp((t - cs.start + 0.12) / 0.3));
    capEl.style.transform = `scale(${0.85 + 0.15 * k})`; capEl.style.opacity = clamp((t - cs.start + 0.12) / 0.15);
    $('chip').className = 'chip ' + cs.who; $('chip').textContent = cs.who === 'bot' ? 'CLAUDE' : 'YOU';
    const p = (t - cs.start) / (cs.end - cs.start);
    $('bubble').className = 'bubble ' + cs.who;
    $('bubble').innerHTML = cs.words.map((w, i) => {
      const nextT = cs.wordT[i + 1] ?? 1;
      const cls = p >= nextT ? 'on' : p >= cs.wordT[i] ? 'now' : '';
      return `<span class="${cls}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`;
    }).join(' ');
  } else capEl.style.display = 'none';
  const oo = $('outro');
  const ok = clamp((t - outroT - 0.15) / 0.45);
  oo.style.display = ok > 0 ? 'block' : 'none';
  oo.style.transform = `scale(${outBack(ok)})`; oo.style.opacity = clamp(ok * 3);
  return true;
};
window.sceneReady = true;
