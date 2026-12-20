// Blockhaven Stories v2 additions: critters, richer environments, ambient particles, spoken-word captions.
// Everything here receives engine helpers through H, so this module only depends on three.js.
import * as THREE from 'three';

const sat = (v) => Math.max(0, Math.min(1, v));
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ======================= critters =======================
export function makeCritter(type, o, H) {
  const { mat, mesh, rbox, glowMat } = H;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const c = { kind: 'critter', type, root, body, wings: [], legs: [], spec: null };
  const box = (parent, w, h, d, col, x, y, z, r = 0.08) => mesh(rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), typeof col === 'string' ? mat(col) : col, parent, x, y, z);
  const eyes = (head, x, y, z, s = 0.16) => { for (const k of [-1, 1]) { box(head, s, s, 0.06, '#111', k * x, y, z, 0.03); mesh(rbox(s * 0.4, s * 0.4, 0.03, 0.01), mat('#ffffff'), head, k * x - s * 0.15, y + s * 0.15, z + 0.03, false); } };
  const legs = (parent, col, xs, y, h, w = 0.14) => { for (const x of xs) { const L = new THREE.Group(); L.position.set(x, y, 0); parent.add(L); box(L, w, h, w, col, 0, -h / 2, 0, 0.03); box(L, w * 2.4, 0.08, w * 3, col, 0, -h, 0.12, 0.02); c.legs.push(L); } };
  if (type === 'chicken') {
    const W = o.color || '#fafafa';
    box(body, 1.0, 0.9, 1.25, W, 0, 0.95, 0, 0.25);
    const head = new THREE.Group(); head.position.set(0, 1.62, 0.42); body.add(head); c.head = head;
    box(head, 0.62, 0.66, 0.6, W, 0, 0, 0, 0.18);
    box(head, 0.26, 0.16, 0.3, '#f59e0b', 0, -0.05, 0.4, 0.05);
    box(head, 0.14, 0.24, 0.1, '#dc2626', 0, -0.28, 0.3, 0.04);
    for (let i = 0; i < 3; i++) box(head, 0.1, 0.22 - Math.abs(i - 1) * 0.05, 0.16, '#ef4444', 0, 0.4, -0.12 + i * 0.14, 0.04);
    eyes(head, 0.2, 0.1, 0.31, 0.13);
    for (const k of [-1, 1]) { const w = new THREE.Group(); w.position.set(k * 0.52, 1.1, 0); body.add(w); box(w, 0.14, 0.6, 0.9, new THREE.Color(W).offsetHSL(0, 0, -0.06).getStyle(), 0, -0.1, 0, 0.06); w.userData.s = k; c.wings.push(w); }
    const tail = new THREE.Group(); tail.position.set(0, 1.15, -0.6); body.add(tail); box(tail, 0.7, 0.6, 0.2, W, 0, 0.25, 0, 0.08).rotation.x = -0.5; c.tail = tail;
    legs(body, '#f59e0b', [-0.22, 0.22], 0.55, 0.55);
  } else if (type === 'duck' || type === 'goose') {
    const goose = type === 'goose';
    const bodyC = goose ? '#8b7d6b' : o.color || '#8a6a4a', headC = goose ? '#1c1c1c' : '#1f7a3a';
    box(body, 1.05, 0.75, 1.55, bodyC, 0, 0.75, 0, 0.3);
    box(body, 0.9, 0.3, 1.2, goose ? '#e7e0d4' : '#e8dcc8', 0, 0.45, 0.05, 0.12);
    const neck = new THREE.Group(); neck.position.set(0, 1.0, 0.55); body.add(neck); c.neck = neck;
    if (goose) box(neck, 0.32, 1.2, 0.32, headC, 0, 0.55, 0, 0.1);
    const head = new THREE.Group(); head.position.set(0, goose ? 1.2 : 0.42, goose ? 0.05 : 0.05); neck.add(head); c.head = head;
    box(head, 0.5, 0.5, 0.62, headC, 0, 0, 0, 0.14);
    if (goose) box(head, 0.52, 0.2, 0.3, '#f5f5f5', 0, -0.12, -0.02, 0.06);
    else box(neck, 0.48, 0.08, 0.4, '#f5f5f5', 0, 0.14, 0.02, 0.03);
    const bill = box(head, 0.36, 0.12, 0.42, goose ? '#262626' : '#f59e0b', 0, -0.06, 0.46, 0.05); c.bill = bill;
    eyes(head, 0.24, 0.08, 0.2, 0.1);
    for (const k of [-1, 1]) { const w = new THREE.Group(); w.position.set(k * 0.55, 0.85, -0.05); body.add(w); box(w, 0.12, 0.5, 1.1, new THREE.Color(bodyC).offsetHSL(0, 0, -0.07).getStyle(), 0, 0, 0, 0.05); w.userData.s = k; c.wings.push(w); }
    box(body, 0.5, 0.3, 0.3, bodyC, 0, 0.95, -0.85, 0.08).rotation.x = -0.6;
    legs(body, goose ? '#3f3f3f' : '#f59e0b', [-0.22, 0.22], 0.42, 0.42);
  } else if (type === 'parrot') {
    box(body, 0.7, 1.0, 0.7, '#16a34a', 0, 0.85, 0, 0.22);
    box(body, 0.5, 0.6, 0.12, '#facc15', 0, 0.75, 0.32, 0.06);
    const head = new THREE.Group(); head.position.set(0, 1.55, 0.08); body.add(head); c.head = head;
    box(head, 0.6, 0.6, 0.6, '#ef4444', 0, 0, 0, 0.18);
    box(head, 0.3, 0.32, 0.3, '#f5f0e6', 0, -0.06, 0.35, 0.1);
    c.bill = box(head, 0.18, 0.2, 0.18, '#262626', 0, -0.2, 0.45, 0.05);
    eyes(head, 0.2, 0.08, 0.3, 0.11);
    for (const k of [-1, 1]) { const w = new THREE.Group(); w.position.set(k * 0.38, 1.1, -0.05); body.add(w); box(w, 0.12, 0.9, 0.55, '#2563eb', 0, -0.25, 0, 0.05); w.userData.s = k; c.wings.push(w); }
    const tail = new THREE.Group(); tail.position.set(0, 0.45, -0.3); body.add(tail); box(tail, 0.3, 1.1, 0.12, '#dc2626', 0, -0.5, 0, 0.05).rotation.x = 0.35; c.tail = tail;
    legs(body, '#52525b', [-0.15, 0.15], 0.35, 0.3, 0.1);
  } else if (type === 'cat') {
    const C = o.color || '#f59e0b', D = new THREE.Color(C).offsetHSL(0, 0, -0.14).getStyle();
    box(body, 1.0, 0.95, 1.9, C, 0, 1.05, 0, 0.25);
    for (let i = 0; i < 3; i++) box(body, 1.02, 0.97, 0.18, D, 0, 1.05, -0.5 + i * 0.45, 0.05);
    const head = new THREE.Group(); head.position.set(0, 1.85, 0.95); body.add(head); c.head = head;
    box(head, 1.1, 0.95, 0.95, C, 0, 0, 0, 0.22);
    box(head, 0.5, 0.32, 0.25, '#fff7ed', 0, -0.2, 0.45, 0.08);
    box(head, 0.14, 0.1, 0.06, '#f472b6', 0, -0.08, 0.59, 0.03);
    for (const k of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.24, 0.45, 4), mat(C), head, k * 0.33, 0.6, -0.05); e.rotation.y = Math.PI / 4; box(head, 0.16, 0.26, 0.06, '#1a1a1a', k * 0.24, 0.1, 0.48, 0.03); box(head, 0.06, 0.06, 0.02, '#a3e635', k * 0.24, 0.12, 0.52, 0.01); }
    const tail = new THREE.Group(); tail.position.set(0, 1.35, -0.95); body.add(tail); box(tail, 0.24, 0.24, 1.3, C, 0, 0.3, -0.5, 0.1).rotation.x = -0.9; c.tail = tail;
    for (const [x, z] of [[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.7], [0.3, -0.7]]) { const L = new THREE.Group(); L.position.set(x, 0.65, z); body.add(L); box(L, 0.28, 0.65, 0.28, C, 0, -0.32, 0, 0.06); box(L, 0.3, 0.12, 0.34, '#fff7ed', 0, -0.62, 0.03, 0.04); c.legs.push(L); }
    if (o.sash) { box(body, 1.06, 0.3, 0.3, '#dc2626', 0, 1.05, 0.55, 0.05).rotation.z = 0.5; const crown = new THREE.Group(); crown.position.set(0, 0.62, 0); head.add(crown); box(crown, 0.55, 0.16, 0.55, mat('#f5b301', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, 0.04); for (const [x, z] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]]) mesh(new THREE.ConeGeometry(0.08, 0.22, 4), mat('#f5b301', { metalness: 0.7, roughness: 0.3 }), crown, x, 0.18, z); }
  } else if (type === 'wolf') {
    const C = o.color || '#6b7280', L2 = '#d1d5db';
    box(body, 1.3, 1.25, 2.6, C, 0, 1.75, 0, 0.25);
    box(body, 1.1, 0.5, 2.0, L2, 0, 1.25, 0.1, 0.15);
    const head = new THREE.Group(); head.position.set(0, 2.6, 1.45); body.add(head); c.head = head;
    box(head, 1.2, 1.1, 1.1, C, 0, 0, 0, 0.2); box(head, 0.6, 0.5, 0.7, L2, 0, -0.2, 0.7, 0.12); box(head, 0.22, 0.18, 0.1, '#111', 0, -0.02, 1.06, 0.04);
    for (const k of [-1, 1]) { mesh(new THREE.ConeGeometry(0.25, 0.6, 4), mat(C), head, k * 0.36, 0.75, -0.1).rotation.y = Math.PI / 4; box(head, 0.16, 0.16, 0.06, '#fde047', k * 0.3, 0.18, 0.56, 0.03); }
    const tail = new THREE.Group(); tail.position.set(0, 2.1, -1.3); body.add(tail); box(tail, 0.45, 0.45, 1.5, C, 0, 0.2, -0.6, 0.18).rotation.x = -0.4; c.tail = tail;
    for (const [x, z] of [[-0.4, 0.95], [0.4, 0.95], [-0.4, -0.95], [0.4, -0.95]]) { const L = new THREE.Group(); L.position.set(x, 1.2, z); body.add(L); box(L, 0.38, 1.2, 0.4, C, 0, -0.6, 0, 0.08); c.legs.push(L); }
  }
  const sc = o.scale || 1; root.scale.setScalar(sc); c.scale = sc;
  return c;
}

