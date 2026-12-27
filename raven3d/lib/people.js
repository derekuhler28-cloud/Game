// Procedural stylized 3D people. makePerson(opts) -> { root, head, update(state, t), parts }
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const mat = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return c; };

function mesh(geo, material, cast = true) { const m = new THREE.Mesh(geo, material); m.castShadow = cast; m.receiveShadow = true; return m; }
function capsule(r, len, material) { const m = mesh(new THREE.CapsuleGeometry(r, len, 8, 20), material); m.position.y = -len / 2; return m; }

// ---------- face texture (painted skin: blush, lips, pimples, smudges) ----------
const HEAD_R = 0.125;
function uvOf(x, y, z) { // head-local unit direction -> sphere uv
  const v = new THREE.Vector3(x, y, z).normalize();
  const theta = Math.acos(THREE.MathUtils.clamp(v.y, -1, 1));
  let phi = Math.atan2(v.z, -v.x); if (phi < 0) phi += Math.PI * 2;
  return [phi / (Math.PI * 2), theta / Math.PI];
}
function paintFace(o, cry = 0) {
  const W = 1024, H = 512;
  const cv = o._faceCanvas || (o._faceCanvas = document.createElement('canvas'));
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const skin = new THREE.Color(o.skin);
  g.fillStyle = '#' + skin.getHexString(); g.fillRect(0, 0, W, H);
  const R = rng(o.seed || 7);
  // pores / skin variation
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${(0.004 + R() * 0.008) * (o.rough ? 3 : 1)})`;
    g.beginPath(); g.arc(R() * W, R() * H, 2 + R() * 6, 0, 7); g.fill();
  }
  const at = (x, y, z) => { const [u, v] = uvOf(x, y, z); return [u * W, v * H]; };
  const blob = (x, y, z, rx, ry, col, blur = 1) => {
    const [px, py] = at(x, y, z);
    const gr = g.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry));
    gr.addColorStop(0, col); gr.addColorStop(blur, 'rgba(0,0,0,0)');
    g.save(); g.translate(px, py); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-px, -py);
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, Math.max(rx, ry), 0, 7); g.fill(); g.restore();
  };
  if (o.blush) { blob(-0.55, -0.15, 0.82, 55, 35, o.blush); blob(0.55, -0.15, 0.82, 55, 35, o.blush); }
  if (o.contour) { blob(-0.75, -0.25, 0.6, 50, 70, 'rgba(90,50,40,.18)'); blob(0.75, -0.25, 0.6, 50, 70, 'rgba(90,50,40,.18)'); }
  if (o.stubble) { blob(0, -0.62, 0.75, 150, 55, 'rgba(40,30,25,.22)'); }
  if (o.smear) { // raccoon eyeliner
    blob(-0.36, 0.06, 0.92, 70, 62, `rgba(20,12,24,${0.9 * o.smear})`, 1);
    blob(0.36, 0.06, 0.92, 70, 62, `rgba(20,12,24,${0.9 * o.smear})`, 1);
    blob(-0.4, -0.12, 0.9, 26, 40, `rgba(20,12,24,${0.6 * o.smear})`);
    blob(0.32, -0.14, 0.92, 20, 34, `rgba(20,12,24,${0.55 * o.smear})`);
  }
  if (o.bags) { blob(-0.36, -0.08, 0.92, 48, 18, `rgba(100,60,110,${0.5 * o.bags})`); blob(0.36, -0.08, 0.92, 48, 18, `rgba(100,60,110,${0.5 * o.bags})`); }
  if (o.dirt) { blob(0.6, -0.3, 0.74, 40, 26, `rgba(90,70,50,${0.4 * o.dirt})`); blob(-0.45, -0.55, 0.7, 26, 16, `rgba(90,70,50,${0.35 * o.dirt})`); }
  if (o.eyeshadow) { blob(-0.36, 0.14, 0.92, 40, 22, o.eyeshadow); blob(0.36, 0.14, 0.92, 40, 22, o.eyeshadow); }
  // lips (painted) unless open mouth geometry used
  if (o.lips) {
    const [lx, ly] = at(0, -0.5, 0.86);
    g.fillStyle = o.lips;
    g.beginPath(); g.ellipse(lx, ly - 5, 34, 7, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(lx, ly + 2, 30, 10, 0, 0, Math.PI); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(lx, ly + 4, 12, 3, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(60,20,25,.6)'; g.lineWidth = 2.5; g.beginPath();
    g.moveTo(lx - 34, ly - 4); g.quadraticCurveTo(lx, ly + 3 + (o.smile || 0) * 4, lx + 34, ly - 4); g.stroke();
  }
  if (o.pimples) {
    const pts = [[-0.25, 0.55, 0.8], [0.3, 0.6, 0.75], [-0.6, -0.2, 0.75], [-0.5, -0.32, 0.8], [0.62, -0.2, 0.74], [0.5, -0.36, 0.78], [0.1, -0.78, 0.6], [0.06, -0.12, 0.99], [-0.12, 0.42, 0.9], [0.75, 0.05, 0.65], [-0.75, 0.1, 0.65]];
    pts.slice(0, Math.round(pts.length * o.pimples)).forEach(([x, y, z], i) => {
      blob(x, y, z, 15, 15, 'rgba(200,60,55,.55)');
      const [px, py] = at(x, y, z);
      g.fillStyle = '#c0453c'; g.beginPath(); g.arc(px, py, 4.5, 0, 7); g.fill();
      g.fillStyle = '#fff3d0'; g.beginPath(); g.arc(px - 1, py - 1, 2, 0, 7); g.fill();
    });
  }
  if (o.mask) { // spa clay mask over the face
    blob(0, -0.12, 0.95, 250, 190, `rgba(126,168,110,${0.97 * o.mask})`, 0.92);
    blob(-0.55, -0.1, 0.8, 90, 110, `rgba(126,168,110,${0.9 * o.mask})`, 0.9); blob(0.55, -0.1, 0.8, 90, 110, `rgba(126,168,110,${0.9 * o.mask})`, 0.9);
    const Rm = rng(41); for (let i = 0; i < 90; i++) { const [px, py] = at((Rm() - .5) * 1.3, -0.6 + Rm() * 1.1, 0.8); g.fillStyle = `rgba(90,130,80,${0.25 * o.mask})`; g.beginPath(); g.arc(px, py, 2 + Rm() * 4, 0, 7); g.fill(); }
  }
  if (cry > 0) { // mascara streaks
    g.strokeStyle = `rgba(15,8,15,${0.8 * cry})`; g.lineCap = 'round';
    [[-0.38, 0], [-0.28, 0.01], [0.4, 0]].forEach(([x, y], i) => {
      const [px, py] = at(x, y - 0.12, 0.9);
      g.lineWidth = i === 1 ? 4 : 7;
      g.beginPath(); g.moveTo(px, py);
      g.bezierCurveTo(px - 6, py + 40 * cry, px + 6, py + 70 * cry, px - 2, py + 120 * cry); g.stroke();
    });
  }
  if (!o._faceTex) { o._faceTex = new THREE.CanvasTexture(cv); o._faceTex.colorSpace = THREE.SRGBColorSpace; o._faceTex.anisotropy = 4; }
  else o._faceTex.needsUpdate = true;
  return o._faceTex;
}

function headGeometry(r, o) {
  const g = new THREE.SphereGeometry(r, 72, 56);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(r);
    let { x, y, z } = v;
    y *= 1.16;
    if (y < 0) { const k = Math.pow(-y / 1.16, 1.6); x *= 1 - 0.32 * k * (o.jaw || 1); z *= 1 - 0.12 * k; if (z > 0) z += 0.05 * k; }
    if (z < 0) z *= 0.93;
    if (z > 0.2 && y > -0.35 && y < 0.05) { const c = Math.exp(-Math.pow((Math.abs(x) - 0.55) / 0.2, 2)); z += 0.03 * c; } // cheekbones
    if (z > 0.6 && Math.abs(x) > 0.2 && Math.abs(x) < 0.55 && y > -0.05 && y < 0.2) z -= 0.05; // eye sockets
    p.setXYZ(i, x * r, y * r, z * r);
  }
  g.computeVertexNormals();
  return g;
}

function irisTexture(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 256);
  const cx = 128, cy = 128;
  const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 70); gr.addColorStop(0, shade(color, 0.6).getStyle()); gr.addColorStop(.7, new THREE.Color(color).getStyle()); gr.addColorStop(1, shade(color, 0.35).getStyle());
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * 7; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g.lineTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66); g.stroke(); }
  g.fillStyle = '#050304'; g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- hair ----------
function strand(points, radius) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, radius, 5, false); }
function gridGeo(nu, nv, fn) { // parametric surface (u,v in 0..1) with uvs
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, 1 - j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// washed Raven: one smooth sculpted shell (blunt goth bob + straight fringe) instead of separate strands
function sleekHair(o, r, sy, onHead, geos) {
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ear = Math.PI * 0.55, R0 = 1.1, P0 = 0.84;
  const yEar = Math.cos(ear) * r * R0 * sy;
  const cut = o.hairCut || 'bob';
  // one sculpted shell: len = how far below the head it hangs, yBot overrides the end height, jag = choppy uneven ends,
  // flare = how much it puffs out toward the ends, tuck = how much the ends curl under, k = inset (for an under-layer)
  const shell = ({ len = o.hairLen || 0.36, yBot = null, jag = 0, flare = 0.5, tuck = 0.12, flick = 0, k = 0, tint = false } = {}) => {
    const n0 = geos.length;
    const yB = yBot ?? (-r * 1.0 - len * 0.72);
    const shellPt = (u, v) => {
      const phi = P0 + u * (Math.PI * 2 - 2 * P0);
      const edge = 1 - 0.12 * ss(0.06, 0, Math.min(u, 1 - u));
      if (v < 0.5) { const th = 0.06 + (ear - 0.06) * (v / 0.5); return onHead(th, phi, (R0 + 0.025 * Math.sin(th) - k) * (1 - (1 - edge) * 0.6)); }
      const w = (v - 0.5) / 0.5, front = Math.max(0, Math.cos(phi));
      const fr = ((phi * 15 / (Math.PI * 2)) % 1 + 1) % 1, tri = Math.abs(fr - 0.5) * 2; // pointy strand tips
      const yb = yB + jag * r * (tri + 0.2 * Math.sin(phi * 7)) * ss(0.3, 1, w);
      const rad = r * (R0 - k) * Math.sin(ear) * (1 + (flare - 0.15 * front) * Math.pow(w, 1.4)) * (1 - tuck * ss(0.85, 1, w) + flick * ss(0.8, 1, w)) * edge;
      return new THREE.Vector3(Math.sin(phi) * rad, yEar + (yb - yEar) * w + 0.02 * front * w, Math.cos(phi) * rad);
    };
    geos.push(gridGeo(96, 40, shellPt));
    const rim = []; for (let j = 0; j <= 20; j++) rim.push(shellPt(0, j / 20)); for (let i = 1; i <= 96; i++) rim.push(shellPt(i / 96, 1)); for (let j = 19; j >= 0; j--) rim.push(shellPt(1, j / 20));
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 220, r * 0.028, 8, false));
    if (tint) for (let i = n0; i < geos.length; i++) geos[i].userData.tint = true;
  };
  // blunt straight fringe at brow height
  const bluntBangs = () => {
    const yb = 0.058, kb = 1.13;
    const bangPt = (u, v) => { const phi = -1.0 + 2.0 * u; const kk = kb - 0.03 * Math.abs(phi); const thEnd = Math.acos(Math.min(0.99, yb / (r * kk * sy))); const th = 0.05 + (thEnd - 0.05) * v; return onHead(th, phi, kk + 0.02 * Math.sin(v * Math.PI) - 0.1 * ss(0.75, 1, v)); }; // fringe tip curls in to the forehead
    geos.push(gridGeo(40, 16, bangPt));
  };
  if (cut === 'bob') { shell(); bluntBangs(); return; }
  if (cut === 'hime') { // long, sleek and straight + blunt fringe + cheek-length side locks
    shell({ len: 0.62, flare: 0.18, tuck: 0.05 }); bluntBangs();
    for (const sd of [-1, 1]) geos.push(gridGeo(8, 14, (u, v) => { const phi = sd * (0.8 + 0.3 * u); const top = onHead(1.15, phi, 1.12); const y = top.y + (-r * 0.66 - top.y) * v; const rad = r * (1.11 + 0.03 * v + 0.02 * Math.sin(u * Math.PI)); return new THREE.Vector3(Math.sin(phi) * rad, y, Math.cos(phi) * rad); }));
    return;
  }
  if (cut === 'jelly') { // short blunt "bell" bob sitting over much longer straight hair (a hard step between them)
    shell({ yBot: -r * 0.8, flare: 0.1, tuck: 0.22 });
    shell({ len: 0.6, flare: 0.12, tuck: 0.04, k: 0.07 });
    bluntBangs(); return;
  }
  if (cut === 'wolf') { // choppy layers from the crown down + curtain bangs parted in the middle
    shell({ yBot: -r * 0.85, jag: 0.5, flare: 0.2, tuck: 0 });
    shell({ len: 0.2, jag: 0.7, flare: 0.3, tuck: 0, k: 0.05, tint: true });
    for (const sd of [-1, 1]) geos.push(gridGeo(18, 16, (u, v) => { const phi = sd * (0.08 + 0.92 * u); const kk = 1.14 - 0.02 * u; const yb = 0.085 - 0.075 * u; const thEnd = Math.acos(Math.min(0.99, yb / (r * kk * sy))); const th = 0.05 + (thEnd - 0.05) * v; return onHead(th, phi + sd * 0.12 * v * (1 - u), kk + 0.025 * Math.sin(v * Math.PI) - 0.06 * ss(0.8, 1, v)); }));
    return;
  }
}
let _hairStreaks = null;
function hairStreakTex() { // subtle vertical streaks so the solid shell still reads as hair
  if (_hairStreaks) return _hairStreaks;
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); const R = rng(17);
  g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 260; i++) { const x = R() * 512, v = 150 + R() * 105; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1 + R() * 3, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return (_hairStreaks = t);
}
function hairGeometry(o, r) {
  const R = rng(o.seed * 31 + 5), geos = [];
  const style = o.hair;
  const sy = 1.16;
  const onHead = (theta, phi, k = 1.04) => new THREE.Vector3(Math.sin(theta) * Math.sin(phi) * r * k, Math.cos(theta) * r * k * sy, Math.sin(theta) * Math.cos(phi) * r * k);
  // cap
  const cap = new THREE.SphereGeometry(r * 1.05, 48, 32, 0, Math.PI * 2, 0, Math.PI * (style === 'greasy' ? 0.56 : 0.5));
  cap.rotateX(style === 'greasy' ? -0.5 : -0.62); cap.scale(1, sy, 1); cap.translate(0, r * 0.03, -r * 0.03); geos.push(cap);
  if (style === 'greasy' && o.hairClean) { sleekHair(o, r, sy, onHead, geos); }
  else if (style === 'long' || style === 'greasy') {
    const clean = style === 'greasy' && o.hairClean; // washed: more, finer, fluffier strands, same chopped cut
    const N = clean ? 130 : style === 'greasy' ? 70 : 170, len = (o.hairLen || 0.42);
    for (let i = 0; i < N; i++) {
      const phi = Math.PI * 0.42 + (i / N) * Math.PI * 1.16 + (R() - .5) * 0.05; // around sides/back, skipping face
      const start = onHead(0.22 + R() * 0.15, phi, 1.0);
      const out = onHead(Math.PI * 0.5, phi, (clean ? 1.17 : 1.12) + R() * 0.05);
      const clump = clean ? (R() - .5) * 0.015 : style === 'greasy' ? (R() - .5) * 0.04 : 0;
      const pts = [start, onHead(Math.PI * 0.32, phi, 1.09), out,
        new THREE.Vector3(out.x * 1.02 + clump, -r * 1.4, out.z * 0.95),
        new THREE.Vector3(out.x * (style === 'greasy' ? 0.98 : 1.05) + clump, -r * 1.2 - len * (0.85 + R() * 0.3), out.z * 0.9)];
      geos.push(strand(pts, clean ? r * (0.034 + R() * 0.014) : style === 'greasy' ? r * (0.05 + R() * 0.03) : r * 0.032));
    }
    // bangs
    const B = style === 'greasy' ? 22 : 26;
    for (let i = 0; i < B; i++) {
      const f = i / (B - 1);
      if (style === 'greasy') { // blunt chopped bangs, uneven
        const phi = -0.7 + f * 1.4;
        const end = onHead(0.36 * Math.PI + R() * 0.08, phi, 1.1);
        geos.push(strand([onHead(0.05, phi * 0.5, 1.03), onHead(0.25 * Math.PI, phi, clean ? 1.12 : 1.09), end], r * (clean ? 0.045 + R() * 0.015 : 0.06 + R() * 0.03)));
      } else { // side-swept
        const phi = -0.9 + f * 1.6;
        const end = onHead(0.3 * Math.PI + f * 0.12, phi + 0.5, 1.08);
        geos.push(strand([onHead(0.1, -0.6, 1.03), onHead(0.18 * Math.PI, phi, 1.1), end], r * 0.04));
      }
    }
    if (style === 'greasy') { // face-framing clumps hanging over cheeks
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const phi = s * (0.78 + k * 0.08);
        geos.push(strand([onHead(0.3 * Math.PI, phi, 1.06), onHead(0.5 * Math.PI, phi, 1.08), new THREE.Vector3(s * r * (0.86 - k * 0.04), -r * 1.1, r * 0.55), new THREE.Vector3(s * r * 0.8, -r * 1.9 - k * 0.02, r * 0.45)], r * 0.07));
      }
    }
  } else if (style === 'short' || style === 'swoop') {
    const N = 70;
    for (let i = 0; i < N; i++) { // combed back from hairline over crown
      const f = i / (N - 1), phi = -1.5 + f * 3.0 + (R() - .5) * 0.04;
      const lift = style === 'short' ? 1.2 : 1.1;
      geos.push(strand([onHead(0.3 * Math.PI, phi, 1.0), onHead(0.22 * Math.PI, phi * 0.9, lift + 0.06), onHead(0.1 * Math.PI, phi * 0.6, lift), onHead(0.35 * Math.PI, Math.PI - phi * 0.3, 1.05)], r * 0.05));
    }
    for (let i = 0; i < 40; i++) { const phi = Math.PI * 0.55 + (i / 39) * Math.PI * 0.9; geos.push(strand([onHead(0.2 * Math.PI, phi, 1.05), onHead(0.45 * Math.PI, phi, 1.08), onHead(0.62 * Math.PI, phi, 1.0)], r * 0.06)); }
    if (style === 'swoop') { // emo fringe sweeping over one eye
      for (let i = 0; i < 22; i++) {
        const f = i / 21;
        geos.push(strand([onHead(0.1, 1.0, 1.06), onHead(0.22 * Math.PI, 0.7 - f * 0.9, 1.14), onHead(0.36 * Math.PI + f * 0.06, 0.1 - f * 0.55, 1.12), onHead(0.4 * Math.PI + f * 0.05, -0.2 - f * 0.55, 1.08)], r * 0.05));
      }
    }
  } else if (style === 'bun') {
    const bun = new THREE.SphereGeometry(r * 0.48, 32, 24); bun.translate(0, r * 1.45, -r * 0.35); geos.push(bun);
    const N = 80;
    for (let i = 0; i < N; i++) { const phi = R() * Math.PI * 2; geos.push(strand([onHead(0.3 * Math.PI + 0.32 * Math.PI * (1 - Math.cos(phi)) / 2, phi, 1.02), onHead(0.3 * Math.PI, phi, 1.07), new THREE.Vector3(0, r * 1.3, -r * 0.3)], r * 0.035)); }
  }
  // per-vertex colour, so an under-layer can be dyed (the purple peekaboo)
  const base = new THREE.Color(o.hairColor), peek = new THREE.Color(o.peekaboo || o.hairColor);
  const flat = geos.map(g => { const t = g.userData.tint; const n = g.index ? g.toNonIndexed() : g; const pos = n.attributes.position; const cols = new Float32Array(pos.count * 3); for (let i = 0, j = 0; j < pos.count; i += 3, j++) { let c = base; if (t) { const ph = Math.atan2(pos.getX(j), pos.getZ(j)); if (Math.sin(ph * 5 + 0.6) > 0.15 && pos.getY(j) < r * 0.35) c = peek; } cols[i] = c.r; cols[i + 1] = c.g; cols[i + 2] = c.b; } n.setAttribute('color', new THREE.BufferAttribute(cols, 3)); return n; });
  return mergeGeometries(flat);
}

// ---------- torso ----------
function torsoGeometry(profile, depth = 0.72) {
  const pts = profile.map(([rad, y]) => new THREE.Vector2(rad, y));
  const g = new THREE.LatheGeometry(pts, 40); g.scale(1, 1, depth); return g;
}

export function makePerson(o) {
  o = Object.assign({ seed: 1, skin: '#e0b48f', eye: '#5a3a22', hairColor: '#2a1c14', hair: 'long', top: '#ffffff', sleeve: null, pants: '#2c3e66', shoes: '#f0f0f0', build: 'f', height: 1, skirt: null, hoodie: false, mouthOpen: 0, teeth: 0 }, o);
  const S = o.height;
  const skinM = mat(o.skin, 0.55);
  const topM = mat(o.top, o.topRough ?? 0.8), sleeveM = mat(o.sleeve || o.top, o.topRough ?? 0.8);
  const pantsM = mat(o.pants, 0.85), shoeM = mat(o.shoes, 0.5);
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.92 * S; root.add(hips);
  const chest = new THREE.Group(); hips.add(chest);

  // torso + pelvis
  const fem = o.build === 'f';
  let prof = fem
    ? [[0.001, -0.075], [0.168, -0.072], [0.172, -0.03], [0.17, 0.02], [0.14, 0.14], [0.125, 0.22], [0.15, 0.32], [0.16, 0.38], [0.15, 0.45], [0.09, 0.52], [0.05, 0.54], [0.001, 0.545]]
    : [[0.001, -0.075], [0.168, -0.072], [0.166, -0.02], [0.158, 0.04], [0.15, 0.16], [0.17, 0.3], [0.2, 0.42], [0.19, 0.48], [0.1, 0.55], [0.055, 0.57], [0.001, 0.575]];
  if (o.hoodie) prof = [[0.001, -0.1], [0.19, -0.09], [0.2, 0.05], [0.2, 0.2], [0.205, 0.33], [0.21, 0.44], [0.19, 0.5], [0.1, 0.56], [0.06, 0.575], [0.001, 0.58]];
  const torso = mesh(torsoGeometry(prof, o.hoodie ? 0.78 : 0.7), topM); chest.add(torso);
  if (o.hoodie) {
    const hood = mesh(new THREE.TorusGeometry(0.11, 0.05, 16, 32), topM); hood.position.set(0, 0.53, -0.04); hood.rotation.x = Math.PI / 2 + 0.25; hood.scale.set(1.1, 1.0, 1.0); chest.add(hood);
    const pocket = mesh(new THREE.BoxGeometry(0.22, 0.1, 0.02), mat(shade(o.top, 0.8), 0.9)); pocket.position.set(0, 0.06, 0.15); chest.add(pocket);
    for (const s of [-1, 1]) { const st = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.26), mat('#8d8a94')); st.position.set(s * 0.045, 0.36, 0.16); st.rotation.z = s * 0.05; chest.add(st); }
  }
  if (o.jacket) { // open jacket panels
    const jp = prof.map(([rad, y]) => new THREE.Vector2(rad * 1.08 + 0.008, y)).filter(v => v.y > -0.08 && v.y < 0.53);
    const jg = new THREE.LatheGeometry(jp, 40, 0.42, Math.PI * 2 - 0.84); jg.scale(1, 1, 0.74);
    const jm = mat(o.jacket, o.jacketRough ?? 0.5); jm.side = THREE.DoubleSide; chest.add(mesh(jg, jm));
    for (const s of [-1, 1]) { const col = mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20, Math.PI * 0.7), jm); col.position.set(s * 0.035, 0.5, 0.04); col.rotation.set(-1.2, s * 0.4, s > 0 ? 0.6 : 1.85); chest.add(col); }
  }
  if (o.logo) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshStandardMaterial({ map: o.logo, transparent: true, roughness: .9 })); p.position.set(0, 0.24, o.hoodie ? 0.158 : 0.115); chest.add(p); }
  if (o.stains) {
    const st = new THREE.MeshStandardMaterial({ color: '#6e2216', roughness: .6 });
    [[0.09, 0.15, 0.03], [-0.08, 0.32, 0.022], [0.05, 0.36, 0.015]].forEach(([x, y, rr]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(rr, 16), st); d.position.set(x, y, o.hoodie ? 0.157 : 0.12); chest.add(d); });
  }
  const pelvis = mesh(new THREE.SphereGeometry(0.155, 40, 20, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), o.skirt ? mat(o.skirt, .7) : pantsM); pelvis.scale.set(0.94, 0.8, 0.64); pelvis.position.y = 0.0; hips.add(pelvis);
  if (o.skirt) { const sk = mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 32, 1, true), mat(o.skirt, .7)); sk.position.y = -0.17; sk.scale.z = 0.8; sk.material.side = THREE.DoubleSide; hips.add(sk); }

  // neck + head
  const neck = new THREE.Group(); neck.position.y = (o.hoodie ? 0.56 : 0.53); chest.add(neck);
  { const nk = mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.12, 20), skinM); nk.position.y = 0.04; neck.add(nk); }
  if (o.choker) { const c = mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 24), mat('#111', .4)); c.rotation.x = Math.PI / 2; c.position.y = 0.04; neck.add(c); }
  const head = new THREE.Group(); head.position.y = 0.2; neck.add(head);
  const r = HEAD_R;
  const faceTex = paintFace(o);
  const skull = mesh(headGeometry(r, o), new THREE.MeshStandardMaterial({ map: faceTex, roughness: o.greasySkin ? 0.35 : 0.55 }));
  head.add(skull);
  // ears
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.03, 16, 12), skinM); e.scale.set(0.45, 1, 0.8); e.position.set(s * r * 0.98, -0.01, -0.005); head.add(e); }
  if (o.earring) { const e = mesh(new THREE.TorusGeometry(0.012, 0.003, 8, 16), mat('#c0c0c8', .2, { metalness: 1 })); e.position.set(r, -0.045, 0.005); e.rotation.y = Math.PI / 2; head.add(e); }
  // nose
  const nk = o.noseSize || 1;
  const nose = mesh(new THREE.SphereGeometry(0.014 * nk, 24, 16), skinM); nose.scale.set(0.75, 1.9, 1); nose.position.set(0, -0.022, r * 1.0); head.add(nose);
  const tip = mesh(new THREE.SphereGeometry(0.0125 * nk, 20, 16), skinM); tip.scale.set(1.15, 0.9, 1); tip.position.set(0, -0.043, r * 1.07); head.add(tip);
  for (const s of [-1, 1]) { const al = mesh(new THREE.SphereGeometry(0.008 * nk, 12, 8), skinM); al.position.set(s * 0.012 * nk, -0.047, r * 1.03); head.add(al); }
  let nosePimpleMesh = null;
  if (o.nosePimple) { const z = mesh(new THREE.SphereGeometry(0.007, 12, 8), mat('#c23c33', .4)); z.position.set(0.006, -0.04, r * 1.165); head.add(z); nosePimpleMesh = z; }
  // eyes
  const iris = irisTexture(o.eye);
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * 0.043, 0.008, r * 0.8); head.add(eg);
    const ball = mesh(new THREE.SphereGeometry(0.024, 32, 24), new THREE.MeshPhysicalMaterial({ map: iris, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }), false);
    ball.rotation.y = -Math.PI / 2; // texture center (u=.5) -> +z ... adjust: sphere u=.25 faces +z
    ball.rotation.y = Math.PI / 2 * 0; eg.add(ball);
    // rotate texture so iris faces forward: u .25 is +z, iris drawn at center u=.5 -> offset
    iris.offset.x = 0.25; iris.wrapS = THREE.RepeatWrapping; iris.repeat.set(1, 1);
    eyes.push(ball);
    const lidM = new THREE.MeshStandardMaterial({ color: o.smear ? '#3a2c38' : o.skin, roughness: 0.6, side: THREE.DoubleSide });
    const up = mesh(new THREE.SphereGeometry(0.0262, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM, false); eg.add(up);
    const lo = mesh(new THREE.SphereGeometry(0.026, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: o.skin, roughness: .6, side: THREE.DoubleSide }), false); lo.rotation.x = 0.9; eg.add(lo);
    // lash line
    const lash = mesh(new THREE.TorusGeometry(0.0265, o.liner ? 0.0035 : 0.0022, 6, 24, Math.PI), mat('#0a0608', .5), false); lash.rotation.z = 0; up.add(lash);
    if (o.lashes) { const wing = mesh(new THREE.ConeGeometry(0.004, 0.018, 6), mat('#0a0608')); wing.position.set(s * 0.027, 0.003, 0.004); wing.rotation.z = -s * 1.1; up.add(wing); }
    lids.push(up);
    // brow
    const brow = mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 4, 8), mat(o.browColor || o.hairColor, .9)); brow.rotation.z = Math.PI / 2 + s * 0.12; brow.position.set(s * 0.045, 0.048, r * 0.93); head.add(brow);
    eg.userData.brow = brow;
    eg.userData.side = s;
  }
  // mouth: open grimace with teeth (Raven) or closed smile (painted on texture)
  let mouth = null; const bracesParts = [];
  if (o.mouthOpen) {
    mouth = new THREE.Group(); mouth.position.set(0, -0.074, r * 0.875); mouth.scale.setScalar(1.12); head.add(mouth);
    const cav = mesh(new THREE.SphereGeometry(0.03, 24, 12), mat('#2a0c10', .8), false); cav.scale.set(1, 0.42, 0.45); mouth.add(cav);
    const lipM = mat(o.lipColor || '#1d1018', 0.35);
    const ul = mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24, Math.PI), lipM, false); ul.scale.set(1, 0.45, 1); ul.position.y = 0.001; mouth.add(ul);
    const ll = mesh(new THREE.TorusGeometry(0.029, 0.007, 8, 24, Math.PI), lipM, false); ll.rotation.z = Math.PI; ll.scale.set(1, 0.42, 1); mouth.add(ll);
    // teeth: >0.75 yellow + crooked + gap, 0.25-0.75 white but still crooked + gap (pre-braces), <0.25 straight + white
    const yellow = o.teeth > 0.75, crooked = o.teeth > 0.25, bend = yellow ? 1 : 0.65;
    const teethM = mat(yellow ? '#d2b75a' : '#f6f4ec', yellow ? 0.35 : 0.22);
    [-0.016, -0.007, 0.002, 0.011, 0.02].forEach((x, i) => {
      if (i === 2 && crooked) return; // the gap
      const tth = mesh(new THREE.BoxGeometry(0.0088, 0.012, 0.005), i === 3 && yellow ? mat('#a8924a', .4) : teethM, false);
      tth.position.set(x, 0.0035 + (crooked && !yellow ? [0.001, -0.0012, 0, 0.0015, -0.001][i] : 0), 0.009 + (crooked && !yellow ? [0.0008, -0.0006, 0, 0.001, -0.0008][i] : 0)); tth.rotation.z = crooked ? [-0.25, 0.15, 0, -0.3, 0.2][i] * bend : 0; mouth.add(tth);
      // braces (hidden until setBraces(true)): a metal bracket + black band on each tooth
      const br = new THREE.Group(); br.position.set(0, 0, 0.0029); br.visible = !!o.braces; tth.add(br); bracesParts.push(br);
      br.add(mesh(new THREE.BoxGeometry(0.0046, 0.0042, 0.0016), mat('#c9ccd2', 0.2, { metalness: 0.9 }), false));
      const band = mesh(new THREE.TorusGeometry(0.0026, 0.0007, 6, 14), mat('#0b0b0d', 0.4), false); band.position.z = 0.0006; br.add(band);
    });
    // the archwire
    const wire = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.024, 0.0035, 0.0085], [-0.012, 0.0036, 0.0125], [0.002, 0.0036, 0.0135], [0.016, 0.0036, 0.0125], [0.028, 0.0035, 0.0085]].map(v => new THREE.Vector3(...v))), 24, 0.00045, 5), mat('#d6d8de', 0.15, { metalness: 1 }), false);
    wire.visible = !!o.braces; mouth.add(wire); bracesParts.push(wire);
    mouth.userData.lower = ll;
  }
  // hair
  const oily = o.hair === 'greasy' && !o.hairClean;
  const sleek = o.hair === 'greasy' && o.hairClean;
  const hairM = new THREE.MeshStandardMaterial({ color: o.hairColor, roughness: oily ? 0.28 : sleek ? 0.42 : 0.5, metalness: oily ? 0.15 : 0.05, map: sleek ? hairStreakTex() : null, side: sleek ? THREE.DoubleSide : THREE.FrontSide });
  const hair = mesh(hairGeometry(o, r), hairM); head.add(hair);
  hairM.vertexColors = true; hairM.color.set('#ffffff');
  const setHair = (cut, peekaboo = null) => { hair.geometry.dispose(); hair.geometry = hairGeometry({ ...o, hairCut: cut, peekaboo }, r); };
  if (o.dandruff) {
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0025, 4, 3), mat('#fffaf0', .8), 80), R = rng(99), m4 = new THREE.Matrix4();
    for (let i = 0; i < 80; i++) { const th = R() * 1.3, ph = R() * 6.28; m4.makeTranslation(Math.sin(th) * Math.sin(ph) * r * 1.1, Math.cos(th) * r * 1.1 * 1.16 + r * 0.03, Math.sin(th) * Math.cos(ph) * r * 1.1 - r * 0.03); fl.setMatrixAt(i, m4); }
    head.add(fl);
  }

  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * (o.hoodie ? 0.235 : fem ? 0.175 : 0.215), 0.46, 0); chest.add(sh);
    const shoulderBall = mesh(new THREE.SphereGeometry(o.hoodie ? 0.068 : 0.05, 20, 16), sleeveM); sh.add(shoulderBall);
    sh.add(capsule(o.hoodie ? 0.064 : 0.048, 0.26, sleeveM));
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    el.add(capsule(o.hoodie ? 0.058 : 0.04, 0.22, o.shortSleeve ? skinM : sleeveM));
    const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand);
    const palm = mesh(new THREE.SphereGeometry(0.042, 20, 16), skinM); palm.scale.set(0.75, 1.15, 0.45); palm.position.y = -0.03; hand.add(palm);
    const thumb = mesh(new THREE.CapsuleGeometry(0.011, 0.03, 4, 8), skinM); thumb.position.set(-s * 0.025, -0.02, 0.015); thumb.rotation.z = s * 0.5; hand.add(thumb);
    if (o.nails) { const n = mesh(new THREE.SphereGeometry(0.03, 8, 8), mat(o.nails, .3)); n.scale.set(0.8, 0.3, 0.4); n.position.y = -0.07; hand.add(n); }
    sh.rotation.z = s * 0.12;
    arms.push({ sh, el, hand, s });
  }
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const hp = new THREE.Group(); hp.position.set(s * 0.085, -0.02, 0); hips.add(hp);
    hp.add(capsule(fem ? 0.072 : 0.078, 0.36, o.skirt ? skinM : pantsM));
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
    kn.add(capsule(0.056, 0.36, o.skirt && !o.tights ? skinM : (o.tights ? mat(o.tights, .8) : pantsM)));
    const ft = new THREE.Group(); ft.position.y = -0.43; kn.add(ft);
    const shoe = mesh(new THREE.CapsuleGeometry(0.05, 0.11, 6, 12), shoeM); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1, 1, 0.75); shoe.position.set(0, -0.02, 0.05); ft.add(shoe);
    if (o.boots) { const b = mesh(new THREE.CylinderGeometry(0.06, 0.062, 0.18, 20), shoeM); b.position.y = 0.06; ft.add(b); }
    legs.push({ hp, kn, ft, s });
  }

  let lastCry = -1;
  function update(st, t) {
    st = Object.assign({ walk: 0, phase: 0, yaw: 0, headYaw: 0, headPitch: 0, headRoll: 0, hunch: 0, sad: 0, cry: 0, noseHold: 0, wave: 0, sit: 0, lookX: 0, lookY: 0, smile: 0, blinkOff: 0, armsCross: 0, phoneUp: 0, lean: 0 }, st);
    const w = st.walk, ph = st.phase;
    const breathe = Math.sin(t * 1.8 + o.seed) * 0.006;
    hips.position.y = 0.92 * S - (w ? Math.abs(Math.cos(ph)) * 0.025 * w : 0) - st.sit * 0.47;
    hips.rotation.y = Math.sin(ph) * 0.08 * w;
    chest.rotation.y = -Math.sin(ph) * 0.12 * w;
    chest.rotation.x = st.hunch * 0.28 + breathe + st.lean;
    chest.scale.y = 1 + breathe;
    neck.rotation.x = st.hunch * 0.12 + st.headPitch + st.sad * 0.25;
    neck.rotation.y = st.headYaw; neck.rotation.z = st.headRoll;
    head.rotation.y = 0;
    legs.forEach(({ hp, kn, ft, s }) => {
      const p = ph + (s > 0 ? Math.PI : 0);
      hp.rotation.x = -Math.sin(p) * 0.45 * w - st.sit * 1.5;
      kn.rotation.x = Math.max(0, Math.cos(p)) * 0.7 * w + st.sit * 1.5;
      ft.rotation.x = 0;
      hp.rotation.z = s * 0.01;
    });
    arms.forEach(({ sh, el, hand, s }) => {
      const p = ph + (s > 0 ? 0 : Math.PI);
      const rest = o.hoodie ? 0.21 : 0.1;
      let rx = -Math.sin(p) * 0.4 * w, rz = s * rest, ex = -0.25 - 0.15 * w;
      // hand to nose (right hand = s>0 ... use left side s<0 for variety)
      if (s > 0 && st.noseHold) { const k = st.noseHold; rx = rx * (1 - k) - 1.35 * k; rz = rz * (1 - k) + (-0.35) * k; ex = ex * (1 - k) - 1.95 * k; }
      if (s < 0 && st.wave) { const k = st.wave; rx = rx * (1 - k) - 1.4 * k; rz = rz * (1 - k) - 0.25 * k; ex = ex * (1 - k) - (1.4 + Math.sin(t * 14) * 0.35) * k; }
      if (st.armsCross) { const k = st.armsCross; rx = rx * (1 - k) - 0.55 * k; rz = rz * (1 - k) + s * 0.05 * k; ex = ex * (1 - k) - 1.9 * k; }
      if (st.sit) { rx = rx - 0.5 * st.sit; ex = ex - 1.05 * st.sit; rz = rz - s * 0.12 * st.sit; } // hands resting on the lap
      if (st.phoneUp && s > 0) { const k = st.phoneUp; rx = rx * (1 - k) - 1.0 * k; rz = rz * (1 - k) + (o.hoodie ? 0.02 : -0.35) * k; ex = ex * (1 - k) - 1.5 * k; }
      
      sh.rotation.set(rx, 0, rz); el.rotation.set(ex, 0, 0);
    });
    // plant feet: find the lowest shoe sole and shift the body so it rests exactly on the floor
    root.updateMatrixWorld(true);
    let low = Infinity;
    legs.forEach(({ ft }) => { for (const z of [-0.04, 0.05, 0.13]) low = Math.min(low, ft.localToWorld(new THREE.Vector3(0, -0.058, z)).y); });
    const offFeet = root.position.y - low;
    let off = offFeet;
    if (st.sit && st.seatY !== undefined) { // blend between resting on the seat and standing on the floor
      const offSeat = st.seatY - hips.localToWorld(new THREE.Vector3(0, -0.12, 0)).y;
      off = offFeet + (offSeat - offFeet) * st.sit;
      off = Math.max(off, offFeet); // never push the feet through the floor
    }
    hips.position.y += off;
    // eyes: blink + look
    const bc = (t + o.seed * 0.37 + st.blinkOff) % 3.7;
    const blink = bc < 0.15 ? Math.sin(bc / 0.15 * Math.PI) : 0;
    const droop = (o.droop || 0.15) + st.sad * 0.2;
    lids.forEach((l, i) => { l.rotation.x = -1.2 + droop * 2.2 + blink * 2.5; });
    eyes.forEach(e => { e.rotation.y = st.lookX * 0.4; e.rotation.x = -st.lookY * 0.3; });
    head.children.forEach(c => { if (c.userData && c.userData.brow) { } });
    head.traverse(c => { if (c.userData.brow) { const b = c.userData.brow, s = c.userData.side; b.position.y = 0.048 + st.sad * 0.006; b.rotation.z = Math.PI / 2 + s * (0.12 - st.sad * 0.5); } });
    if (mouth) { mouth.scale.x = 1.12 * (1 + 0.22 * st.smile); mouth.scale.y = 1.12 * (1 - st.sad * 0.5) * (1 + 0.3 * st.smile); mouth.position.y = -0.074 + 0.003 * st.smile; mouth.rotation.z = Math.sin(t * 30) * 0.03 * st.sad; }
    // crying -> mascara streaks (repaint in steps)
    const cq = Math.round(st.cry * 8) / 8;
    if (cq !== lastCry && o.smear) { lastCry = cq; paintFace(o, cq); }
  }
  const meta = { prof, depth: o.hoodie ? 0.78 : 0.7, armR: o.hoodie ? 0.064 : 0.048, foreR: o.hoodie ? 0.058 : 0.04, thighR: fem ? 0.072 : 0.078 };
  // change painted-face knobs at runtime (pimples, mask, blush, bags, smear)
  const repaint = (changes) => { Object.assign(o, changes); paintFace(o, Math.max(0, lastCry)); if (nosePimpleMesh) nosePimpleMesh.visible = o.pimples > 0.85; };
  // setBraces(true/false), or a number: how many parts are on (brackets first, the wire last)
  const setBraces = (on) => bracesParts.forEach((b, i) => b.visible = typeof on === 'number' ? i < on : !!on);
  return { root, head, chest, hips, arms, legs, update, repaint, setBraces, setHair, opts: o, meta };
}

// Flies orbiting a world-space point
export function makeFlies(n) {
  const g = new THREE.Group(), flies = [];
  const body = new THREE.SphereGeometry(0.008, 12, 8), wing = new THREE.CircleGeometry(0.011, 12);
  const bm = mat('#0b0b0b', .4), wm = new THREE.MeshStandardMaterial({ color: '#dfe8ee', transparent: true, opacity: .55, side: THREE.DoubleSide, roughness: .2 });
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(); const b = new THREE.Mesh(body, bm); b.scale.set(1, 0.8, 1.5); f.add(b);
    const w1 = new THREE.Mesh(wing, wm), w2 = new THREE.Mesh(wing, wm); w1.position.set(0.01, 0.006, 0); w2.position.set(-0.01, 0.006, 0); f.add(w1, w2);
    g.add(f); flies.push({ f, w1, w2 });
  }
  g.update = (center, t) => flies.forEach(({ f, w1, w2 }, i) => {
    const a = t * (2.1 + i * 0.45) + i * 2.1;
    f.position.set(center.x + Math.cos(a) * (0.28 + i * 0.05) + Math.sin(t * 7 + i) * 0.02, center.y + Math.sin(a * 1.3) * 0.15 + Math.cos(t * 9 + i) * 0.02, center.z + Math.sin(a) * (0.25 + i * 0.04));
    f.rotation.y = -a;
    const flap = Math.sin(t * 120 + i) * 0.9;
    w1.rotation.set(Math.PI / 2, flap, 0); w2.rotation.set(Math.PI / 2, -flap, 0);
  });
  return g;
}

// Green stink wisps rising around a point
export function makeStink(n = 26) {
  const g = new THREE.Group(), parts = [];
  const geo = new THREE.TorusGeometry(0.04, 0.008, 6, 16, Math.PI * 1.2);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#8fd14f', transparent: true, opacity: .5, depthWrite: false }));
    g.add(m); parts.push(m);
  }
  g.update = (center, t, amt = 1) => parts.forEach((m, i) => {
    const c = (t * 0.35 + i / n) % 1, a = i * 2.39;
    m.position.set(center.x + Math.cos(a) * (0.25 + c * 0.1) + Math.sin(c * 12 + i) * 0.04, center.y - 0.6 + c * 1.2, center.z + Math.sin(a) * 0.2);
    m.rotation.set(c * 3, a, c * 6);
    m.material.opacity = Math.sin(c * Math.PI) * 0.5 * amt;
    m.scale.setScalar(0.6 + c);
  });
  return g;
}
