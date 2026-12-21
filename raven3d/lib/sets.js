import * as THREE from 'three';

const mat = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function mesh(geo, m, cast = true, recv = true) { const x = new THREE.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = recv; return x; }
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// ======================= SCHOOL HALLWAY =======================
export function makeHallway() {
  const g = new THREE.Group();
  const L = 22, Wd = 3.4, Ht = 3.1, z0 = 6;
  const floorTex = canvasTex(512, 512, (c, w, h) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#d9d4c7' : '#9e9a90'; c.fillRect(i * 128, j * 128, 128, 128); }
    c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
  }, [Wd / 1.2, L / 1.2]);
  const floor = mesh(new THREE.PlaneGeometry(Wd, L), mat('#ffffff', 0.22, { map: floorTex, metalness: 0.05 }), false); floor.rotation.x = -Math.PI / 2; floor.position.z = z0 - L / 2; g.add(floor);
  const wallM = mat('#c9c3b5', 0.9);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(L, Ht), wallM, false); w.rotation.y = -s * Math.PI / 2; w.position.set(s * Wd / 2, Ht / 2, z0 - L / 2); g.add(w); }
  const ceil = mesh(new THREE.PlaneGeometry(Wd, L), mat('#e8e6e0', .9), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, Ht, z0 - L / 2); g.add(ceil);
  // ceiling light panels
  const panelM = new THREE.MeshBasicMaterial({ color: '#fffaf0' });
  for (let z = z0 - 1; z > z0 - L; z -= 2.4) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), panelM); p.rotation.x = Math.PI / 2; p.position.set(0, Ht - 0.01, z); g.add(p); }
  // lockers
  const lockTex = canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#2f5f8f'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 5; i++) c.fillRect(60, 40 + i * 18, 136, 8);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 0, 10, h);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(w - 6, 0, 6, h);
    c.fillStyle = '#c9ced6'; c.fillRect(190, 250, 24, 60);
    c.fillStyle = '#d6d9de'; c.fillRect(110, 420, 36, 24);
  });
  const lockM = mat('#ffffff', 0.35, { map: lockTex, metalness: 0.4 });
  const lockGeo = new THREE.BoxGeometry(0.46, 1.95, 0.45);
  const posters = [['PROM 💖', '#ff8fb8'], ['GO RAVENS!', '#b3202e'], ['VOTE TYLER 4 PRES', '#ffd23b'], ['CHESS CLUB', '#7dd3fc'], ['DANCE TEAM ✨', '#c77dff']];
  let pi = 0;
  for (const s of [-1, 1]) for (let z = z0 - 0.6; z > z0 - L + 1; z -= 0.47) {
    if (Math.abs(z - (z0 - 9)) < 0.8) continue; // gap for a classroom door
    const l = mesh(lockGeo, lockM); l.position.set(s * (Wd / 2 - 0.23), 0.975 + 0.08, z); l.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(l);
    if (((z * 7) | 0) % 9 === 0 && pi < 40) {
      const [txt, col] = posters[pi++ % posters.length];
      const pt = canvasTex(256, 340, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 44px Anton, sans-serif'; c.textAlign = 'center'; txt.split(' ').reduce((y, wd) => (c.fillText(wd, w / 2, y), y + 56), 90); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.53), mat('#fff', .8, { map: pt })); p.position.set(s * (Wd / 2 - 0.459), 1.5, z); p.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; p.rotation.z = (pi % 3 - 1) * 0.05; g.add(p);
    }
  }
  const base = mesh(new THREE.BoxGeometry(Wd, 0.08, L), mat('#2a2a30', .6), false); base.position.set(0, 0.04, z0 - L / 2); base.scale.x = 1; g.add(base); base.visible = false;
  // classroom door
  for (const s of [-1, 1]) { const d = mesh(new THREE.BoxGeometry(0.06, 2.1, 1.0), mat('#7a4a2a', .5)); d.position.set(s * (Wd / 2 - 0.03), 1.05, z0 - 9); g.add(d); const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.5), new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); win.position.set(s * (Wd / 2 - 0.065), 1.5, z0 - 9); win.rotation.y = -s * Math.PI / 2; g.add(win); }
  // banner across the hall
  const bTex = canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#b3202e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 150px Anton, sans-serif'; c.textAlign = 'center'; c.fillText('GO RAVENS!', w / 2, 190);
    c.font = '90px serif'; c.fillText('🐦‍⬛', 90, 170); c.fillText('🐦‍⬛', w - 90, 170);
  });
  const banner = mesh(new THREE.PlaneGeometry(2.6, 0.65), mat('#fff', .8, { map: bTex, side: THREE.DoubleSide }), false); banner.position.set(0, 2.55, z0 - 7); g.add(banner);
  // end wall with glowing doors
  const end = mesh(new THREE.PlaneGeometry(Wd, Ht), wallM, false); end.position.set(0, Ht / 2, z0 - L); g.add(end);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ color: '#fff6e0' })); door.position.set(0, 1.1, z0 - L + 0.01); g.add(door);
  const frame = mesh(new THREE.BoxGeometry(0.06, 2.2, 0.05), mat('#555')); frame.position.set(0, 1.1, z0 - L + 0.03); g.add(frame);

  // lights
  const lights = new THREE.Group();
  lights.add(new THREE.HemisphereLight('#fff8ee', '#6b6050', 1.1));
  const key = new THREE.DirectionalLight('#fff4e6', 2.2); key.position.set(1.2, 6, 4); key.target.position.set(0, 0, -1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 6, bottom: -6, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  lights.add(key, key.target);
  for (let z = z0 - 2; z > z0 - L; z -= 5) { const p = new THREE.PointLight('#fff2dc', 2.5, 6, 2); p.position.set(0, Ht - 0.3, z); lights.add(p); }
  g.add(lights);
  g.userData.key = key;
  return g;
}