// an: idle | walk | waddle | hop | flap | peck | bow | fly | hiss | sit | whimper | perch ; talk 0..1 = sound level
export function updateCritter(c, an, t, talk, ph = 0) {
  const tt = t + ph;
  const B = c.body; B.position.set(0, 0, 0); B.rotation.set(0, 0, 0);
  let wing = 0, head = 0, headY = 0, legA = 0;
  if (an === 'walk' || an === 'waddle') { const s = Math.sin(tt * 9); B.rotation.z = s * 0.1; B.position.y = Math.abs(s) * 0.08; legA = s * 0.6; head = Math.sin(tt * 18) * 0.08; }
  else if (an === 'run') { const s = Math.sin(tt * 16); B.position.y = Math.abs(s) * 0.25; legA = s * 0.9; B.rotation.x = 0.1; wing = 0.3 + Math.abs(s) * 0.4; }
  else if (an === 'hop') { const k = (tt * 1.6) % 1; B.position.y = Math.max(0, Math.sin(k * Math.PI)) * 0.7 * (k < 0.5 ? 1 : 0); wing = Math.sin(tt * 30) * 0.3 * (k < 0.5 ? 1 : 0); }
  else if (an === 'flap') { wing = 0.4 + Math.sin(tt * 26) * 0.6; B.position.y = 0.15 + Math.abs(Math.sin(tt * 13)) * 0.2; }
  else if (an === 'fly') { wing = 0.3 + Math.sin(tt * 20) * 0.9; B.position.y = 1.5 + Math.sin(tt * 3) * 0.3; B.rotation.x = 0.15; }
  else if (an === 'peck') { const k = (tt * 1.3) % 1; head = k < 0.25 ? Math.sin(k / 0.25 * Math.PI) * 0.9 : 0; B.rotation.x = head * 0.25; }
  else if (an === 'bow') { B.rotation.x = 0.45; head = 0.6; B.position.y = -0.2; }
  else if (an === 'whimper') { B.rotation.x = 0.35; B.position.y = -0.35; head = 0.5 + Math.sin(tt * 3) * 0.05; }
  else if (an === 'hiss') { head = -0.15; headY = Math.sin(tt * 12) * 0.12; wing = 0.9 + Math.sin(tt * 18) * 0.2; B.rotation.x = 0.2; }
  else if (an === 'sit') { B.rotation.x = -0.25; B.position.y = -0.15; }
  else { head = Math.sin(tt * 1.7) * 0.05; headY = Math.floor(tt * 0.8 + ph) % 3 === 0 ? 0.3 : (Math.floor(tt * 0.8 + ph) % 3 === 1 ? -0.25 : 0); B.position.y = Math.sin(tt * 2.2) * 0.02; }
  if (talk > 0) { head -= talk * 0.25; wing = Math.max(wing, talk * 0.5); }
  c.wings.forEach((w) => { w.rotation.z = w.userData.s * wing; });
  c.legs.forEach((L, i) => { L.rotation.x = (i % 2 ? -1 : 1) * legA; });
  if (c.head) { c.head.rotation.x = head; c.head.rotation.y = headY * 0.8; }
  if (c.neck) c.neck.rotation.x = an === 'hiss' ? 0.6 : head * 0.4;
  if (c.tail) c.tail.rotation.y = Math.sin(tt * (c.type === 'wolf' ? 7 : 3)) * (c.type === 'cat' ? 0.4 : 0.15) * (an === 'whimper' ? 0.1 : 1);
  if (c.bill) c.bill.position.y = -0.06 - talk * 0.08;
}

