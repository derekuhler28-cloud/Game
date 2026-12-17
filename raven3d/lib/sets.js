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
  // clutter
  const R = rng(11);
  const canTex = canvasTex(128, 128, (c) => { c.fillStyle = '#111'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#7dff3b'; c.font = 'bold 40px Anton'; c.fillText('VOLT', 20, 80); c.fillRect(0, 100, 128, 6); });
  const canM = mat('#fff', .3, { map: canTex, metalness: .6 });
  for (let i = 0; i < 11; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16), canM); const lying = R() > .5;
    c.position.set(-1.9 + R() * 2.6, lying ? 0.033 : 0.06, 0.2 + R() * 1.9); if (lying) { c.rotation.z = Math.PI / 2; c.rotation.y = R() * 6; } g.add(c);
  }
  const pz = new THREE.Group(); pz.position.set(-1.3, 0.025, 1.1); pz.rotation.y = 0.4; g.add(pz);
  pz.add(mesh(new THREE.BoxGeometry(0.45, 0.04, 0.45), mat('#c9a46a', .9)));
  const lid = mesh(new THREE.BoxGeometry(0.45, 0.01, 0.45), mat('#c9a46a', .9)); lid.position.set(0, 0.2, -0.24); lid.rotation.x = -1.3; pz.add(lid);
  const crust = mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16, 2.4), mat('#b5772f', .8)); crust.rotation.x = -Math.PI / 2; crust.position.y = 0.03; pz.add(crust);
  const clothesCols = ['#1c1a20', '#2a1f2e', '#151418', '#3b1c22', '#222'];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.SphereGeometry(0.25, 20, 12); const p = cg.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setY(k, Math.max(y * 0.35, -0.02) + Math.sin(p.getX(k) * 25) * 0.015); p.setX(k, p.getX(k) * (1 + Math.sin(p.getZ(k) * 15) * 0.1)); }
    cg.computeVertexNormals();
    const pile = mesh(cg, mat(clothesCols[i % 5], .95)); pile.position.set(-1.8 + R() * 3.2, 0.02, -0.2 + R() * 2.2); pile.scale.set(1 + R(), 1, 1 + R()); if (Math.abs(pile.position.x - 0.55) < 0.9 && pile.position.z < 0) pile.position.x -= 1.5; g.add(pile);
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
  g.update = (t, flashAmt = 0, lightsOn = 0) => {
    for (let i = 0; i < 120; i++) { const R2 = rng(i * 7 + 1); const x = R2() - 0.5, sp = 1.5 + R2(); const y = 0.75 - ((t * sp + R2() * 2) % 1.6); m4.makeTranslation(x * 1.1, y, 0); rain.setMatrixAt(i, m4); }
    rain.instanceMatrix.needsUpdate = true;
    flashM.opacity = flashAmt; moon.intensity = 1.6 + flashAmt * 8;
    bulbs.forEach((b, i) => { const dead = i % 4 === 1, flick = i === 9 ? (Math.sin(t * 23) > 0.2 ? 1 : 0.2) : 1; b.material.color.set(dead ? '#333' : flick > .5 ? '#e9b8ff' : '#6a5070'); });
    fairy.intensity = 3 + lightsOn * 4;
  };
  g.userData.bed = bed;
  return g;
}