// ======================= RAVEN'S BEDROOM =======================
export function makeBedroom() {
  const g = new THREE.Group();
  const Wd = 4.6, D = 4.6, Ht = 2.9;
  const wallTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#3a2848'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(20,10,30,.45)';
    for (const [x, y] of [[64, 64], [192, 192]]) { c.beginPath(); c.moveTo(x, y - 40); c.quadraticCurveTo(x + 30, y, x, y + 40); c.quadraticCurveTo(x - 30, y, x, y - 40); c.fill(); c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    // water stain
  }, [6, 4]);
  const wallM = mat('#ffffff', .95, { map: wallTex });
  const back = mesh(new THREE.PlaneGeometry(Wd, Ht), wallM, false); back.position.set(0, Ht / 2, -D / 2); g.add(back);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(D, Ht), wallM, false); w.rotation.y = -s * Math.PI / 2; w.position.set(s * Wd / 2, Ht / 2, 0); g.add(w); }
  const woodTex = canvasTex(512, 512, (c, w, h) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(25, 30%, ${18 + (i * 37 % 7)}%)`; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, i * 64, w, 3); }
    const R = rng(4); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(R() * w, R() * h, 40 + R() * 80, 2); }
  }, [3, 3]);
  const floor = mesh(new THREE.PlaneGeometry(Wd, D), mat('#fff', .6, { map: woodTex }), false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const ceil = mesh(new THREE.PlaneGeometry(Wd, D), mat('#1c1424', 1), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = Ht; g.add(ceil);
  // window with night sky + rain
  const winG = new THREE.Group(); winG.position.set(-1.1, 1.65, -D / 2 + 0.01); g.add(winG);
  const skyTex = canvasTex(256, 320, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1024'); gr.addColorStop(1, '#22305a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(220,230,255,.85)'; c.beginPath(); c.arc(180, 70, 26, 0, 7); c.fill();
    c.fillStyle = '#05070f'; for (let i = 0; i < 6; i++) c.fillRect(i * 45, 240 - (i * 53 % 70), 40, 100);
    c.fillStyle = '#ffd98a'; for (let i = 0; i < 9; i++) c.fillRect(10 + i * 27, 260 - (i * 31 % 40), 6, 8);
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), new THREE.MeshBasicMaterial({ map: skyTex })); winG.add(sky);
  const frameM = mat('#120c16', .6);
  [[0, 0.7, 1.24, 0.08], [0, -0.7, 1.24, 0.08], [-0.6, 0, 0.08, 1.48], [0.6, 0, 0.08, 1.48], [0, 0, 0.05, 1.4], [0, 0, 1.2, 0.05]].forEach(([x, y, w, h]) => { const b = mesh(new THREE.BoxGeometry(w, h, 0.08), frameM); b.position.set(x, y, 0.03); winG.add(b); });
  const sill = mesh(new THREE.BoxGeometry(1.4, 0.05, 0.25), frameM); sill.position.set(0, -0.75, 0.1); winG.add(sill);
  const rainGeo = new THREE.BoxGeometry(0.004, 0.09, 0.002), rainM = new THREE.MeshBasicMaterial({ color: '#9fb6e6', transparent: true, opacity: 0.7 });
  const rain = new THREE.InstancedMesh(rainGeo, rainM, 120); rain.position.z = 0.01; winG.add(rain);
  const flashM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }); const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), flashM); flash.position.z = 0.005; winG.add(flash);
  // curtain (torn)
  const curtM = mat('#140c18', .95, { side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.4, 1.7, 8, 12); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 30) * 0.03); cg.computeVertexNormals(); const c = mesh(cg, curtM); c.position.set(s * 0.72, 0, 0.08); winG.add(c); }
  // posters
  const poster = (draw, w, h, x, y, rot) => { const t = canvasTex(256, Math.round(256 * h / w), draw); const p = mesh(new THREE.PlaneGeometry(w, h), mat('#fff', .85, { map: t }), false); p.position.set(x, y, -D / 2 + 0.012); p.rotation.z = rot; g.add(p); };
  poster((c, w, h) => { c.fillStyle = '#0c0a0f'; c.fillRect(0, 0, w, h); c.fillStyle = '#8b1e2e'; c.font = '48px Goth, serif'; c.textAlign = 'center'; c.fillText('Void', w / 2, 70); c.fillText('Screamers', w / 2, 125); c.strokeStyle = '#5c4a66'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 220, 60, 0, 7); c.stroke(); c.fillStyle = '#5c4a66'; c.font = '20px Anton'; c.fillText('LIVE IN THE BASEMENT', w / 2, h - 30); }, 0.7, 0.95, 0.5, 1.75, 0.04);
  poster((c, w, h) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ddd'; c.font = '54px Goth, serif'; c.textAlign = 'center'; c.fillText('Nevermore', w / 2, h / 2 + 18); }, 0.8, 0.35, 1.45, 2.2, -0.06);
  poster((c, w, h) => { c.fillStyle = '#e8e2d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = '30px Marker, sans-serif'; c.textAlign = 'center'; c.fillText('me + damien', w / 2, 40); c.fillStyle = '#8b1e2e'; c.font = '160px sans-serif'; c.fillText('♥', w / 2, 210); c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.moveTo(70, 90); c.lineTo(190, 220); c.stroke(); }, 0.34, 0.4, 1.5, 1.45, 0.1);
  // bed (against back wall, right side)
  const bed = new THREE.Group(); bed.position.set(0.55, 0, -1.25); g.add(bed);
  const bf = mesh(new THREE.BoxGeometry(1.6, 0.35, 2.1), mat('#120c14', .6)); bf.position.y = 0.175; bed.add(bf);
  const hb = mesh(new THREE.BoxGeometry(1.6, 0.9, 0.08), mat('#120c14', .5)); hb.position.set(0, 0.6, -1.03); bed.add(hb);
  const mat1 = mesh(new THREE.BoxGeometry(1.5, 0.2, 2.0), mat('#5a5560', .9)); mat1.position.y = 0.45; bed.add(mat1);
  const blanketGeo = new THREE.PlaneGeometry(1.7, 1.6, 40, 40); { const p = blanketGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const edge = Math.max(Math.abs(x) - 0.7, 0) * 1.5; p.setZ(i, 0.06 * Math.sin(x * 9 + y * 4) + 0.05 * Math.cos(y * 11) - edge * 0.4 + 0.04 * Math.sin(x * 23)); } blanketGeo.computeVertexNormals(); }
  const blanket = mesh(blanketGeo, mat('#2a1a33', .95, { side: THREE.DoubleSide })); blanket.rotation.x = -Math.PI / 2; blanket.position.set(0, 0.6, -0.12); bed.add(blanket);
  const pillow = mesh(new THREE.SphereGeometry(0.3, 24, 16), mat('#8a8590', .95)); pillow.scale.set(1.3, 0.35, 0.7); pillow.position.set(-0.2, 0.62, -0.75); pillow.rotation.z = 0.2; bed.add(pillow);
  // clutter (grouped so a scene can clean it up)
  const clutter = new THREE.Group(); g.add(clutter);
  const R = rng(11);
  const canTex = canvasTex(128, 128, (c) => { c.fillStyle = '#111'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#7dff3b'; c.font = 'bold 40px Anton'; c.fillText('VOLT', 20, 80); c.fillRect(0, 100, 128, 6); });
  const canM = mat('#fff', .3, { map: canTex, metalness: .6 });
  for (let i = 0; i < 11; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16), canM); const lying = R() > .5;
    c.position.set(-1.9 + R() * 2.6, lying ? 0.033 : 0.06, 0.2 + R() * 1.9); if (lying) { c.rotation.z = Math.PI / 2; c.rotation.y = R() * 6; } clutter.add(c);
  }
  const pz = new THREE.Group(); pz.position.set(-1.3, 0.025, 1.1); pz.rotation.y = 0.4; clutter.add(pz);
  pz.add(mesh(new THREE.BoxGeometry(0.45, 0.04, 0.45), mat('#c9a46a', .9)));
  const lid = mesh(new THREE.BoxGeometry(0.45, 0.01, 0.45), mat('#c9a46a', .9)); lid.position.set(0, 0.2, -0.24); lid.rotation.x = -1.3; pz.add(lid);
  const crust = mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16, 2.4), mat('#b5772f', .8)); crust.rotation.x = -Math.PI / 2; crust.position.y = 0.03; pz.add(crust);
  const clothesCols = ['#1c1a20', '#2a1f2e', '#151418', '#3b1c22', '#222'];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.SphereGeometry(0.25, 20, 12); const p = cg.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setY(k, Math.max(y * 0.35, -0.02) + Math.sin(p.getX(k) * 25) * 0.015); p.setX(k, p.getX(k) * (1 + Math.sin(p.getZ(k) * 15) * 0.1)); }
    cg.computeVertexNormals();
    const pile = mesh(cg, mat(clothesCols[i % 5], .95)); pile.position.set(-1.8 + R() * 3.2, 0.02, -0.2 + R() * 2.2); pile.scale.set(1 + R(), 1, 1 + R()); if (Math.abs(pile.position.x - 0.55) < 0.9 && pile.position.z < 0) pile.position.x -= 1.5; clutter.add(pile);
  }
  // desk + lamp
  const desk = new THREE.Group(); desk.position.set(-1.75, 0, -0.6); g.add(desk);
  const top = mesh(new THREE.BoxGeometry(0.8, 0.05, 1.3), mat('#1a1218', .5)); top.position.y = 0.75; desk.add(top);
  for (const [x, z] of [[-0.35, -0.6], [0.35, -0.6], [-0.35, 0.6], [0.35, 0.6]]) { const l = mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), mat('#1a1218')); l.position.set(x, 0.375, z); desk.add(l); }
  const lampShade = mesh(new THREE.ConeGeometry(0.13, 0.17, 20, 1, true), mat('#3b0f1c', .6, { side: THREE.DoubleSide, emissive: '#ff9a4a', emissiveIntensity: 0.25 })); lampShade.position.set(0.1, 1.15, -0.35); desk.add(lampShade);
  const lampPole = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4), mat('#222')); lampPole.position.set(0.1, 0.97, -0.35); desk.add(lampPole);
  // candles (unlit, melted)
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.08 + i * 0.05, 12), mat('#e9e0d0', .8)); c.position.set(-0.1 + i * 0.08, 0.8 + (0.08 + i * 0.05) / 2, 0.3); desk.add(c); }
  // fairy lights along the top of the back wall
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.025, 10, 8);
  for (let i = 0; i < 22; i++) {
    const x = -Wd / 2 + 0.2 + i * (Wd - 0.4) / 21, y = 2.55 - Math.sin((i % 7) / 7 * Math.PI) * 0.15;
    const m = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: i % 4 === 1 ? '#333' : '#e9b8ff' })); m.position.set(x, y, -D / 2 + 0.05); g.add(m); bulbs.push(m);
  }
  // lights
  const lights = new THREE.Group();
  const hemi = new THREE.HemisphereLight('#7d6aac', '#1a1020', 0.9); lights.add(hemi);
  const moon = new THREE.DirectionalLight('#8fa8ff', 1.6); moon.position.set(-1.6, 3.2, -4); moon.target.position.set(0.5, 0.4, -0.5);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.02;
  lights.add(moon, moon.target);
  const fairy = new THREE.PointLight('#c77dff', 3, 5, 1.5); fairy.position.set(0, 2.4, -1.8); lights.add(fairy);
  const lamp = new THREE.PointLight('#ff9a4a', 2.2, 4, 2); lamp.position.set(-1.65, 1.1, -0.95); lights.add(lamp);
  const fill = new THREE.PointLight('#a08cff', 1.2, 6, 2); fill.position.set(1.2, 1.8, 1.8); lights.add(fill);
  g.add(lights);
  const m4 = new THREE.Matrix4();
  g.update = (t, flashAmt = 0, lightsOn = 0, fixed = 0) => {
    for (let i = 0; i < 120; i++) { const R2 = rng(i * 7 + 1); const x = R2() - 0.5, sp = 1.5 + R2(); const y = 0.75 - ((t * sp + R2() * 2) % 1.6); m4.makeTranslation(x * 1.1, y, 0); rain.setMatrixAt(i, m4); }
    rain.instanceMatrix.needsUpdate = true;
    flashM.opacity = flashAmt; moon.intensity = 1.6 + flashAmt * 8;
    bulbs.forEach((b, i) => { const dead = i % 4 === 1, flick = i === 9 ? (Math.sin(t * 23) > 0.2 ? 1 : 0.2) : 1; b.material.color.set(fixed ? ['#ffb8e8', '#e9b8ff', '#b8d8ff', '#ffe0a8'][i % 4] : dead ? '#333' : flick > .5 ? '#e9b8ff' : '#6a5070'); });
    fairy.intensity = 3 + lightsOn * 4 + fixed * 2;
  };
  g.userData.bed = bed; g.userData.clutter = clutter; g.userData.desk = desk; g.userData.window = winG.position.clone();
  return g;
}

// ======================= RAVEN'S BATHROOM (Day 2) =======================
// room: x -1.3..1.3, z -1.4..1.4, height 2.5. Tub along the back wall (x -1.3..0.4, z -1.4..-0.68).
// g.update(t, { open, water, waterColor, steam, doorShake, gurgle, webOn, knob }) ; g.userData has handy points.
export function makeBathroom() {
  const g = new THREE.Group();
  const Wd = 2.6, D = 2.8, Ht = 2.5, X0 = -1.3, X1 = 1.3, Z0 = -1.4, Z1 = 1.4;
  const tileTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#b9b6a6'; c.fillRect(0, 0, w, h);
    const R = rng(21), n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = `hsl(55, 10%, ${74 + R() * 8 - (j > 5 ? 8 : 0)}%)`; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    c.fillStyle = 'rgba(60,55,40,.55)'; for (let i = 0; i <= n; i++) { c.fillRect(i * s - 3, 0, 6, h); c.fillRect(0, i * s - 3, w, 6); }
    for (let i = 0; i < 70; i++) { const x = R() * w, y = h * (0.55 + R() * 0.45); c.fillStyle = `rgba(${R() > .5 ? '30,45,25' : '20,20,20'},${0.15 + R() * 0.35})`; c.beginPath(); c.arc(x, y, 2 + R() * 9, 0, 7); c.fill(); }
    for (let i = 0; i < 25; i++) { c.fillStyle = 'rgba(120,90,40,.12)'; c.fillRect(R() * w, R() * h * 0.6, 4 + R() * 6, 40 + R() * 120); }
  }, [3, 2.5]);
  const wallM = mat('#ffffff', .55, { map: tileTex });
  const wall = (w, h, x, y, z, ry) => { const m = mesh(new THREE.PlaneGeometry(w, h), wallM, false); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  wall(Wd, Ht, 0, Ht / 2, Z0, 0); wall(Wd, Ht, 0, Ht / 2, Z1, Math.PI);
  wall(D, Ht, X0, Ht / 2, 0, Math.PI / 2); wall(D, Ht, X1, Ht / 2, 0, -Math.PI / 2);
  const floorTex = canvasTex(256, 256, (c, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#1c1a1e' : '#cfcabb'; c.fillRect(i * s, j * s, s, s); } const R = rng(5); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(70,55,30,${R() * 0.25})`; c.beginPath(); c.arc(R() * w, R() * h, 3 + R() * 14, 0, 7); c.fill(); } }, [3, 3]);
  const floor = mesh(new THREE.PlaneGeometry(Wd, D), mat('#fff', .5, { map: floorTex }), false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const ceil = mesh(new THREE.PlaneGeometry(Wd, D), mat('#8c887c', 1), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = Ht; g.add(ceil);
  // tub
  const tubM = mat('#e3dccb', .35), tubIn = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8d0bb'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(90,60,25,.55)'; c.fillRect(0, 60, w, 14); c.fillStyle = 'rgba(90,60,25,.25)'; c.fillRect(0, 74, w, 40); const R = rng(8); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(40,30,20,${R() * .3})`; c.beginPath(); c.arc(R() * w, R() * h, 2 + R() * 6, 0, 7); c.fill(); } });
  const tubInM = mat('#fff', .4, { map: tubIn });
  const tx0 = X0, tx1 = 0.4, tz0 = Z0, tz1 = -0.68, th = 0.55, tw = 0.07;
  const box = (w, h, d, x, y, z, m) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(tx1 - tx0, 0.1, tz1 - tz0, (tx0 + tx1) / 2, 0.05, (tz0 + tz1) / 2, tubInM); // bottom
  box(tx1 - tx0, th, tw, (tx0 + tx1) / 2, th / 2, tz1 - tw / 2, tubM); // front
  box(tw, th, tz1 - tz0, tx1 - tw / 2, th / 2, (tz0 + tz1) / 2, tubM); // right end
  box(tx1 - tx0 + 0.02, 0.035, 0.1, (tx0 + tx1) / 2, th + 0.017, tz1 - 0.04, tubM); // rim
  const ring = box(tx1 - tx0 - 0.15, 0.03, 0.005, (tx0 + tx1) / 2 + 0.05, 0.24, tz1 - tw - 0.003, mat('#6b4a22', .9)); ring.castShadow = false; // ring of grime inside front wall
  // shower curtain (purple, bats) hanging from a rod
  const curtTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3a1d4f'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#16091f';
    const bat = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-20, -18, -46, -8); c.quadraticCurveTo(-34, -4, -36, 8); c.quadraticCurveTo(-24, 0, -16, 12); c.quadraticCurveTo(-8, 4, 0, 10); c.quadraticCurveTo(8, 4, 16, 12); c.quadraticCurveTo(24, 0, 36, 8); c.quadraticCurveTo(34, -4, 46, -8); c.quadraticCurveTo(20, -18, 0, 0); c.fill(); c.restore(); };
    const R = rng(3); for (let i = 0; i < 14; i++) bat(R() * w, R() * h, 0.6 + R() * 0.6);
    c.fillStyle = 'rgba(40,60,20,.35)'; c.fillRect(0, h - 70, w, 70);
  }, [2, 2]);
  const curtM = mat('#ffffff', .8, { map: curtTex, side: THREE.DoubleSide });
  const cw = tx1 - tx0, chh = 1.62;
  const curtGeo = new THREE.PlaneGeometry(cw, chh, 60, 6); curtGeo.translate(-cw / 2, -chh / 2, 0);
  const curtBase = curtGeo.attributes.position.array.slice();
  const curtain = mesh(curtGeo, curtM); curtain.position.set(tx1, 2.0, tz1 + 0.04); g.add(curtain);
  const rod = mesh(new THREE.CylinderGeometry(0.012, 0.012, cw + 0.05), mat('#9a9aa0', .3, { metalness: .8 })); rod.rotation.z = Math.PI / 2; rod.position.set((tx0 + tx1) / 2, 2.01, tz1 + 0.04); g.add(rod);
  // shower head, pipe, knob, cobweb
  const metalM = mat('#a9a69c', .35, { metalness: .8 }), rustM = mat('#7a5a3a', .7, { metalness: .3 });
  const pipe = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22), rustM); pipe.rotation.z = Math.PI / 2 - 0.4; pipe.position.set(X0 + 0.1, 1.9, -1.05); g.add(pipe);
  const head = mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.06, 20), metalM); head.position.set(X0 + 0.2, 1.86, -1.05); head.rotation.z = Math.PI / 2 + 0.75; g.add(head);
  const showerHead = new THREE.Vector3(X0 + 0.23, 1.84, -1.05);
  const knobG = new THREE.Group(); knobG.position.set(X0 + 0.01, 1.0, -1.05); g.add(knobG);
  const plate = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 24), metalM); plate.rotation.z = Math.PI / 2; knobG.add(plate);
  const knob = new THREE.Group(); knob.position.x = 0.03; knobG.add(knob);
  const kb = mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 16), metalM); kb.rotation.z = Math.PI / 2; knob.add(kb);
  const kh = mesh(new THREE.BoxGeometry(0.03, 0.12, 0.025), metalM); kh.position.x = 0.03; knob.add(kh);
  const kr = mesh(new THREE.SphereGeometry(0.012, 10, 8), mat('#d13a3a', .5)); kr.position.set(0.045, 0.05, 0); knob.add(kr);
  const webPts = []; const wc = new THREE.Vector3(X0 + 0.005, 2.1, -1.2);
  for (let i = 0; i < 9; i++) { const a = -0.2 - i * 0.17; webPts.push(wc, wc.clone().add(new THREE.Vector3(0.22 * Math.cos(a) * 0.6 + 0.0, 0.3 * Math.sin(a), 0.25 * Math.cos(a)))); }
  for (let r = 1; r <= 4; r++) for (let i = 0; i < 8; i++) { const f = r / 4.2; const a1 = webPts[i * 2 + 1], a2 = webPts[i * 2 + 3]; webPts.push(wc.clone().lerp(a1, f), wc.clone().lerp(a2, f)); }
  const web = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(webPts), new THREE.LineBasicMaterial({ color: '#e8e8e8', transparent: true, opacity: .55 })); g.add(web);
  // water streaks (instanced) + pool swirl at the drain
  const drain = new THREE.Vector3(-0.95, 0.103, -1.05);
  const wM = new THREE.MeshBasicMaterial({ color: '#7a5226', transparent: true, opacity: .7, depthWrite: false });
  const NW = 90, water = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0022, 0.11, 0.0022), wM, NW); water.frustumCulled = false; g.add(water);
  const swirlTex = canvasTex(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(255,255,255,${0.15 + (i % 3) * 0.12})`; c.lineWidth = 6; c.beginPath(); for (let a = 0; a < 5; a += 0.05) { const r = 8 + a * 22 + i * 3; c.lineTo(Math.cos(a + i * 0.7) * r, Math.sin(a + i * 0.7) * r); } c.stroke(); } });
  const poolM = new THREE.MeshStandardMaterial({ color: '#6b4a22', roughness: .1, metalness: .1, transparent: true, opacity: 0, map: swirlTex, depthWrite: false });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.34, 40), poolM); pool.rotation.x = -Math.PI / 2; pool.position.copy(drain).add(new THREE.Vector3(0.12, 0.002, 0)); g.add(pool);
  const grate = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.035, 24), mat('#8a877d', .3, { metalness: .9 })); grate.rotation.x = -Math.PI / 2; grate.position.copy(drain).add(new THREE.Vector3(0, 0.004, 0)); g.add(grate);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), new THREE.MeshBasicMaterial({ color: '#050403' })); hole.rotation.x = -Math.PI / 2; hole.position.copy(drain).add(new THREE.Vector3(0, 0.0035, 0)); g.add(hole);
  const bubbles = []; for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.006 + (i % 3) * 0.004, 12, 8), new THREE.MeshStandardMaterial({ color: '#3a2a15', roughness: .1, transparent: true, opacity: .8 })); g.add(b); bubbles.push(b); }
  // steam puffs
  const puffTex = canvasTex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const puffs = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false, color: '#e8e4ee' })); g.add(s); puffs.push(s); }
  // toilet (back right corner)
  const porc = mat('#e6dfcc', .3);
  const toilet = new THREE.Group(); toilet.position.set(0.92, 0, -1.08); g.add(toilet);
  const bowl = mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 24), porc); bowl.position.y = 0.21; bowl.scale.z = 1.25; toilet.add(bowl);
  const seat = mesh(new THREE.TorusGeometry(0.17, 0.03, 10, 28), mat('#2a1d33', .5)); seat.rotation.x = Math.PI / 2; seat.scale.y = 1.25; seat.position.y = 0.43; toilet.add(seat);
  const tank = mesh(new THREE.BoxGeometry(0.42, 0.38, 0.18), porc); tank.position.set(0, 0.62, -0.22); toilet.add(tank);
  const tp = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), mat('#f2f0ea', .9)); tp.rotation.z = Math.PI / 2; tp.position.set(-0.32, 0.55, -0.05); toilet.add(tp);
  // sink + mirror (right wall)
  const sink = new THREE.Group(); sink.position.set(X1, 0, -0.15); g.add(sink);
  const ped = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.78, 20), porc); ped.position.set(-0.2, 0.39, 0); sink.add(ped);
  const basin = mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.14, 28, 1, false), porc); basin.position.set(-0.24, 0.84, 0); basin.scale.x = 0.8; sink.add(basin);
  const mirTex = canvasTex(256, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8d9aa6'); gr.addColorStop(1, '#4b5662'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, 20); c.lineTo(90, 120); c.lineTo(70, 200); c.moveTo(90, 120); c.lineTo(160, 150); c.stroke(); c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 30; i++) c.fillRect(i * 9, 0, 3, h); c.fillStyle = '#ff7aa8'; c.font = '34px Marker, sans-serif'; c.fillText('day 12', 120, 280); });
  const mirror = mesh(new THREE.PlaneGeometry(0.55, 0.7), mat('#fff', .15, { map: mirTex, metalness: .4 }), false); mirror.rotation.y = -Math.PI / 2; mirror.position.set(X1 - 0.01, 1.55, -0.15); g.add(mirror);
  const mirFrame = mesh(new THREE.BoxGeometry(0.02, 0.76, 0.61), mat('#1a1218', .5)); mirFrame.position.set(X1 - 0.005, 1.55, -0.15); g.add(mirFrame);
  // door (right wall, near front) with KEEP OUT sign
  const doorPivot = new THREE.Group(); doorPivot.position.set(X1 - 0.03, 0, 1.3); g.add(doorPivot);
  const door = mesh(new THREE.BoxGeometry(0.05, 2.05, 0.82), mat('#3b2a1f', .7)); door.position.set(0, 1.025, -0.41); doorPivot.add(door);
  const knobD = mesh(new THREE.SphereGeometry(0.03, 12, 8), metalM); knobD.position.set(-0.04, 1.0, -0.72); doorPivot.add(knobD);
  const signTex = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b5c'; c.font = '54px Anton'; c.textAlign = 'center'; c.fillText('KEEP OUT', w / 2, 75); c.fillStyle = '#c77dff'; c.font = '34px Marker, sans-serif'; c.fillText('this means u mom', w / 2, 128); });
  const sign = mesh(new THREE.PlaneGeometry(0.42, 0.26), mat('#fff', .9, { map: signTex }), false); sign.rotation.y = -Math.PI / 2; sign.rotation.z = 0.05; sign.position.set(-0.03, 1.55, -0.41); doorPivot.add(sign);
  // small high window over the tub (escape route for flies)
  const winG = new THREE.Group(); winG.position.set(-0.45, 2.25, Z0 + 0.005); g.add(winG);
  const nightTex = canvasTex(128, 80, (c, w, h) => { c.fillStyle = '#0d1530'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfd8ff'; c.beginPath(); c.arc(95, 25, 10, 0, 7); c.fill(); });
  winG.add(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ map: nightTex })));
  const wf = mat('#d8d2c0', .6);
  [[0, 0.15, 0.52, 0.03], [0, -0.15, 0.52, 0.03], [-0.25, 0, 0.03, 0.3], [0.25, 0, 0.03, 0.3]].forEach(([x, y, w, h]) => { const b = mesh(new THREE.BoxGeometry(w, h, 0.05), wf); b.position.set(x, y, 0.02); winG.add(b); });
  const ledge = mesh(new THREE.BoxGeometry(0.56, 0.025, 0.09), wf); ledge.position.set(0, -0.155, 0.045); winG.add(ledge);
  const ledgeTop = new THREE.Vector3(-0.45, 2.25 - 0.155 + 0.0125, Z0 + 0.06);
  // bath mat + towel
  const bm = mesh(new THREE.BoxGeometry(0.7, 0.015, 0.45), mat('#4a2a5c', 1)); bm.position.set(-0.35, 0.008, -0.35); g.add(bm);
  const towel = mesh(new THREE.BoxGeometry(0.04, 0.6, 0.4), mat('#1a1a1a', 1)); towel.position.set(X1 - 0.03, 1.15, 0.45); g.add(towel);
  const bar = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5), metalM); bar.rotation.x = Math.PI / 2; bar.position.set(X1 - 0.04, 1.45, 0.45); g.add(bar);
  // lights: bare bulb + cool fill
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3c4' })); bulb.position.set(0.1, 2.38, -0.1); g.add(bulb);
  const cordM = mat('#111'); const cord = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1), cordM); cord.position.set(0.1, 2.45, -0.1); g.add(cord);
  const lights = new THREE.Group(); g.add(lights);
  lights.add(new THREE.HemisphereLight('#c9c3b0', '#3a3428', 0.8));
  const spot = new THREE.SpotLight('#ffe7b0', 14, 7, 1.25, 0.7, 1.6); spot.position.set(0.1, 2.36, -0.1); spot.target.position.set(-0.2, 0, -0.4);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.02; lights.add(spot, spot.target);
  const fill = new THREE.PointLight('#9fb0ff', 1.2, 5, 2); fill.position.set(0.8, 1.6, 1.2); lights.add(fill);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pv = new THREE.Vector3();
  const R0 = rng(77), drops = Array.from({ length: NW }, () => [R0(), R0(), R0(), R0()]);
  g.update = (t, s = {}) => {
    s = Object.assign({ open: 1, water: 0, waterColor: '#7a5226', steam: 0, doorShake: 0, gurgle: 0, webOn: 1, knob: 0, bulbFlicker: 0, bubbleColor: '#3a2a15' }, s);
    bubbles.forEach(b => b.material.color.set(s.bubbleColor));
    // curtain bunch: geometry anchored at its right edge
    const p = curtGeo.attributes.position, sx = 1 - 0.82 * s.open;
    for (let i = 0; i < p.count; i++) { const x = curtBase[i * 3], y = curtBase[i * 3 + 1]; const wav = Math.sin(x * (16 + 30 * s.open)) * (0.03 + 0.05 * s.open) + Math.sin(x * 5 + t * 1.3) * 0.01 * s.water; p.setXYZ(i, x * sx, y, wav + (y < -1.3 ? 0 : 0)); }
    p.needsUpdate = true; curtGeo.computeVertexNormals();
    knob.rotation.x = -s.knob * 1.6;
    web.visible = s.webOn > 0.5;
    // water
    wM.color.set(s.waterColor); poolM.color.set(s.waterColor);
    const fall = showerHead.y - 0.1;
    drops.forEach(([a, b, c, d], i) => {
      if (s.water <= 0) { m4.makeScale(0, 0, 0); water.setMatrixAt(i, m4); return; }
      const ph = (t * (2.2 + c) + d) % 1; // 0 at head -> 1 at floor
      const ang = a * Math.PI * 2, spread = 0.02 + ph * (0.12 + b * 0.08);
      pv.set(showerHead.x + ph * 0.32 + Math.cos(ang) * spread * 0.5, showerHead.y - ph * fall, showerHead.z + Math.sin(ang) * spread);
      m4.compose(pv, q, sc.set(1, 1, 1)); water.setMatrixAt(i, m4);
    });
    water.instanceMatrix.needsUpdate = true; wM.opacity = 0.65 * Math.min(1, s.water);
    poolM.opacity = 0.85 * Math.min(1, s.water * 1.5); swirlTex.rotation = -t * 3; swirlTex.center.set(0.5, 0.5);
    bubbles.forEach((b, i) => { const c = (t * (1.3 + i * 0.17) + i * 0.31) % 1; b.visible = s.gurgle > 0.05; b.position.set(drain.x + Math.cos(i * 2.4) * 0.06 * c, drain.y + 0.01 + c * 0.05 * s.gurgle, drain.z + Math.sin(i * 2.4) * 0.06 * c); b.scale.setScalar((0.5 + Math.sin(c * Math.PI)) * s.gurgle); });
    puffs.forEach((sp, i) => { const c = (t * 0.07 + i / puffs.length) % 1; const a = i * 2.39; sp.position.set(-0.45 + Math.cos(a) * (0.5 + c * 0.6), 0.5 + c * 2.0, -1.0 + Math.sin(a) * 0.3 + c * 0.9); sp.scale.setScalar(0.5 + c * 1.1); sp.material.opacity = Math.sin(c * Math.PI) * 0.4 * s.steam; });
    doorPivot.rotation.y = s.doorShake * 0.02 * Math.sin(t * 70); door.position.x = s.doorShake * 0.006 * Math.sin(t * 53);
    spot.intensity = 14 * (1 - s.bulbFlicker * (Math.sin(t * 37) > 0.3 ? 0.6 : 0));
  };
  Object.assign(g.userData, { showerHead, knobPos: knobG.position.clone(), drain, ledgeTop, window: winG.position.clone(), curtainEdge: new THREE.Vector3(tx1, 1.2, tz1 + 0.04), door: new THREE.Vector3(X1 - 0.03, 1.2, 0.89) });
  return g;
}