// ======================= props =======================
function bench(G, H, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  for (let i = 0; i < 3; i++) H.block(g, 4.6, 0.18, 0.4, '#8a5a32', 0, 1.25, -0.5 + i * 0.5);
  for (let i = 0; i < 2; i++) H.block(g, 4.6, 0.35, 0.14, '#8a5a32', 0, 1.9 + i * 0.5, -0.75);
  for (const s of [-1, 1]) { H.block(g, 0.2, 1.25, 1.4, '#2b2f36', s * 2, 0.62, -0.1); H.block(g, 0.2, 1.2, 0.2, '#2b2f36', s * 2, 2.0, -0.78); }
}
function bush(G, H, R, x, z, s = 1) { const c = H.pick(R, ['#2f8f4e', '#3a9d55', '#2c7a44']); for (let i = 0; i < 3; i++) H.block(G, (1.6 + R()) * s, (1.3 + R() * 0.6) * s, (1.5 + R()) * s, c, x + (R() - 0.5) * 1.2 * s, 0.7 * s, z + (R() - 0.5) * 1.2 * s, { round: 0.45 * s }); }
function flowerBed(G, H, R, x, z, w, d) {
  H.block(G, w + 0.4, 0.5, d + 0.4, '#7a5230', x, 0.25, z); H.block(G, w, 0.55, d, '#4a3222', x, 0.3, z);
  const cols = ['#f43f5e', '#facc15', '#f472b6', '#a78bfa', '#fb923c', '#ffffff'];
  for (let i = 0; i < Math.floor(w * d * 1.6); i++) { const fx = x + (R() - 0.5) * w * 0.9, fz = z + (R() - 0.5) * d * 0.9; H.block(G, 0.08, 0.5, 0.08, '#2f7d32', fx, 0.8, fz, { shadow: false }); H.block(G, 0.32, 0.22, 0.32, H.pick(R, cols), fx, 1.1, fz, { round: 0.08, shadow: false }); }
}
function car(G, H, R, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  const c = H.pick(R, ['#dc2626', '#2563eb', '#f5f5f5', '#16a34a', '#facc15', '#334155']);
  H.block(g, 3.4, 1.3, 7, c, 0, 1.25, 0, { round: 0.3 }); H.block(g, 3.0, 1.2, 3.6, c, 0, 2.45, -0.4, { round: 0.3 });
  H.block(g, 3.05, 0.9, 3.0, H.mat('#8fb8d8', { metalness: 0.4, roughness: 0.1 }), 0, 2.5, -0.4, { round: 0.15 });
  for (const sx of [-1.6, 1.6]) for (const sz of [-2.2, 2.2]) { const w = H.mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.5, 14), H.mat('#151515'), g, sx, 0.7, sz); w.rotation.z = Math.PI / 2; }
  for (const sx of [-1.1, 1.1]) { H.mesh(H.rbox(0.6, 0.3, 0.1, 0.05), H.glowMat('#fff3c4', 1.2), g, sx, 1.4, 3.5, false); H.mesh(H.rbox(0.6, 0.3, 0.1, 0.05), H.glowMat('#ef4444', 1.2), g, sx, 1.4, -3.5, false); }
}
function picketFence(G, H, x0, x1, z, color = '#f5f5f0') {
  for (let x = x0; x <= x1; x += 0.8) { H.block(G, 0.3, 1.5, 0.12, color, x, 0.75, z, { shadow: false }); }
  H.block(G, x1 - x0 + 0.3, 0.14, 0.1, color, (x0 + x1) / 2, 0.5, z - 0.1, { shadow: false }); H.block(G, x1 - x0 + 0.3, 0.14, 0.1, color, (x0 + x1) / 2, 1.1, z - 0.1, { shadow: false });
}
function stringLights(G, H, pts, n, color = '#ffd58a') {
  const lm = H.glowMat(color, 2.6); const cols = ['#ffd58a', '#ff7ab6', '#7ad3ff', '#a7f3a0'];
  for (let s = 0; s < pts.length - 1; s++) { const [a, b] = [pts[s], pts[s + 1]]; for (let i = 0; i <= n; i++) { const k = i / n; const x = a[0] + (b[0] - a[0]) * k, z = a[2] + (b[2] - a[2]) * k, y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 1.2; H.mesh(H.rbox(0.32, 0.4, 0.32, 0.12), color === 'multi' ? H.glowMat(cols[i % 4], 2.6) : lm, G, x, y, z, false); } }
}
function bellFrame(G, H, x, z, ctx) {
  const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
  H.block(g, 7, 1, 3, '#6b5a48', 0, 0.5, 0);
  for (const s of [-1, 1]) H.block(g, 0.8, 11, 0.8, '#5a3b22', s * 2.8, 6, 0);
  H.block(g, 7.4, 0.9, 1.2, '#5a3b22', 0, 11.5, 0);
  const roof = H.mesh(new THREE.ConeGeometry(5.2, 2.6, 4), H.mat('#7c2d12'), g, 0, 13.2, 0); roof.rotation.y = Math.PI / 4;
  const pivot = new THREE.Group(); pivot.position.set(0, 11, 0); g.add(pivot);
  const prof = []; for (let i = 0; i <= 12; i++) { const k = i / 12; prof.push(new THREE.Vector2(0.4 + Math.pow(k, 2.2) * 1.9 + (k > 0.92 ? 0.25 : 0), -k * 3.4)); }
  const bm = H.mat('#c8952e', { metalness: 0.85, roughness: 0.28 });
  const bell = H.mesh(new THREE.LatheGeometry(prof, 24), bm, pivot, 0, -0.4, 0); bell.material.side = THREE.DoubleSide;
  H.mesh(new THREE.SphereGeometry(0.4, 10, 8), H.mat('#5b4a2a', { metalness: 0.6 }), pivot, 0, -3.5, 0);
  ctx.bell = { pivot, rings: [] };
}
function hallStage(G, H, R, T, S, ctx) {
  const wood = H.canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#a0703f' : '#8f6134'; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, i * 32 + 30, 256, 2); for (let k = 0; k < 3; k++) c.fillRect(((i * 97 + k * 71) % 256), i * 32, 2, 32); } }, [10, 10]);
  const fl = H.mesh(new THREE.PlaneGeometry(80, 70), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const wallC = S.env.wall || '#8c3b3b';
  H.block(G, 80, 30, 1, wallC, 0, 15, -24); H.block(G, 1, 30, 70, wallC, -36, 15, 8); H.block(G, 1, 30, 70, wallC, 36, 15, 8);
  for (let i = -5; i <= 5; i++) { H.block(G, 1.2, 30, 1.2, '#e8dcc6', i * 7, 15, -23.2); }
  H.block(G, 80, 1, 70, '#3a2a20', 0, 30, 8);
  for (let i = 0; i < 5; i++) H.block(G, 80, 1.2, 1.2, '#5a3b22', 0, 29, -18 + i * 12);
  // stage
  H.block(G, 34, 2.2, 12, '#5a3b22', 0, 1.1, -17); H.block(G, 34.4, 0.3, 12.4, '#7a5230', 0, 2.3, -17);
  for (let i = 0; i < 3; i++) H.block(G, 10, 0.6, 1.4, '#6b4a2f', 0, 0.3 + i * 0.6, -10.4 - i * 0.6 + 1.2);
  const curtain = H.canvasTex(128, 128, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#9f1239' : '#881337'; c.fillRect(i * 8, 0, 8, 128); } }, [6, 1]);
  for (const s of [-1, 1]) { const cu = H.mesh(new THREE.BoxGeometry(9, 26, 0.6), new THREE.MeshStandardMaterial({ map: curtain, roughness: 0.9 }), G, s * 19.5, 14, -21.5); }
  H.mesh(new THREE.BoxGeometry(36, 4, 0.6), new THREE.MeshStandardMaterial({ map: curtain, roughness: 0.9 }), G, 0, 27, -21.3);
  const banner = H.makeSign(S.env.banner || 'BLOCKHAVEN TOWN HALL', 24, 3.4, '#1e293b', '#fcd34d'); banner.position.set(0, 21, -23.3); G.add(banner);
  for (const s of [-1, 1]) { const fl2 = H.block(G, 3, 9, 0.15, s < 0 ? '#2563eb' : '#16a34a', s * 15, 18, -23.3); }
  // windows on side walls
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { H.mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.win > 0.5 ? '#25356b' : '#bfe3ff').multiplyScalar(T.win > 0.5 ? 1 : 1.25), toneMapped: false }), G, s * 35.4, 14, -12 + i * 11, false).rotation.y = -s * Math.PI / 2; H.block(G, 0.4, 9.6, 5.6, '#e8dcc6', s * 35.6, 14, -12 + i * 11); }
  // chandeliers / ceiling lights
  for (const x of [-14, 0, 14]) { H.block(G, 0.15, 5, 0.15, '#222', x, 27.5, -2); H.mesh(H.rbox(2.6, 0.8, 2.6, 0.3), H.glowMat('#ffe2a8', 2.2), G, x, 25, -2, false); const L = new THREE.PointLight('#ffd9a0', 90, 40, 1.4); L.position.set(x, 23, -2); G.add(L); }
  // podium
  if (S.env.podium !== false) { H.block(G, 3, 3.6, 2, '#5a3b22', S.env.podiumX ?? 7, 4.1, -14); H.block(G, 3.4, 0.3, 2.4, '#7a5230', S.env.podiumX ?? 7, 6, -14); H.block(G, 0.08, 1.4, 0.08, '#222', S.env.podiumX ?? 7, 6.8, -13.4); }
  // chairs rows for an audience
  const chairs = S.env.chairs ?? true;
  if (chairs) for (let r = 0; r < 5; r++) for (let i = -7; i <= 7; i++) { if (Math.abs(i) < 1) continue; const x = i * 2.4, z = 4 + r * 3.4; H.block(G, 1.8, 0.25, 1.6, '#3f3f46', x, 1.5, z, { shadow: false }); H.block(G, 1.8, 1.8, 0.2, '#3f3f46', x, 2.5, z + 0.75, { shadow: false }); H.block(G, 0.15, 1.5, 0.15, '#18181b', x - 0.7, 0.75, z - 0.6, { shadow: false }); H.block(G, 0.15, 1.5, 0.15, '#18181b', x + 0.7, 0.75, z - 0.6, { shadow: false }); }
  const sp = new THREE.SpotLight('#fff2d6', 500, 70, 0.45, 0.6, 1.2); sp.position.set(0, 28, 6); sp.target.position.set(0, 2, -15); G.add(sp, sp.target);
}
function eggPedestals(G, H, ctx) { for (const x of [-8, -3, 3, 8]) { H.block(G, 2.2, 2.4, 2.2, '#e8dcc6', x, 3.5, -16, { round: 0.1 }); H.block(G, 2.6, 0.3, 2.6, '#c9b99a', x, 4.8, -16); } }
function jobMachine(G, H, x, z, ctx) {
  const g = new THREE.Group(); g.position.set(x, 2.3, z); G.add(g);
  H.block(g, 7, 9, 4, '#475569', 0, 4.5, 0, { round: 0.3 }); H.block(g, 7.4, 0.8, 4.4, '#334155', 0, 9.2, 0, { round: 0.2 });
  const scr = H.canvasTex(256, 128, (c) => { c.fillStyle = '#062b1f'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#4ade80'; c.font = '44px Lilita'; c.textAlign = 'center'; c.fillText('JOB-O-MATIC', 128, 58); c.font = '26px Lilita'; c.fillText('YOUR FUTURE. FOREVER.', 128, 100); });
  H.mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false }), g, 0, 6.6, 2.02, false);
  H.block(g, 3, 0.4, 0.6, '#111827', 0, 2.6, 2.05);
  const lamps = []; for (let i = 0; i < 5; i++) lamps.push(H.mesh(H.rbox(0.5, 0.5, 0.2, 0.1), H.glowMat(['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'][i], 2.5), g, -2 + i, 4.2, 2.05, false));
  for (const s of [-1, 1]) { const p = H.mesh(new THREE.CylinderGeometry(0.4, 0.4, 3, 10), H.mat('#94a3b8', { metalness: 0.7, roughness: 0.3 }), g, s * 3.2, 10.8, 0); }
  ctx.updaters.push((t) => lamps.forEach((l, i) => { l.visible = Math.sin(t * 6 + i * 1.3) > -0.3; }));
}
function shelves(G, H, R, x, z, w, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  H.block(g, w, 12, 0.4, '#6b4a2f', 0, 6, -1.2);
  for (const s of [-1, 1]) H.block(g, 0.4, 12, 2.6, '#5a3b22', s * w / 2, 6, 0);
  const cols = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#ec4899', '#14b8a6', '#e5e7eb', '#78716c', '#1f2937'];
  for (let r = 0; r < 5; r++) {
    const y = 0.6 + r * 2.4; H.block(g, w, 0.25, 2.6, '#7a5230', 0, y, 0);
    let px = -w / 2 + 0.6;
    while (px < w / 2 - 0.8) { const bw = 0.5 + R() * 1.2, bh = 0.5 + R() * 1.4; const kind = R(); if (kind < 0.18) { H.mesh(new THREE.CylinderGeometry(bw * 0.4, bw * 0.4, bh, 10), H.mat('#cfe8ff', { transparent: true, opacity: 0.55, roughness: 0.1 }), g, px + bw / 2, y + bh / 2 + 0.12, (R() - 0.5) * 0.8, false); } else H.block(g, bw, bh, 0.6 + R() * 1.2, H.pick(R, cols), px + bw / 2, y + bh / 2 + 0.12, (R() - 0.5) * 0.6, { round: 0.06 }); px += bw + 0.15; }
  }
}
function desk(G, H, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g); H.block(g, 3.4, 0.25, 2.2, '#c59b6d', 0, 2.6, 0); for (const sx of [-1.5, 1.5]) for (const sz of [-0.9, 0.9]) H.block(g, 0.18, 2.6, 0.18, '#52525b', sx, 1.3, sz); H.block(g, 1.6, 0.18, 1.6, '#3b82f6', 0, 1.5, 1.8); H.block(g, 1.6, 1.6, 0.18, '#3b82f6', 0, 2.3, 2.6); for (const sx of [-0.7, 0.7]) H.block(g, 0.14, 1.5, 0.14, '#52525b', sx, 0.75, 1.8); }