// ======================= NIGHT STREET (Day 4) =======================
// Street runs along x. Road z -3.5..3.5 (surface y -0.12), sidewalks |z| 3.5..5.5 at y 0, lawns beyond.
// North side (z<0): Raven's house at x=-6 (front face z=-8.5), more houses, the Moonlight Spa at x=30 (front z=-7.2).
export function makeStreet() {
  const g = new THREE.Group();
  const R = rng(91);
  // sky dome with stars + moon
  const skyTex = canvasTex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.55, '#0b1230'); gr.addColorStop(1, '#2a2346'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const Rs = rng(5); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + Rs() * 0.8})`; c.fillRect(Rs() * w, Rs() * h * 0.6, Rs() > .9 ? 2 : 1, Rs() > .9 ? 2 : 1); } });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })); sky.position.x = 15; g.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: '#f1f0ff', fog: false })); moon.position.set(40, 45, -100); moon.lookAt(15, 1, 0); g.add(moon);
  // ground
  const grassTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#18251a'; c.fillRect(0, 0, w, h); const Rg = rng(3); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Rg() > .5 ? '40,70,40' : '10,20,12'},.5)`; c.fillRect(Rg() * w, Rg() * h, 1, 3); } }, [40, 12]);
  const ground = mesh(new THREE.PlaneGeometry(160, 60), mat('#fff', 1, { map: grassTex }), false); ground.rotation.x = -Math.PI / 2; ground.position.set(15, -0.005, 0); g.add(ground);
  const roadTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#26262a'; c.fillRect(0, 0, w, h); const Rr = rng(8); for (let i = 0; i < 4000; i++) { const v = 25 + Rr() * 40; c.fillStyle = `rgb(${v},${v},${v + 3})`; c.fillRect(Rr() * w, Rr() * h, 2, 2); } c.fillStyle = '#c9a23a'; for (let x = 0; x < w; x += 128) c.fillRect(x, h / 2 - 4, 70, 8); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(120, 40, 160, 6); }, [20, 1]);
  const road = mesh(new THREE.PlaneGeometry(160, 7), mat('#fff', .85, { map: roadTex }), false); road.rotation.x = -Math.PI / 2; road.position.set(15, -0.12, 0); g.add(road);
  const walkTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#77736d'; c.fillRect(0, 0, w, h); const Rw = rng(4); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${Rw() > .5 ? 255 : 0},${Rw() > .5 ? 255 : 0},${Rw() > .5 ? 255 : 0},.05)`; c.fillRect(Rw() * w, Rw() * h, 2, 2); } c.fillStyle = 'rgba(30,30,30,.6)'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h); }, [80, 1]);
  for (const s of [-1, 1]) {
    const sw = mesh(new THREE.BoxGeometry(160, 0.12, 2), mat('#fff', .9, { map: walkTex })); sw.position.set(15, -0.06, s * 4.5); g.add(sw);
    const curb = mesh(new THREE.BoxGeometry(160, 0.14, 0.15), mat('#8d8a84', .8)); curb.position.set(15, -0.06, s * 3.5); g.add(curb);
  }
  // houses
  const houseCols = ['#4a4f63', '#5b4a44', '#3f5a52', '#6a6070', '#54524c', '#3b3f55'];
  const winLit = new THREE.MeshBasicMaterial({ color: '#ffc979' }), winDark = new THREE.MeshStandardMaterial({ color: '#141a2c', roughness: .2, metalness: .3 }), winPurple = new THREE.MeshBasicMaterial({ color: '#b07dff' });
  const trimM = mat('#d8d4cc', .7), roofM = mat('#25252c', .8), doorM = mat('#3a2418', .6);
  const houses = {};
  function house(x, side, col, opts = {}) {
    const h = new THREE.Group(); const zf = side * 8.5; h.position.set(x, 0, zf); if (side > 0) h.rotation.y = Math.PI; g.add(h); // local: front face at z=0, body toward -z
    const Wd = opts.w || 7, Dp = 6, Ht = 3.0;
    const body = mesh(new THREE.BoxGeometry(Wd, Ht, Dp), mat(col, .85)); body.position.set(0, Ht / 2, -Dp / 2); h.add(body);
    const shape = new THREE.Shape(); shape.moveTo(-Dp / 2 - 0.3, 0); shape.lineTo(Dp / 2 + 0.3, 0); shape.lineTo(0, 2.0); shape.closePath();
    const roof = mesh(new THREE.ExtrudeGeometry(shape, { depth: Wd + 0.5, bevelEnabled: false }), roofM); roof.rotation.y = Math.PI / 2; roof.position.set(-Wd / 2 - 0.25, Ht, -Dp / 2); h.add(roof);
    const door = new THREE.Group(); door.position.set(opts.doorX ?? 0, 0, 0.02); h.add(door);
    const dPivot = new THREE.Group(); dPivot.position.x = -0.45; door.add(dPivot);
    const dm = mesh(new THREE.BoxGeometry(0.9, 2.1, 0.06), opts.doorM || doorM); dm.position.set(0.45, 1.05, 0); dPivot.add(dm);
    const dk = mesh(new THREE.SphereGeometry(0.035, 10, 8), mat('#c9b27a', .3, { metalness: .8 })); dk.position.set(0.8, 1.0, 0.05); dPivot.add(dk);
    const frame = mesh(new THREE.BoxGeometry(1.1, 2.25, 0.04), trimM); frame.position.set(0, 1.1, -0.01); door.add(frame);
    const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: opts.porch === false ? '#333' : '#ffd88a' })); porchBulb.position.set(0.75, 2.2, 0.08); door.add(porchBulb);
    const step = mesh(new THREE.BoxGeometry(1.6, 0.15, 0.8), mat('#6d6a66', .9)); step.position.set(opts.doorX ?? 0, 0.075, 0.4); h.add(step);
    (opts.windows || [[-2.2, 1.6, 'lit'], [2.2, 1.6, 'dark']]).forEach(([wx, wy, kind]) => {
      const wg = mesh(new THREE.PlaneGeometry(1.1, 1.0), kind === 'lit' ? winLit : kind === 'purple' ? winPurple : winDark, false); wg.position.set(wx, wy, 0.015); h.add(wg);
      const fr = mesh(new THREE.BoxGeometry(1.25, 1.15, 0.05), trimM); fr.position.set(wx, wy, 0.0); h.add(fr);
      const mull = mesh(new THREE.BoxGeometry(0.04, 1.0, 0.06), trimM); mull.position.set(wx, wy, 0.02); h.add(mull);
    });
    // path to the sidewalk
    const path = mesh(new THREE.BoxGeometry(1.1, 0.02, 3.0), mat('#6b6762', .9), false); path.position.set(opts.doorX ?? 0, 0.005, 1.5); h.add(path);
    // bushes + tree
    for (const bx of [-1.6, 1.6]) { const b = mesh(new THREE.SphereGeometry(0.45, 14, 10), mat('#1d3320', .9)); b.scale.y = 0.75; b.position.set((opts.doorX ?? 0) + bx, 0.3, 0.6); h.add(b); }
    if (opts.tree !== false) { const tr = new THREE.Group(); tr.position.set(Wd / 2 + 1.2, 0, 1.5); h.add(tr); const trunk = mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 10), mat('#3a2a1e', .9)); trunk.position.y = 0.8; tr.add(trunk); const crown = mesh(new THREE.ConeGeometry(1.1, 2.8, 14), mat('#16281a', .9)); crown.position.y = 2.8; tr.add(crown); }
    if (opts.fence) { for (let i = 0; i < 14; i++) { const p = mesh(new THREE.BoxGeometry(0.08, 0.9, 0.05), mat('#cfc9bd', .8)); p.position.set(-3.4 + i * 0.5, 0.45, 2.9); h.add(p); } const rail = mesh(new THREE.BoxGeometry(6.6, 0.06, 0.04), mat('#cfc9bd', .8)); rail.position.set(-0.15, 0.7, 2.88); h.add(rail); }
    const mb = new THREE.Group(); mb.position.set((opts.doorX ?? 0) + 1.1, 0, 3.0); h.add(mb); const mp = mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), mat('#333')); mp.position.y = 0.5; mb.add(mp); const mbox = mesh(new THREE.BoxGeometry(0.22, 0.22, 0.42), mat(opts.mail || '#222', .5)); mbox.position.y = 1.08; mb.add(mbox);
    return { group: h, door: dPivot };
  }
  houses.raven = house(-6, -1, '#2f2a3a', { windows: [[-2.2, 1.6, 'dark'], [2.2, 1.6, 'purple']], mail: '#5c2a6b', porch: false, doorM: mat('#1a1420', .5) });
  house(6, -1, houseCols[1], { fence: true, windows: [[-2.2, 1.6, 'dark'], [2.2, 1.6, 'lit']] });
  house(18, -1, houseCols[2], { windows: [[-2.2, 1.6, 'lit'], [2.2, 1.6, 'dark']] });
  house(42, -1, houseCols[3]);
  house(-18, -1, houseCols[4]);
  [-10, 2, 14, 26, 38].forEach((x, i) => house(x, 1, houseCols[(i + 2) % 6], { windows: [[-2.2, 1.6, i % 2 ? 'lit' : 'dark'], [2.2, 1.6, i % 3 ? 'dark' : 'lit']] }));
  // the Moonlight Spa (commercial, flat roof)
  const spa = new THREE.Group(); spa.position.set(30, 0, -7.2); g.add(spa);
  const sb = mesh(new THREE.BoxGeometry(8, 3.6, 6), mat('#2c2638', .8)); sb.position.set(0, 1.8, -3); spa.add(sb);
  const glow = new THREE.MeshBasicMaterial({ color: '#e7c9ff' });
  for (const wx of [-2.4, 2.4]) { const w = mesh(new THREE.PlaneGeometry(2.6, 1.8), glow, false); w.position.set(wx, 1.35, 0.02); spa.add(w); const f = mesh(new THREE.BoxGeometry(2.8, 2.0, 0.06), mat('#111', .4)); f.position.set(wx, 1.35, 0.0); spa.add(f); }
  const sdoor = mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: '#cfa8f5' }), false); sdoor.position.set(0, 1.1, 0.02); spa.add(sdoor);
  const sdf = mesh(new THREE.BoxGeometry(1.35, 2.3, 0.06), mat('#111', .4)); sdf.position.set(0, 1.15, 0.0); spa.add(sdf);
  const neonTex = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#120a1c'; c.fillRect(0, 0, w, h); c.shadowColor = '#ff7ad9'; c.shadowBlur = 30; c.strokeStyle = '#ffb3ec'; c.lineWidth = 8; c.beginPath(); c.arc(130, 128, 70, 0.6, Math.PI * 2 - 0.6); c.stroke(); c.fillStyle = '#ffd6f5'; c.font = '120px Goth, serif'; c.fillText('Moonlight Spa', 230, 170); });
  const neonM = new THREE.MeshBasicMaterial({ map: neonTex }); const neon = mesh(new THREE.PlaneGeometry(6, 1.5), neonM, false); neon.position.set(0, 3.05, 0.05); spa.add(neon);
  const openTex = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#05050a'; c.fillRect(0, 0, w, h); c.shadowColor = '#5cf2ff'; c.shadowBlur = 18; c.fillStyle = '#9ff8ff'; c.font = '58px Anton'; c.textAlign = 'center'; c.fillText('OPEN 24/7', w / 2, 68); });
  const openSign = mesh(new THREE.PlaneGeometry(1.1, 0.42), new THREE.MeshBasicMaterial({ map: openTex }), false); openSign.position.set(2.4, 1.6, 0.04); spa.add(openSign);
  const spaLight = new THREE.PointLight('#ff9ce6', 6, 9, 1.6); spaLight.position.set(0, 2.6, 1.6); spa.add(spaLight);
  // streetlights (north side) with real spotlights
  const lights = new THREE.Group(); g.add(lights);
  const poleM = mat('#2b2b30', .5, { metalness: .6 });
  [-12, 0, 12, 24, 36].forEach((x) => {
    const sl = new THREE.Group(); sl.position.set(x, 0, -5.25); g.add(sl);
    const pole = mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 10), poleM); pole.position.y = 2.5; sl.add(pole);
    const arm = mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), poleM); arm.position.set(0, 4.95, 0.75); sl.add(arm);
    const head = mesh(new THREE.BoxGeometry(0.4, 0.12, 0.6), poleM); head.position.set(0, 4.88, 1.45); sl.add(head);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.45), new THREE.MeshBasicMaterial({ color: '#ffe2a8' })); bulb.position.set(0, 4.81, 1.45); sl.add(bulb);
    const sp = new THREE.SpotLight('#ffd9a0', 40, 14, 0.85, 0.6, 1.4); sp.position.set(x, 4.75, -3.8); sp.target.position.set(x, 0, -4.6); lights.add(sp, sp.target);
  });
  // parked cars (south curb)
  function car(x, col, flip) {
    const c = new THREE.Group(); c.position.set(x, -0.12, 2.5); if (flip) c.rotation.y = Math.PI; g.add(c);
    const bm = mat(col, .35, { metalness: .5 });
    const b = mesh(new THREE.BoxGeometry(4.2, 0.7, 1.8), bm); b.position.y = 0.6; c.add(b);
    const cab = mesh(new THREE.BoxGeometry(2.3, 0.6, 1.65), bm); cab.position.set(-0.2, 1.22, 0); c.add(cab);
    const glass = mesh(new THREE.BoxGeometry(2.32, 0.42, 1.67), mat('#0b0f18', .1, { metalness: .6 })); glass.position.set(-0.2, 1.25, 0); c.add(glass);
    for (const [wx, wz] of [[-1.35, 0.85], [1.35, 0.85], [-1.35, -0.85], [1.35, -0.85]]) { const w = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 18), mat('#111', .7)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.34, wz); c.add(w); }
    for (const s of [-1, 1]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: '#5a0d0d' })); tl.position.set(-2.11, 0.7, s * 0.65); c.add(tl); }
  }
  car(4, '#6b1d24', false); car(19, '#2b3a55', true); car(33, '#c9c4b8', false);
  // moonlight + ambient
  const hemi = new THREE.HemisphereLight('#4a5aa8', '#141826', 1.7); lights.add(hemi);
  const moonL = new THREE.DirectionalLight('#a8b8ff', 1.7); moonL.position.set(20, 30, 20); moonL.target.position.set(0, 0, -4);
  moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 80 }); moonL.shadow.bias = -0.0006; moonL.shadow.normalBias = 0.03;
  lights.add(moonL, moonL.target);
  g.update = (t, focusX) => { // keep the moon shadow box around the action; flicker the neon a little
    moonL.position.set(focusX + 20, 30, 20); moonL.target.position.set(focusX, 0, -4);
    neonM.color.setScalar(Math.sin(t * 37) > 0.93 ? 0.5 : 1);
  };
  g.userData = { ravenDoor: houses.raven.door, spaDoor: new THREE.Vector3(30, 0, -7.2) };
  return g;
}

// ======================= MOONLIGHT SPA INTERIOR (Day 4) =======================
// room x -3..3, z -3..3, height 2.8. Counter at z 0.9 (Milo behind at z 0.3). Facial chair at (1.5, -1.3), facing +z. Round mirror on the left wall at z -0.8.
export function makeSpa() {
  const g = new THREE.Group();
  const Wd = 6, D = 6, Ht = 2.8;
  const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9c8ea'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(128, 128, 20 + i * 20, 0, 7); c.stroke(); } }, [4, 2]);
  const wallM = mat('#fff', .9, { map: wallTex });
  const wall = (w, h, x, y, z, ry) => { const m = mesh(new THREE.PlaneGeometry(w, h), wallM, false); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  wall(Wd, Ht, 0, Ht / 2, -D / 2, 0); wall(Wd, Ht, 0, Ht / 2, D / 2, Math.PI); wall(D, Ht, -Wd / 2, Ht / 2, 0, Math.PI / 2); wall(D, Ht, Wd / 2, Ht / 2, 0, -Math.PI / 2);
  const woodTex = canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(30, 25%, ${62 + (i * 37 % 7)}%)`; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, i * 64, w, 2); } }, [3, 3]);
  const floor = mesh(new THREE.PlaneGeometry(Wd, D), mat('#fff', .5, { map: woodTex }), false); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const ceil = mesh(new THREE.PlaneGeometry(Wd, D), mat('#f3eef7', 1), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = Ht; g.add(ceil);
  const rug = mesh(new THREE.CircleGeometry(1.3, 40), mat('#f4eef8', 1), false); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.006, -0.6); g.add(rug);
  // reception counter
  const counter = new THREE.Group(); counter.position.set(0, 0, 0.9); g.add(counter);
  const cb = mesh(new THREE.BoxGeometry(2.2, 1.0, 0.5), mat('#3b2c4a', .5)); cb.position.y = 0.5; counter.add(cb);
  const ct = mesh(new THREE.BoxGeometry(2.35, 0.06, 0.62), mat('#f3f0f2', .2)); ct.position.y = 1.03; counter.add(ct);
  const logoTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#3b2c4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2d7ff'; c.font = '64px Goth, serif'; c.textAlign = 'center'; c.fillText('Moonlight Spa', w / 2, 84); });
  const logo = mesh(new THREE.PlaneGeometry(1.6, 0.4), mat('#fff', .6, { map: logoTex }), false); logo.position.set(0, 0.6, 0.255); counter.add(logo);
  const bell = mesh(new THREE.SphereGeometry(0.04, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9b85a', .2, { metalness: .9 })); bell.position.set(0.7, 1.06, 0.1); counter.add(bell);
  for (let i = 0; i < 3; i++) { const cd = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.07 + i * 0.03, 12), mat('#f2e6d0', .8)); cd.position.set(-0.85 + i * 0.09, 1.06 + (0.07 + i * 0.03) / 2, 0.05); counter.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcf6a' })); fl.scale.y = 1.8; fl.position.set(-0.85 + i * 0.09, 1.06 + 0.07 + i * 0.03 + 0.02, 0.05); counter.add(fl); }
  // facial chair (recliner) at (1.5, -1.3)
  const chair = new THREE.Group(); chair.position.set(1.5, 0, -1.3); g.add(chair);
  const cushM = mat('#f7f2ec', .9), baseM = mat('#cbbad9', .5);
  const base = mesh(new THREE.BoxGeometry(0.75, 0.3, 0.8), baseM); base.position.set(0, 0.15, 0.05); chair.add(base);
  const seat = mesh(new THREE.BoxGeometry(0.78, 0.18, 0.7), cushM); seat.position.set(0, 0.39, 0.08); chair.add(seat);
  const back = new THREE.Group(); back.position.set(0, 0.45, -0.18); back.rotation.x = -0.5; chair.add(back);
  const bp = mesh(new THREE.BoxGeometry(0.72, 0.95, 0.14), cushM); bp.position.set(0, 0.5, -0.12); back.add(bp);
  const hr = mesh(new THREE.BoxGeometry(0.4, 0.22, 0.12), cushM); hr.position.set(0, 1.08, -0.1); back.add(hr);
  for (const s of [-1, 1]) { const arm = mesh(new THREE.BoxGeometry(0.1, 0.16, 0.7), baseM); arm.position.set(s * 0.44, 0.58, 0.05); chair.add(arm); }
  // steamer next to the chair
  const steamer = new THREE.Group(); steamer.position.set(2.15, 0, -0.75); g.add(steamer);
  const sp1 = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 10), mat('#ddd', .3, { metalness: .6 })); sp1.position.y = 0.65; steamer.add(sp1);
  const sh = mesh(new THREE.SphereGeometry(0.12, 16, 12), mat('#f4f4f4', .3)); sh.position.y = 1.35; steamer.add(sh);
  const noz = mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.25, 10), mat('#f4f4f4', .3)); noz.rotation.z = Math.PI / 2 + 0.4; noz.rotation.y = 0.9; noz.position.set(-0.13, 1.3, -0.1); steamer.add(noz);
  const sbase = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), mat('#ddd', .3)); sbase.position.y = 0.025; steamer.add(sbase);
  // round mirror on the left wall
  const mirTex = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d9e4f0'); gr.addColorStop(1, '#8e9bb0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(40, 0, 20, h); c.fillRect(75, 0, 8, h); });
  const mir = mesh(new THREE.CircleGeometry(0.55, 40), mat('#fff', .1, { map: mirTex, metalness: .3 }), false); mir.rotation.y = Math.PI / 2; mir.position.set(-2.985, 1.55, -0.8); g.add(mir);
  const mf = mesh(new THREE.TorusGeometry(0.57, 0.035, 10, 40), mat('#d9b85a', .25, { metalness: .9 })); mf.rotation.y = Math.PI / 2; mf.position.set(-2.98, 1.55, -0.8); g.add(mf);
  // shelves with bottles + plants
  const shelf = new THREE.Group(); shelf.position.set(-0.4, 0, -2.95); g.add(shelf);
  for (let k = 0; k < 2; k++) { const sb = mesh(new THREE.BoxGeometry(1.8, 0.04, 0.25), mat('#f3f0f2', .4)); sb.position.set(0, 1.2 + k * 0.45, 0.13); shelf.add(sb); const cols = ['#ffb3d1', '#b3e6d1', '#f7e3b0', '#c9b3ff', '#ffffff']; for (let i = 0; i < 7; i++) { const b = mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.16 + (i % 3) * 0.04, 12), mat(cols[(i + k) % 5], .3)); b.position.set(-0.75 + i * 0.25, 1.22 + k * 0.45 + 0.09, 0.13); shelf.add(b); } }
  const plant = (x, z, s = 1) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); g.add(p); const pot = mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.45, 16), mat('#f2efe8', .6)); pot.position.y = 0.22; p.add(pot); for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(0.16, 10, 8), mat('#3f7a4c', .7)); l.scale.set(0.5, 1.4, 0.25); const a = i * 0.7; l.position.set(Math.cos(a) * 0.12, 0.7 + (i % 3) * 0.12, Math.sin(a) * 0.12); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); p.add(l); } };
  plant(-2.6, -2.6, 1.2); plant(2.6, 2.5); plant(-2.6, 2.4);
  // neon "breathe" sign on the back wall
  const brTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.shadowColor = '#ff8fe0'; c.shadowBlur = 20; c.fillStyle = '#ffd1f2'; c.font = '86px Marker, sans-serif'; c.textAlign = 'center'; c.fillText('breathe ✨', w / 2, 92); });
  const br = mesh(new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshBasicMaterial({ map: brTex, transparent: true }), false); br.position.set(1.4, 2.15, -2.97); g.add(br);
  // steam puffs from the steamer
  const puffTex = canvasTex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false })); g.add(s); puffs.push(s); }
  // lights
  const lights = new THREE.Group(); g.add(lights);
  lights.add(new THREE.HemisphereLight('#fff1fb', '#6a5a7a', 1.1));
  for (const [x, z] of [[0, 0.6], [1.5, -1.0], [-1.5, -0.8]]) { const pl = new THREE.PointLight('#ffe1c4', 3.2, 6, 1.5); pl.position.set(x, 2.5, z); lights.add(pl); const shade = mesh(new THREE.ConeGeometry(0.2, 0.22, 20, 1, true), mat('#f2d7ff', .5, { side: THREE.DoubleSide, emissive: '#ffd9b0', emissiveIntensity: .6 })); shade.position.set(x, 2.55, z); g.add(shade); const cord = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.25), mat('#333')); cord.position.set(x, 2.7, z); g.add(cord); }
  const key = new THREE.SpotLight('#fff2e6', 7, 8, 0.7, 0.5, 1.4); key.position.set(0.8, 2.7, 1.2); key.target.position.set(1.0, 0.8, -1.0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02; lights.add(key, key.target);
  g.update = (t, steamAmt = 0) => {
    puffs.forEach((sp, i) => { const c = (t * 0.45 + i / puffs.length) % 1; sp.position.set(2.0 - c * 0.55, 1.3 + c * 0.35, -0.85 - c * 0.35); sp.scale.setScalar(0.12 + c * 0.45); sp.material.opacity = Math.sin(c * Math.PI) * 0.32 * steamAmt; });
  };
  g.userData = { chair: chair.position.clone(), mirror: new THREE.Vector3(-2.98, 1.55, -0.8) };
  return g;
}