// ======================= grass / ground dressing =======================
function grassField(G, H, R, area, n, avoid, color = '#4d9a3f') {
  const geo = new THREE.BoxGeometry(0.16, 0.7, 0.16);
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
  const im = new THREE.InstancedMesh(geo, m, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  const base = new THREE.Color(color);
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]);
    if (avoid && avoid(x, z)) continue;
    e.set((R() - 0.5) * 0.5, R() * 3, (R() - 0.5) * 0.5); q.setFromEuler(e); const s = 0.6 + R() * 0.9;
    m4.compose(new THREE.Vector3(x, 0.3 * s, z), q, new THREE.Vector3(1, s, 1)); im.setMatrixAt(k, m4);
    im.setColorAt(k, base.clone().offsetHSL((R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.12)); k++;
  }
  im.count = k; im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; G.add(im);
}
function pebbles(G, H, R, area, n, avoid) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.18, 0.4), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]); if (avoid && avoid(x, z)) continue; e.set(0, R() * 3, 0); q.setFromEuler(e); const s = 0.5 + R(); m4.compose(new THREE.Vector3(x, 0.06, z), q, new THREE.Vector3(s, 1, s)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color().setHSL(0.08, 0.08, 0.45 + R() * 0.25)); k++; }
  im.count = k; im.instanceColor.needsUpdate = true; im.castShadow = false; G.add(im);
}

// ======================= environments =======================
// returns true when it handled the type
export function buildEnvV2(type, G, S, R, T, ctx, WB, lights, H) {
  const E = S.env;
  if (type === 'street2') {
    H.groundPlane(G, '#5d9e4a', '#4b8a3b');
    const road = H.mesh(new THREE.PlaneGeometry(400, 10), H.mat('#3a3d44', { roughness: 0.95 }), G, 0, 0.02, 0); road.rotation.x = -Math.PI / 2; road.castShadow = false;
    for (let i = -20; i < 20; i++) { const d = H.mesh(new THREE.PlaneGeometry(3, 0.35), H.mat('#e8e2c8'), G, i * 7, 0.04, 0, false); d.rotation.x = -Math.PI / 2; }
    const swt = H.studTex('#bdb7ad', '#a8a297'); swt.repeat.set(100, 1.5);
    for (const s of [-1, 1]) { const sw = H.mesh(new THREE.BoxGeometry(400, 0.3, 5), new THREE.MeshStandardMaterial({ map: swt, roughness: 0.9 }), G, 0, 0.15, s * 7.5); sw.castShadow = false; H.block(G, 400, 0.34, 0.3, '#8d877d', 0, 0.17, s * 5.1, { shadow: false }); }
    for (let i = -6; i <= 6; i++) { H.house(G, WB, R, i * 13 + (R() - 0.5) * 2, -18, 0, T, { porch: true }); H.house(G, WB, R, i * 13 + (R() - 0.5) * 2, 30, Math.PI, T); if (R() < 0.8) picketFence(G, H, i * 13 - 4.5, i * 13 + 4.5, -11.2); bush(G, H, R, i * 13 + 5.5, -12.5, 0.8); }
    for (let i = -5; i <= 5; i++) { if (Math.abs(i * 14 + 3) > 10 || E.cars === 'all') H.lamp(G, i * 14 + 3, -6.5, T, lights); if (R() < 0.6) H.tree(G, R, i * 14 + 9.5, -12.6, 0.85); }
    for (let i = -4; i <= 4; i++) { const cx = i * 12 + 6; if (R() < 0.55 && (E.cars === 'all' || Math.abs(cx) > 24)) car(G, H, R, cx, -3.2, Math.PI / 2 * (R() < 0.5 ? 1 : -1)); }
    for (let i = -6; i <= 6; i += 3) { H.block(G, 0.9, 1.4, 0.9, '#1f6f43', i * 9 + 1.5, 0.7, -8.6, { round: 0.12 }); if (Math.abs(i * 9 - 4) > 12) H.block(G, 0.5, 0.9, 0.5, '#dc2626', i * 9 - 4, 0.75, -5.8, { round: 0.1 }); H.block(G, 1.0, 0.7, 0.6, '#1e3a8a', i * 9 + 6, 2.3, -9.8); H.block(G, 0.15, 1.6, 0.15, '#334155', i * 9 + 6, 0.9, -9.8); }
    for (let i = -4; i <= 4; i++) { H.block(G, 0.4, 13, 0.4, '#5a3b22', i * 20 - 5, 6.5, -10.8); }
    grassField(G, H, R, [-70, 70, -16, -9.6], 2200, null);
    return true;
  }
  if (type === 'square') {
    H.groundPlane(G, '#5d9e4a', '#4b8a3b');
    const pz = H.mesh(new THREE.CylinderGeometry(36, 36, 0.12, 32), new THREE.MeshStandardMaterial({ map: H.studTex('#d4cbb8', '#bdb39f'), roughness: 0.9 }), G, 0, 0.06, 0); pz.material.map.repeat.set(18, 18); pz.castShadow = false;
    const ring = (rad, n, start, span) => { for (let i = 0; i < n; i++) { const a = start + (i + 0.5) / n * span; H.house(G, WB, R, Math.sin(a) * rad, Math.cos(a) * rad, a + Math.PI, T, { porch: R() < 0.5 }); } };
    ring(48, 18, Math.PI * 0.22, Math.PI * 1.56);
    if (E.bell) bellFrame(G, H, E.bellAt?.[0] ?? 0, E.bellAt?.[1] ?? -14, ctx); else H.fountain(G, 0, -12, ctx);
    if (E.tower) H.clockTower(G, 0, -56, T, ctx, E);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2; H.lamp(G, Math.sin(a) * 30, Math.cos(a) * 30, T, lights); }
    for (const [x, z, ry] of [[-14, -4, 0.5], [14, -4, -0.5], [-20, 8, 1.2], [20, 8, -1.2]]) bench(G, H, x, z, ry);
    for (const [x, z] of [[-24, -14], [24, -14], [-28, 14], [28, 14]]) { flowerBed(G, H, R, x, z, 5, 3); H.tree(G, R, x, z - 4, 1); }
    if (E.stage) { H.block(G, 18, 2, 8, '#5a3b22', 0, 1, -22); H.block(G, 18.4, 0.3, 8.4, '#7a5230', 0, 2.1, -22); for (const s of [-1, 1]) H.block(G, 0.5, 9, 0.5, '#2b2f36', s * 8.8, 6.3, -25.6); const ban = H.makeSign(E.banner || 'TOWN SQUARE', 14, 2.2, '#7f1d1d', '#fde68a'); ban.position.set(0, 10, -25.6); G.add(ban); H.block(G, 2.6, 3.2, 1.6, '#5a3b22', 4, 3.7, -21); }
    if (E.party) { stringLights(G, H, [[-30, 12, -20], [0, 12, 10], [30, 12, -20]], 26, 'multi'); stringLights(G, H, [[-30, 11, 10], [0, 12, -22], [30, 11, 10]], 26, 'multi'); }
    else stringLights(G, H, [[-26, 10, -8], [26, 10, -8]], 30);
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; const b = H.block(G, 2, 5, 0.1, H.pick(R, ['#dc2626', '#2563eb', '#f59e0b', '#7c3aed']), Math.sin(a) * 33, 10, -Math.cos(a) * 33); b.lookAt(0, 10, 0); H.block(G, 0.25, 14, 0.25, '#444', Math.sin(a) * 33, 7, -Math.cos(a) * 33); }
    grassField(G, H, R, [-80, 80, -80, 80], 2600, (x, z) => x * x + z * z < 37 * 37);
    return true;
  }
  if (type === 'hall') {
    ctx.noGround = true; ctx.indoor = true;
    hallStage(G, H, R, T, S, ctx);
    if (E.prop === 'eggs') eggPedestals(G, H, ctx);
    if (E.prop === 'jobmachine') jobMachine(G, H, 0, -18, ctx);
    if (E.prop === 'perch') { H.block(G, 0.3, 7, 0.3, '#5a3b22', -6, 5.8, -15); H.block(G, 3, 0.3, 0.3, '#5a3b22', -6, 9.3, -15); }
    if (E.prop === 'ballot') { for (const x of [-6, 6]) { H.block(G, 3, 3, 3, '#1e3a8a', x, 3.8, -15, { round: 0.1 }); H.block(G, 1.6, 0.1, 0.3, '#111', x, 5.35, -15); } }
    return true;
  }
  if (type === 'classroom') {
    ctx.noGround = true; ctx.indoor = true;
    const fl = H.mesh(new THREE.PlaneGeometry(44, 40), new THREE.MeshStandardMaterial({ map: H.canvasTex(128, 128, (c) => { c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#c8c0ae'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }, [10, 10]), roughness: 0.7 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
    const wc = E.wall || '#9fc6b5';
    H.block(G, 44, 18, 0.6, wc, 0, 9, -16); H.block(G, 0.6, 18, 40, wc, -22, 9, 4); H.block(G, 0.6, 18, 40, wc, 22, 9, 4); H.block(G, 44, 0.6, 40, '#f1ede4', 0, 18, 4);
    H.block(G, 44, 3, 0.7, '#7a5230', 0, 1.5, -15.9);
    const bt = H.canvasTex(1024, 400, (c) => { c.fillStyle = '#1f3b2d'; c.fillRect(0, 0, 1024, 400); c.strokeStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(Math.random() * 1024, Math.random() * 400); c.lineTo(Math.random() * 1024, Math.random() * 400); c.stroke(); } c.fillStyle = '#f5f5f5'; c.font = '64px Lilita'; c.fillText(E.board || 'TODAY: Pop quiz!', 60, 120); c.font = '44px Lilita'; c.fillText(E.board2 || '2x + 3 = 11', 60, 230); });
    H.mesh(new THREE.PlaneGeometry(20, 7.8), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 }), G, -3, 9, -15.6, false); H.block(G, 20.6, 0.5, 0.8, '#7a5230', -3, 5, -15.4);
    for (let r = 0; r < 4; r++) for (let c2 = -2; c2 <= 2; c2++) desk(G, H, c2 * 7, -4 + r * 6.5);
    H.block(G, 6, 3, 3, '#7a5230', 12, 1.5, -11); H.block(G, 6.2, 0.3, 3.2, '#9a6a3a', 12, 3.1, -11); H.block(G, 0.8, 0.6, 0.8, '#ef4444', 13.5, 3.6, -11, { round: 0.25 });
    for (let i = 0; i < 3; i++) { H.mesh(new THREE.PlaneGeometry(6, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#bfe3ff').multiplyScalar(1.3), toneMapped: false }), G, 21.6, 9, -8 + i * 10, false).rotation.y = -Math.PI / 2; H.block(G, 0.5, 8.6, 6.6, '#f5f5f5', 21.7, 9, -8 + i * 10); }
    for (let i = 0; i < 4; i++) { const p = H.mesh(new THREE.PlaneGeometry(3, 4), H.mat(H.pick(R, ['#fde047', '#93c5fd', '#fca5a5', '#86efac']), {}), G, -21.6, 10, -10 + i * 6, false); p.rotation.y = Math.PI / 2; }
    const clk = H.canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 22); c.moveTo(64, 64); c.lineTo(94, 70); c.stroke(); });
    H.mesh(new THREE.CircleGeometry(1.4, 24), new THREE.MeshBasicMaterial({ map: clk }), G, 12, 14.5, -15.6, false);
    for (const x of [-12, 0, 12]) { H.mesh(H.rbox(8, 0.3, 1.2, 0.1), H.glowMat('#fffaf0', 1.6), G, x, 17.6, 0, false); }
    const L = new THREE.PointLight('#fff5e6', 120, 50, 1.2); L.position.set(0, 16, 2); G.add(L);
    return true;
  }
  if (type === 'shop') {
    ctx.noGround = true; ctx.indoor = true;
    const fl = H.mesh(new THREE.PlaneGeometry(40, 36), new THREE.MeshStandardMaterial({ map: H.canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#7a5a3a' : '#6d4f31'; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, i * 32 + 30, 256, 2); } }, [6, 6]), roughness: 0.8 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
    const wc = E.wall || '#6b5b4b';
    H.block(G, 40, 16, 0.6, wc, 0, 8, -14); H.block(G, 0.6, 16, 36, wc, -20, 8, 4); H.block(G, 0.6, 16, 36, wc, 20, 8, 4); H.block(G, 40, 0.6, 36, '#3a2e24', 0, 16, 4);
    shelves(G, H, R, -9, -12.4, 14, 0); shelves(G, H, R, 9, -12.4, 14, 0); shelves(G, H, R, -18.4, 0, 14, Math.PI / 2); shelves(G, H, R, 18.4, 0, 14, -Math.PI / 2);
    H.block(G, 12, 3.4, 3, '#5a3b22', 0, 1.7, -4); H.block(G, 12.4, 0.3, 3.4, '#7a5230', 0, 3.5, -4);
    H.block(G, 0.6, 0.9, 0.6, '#9ca3af', -3, 4.1, -4, { round: 0.1 });
    const sign = H.makeSign(E.banner || 'LOST & FOUND', 12, 2, '#3f2a14', '#fde68a'); sign.position.set(0, 13.6, -13.6); G.add(sign);
    for (const x of [-8, 0, 8]) { H.block(G, 0.08, 3, 0.08, '#222', x, 14.5, 0); H.mesh(new THREE.ConeGeometry(1.2, 1, 12, 1, true), H.mat('#14532d', { side: THREE.DoubleSide }), G, x, 12.6, 0); H.mesh(new THREE.SphereGeometry(0.4, 10, 8), H.glowMat('#ffd58a', 3), G, x, 12.2, 0, false); const L = new THREE.PointLight('#ffcf8a', 55, 26, 1.4); L.position.set(x, 11.6, 0); G.add(L); }
    if (E.jar) { const jar = H.mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.4, 16), H.mat('#dbeafe', { transparent: true, opacity: 0.5, roughness: 0.05 }), G, 2.5, 4.4, -4, false); const glow = H.mesh(new THREE.SphereGeometry(0.4, 12, 10), H.glowMat('#a5f3fc', 2.6), G, 2.5, 4.3, -4, false); H.block(G, 0.8, 0.25, 0.8, '#78716c', 2.5, 5.2, -4); ctx.jar = { jar, glow }; ctx.updaters.push((t) => { glow.scale.setScalar(1 + Math.sin(t * 4) * 0.15); }); }
    return true;
  }
  if (type === 'park') {
    H.groundPlane(G, '#5aa04a', '#4c8e3e');
    const pond = { x: E.pond?.[0] ?? 0, z: E.pond?.[1] ?? -14, r: E.pondR ?? 11 };
    const water = H.mesh(new THREE.CircleGeometry(pond.r, 40), new THREE.MeshStandardMaterial({ color: '#3d93c4', roughness: 0.08, metalness: 0.25, emissive: '#0b3f63', emissiveIntensity: 0.35 }), G, pond.x, 0.08, pond.z, false); water.rotation.x = -Math.PI / 2;
    const rim = H.mesh(new THREE.RingGeometry(pond.r, pond.r + 1.2, 40), H.mat('#8d877d'), G, pond.x, 0.1, pond.z, false); rim.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 18; i++) { const a = R() * Math.PI * 2; const x = pond.x + Math.cos(a) * (pond.r - 0.6), z = pond.z + Math.sin(a) * (pond.r - 0.6); if (z > pond.z + 3) continue; for (let k = 0; k < 4; k++) H.block(G, 0.12, 1.6 + R() * 1.4, 0.12, '#3f6b2a', x + (R() - 0.5), 0.9, z + (R() - 0.5), { shadow: false }); }
    for (let i = 0; i < 6; i++) { const lp = H.mesh(new THREE.CircleGeometry(0.8, 10), H.mat('#2f7d32'), G, pond.x + (R() - 0.5) * pond.r, 0.12, pond.z + (R() - 0.6) * pond.r, false); lp.rotation.x = -Math.PI / 2; }
    ctx.updaters.push((t) => { water.material.emissiveIntensity = 0.3 + Math.sin(t * 2) * 0.05; });
    const pathT = H.studTex('#cdb98f', '#b9a57c'); pathT.repeat.set(2, 30);
    const path = H.mesh(new THREE.PlaneGeometry(6, 140), new THREE.MeshStandardMaterial({ map: pathT, roughness: 0.95 }), G, E.pathX ?? 14, 0.05, 0, false); path.rotation.x = -Math.PI / 2; path.rotation.z = 0.15;
    if (E.benches !== false) for (const [x, z, ry] of [[-6, 4, 0.3], [9, 8, -0.4], [-16, -2, 1.0]]) bench(G, H, x, z, ry);
    for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, d = 26 + R() * 50; const tx = Math.cos(a) * d, tz = Math.sin(a) * d - 10; if (tz > -8 && Math.abs(tx) < 24) continue; H.tree(G, R, tx, tz, 0.9 + R() * 0.7); }
    for (let i = 0; i < 10; i++) { const a = R() * Math.PI * 2, d = 18 + R() * 14; const bx = Math.cos(a) * d, bz = Math.sin(a) * d - 6; if (bz > -4 && Math.abs(bx) < 20) continue; bush(G, H, R, bx, bz, 0.8 + R() * 0.5); }
    flowerBed(G, H, R, -12, 12, 6, 3); flowerBed(G, H, R, 22, -4, 4, 6);
    for (const [x, z] of [[-10, 14], [18, 12], [6, -30]]) H.lamp(G, x, z, T, lights);
    if (E.festival) { for (let i = -2; i <= 2; i++) H.stall(G, R, i * 9, -36, 0); stringLights(G, H, [[-28, 9, -30], [0, 10, -22], [28, 9, -30]], 30, 'multi'); H.block(G, 6, 1.4, 4, '#f5f5f5', E.table?.[0] ?? 8, 1.4, E.table?.[1] ?? 2); for (const sx of [-2.6, 2.6]) for (const sz of [-1.6, 1.6]) H.block(G, 0.2, 1.4, 0.2, '#999', (E.table?.[0] ?? 8) + sx, 0.7, (E.table?.[1] ?? 2) + sz); }
    grassField(G, H, R, [-70, 70, -70, 60], 3000, (x, z) => (x - pond.x) ** 2 + (z - pond.z) ** 2 < (pond.r + 1.5) ** 2 || Math.abs(x - (E.pathX ?? 14) - z * 0.15) < 3.4);
    pebbles(G, H, R, [-40, 40, -40, 30], 300, (x, z) => (x - pond.x) ** 2 + (z - pond.z) ** 2 < (pond.r + 1.5) ** 2);
    return true;
  }
  if (type === 'bedroom') {
    ctx.noGround = true; ctx.indoor = true;
    const fl = H.mesh(new THREE.PlaneGeometry(26, 22), new THREE.MeshStandardMaterial({ map: H.canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#a0703f' : '#946635'; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, i * 32 + 30, 256, 2); } }, [3, 3]), roughness: 0.8 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
    const wc = E.wall || '#b8a9d9';
    H.block(G, 26, 15, 0.5, wc, 0, 7.5, -9); H.block(G, 0.5, 15, 22, wc, -13, 7.5, 2); H.block(G, 0.5, 15, 22, wc, 13, 7.5, 2); H.block(G, 26, 0.5, 22, '#efe7da', 0, 15, 2);
    const rug = H.mesh(new THREE.CircleGeometry(4.5, 32), H.mat(E.rug || '#f472b6', { roughness: 1 }), G, 1, 0.03, 1, false); rug.rotation.x = -Math.PI / 2;
    const night = T.win > 0.5;
    const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(night ? '#18265a' : '#a8d8ff').multiplyScalar(night ? 1 : 1.3), toneMapped: false });
    H.mesh(new THREE.PlaneGeometry(6, 5), winM, G, 5, 8, -8.7, false);
    H.block(G, 6.6, 0.4, 0.6, '#f5f5f5', 5, 5.3, -8.6); H.block(G, 6.6, 0.4, 0.6, '#f5f5f5', 5, 10.7, -8.6); H.block(G, 0.3, 5.6, 0.5, '#f5f5f5', 5, 8, -8.6);
    if (night) { H.mesh(new THREE.CircleGeometry(0.7, 16), H.glowMat('#fff7d6', 1.6), G, 6.6, 9.6, -8.68, false); }
    H.block(G, 6, 1.4, 9, '#7a5230', -9, 0.7, -3.6); H.block(G, 5.6, 0.9, 8.6, E.bed || '#3b82f6', -9, 1.85, -3.6); H.block(G, 3.6, 0.7, 1.8, '#f8fafc', -9, 2.6, -7, { round: 0.25 }); H.block(G, 6.2, 3.4, 0.5, '#7a5230', -9, 1.7, -8.2);
    H.block(G, 5.5, 0.35, 2.8, '#8b5a2b', 9, 3.2, -7.2); for (const sx of [-2.5, 2.5]) H.block(G, 0.35, 3.1, 2.4, '#6b4423', 9 + sx, 1.55, -7.2); H.block(G, 2.4, 1.6, 0.2, '#111827', 9, 4.6, -8); H.mesh(new THREE.PlaneGeometry(2.1, 1.3), H.glowMat('#60a5fa', 1.1), G, 9, 4.6, -7.88, false);
    H.block(G, 0.25, 1.6, 0.25, '#1f2937', 7, 4.2, -7.2); H.mesh(new THREE.ConeGeometry(0.6, 0.7, 10, 1, true), H.mat('#fbbf24', { side: THREE.DoubleSide, emissive: '#f59e0b', emissiveIntensity: night ? 1 : 0.2 }), G, 7, 5.2, -7.2);
    H.block(G, 3, 8, 1.6, '#6b4423', 11.6, 4, 2); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) H.block(G, 0.4, 1.2 + (i % 3) * 0.2, 1.0, H.pick(R, ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7']), 11.3, 1.2 + r * 1.9, 0.9 + i * 0.5);
    for (const [x, y, c] of [[-4, 9, '#ef4444'], [-1, 10, '#22d3ee'], [-6.5, 10.5, '#facc15']]) H.mesh(new THREE.PlaneGeometry(2.4, 3.2), H.mat(c, { emissive: c, emissiveIntensity: 0.15 }), G, x, y, -8.7, false);
    const L = new THREE.PointLight(night ? '#ffcf8a' : '#fff1dd', night ? 45 : 60, 30, 1.4); L.position.set(2, 12, 2); G.add(L);
    if (night) { const L2 = new THREE.PointLight('#ffb35c', 25, 12, 1.6); L2.position.set(7, 5, -6.5); G.add(L2); }
    return true;
  }
  return false;
}

// ======================= ambient particles =======================
export function makeParticles(kind, R, H) {
  const cfg = { dust: [220, '#fff6dc', 0.16, 0.5], fireflies: [120, '#d9f99d', 0.35, 0.9], leaves: [90, '#e3a33b', 0.5, 0.85], rain: [900, '#a9c4e8', 0.14, 0.45], confetti: [260, '#ffffff', 0.4, 1], snow: [400, '#ffffff', 0.25, 0.85], sparkle: [140, '#fde68a', 0.3, 0.9] }[kind];
  if (!cfg) return null;
  const [n, color, size, op] = cfg;
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  let colors = null;
  if (kind === 'confetti' || kind === 'leaves') { colors = new Float32Array(n * 3); const pal = kind === 'confetti' ? ['#f43f5e', '#facc15', '#22d3ee', '#a78bfa', '#4ade80', '#fb923c'] : ['#e3a33b', '#c2410c', '#d97706', '#a16207']; for (let i = 0; i < n; i++) { const c = new THREE.Color(pal[i % pal.length]); colors.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(colors, 3)); }
  const m = new THREE.PointsMaterial({ size, map: H.softDot(), color: colors ? '#ffffff' : color, vertexColors: !!colors, transparent: true, opacity: op, depthWrite: false, blending: kind === 'fireflies' || kind === 'sparkle' ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: kind !== 'fireflies' && kind !== 'sparkle' });
  if (kind === 'rain') { m.size = 0.12; }
  const pts = new THREE.Points(g, m); pts.frustumCulled = false;
  const seeds = []; for (let i = 0; i < n; i++) seeds.push([R(), R(), R(), R()]);
  return { kind, pts, n, seeds };
}
export function updateParticles(P, t, cam) {
  if (!P) return; const a = P.pts.geometry.attributes.position.array; const c = cam.position;
  const box = P.kind === 'rain' ? [36, 30, 36] : [44, 22, 44];
  for (let i = 0; i < P.n; i++) {
    const [s0, s1, s2, s3] = P.seeds[i]; let x, y, z;
    if (P.kind === 'rain') { x = s0 * box[0]; z = s2 * box[2]; y = (1 - ((t * 1.8 + s1) % 1)) * box[1]; }
    else if (P.kind === 'snow' || P.kind === 'leaves' || P.kind === 'confetti') { const sp = P.kind === 'confetti' ? 0.18 : 0.06; x = s0 * box[0] + Math.sin(t * (0.8 + s3) + s1 * 9) * 1.5; z = s2 * box[2] + Math.cos(t * 0.7 + s3 * 7) * 1.2; y = (1 - ((t * sp * (0.6 + s3) + s1) % 1)) * box[1]; }
    else { x = s0 * box[0] + Math.sin(t * 0.3 * (0.5 + s3) + s1 * 9) * 2; z = s2 * box[2] + Math.cos(t * 0.25 + s3 * 7) * 2; y = s1 * box[1] * (P.kind === 'fireflies' ? 0.45 : 1) + Math.sin(t * (0.5 + s0) + s2 * 6) * 0.8; }
    // wrap around the camera so particles are always near the lens
    const wx = c.x - box[0] / 2 + (((x - c.x + box[0] / 2) % box[0]) + box[0]) % box[0];
    const wz = c.z - box[2] / 2 + (((z - c.z + box[2] / 2) % box[2]) + box[2]) % box[2];
    a[i * 3] = wx; a[i * 3 + 1] = y + (P.kind === 'rain' ? 0 : 0.5); a[i * 3 + 2] = wz;
  }
  P.pts.geometry.attributes.position.needsUpdate = true;
  if (P.kind === 'fireflies' || P.kind === 'sparkle') P.pts.material.opacity = 0.75 + Math.sin(t * 3) * 0.2;
}

// ======================= spoken captions =======================
// tx: { s:'sub'|'nar', who, c, words:[{w,t0,t1}], t0, t1 }
export function drawSpoken(ctx, tx, lt, W, H, roundRect) {
  if (lt < tx.t0 - 0.05 || lt > tx.t1 + 0.25) return;
  const words = tx.words; if (!words || !words.length) return;
  // chunk into groups of up to 5 words, breaking after punctuation
  if (!tx._chunks) { const ch = []; let cur = []; words.forEach((w, i) => { cur.push(i); const endP = /[.!?,;:…—]$/.test(w.w); if (cur.length >= 5 || (endP && cur.length >= 2) || i === words.length - 1) { ch.push(cur); cur = []; } }); if (cur.length) ch.push(cur); tx._chunks = ch; }
  let ci = 0; for (let k = 0; k < tx._chunks.length; k++) if (lt >= words[tx._chunks[k][0]].t0 - 0.06) ci = k;
  const chunk = tx._chunks[ci];
  const nar = tx.s === 'nar';
  const size = nar ? 82 : 76, font = nar ? 'Luckiest' : 'Lilita';
  const y = H * (tx.y ?? (nar ? 0.2 : 0.735));
  const fadeOut = sat((tx.t1 + 0.25 - lt) / 0.2);
  ctx.font = `${size}px ${font}`; const space = Math.max(ctx.measureText(' ').width, size * 0.36);
  const ws = chunk.map((i) => ({ i, w: words[i].w, width: ctx.measureText(words[i].w).width }));
  const lines = [[]]; let lw = 0; const maxW = W * 0.86;
  for (const w of ws) { if (lw > 0 && lw + space + w.width > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += (lw ? space : 0) + w.width; }
  const lh = size * 1.12; let y0 = y - (lines.length - 1) * lh / 2;
  // speaker tag
  if (tx.who && !nar) {
    const ns = 40; ctx.font = `${ns}px Luckiest`; const nw = ctx.measureText(tx.who).width + 40; const ny = y0 - lh * 0.5 - ns * 0.95;
    ctx.globalAlpha = sat((lt - tx.t0 + 0.05) / 0.12) * fadeOut; ctx.fillStyle = tx.c || '#ffd84a'; roundRect(ctx, W / 2 - nw / 2, ny - ns * 0.62, nw, ns * 1.3, 16); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx.who, W / 2, ny + 3); ctx.globalAlpha = 1;
  }
  ctx.font = `${size}px ${font}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  for (const line of lines) {
    const lwid = line.reduce((a, w) => a + w.width, 0) + (line.length - 1) * space; let x = W / 2 - lwid / 2;
    for (const w of line) {
      const wd = words[w.i]; const k = sat((lt - wd.t0 + 0.04) / 0.12);
      const active = lt >= wd.t0 - 0.04 && lt < (wd.t1 ?? wd.t0 + 0.3) + 0.05;
      const shown = k > 0;
      const sc = shown ? 1 + (1 - k) * 0.12 + (active ? 0.04 : 0) : 1;
      ctx.save(); ctx.translate(x + w.width / 2, y0); ctx.scale(sc, sc); ctx.globalAlpha = (shown ? 1 : 0.0) * fadeOut;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(w.w, -w.width / 2 + 3, 7);
      ctx.lineWidth = size * 0.19; ctx.strokeStyle = '#000'; ctx.strokeText(w.w, -w.width / 2, 0);
      const col = wd.c || (active ? (tx.hl || '#ffe14d') : '#ffffff');
      ctx.fillStyle = col; ctx.fillText(w.w, -w.width / 2, 0);
      ctx.restore();
      x += w.width + space;
    }
    y0 += lh;
  }
  ctx.globalAlpha = 1;
}
