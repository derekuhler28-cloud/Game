// Blockhaven Stories — deterministic 3D short-video engine.
// Renders vertical 1080x1920 frames of blocky-avatar stories described in stories.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { STORIES } from './stories.js';
import { makeCritter, updateCritter, buildEnvV2, makeParticles, updateParticles, drawSpoken } from './v2.js';

export const W = 1080, H = 1920, FPS = 30;

// ---------- helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sat = (v) => clamp(v, 0, 1);
const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeIn = (k) => k * k * k;
const easeBack = (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const EASE = { io: easeIO, out: easeOut, in: easeIn, lin: (k) => k, back: easeBack };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (R, arr) => arr[Math.floor(R() * arr.length) % arr.length];
const env01 = (t, t0, t1, fin = 0.25, fout = 0.25) => sat((t - t0) / fin) * (t1 == null ? 1 : sat((t1 - t) / fout));

export const RARITY = {
  trash: '#8a8f98', common: '#cbd5e1', uncommon: '#4ade80', rare: '#3b82f6', epic: '#a855f7',
  legendary: '#f5b301', mythic: '#ff3b3b', unknown: '#ffffff', void: '#7c3aed',
};
const rc = (r) => RARITY[r] || r || '#ffffff';

// ---------- geometry / material caches ----------
const geoCache = {};
function rbox(w, h, d, r = 0.08) {
  const k = [w, h, d, r].join(',');
  if (!geoCache[k]) geoCache[k] = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  return geoCache[k];
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
const matCache = {};
function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o });
  return matCache[k];
}
function glowMat(color, intensity = 2.5) {
  const k = 'glow' + color + intensity;
  if (!matCache[k]) { const c = new THREE.Color(color).multiplyScalar(intensity); matCache[k] = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); }
  return matCache[k];
}
function mesh(g, m, parent, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z);
  if (shadow) { o.castShadow = true; o.receiveShadow = true; }
  if (parent) parent.add(o); return o;
}
function block(parent, w, h, d, color, x, y, z, o = {}) {
  const m = mesh(o.round ? rbox(w, h, d, o.round) : BOX, typeof color === 'string' ? mat(color, o.mat || {}) : color, parent, x, y, z, o.shadow !== false);
  if (!o.round) m.scale.set(w, h, d);
  return m;
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let softDotTex;
function softDot() {
  if (!softDotTex) softDotTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  return softDotTex;
}

// ---------- faces ----------
const faceCache = {};
// mouth: -1 = the expression's own mouth, 0..3 = talking mouth openness (lip sync)
function faceTex(expr, mouth = -1) {
  const key = expr + '|' + mouth;
  if (faceCache[key]) return faceCache[key];
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = '#121212'; g.strokeStyle = '#121212'; g.lineCap = 'round'; g.lineJoin = 'round';
    const L = 86, R = 170, EY = 108;
    const eye = (x, y, w, h) => { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - w * 0.32, y - h * 0.38, w * 0.32, w * 0.32, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#121212'; };
    const brow = (x1, y1, x2, y2) => { g.lineWidth = 11; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const arcM = (cx, cy, r, a0, a1, lw = 10) => { g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
    const openMouth = (w, d, tongue) => { g.beginPath(); g.moveTo(128 - w, 152); g.quadraticCurveTo(128, 152 + d * 2, 128 + w, 152); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(128 - w * 0.7, 153, w * 1.4, 10); if (tongue) { g.fillStyle = '#e0565b'; g.beginPath(); g.ellipse(128, 152 + d * 0.75, w * 0.45, d * 0.3, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#121212'; };
    const std = () => { eye(L, EY, 14, 23); eye(R, EY, 14, 23); };
    const EYES = {
      smile: std, grin: std, neutral: std, talk: std,
      laugh: () => { g.lineWidth = 11; g.beginPath(); g.arc(L, EY + 8, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(R, EY + 8, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); },
      smirk: () => { std(); brow(62, 76, 108, 82); brow(150, 70, 196, 64); },
      evil: () => { std(); brow(58, 72, 110, 92); brow(198, 72, 146, 92); },
      angry: () => { eye(L, EY + 4, 14, 19); eye(R, EY + 4, 14, 19); brow(56, 72, 110, 92); brow(200, 72, 146, 92); },
      annoyed: () => { eye(L, EY + 6, 14, 13); eye(R, EY + 6, 14, 13); g.lineWidth = 9; g.beginPath(); g.moveTo(L - 18, EY - 6); g.lineTo(L + 18, EY - 6); g.moveTo(R - 18, EY - 6); g.lineTo(R + 18, EY - 6); g.stroke(); },
      sad: () => { eye(L, EY + 4, 13, 20); eye(R, EY + 4, 13, 20); brow(60, 84, 106, 70); brow(196, 84, 150, 70); },
      cry: () => { eye(L, EY + 4, 13, 20); eye(R, EY + 4, 13, 20); brow(60, 84, 106, 70); brow(196, 84, 150, 70); g.fillStyle = '#5ab8ff'; g.fillRect(L - 6, EY + 26, 12, 60); g.fillRect(R - 6, EY + 26, 12, 60); g.fillStyle = '#121212'; },
      shock: () => { eye(L, EY, 18, 28); eye(R, EY, 18, 28); brow(62, 62, 108, 58); brow(148, 58, 194, 62); },
      scared: () => { eye(L, EY, 18, 28); eye(R, EY, 18, 28); brow(60, 66, 106, 56); brow(150, 56, 196, 66); },
      determined: () => { eye(L, EY + 4, 14, 20); eye(R, EY + 4, 14, 20); brow(58, 76, 110, 88); brow(198, 76, 146, 88); },
      worried: () => { eye(L, EY, 14, 23); eye(R, EY, 14, 23); brow(60, 80, 106, 68); brow(196, 80, 150, 68); },
      blink: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(L - 15, EY + 4); g.lineTo(L + 15, EY + 4); g.moveTo(R - 15, EY + 4); g.lineTo(R + 15, EY + 4); g.stroke(); },
      glow: () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(L, EY, 16, 25, 0, 0, Math.PI * 2); g.ellipse(R, EY, 16, 25, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#121212'; brow(58, 74, 110, 86); brow(198, 74, 146, 86); },
      shadow: () => { g.fillStyle = '#f5f3ff'; g.shadowColor = '#c4b5fd'; g.shadowBlur = 18; g.beginPath(); g.ellipse(L, EY + 4, 15, 21, 0, 0, Math.PI * 2); g.ellipse(R, EY + 4, 15, 21, 0, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0; g.fillStyle = '#121212'; },
      love: () => { const heart = (x, y) => { g.fillStyle = '#e11d48'; g.beginPath(); g.moveTo(x, y + 14); g.bezierCurveTo(x - 26, y - 4, x - 12, y - 24, x, y - 10); g.bezierCurveTo(x + 12, y - 24, x + 26, y - 4, x, y + 14); g.fill(); g.fillStyle = '#121212'; }; heart(L, EY); heart(R, EY); },
      sleepy: () => { g.lineWidth = 10; g.beginPath(); g.arc(L, EY - 4, 15, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); g.beginPath(); g.arc(R, EY - 4, 15, Math.PI * 0.1, Math.PI * 0.9); g.stroke(); },
    };
    const MOUTH = {
      smile: () => arcM(128, 132, 44, 0.18 * Math.PI, 0.82 * Math.PI), blink: () => arcM(128, 132, 40, 0.2 * Math.PI, 0.8 * Math.PI),
      grin: () => openMouth(46, 30), laugh: () => openMouth(50, 44, true), love: () => openMouth(40, 26),
      smirk: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(96, 168); g.quadraticCurveTo(150, 176, 178, 140); g.stroke(); },
      evil: () => { openMouth(50, 26); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(92 + i * 18, 162); g.lineTo(101 + i * 18, 176); g.lineTo(110 + i * 18, 162); g.fill(); } },
      angry: () => arcM(128, 200, 38, 1.2 * Math.PI, 1.8 * Math.PI), sad: () => arcM(128, 198, 34, 1.22 * Math.PI, 1.78 * Math.PI), cry: () => arcM(128, 198, 34, 1.22 * Math.PI, 1.78 * Math.PI),
      annoyed: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(104, 170); g.lineTo(152, 166); g.stroke(); },
      shock: () => { g.beginPath(); g.ellipse(128, 176, 18, 24, 0, 0, Math.PI * 2); g.fill(); },
      scared: () => { g.lineWidth = 9; g.beginPath(); g.moveTo(92, 176); for (let i = 0; i <= 8; i++) g.lineTo(92 + i * 9, 176 + (i % 2 ? -8 : 8)); g.stroke(); },
      determined: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(100, 166); g.lineTo(156, 162); g.stroke(); },
      worried: () => { g.lineWidth = 9; g.beginPath(); g.moveTo(98, 170); g.quadraticCurveTo(113, 160, 128, 170); g.quadraticCurveTo(143, 180, 158, 168); g.stroke(); },
      glow: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(102, 168); g.lineTo(154, 166); g.stroke(); },
      shadow: () => {}, sleepy: () => { g.lineWidth = 9; g.beginPath(); g.moveTo(112, 170); g.quadraticCurveTo(128, 176, 144, 170); g.stroke(); },
      neutral: () => { g.lineWidth = 10; g.beginPath(); g.moveTo(106, 166); g.quadraticCurveTo(128, 174, 150, 166); g.stroke(); },
    };
    (EYES[expr] || std)();
    if (mouth < 0 || expr === 'shadow') (MOUTH[expr] || MOUTH.neutral)();
    else {
      // talking mouth: shape follows mood, openness follows the voice
      const happy = ['smile', 'grin', 'laugh', 'love', 'smirk', 'talk', 'neutral', 'blink'].includes(expr);
      const w = [20, 26, 32, 38][mouth], h = [5, 12, 20, 27][mouth];
      const cy = happy ? 166 : 172;
      g.beginPath();
      if (happy) { g.moveTo(128 - w, cy - h * 0.25); g.quadraticCurveTo(128, cy - h * 0.55, 128 + w, cy - h * 0.25); g.quadraticCurveTo(128 + w * 0.6, cy + h * 1.2, 128, cy + h * 1.2); g.quadraticCurveTo(128 - w * 0.6, cy + h * 1.2, 128 - w, cy - h * 0.25); }
      else g.ellipse(128, cy, w * 0.85, Math.max(4, h * 0.7), 0, 0, Math.PI * 2);
      g.fill();
      if (mouth >= 2) { g.fillStyle = '#fff'; g.fillRect(128 - w * 0.55, cy - h * 0.38, w * 1.1, 6); g.fillStyle = '#d9575c'; g.beginPath(); g.ellipse(128, cy + h * 0.75, w * 0.45, h * 0.28, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#121212'; }
    }
  });
  faceCache[key] = t; return t;
}

// ---------- characters ----------
function makeChar(look = {}) {
  const L = { skin: '#f2c79a', shirt: '#3b82f6', pants: '#26324a', hair: '#3a2414', hairStyle: 'short', sleeve: 'short', ...look };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mSkin = mat(L.skin), mShirt = mat(L.shirt), mPants = mat(L.pants), mHair = mat(L.hair);
  const hips = new THREE.Group(); hips.position.y = 2; body.add(hips);
  const legL = new THREE.Group(); legL.position.set(0.5, 0, 0); hips.add(legL);
  const legR = new THREE.Group(); legR.position.set(-0.5, 0, 0); hips.add(legR);
  for (const lg of [legL, legR]) { mesh(rbox(0.98, 2, 1, 0.08), mPants, lg, 0, -1, 0); if (L.shoes) mesh(rbox(1.02, 0.36, 1.08, 0.08), mat(L.shoes), lg, 0, -1.82, 0.03); }
  const torso = new THREE.Group(); hips.add(torso);
  mesh(rbox(2, 2, 1, 0.1), mShirt, torso, 0, 1, 0);
  if (L.jacket) { const mj = mat(L.jacket); mesh(rbox(0.72, 2.04, 1.06, 0.08), mj, torso, 0.66, 1, 0); mesh(rbox(0.72, 2.04, 1.06, 0.08), mj, torso, -0.66, 1, 0); }
  if (L.stripe) block(torso, 2.02, 0.32, 1.02, L.stripe, 0, 1.15, 0);
  if (L.belt) block(torso, 2.04, 0.22, 1.04, L.belt, 0, 0.1, 0);
  if (L.badge) mesh(rbox(0.38, 0.38, 0.1, 0.05), glowMat(L.badge, 1.6), torso, -0.5, 1.45, 0.52, false);
  const armL = new THREE.Group(); armL.position.set(1.5, 1.9, 0); torso.add(armL);
  const armR = new THREE.Group(); armR.position.set(-1.5, 1.9, 0); torso.add(armR);
  const sleeveMat = L.jacket ? mat(L.jacket) : mShirt;
  for (const ar of [armL, armR]) {
    if (L.sleeve === 'long') { mesh(rbox(0.98, 1.72, 0.98, 0.08), sleeveMat, ar, 0, -0.76, 0); mesh(rbox(0.9, 0.34, 0.9, 0.08), mSkin, ar, 0, -1.78, 0); }
    else { mesh(rbox(1, 0.8, 1, 0.08), sleeveMat, ar, 0, -0.32, 0); mesh(rbox(0.94, 1.26, 0.94, 0.08), mSkin, ar, 0, -1.32, 0); }
  }
  const handR = new THREE.Group(); handR.position.set(0, -2.0, 0.15); armR.add(handR);
  const head = new THREE.Group(); head.position.y = 2.02; torso.add(head);
  mesh(rbox(0.7, 0.2, 0.7, 0.05), mSkin, head, 0, 0.02, 0);
  mesh(rbox(1.26, 1.26, 1.26, 0.2), mSkin, head, 0, 0.68, 0);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex('smile'), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = mesh(new THREE.PlaneGeometry(1.12, 1.12), faceMat, head, 0, 0.66, 0.635, false);
  const hy = 0.68; // head centre
  const hs = L.hairStyle;
  const hairTop = () => mesh(rbox(1.38, 0.42, 1.38, 0.14), mHair, head, 0, hy + 0.56, -0.02);
  const hairBack = (h = 0.95) => mesh(rbox(1.38, h, 0.34, 0.1), mHair, head, 0, hy + 0.45 - h / 2 + 0.1, -0.56);
  if (hs === 'short' || hs === 'ponytail' || hs === 'bun' || hs === 'crown' || hs === 'swoop') { hairTop(); hairBack(); mesh(rbox(0.22, 0.6, 1.2, 0.06), mHair, head, 0.6, hy + 0.3, -0.08); mesh(rbox(0.22, 0.6, 1.2, 0.06), mHair, head, -0.6, hy + 0.3, -0.08); }
  if (hs === 'messy') { hairTop(); hairBack(); for (let i = 0; i < 5; i++) { const b = mesh(rbox(0.5, 0.4, 0.5, 0.12), mHair, head, -0.45 + (i % 3) * 0.45, hy + 0.85, -0.3 + Math.floor(i / 3) * 0.5); b.rotation.set(i * 0.4, i, i * 0.3); } }
  if (hs === 'swoop') { const f = mesh(rbox(1.0, 0.36, 0.3, 0.1), mHair, head, 0.18, hy + 0.42, 0.6); f.rotation.z = -0.35; }
  if (hs === 'spiky') { hairTop(); hairBack(); const cg = new THREE.ConeGeometry(0.32, 0.8, 4); for (let i = 0; i < 6; i++) { const s = mesh(cg, mHair, head, -0.45 + (i % 3) * 0.45, hy + 0.95, -0.35 + Math.floor(i / 3) * 0.5); s.rotation.set(-0.3 + Math.floor(i / 3) * 0.35, 0.78, (i % 3 - 1) * 0.35); } }
  if (hs === 'long') { hairTop(); mesh(rbox(1.42, 2.0, 0.36, 0.1), mHair, head, 0, hy - 0.2, -0.58); mesh(rbox(0.24, 1.7, 1.1, 0.08), mHair, head, 0.64, hy - 0.05, -0.12); mesh(rbox(0.24, 1.7, 1.1, 0.08), mHair, head, -0.64, hy - 0.05, -0.12); }
  if (hs === 'ponytail') mesh(rbox(0.45, 1.3, 0.45, 0.15), mHair, head, 0, hy - 0.05, -0.92);
  if (hs === 'bun') mesh(rbox(0.7, 0.6, 0.7, 0.25), mHair, head, 0, hy + 1.0, -0.2);
  if (hs === 'cap') { const mc = mat(L.cap || '#d63b3b'); hairBack(0.7); mesh(rbox(1.4, 0.48, 1.4, 0.16), mc, head, 0, hy + 0.58, 0); mesh(rbox(1.24, 0.1, 0.78, 0.04), mc, head, 0, hy + 0.38, 0.86); }
  if (hs === 'hood') { const mh = mat(L.hood || L.shirt); mesh(rbox(1.6, 0.26, 1.5, 0.1), mh, head, 0, hy + 0.76, -0.05); mesh(rbox(1.6, 1.6, 0.26, 0.1), mh, head, 0, hy, -0.72); mesh(rbox(0.22, 1.6, 1.4, 0.06), mh, head, 0.76, hy, -0.08); mesh(rbox(0.22, 1.6, 1.4, 0.06), mh, head, -0.76, hy, -0.08); }
  if (hs === 'crown' || L.crown) { const mg = mat('#f5b301', { metalness: 0.7, roughness: 0.3, emissive: '#5a3c00' }); mesh(rbox(1.3, 0.3, 1.3, 0.04), mg, head, 0, hy + 0.9, 0); const cg = new THREE.ConeGeometry(0.16, 0.5, 4); for (let i = 0; i < 4; i++) mesh(cg, mg, head, [-0.5, 0.5, 0.5, -0.5][i], hy + 1.25, [0.5, 0.5, -0.5, -0.5][i]); }
  const acc = L.acc || [];
  if (acc.includes('glasses')) { const mb = mat('#111'); block(head, 0.46, 0.34, 0.06, mb, 0.3, hy + 0.1, 0.66); block(head, 0.46, 0.34, 0.06, mb, -0.3, hy + 0.1, 0.66); block(head, 0.2, 0.06, 0.06, mb, 0, hy + 0.16, 0.66); }
  if (acc.includes('shades')) { const mb = mat('#0a0a0a', { metalness: 0.5, roughness: 0.2 }); block(head, 1.15, 0.3, 0.08, mb, 0, hy + 0.12, 0.66); }
  if (acc.includes('mask')) block(head, 1.32, 0.62, 0.16, mat(L.maskColor || '#14161c'), 0, hy - 0.28, 0.6);
  if (acc.includes('scarf')) block(torso, 1.7, 0.38, 1.25, mat(L.scarf || '#c2410c'), 0, 2.0, 0);
  if (acc.includes('headphones')) { const mh = mat(L.phones || '#111'); block(head, 1.5, 0.16, 0.3, mh, 0, hy + 0.82, 0); block(head, 0.22, 0.6, 0.5, mh, 0.72, hy, 0); block(head, 0.22, 0.6, 0.5, mh, -0.72, hy, 0); }
  if (acc.includes('cape')) { const cp = mesh(rbox(2.3, 3.6, 0.12, 0.05), mat(L.cape || '#7f1d1d'), torso, 0, 0.3, -0.62); cp.rotation.x = 0.08; }
  if (acc.includes('robe')) { block(hips, 2.3, 2.1, 1.3, mat(L.robe || L.shirt), 0, -1.0, 0); }
  if (acc.includes('chain')) { const ch = mesh(new THREE.TorusGeometry(0.62, 0.07, 6, 18), mat('#f5b301', { metalness: 0.8, roughness: 0.25 }), torso, 0, 1.55, 0.5); ch.rotation.x = 0.25; }
  const sc = L.scale || 1; root.scale.setScalar(sc);
  return { kind: 'char', root, body, hips, torso, head, armL, armR, legL, legR, face, faceMat, handR, look: L, scale: sc, curFace: 'smile' };
}

// low-detail crowd person (cheap)
function makeLowChar(R) {
  const g = new THREE.Group();
  const shirt = pick(R, ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#0ea5e9', '#e11d48', '#14b8a6', '#64748b', '#f472b6', '#84cc16']);
  const skin = pick(R, ['#f2c79a', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#f1c27d']);
  const pants = pick(R, ['#1e293b', '#334155', '#1e3a8a', '#3f2a14', '#111827']);
  block(g, 2, 2, 1, mat(pants), 0, 1, 0, { shadow: false });
  block(g, 2, 2, 1, mat(shirt), 0, 3, 0, { shadow: false });
  const aL = new THREE.Group(); aL.position.set(1.5, 3.9, 0); g.add(aL); block(aL, 1, 2, 1, mat(skin), 0, -0.9, 0, { shadow: false });
  const aR = new THREE.Group(); aR.position.set(-1.5, 3.9, 0); g.add(aR); block(aR, 1, 2, 1, mat(skin), 0, -0.9, 0, { shadow: false });
  const hd = block(g, 1.25, 1.25, 1.25, mat(skin), 0, 4.65, 0, { shadow: false });
  const hairc = pick(R, ['#1b1b1b', '#3a2414', '#6b4423', '#d6a756', '#7c2d12', '#111827']);
  block(g, 1.35, 0.35, 1.35, mat(hairc), 0, 5.35, 0, { shadow: false });
  const f = mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: faceTex(pick(R, ['smile', 'laugh', 'grin', 'neutral'])), transparent: true }), g, 0, 4.65, 0.64, false);
  return { root: g, aL, aR, ph: R() * 10 };
}

// ---------- pose / animation ----------
const ZP = { y: 0, fall: 0, side: 0, lean: 0, twist: 0, tilt: 0, hx: 0, hy: 0, hz: 0, alx: 0, alz: 0.06, arx: 0, arz: -0.06, ll: 0, lr: 0 };
const ANIM = {
  idle: (t) => ({ hx: Math.sin(t * 1.3) * 0.03, alz: 0.07 + Math.sin(t * 1.6) * 0.03, arz: -0.07 - Math.sin(t * 1.6) * 0.03, y: Math.sin(t * 2.6) * 0.02 }),
  walk: (t) => { const s = Math.sin(t * 7.5); return { ll: s * 0.65, lr: -s * 0.65, alx: -s * 0.55, arx: s * 0.55, y: Math.abs(Math.cos(t * 7.5)) * 0.12 }; },
  run: (t) => { const s = Math.sin(t * 12); return { ll: s * 1.0, lr: -s * 1.0, alx: -s * 1.05, arx: s * 1.05, y: Math.abs(Math.cos(t * 12)) * 0.28, lean: 0.25, hx: -0.15 }; },
  laugh: (t) => { const b = Math.abs(Math.sin(t * 13)); return { lean: -0.16 - b * 0.08, hx: -0.35, y: b * 0.12, alx: -0.9, alz: -0.35, arx: -0.9, arz: 0.35 }; },
  laughpoint: (t) => { const b = Math.abs(Math.sin(t * 13)); return { lean: -0.12 - b * 0.08, hx: -0.28, y: b * 0.1, alx: -0.9, alz: -0.35, arx: -1.5, arz: 0.05 }; },
  point: () => ({ arx: -1.55, arz: 0.02, lean: 0.05 }),
  shock: (t, p) => { const j = p < 0.35 ? Math.sin((p / 0.35) * Math.PI) * 0.5 : 0; return { y: j, lean: -0.15, hx: -0.12, alx: -0.7, alz: 0.9, arx: -0.7, arz: -0.9 }; },
  sad: (t) => ({ hx: 0.45, lean: 0.12, alz: 0.02, arz: -0.02, y: Math.sin(t * 1.5) * 0.02 }),
  cheer: (t) => { const b = Math.abs(Math.sin(t * 8)); return { y: b * 0.35, alx: -2.9, arx: -2.9, alz: 0.3 + Math.sin(t * 8) * 0.1, arz: -0.3 - Math.sin(t * 8) * 0.1, hx: -0.2 }; },
  armsup: () => ({ alx: -2.9, arx: -2.9, alz: 0.25, arz: -0.25, hx: -0.3 }),
  hold: () => ({ arx: -1.25, arz: 0.38, hx: 0.3, hy: -0.22, lean: 0.05 }),
  holdout: () => ({ arx: -1.5, arz: 0.12, hx: 0.05 }),
  raise: (t) => ({ arx: -3.05, arz: -0.05, hx: -0.25, alz: 0.22, y: Math.sin(t * 3) * 0.03 }),
  crossed: (t) => ({ alx: -1.22, alz: -0.98, arx: -1.22, arz: 0.98, lean: -0.06, hx: -0.08 + Math.sin(t * 1.2) * 0.02 }),
  hips: (t) => ({ alz: 0.42, arz: -0.42, alx: -0.15, arx: -0.15, lean: -0.05, hx: -0.06 + Math.sin(t * 1.2) * 0.02 }),
  punch: (t, p) => { const k = sat(p / 0.16); return { arx: lerp(0.6, -1.6, easeOut(k)), twist: lerp(0.45, -0.35, k), lean: 0.2, alx: -0.6 }; },
  swing: (t, p) => { const k = sat(p / 0.22); return { arx: lerp(-3.0, -0.6, easeIn(k)), lean: lerp(-0.12, 0.3, k), twist: lerp(0.35, -0.25, k) }; },
  windup: (t) => ({ arx: -3.0, arz: -0.1, lean: -0.12, twist: 0.35, hx: -0.1, y: Math.sin(t * 40) * 0.01 }),
  fall: (t, p) => { const k = easeIn(sat(p / 0.42)); return { fall: -1.5 * k, alz: 0.9 * k, arz: -0.9 * k, alx: -1.0 * k, arx: -1.0 * k, hx: -0.25 * k }; },
  lie: () => ({ fall: -1.5, alz: 0.9, arz: -0.9, alx: -0.5, arx: -0.5 }),
  jump: (t, p) => ({ y: Math.max(0, Math.sin(Math.min(p / 0.6, 1) * Math.PI)) * 2, alx: -2.5, arx: -2.5 }),
  lookup: () => ({ hx: -0.6, alz: 0.25, arz: -0.25, lean: -0.08 }),
  float: (t) => ({ y: 1.2 + Math.sin(t * 2) * 0.25, alz: 0.6, arz: -0.6, hx: -0.25 }),
  power: (t) => ({ alz: 0.7, arz: -0.7, alx: 0.2, arx: 0.2, hx: -0.3, lean: -0.1, y: Math.sin(t * 30) * 0.02 }),
  wave: (t) => ({ arx: -2.7, arz: -0.2 + Math.sin(t * 9) * 0.35 }),
  grab: () => ({ alx: -1.5, arx: -1.5, alz: -0.15, arz: 0.15, lean: 0.15 }),
  throw: (t, p) => { const k = sat(p / 0.25); return { arx: lerp(-3, -1.0, k), lean: lerp(-0.15, 0.2, k) }; },
  scared: (t) => ({ lean: -0.2, alx: -1.6, arx: -1.6, alz: -0.3, arz: 0.3, hx: 0.15, y: Math.sin(t * 40) * 0.02 }),
  talk: (t) => ({ hx: Math.sin(t * 5) * 0.04, arx: -0.55 - Math.sin(t * 3) * 0.3 - Math.max(0, Math.sin(t * 1.3)) * 0.35, arz: 0.12, alx: -0.15 - Math.max(0, Math.sin(t * 1.7 + 2)) * 0.35, alz: 0.08 }),
  angry: (t) => ({ lean: 0.15, alz: 0.15, arz: -0.15, hx: 0.1, y: Math.sin(t * 45) * 0.015 }),
  carry: (t) => ({ alx: -1.05, arx: -1.05, alz: -0.42, arz: 0.42, hx: 0.3, y: Math.sin(t * 2.6) * 0.02 }),
  dive: (t, p) => { const k = easeOut(sat(p / 0.5)); return { fall: 1.4 * k, y: Math.sin(k * Math.PI) * 1.5, alx: -3 * k, arx: -3 * k }; },
  flyback: (t, p) => { const k = sat(p / 0.9); return { fall: -1.4 * Math.min(1, k * 2) - k * 2.4, y: Math.sin(k * Math.PI) * 4, alz: 1, arz: -1 }; },
  reach: () => ({ arx: -1.6, arz: 0.1, lean: 0.25, hx: -0.2 }),
  reachup: () => ({ arx: -2.8, arz: 0.0, alx: -0.3, hx: -0.4, y: 0.15 }),
  sneak: (t) => { const s = Math.sin(t * 5); return { ll: s * 0.4, lr: -s * 0.4, lean: 0.35, hx: -0.3, alx: -0.6, arx: -0.6, y: -0.25 }; },
  kneel: () => ({ y: -0.9, lean: 0.3, ll: -1.4, lr: 0.3, hx: 0.3, arx: -1.0, alx: -1.0, alz: -0.3, arz: 0.3 }),
  tremble: (t) => ({ y: Math.sin(t * 50) * 0.03, hx: 0.1, alz: 0.1, arz: -0.1, lean: 0.05 }),
  sit: (t) => ({ y: -1.05, ll: -1.5, lr: -1.5, alx: -0.45, arx: -0.45, alz: 0.1, arz: -0.1, hx: Math.sin(t * 1.2) * 0.03 }),
  sittalk: (t) => ({ y: -1.05, ll: -1.5, lr: -1.5, alx: -0.45, arx: -0.8 - Math.sin(t * 3) * 0.25, arz: 0.1, hx: Math.sin(t * 5) * 0.04 }),
  sitsad: (t) => ({ y: -1.05, ll: -1.5, lr: -1.5, alx: -0.3, arx: -0.3, hx: 0.4, lean: 0.15 }),
  shrug: (t, p) => { const k = Math.sin(sat(p / 0.5) * Math.PI); return { alz: 0.5 + k * 0.4, arz: -0.5 - k * 0.4, alx: -0.6, arx: -0.6, y: k * 0.05, hz: 0.1 }; },
  clap: (t) => { const s = Math.sin(t * 16); return { alx: -1.3, arx: -1.3, alz: -0.35 - s * 0.18, arz: 0.35 + s * 0.18, y: Math.abs(s) * 0.03 }; },
  facepalm: () => ({ arx: -2.6, arz: 0.55, hx: 0.25, lean: 0.08 }),
  think: (t) => ({ arx: -2.2, arz: 0.42, alx: -1.0, alz: -0.6, hx: -0.1, hz: 0.12 + Math.sin(t) * 0.03 }),
  nod: (t) => ({ hx: Math.max(0, Math.sin(t * 7)) * 0.25 }),
  dance: (t) => { const s = Math.sin(t * 8.4); return { y: Math.abs(s) * 0.35, alx: -2.6 + s * 0.3, arx: -0.4 - s * 0.5, alz: 0.3, arz: -0.6, twist: s * 0.3, hx: -0.1, ll: s * 0.4, lr: -s * 0.2 }; },
  dance2: (t) => { const s = Math.sin(t * 8.4), c = Math.cos(t * 8.4); return { y: Math.abs(c) * 0.25, alx: -1.4, arx: -1.4, alz: 0.9 * s, arz: 0.9 * s, side: s * 0.12, hz: -s * 0.2, ll: Math.max(0, s) * 0.6, lr: Math.max(0, -s) * 0.6 }; },
  dance3: (t) => { const s = Math.sin(t * 4.2); return { y: Math.abs(Math.sin(t * 8.4)) * 0.2, arx: -2.9, alx: -2.9, alz: 0.3 + s * 0.3, arz: -0.3 + s * 0.3, twist: s * 0.5, lean: -0.1 }; },
  crouch: (t) => ({ y: -0.9, ll: -1.1, lr: -0.6, lean: 0.35, hx: -0.35, alx: -0.6, arx: -0.6 }),
  flail: (t) => { const s = Math.sin(t * 14); return { ll: s * 1.0, lr: -s * 1.0, alx: -2.6 + s * 0.6, arx: -2.6 - s * 0.6, alz: 0.4, arz: -0.4, y: Math.abs(Math.cos(t * 14)) * 0.3, lean: -0.1, hx: -0.3 }; },
  whisper: () => ({ arx: -2.3, arz: 0.65, lean: 0.12, hx: 0.08, hz: 0.12 }),
  hug: () => ({ alx: -1.4, arx: -1.4, alz: -0.55, arz: 0.55, lean: 0.12 }),
  hipsTalk: (t) => ({ alz: 0.42, alx: -0.15, arx: -0.6 - Math.sin(t * 3) * 0.3, arz: 0.12, lean: -0.05, hx: Math.sin(t * 5) * 0.04 }),
  explain: (t) => ({ alx: -0.9 - Math.sin(t * 3.1) * 0.25, arx: -0.9 - Math.sin(t * 2.7 + 1) * 0.25, alz: -0.15, arz: 0.15, hx: Math.sin(t * 5) * 0.04 }),
  stretch: (t) => ({ alx: -3.0, arx: -3.0, alz: 0.15, arz: -0.15, hx: -0.3, lean: -0.1 }),
};
function evalAnim(spec, t, base) {
  // spec: string | [{t, a, ...overrides}]
  const list = typeof spec === 'string' ? [{ t: 0, a: spec }] : spec || [{ t: 0, a: 'idle' }];
  let i = 0; for (let k = 0; k < list.length; k++) if (list[k].t <= t) i = k;
  const cur = list[i];
  const poseOf = (e, tt) => { const f = ANIM[e.a] || ANIM.idle; const P = { ...ZP, ...f(tt, Math.max(0, tt - e.t), e) }; for (const k in e) if (k in ZP) P[k] += e[k]; return P; };
  const P = poseOf(cur, t);
  if (i > 0 && t - cur.t < 0.22 && !['fall', 'flyback', 'dive', 'punch', 'swing', 'throw'].includes(cur.a)) {
    const prev = poseOf(list[i - 1], t), k = easeIO((t - cur.t) / 0.22);
    for (const key in P) P[key] = lerp(prev[key], P[key], k);
  }
  return P;
}
function applyPose(c, P) {
  c.body.position.y = P.y; c.body.rotation.x = P.fall; c.body.rotation.z = P.side;
  c.torso.rotation.set(P.lean, P.twist, P.tilt); c.head.rotation.set(P.hx, P.hy, P.hz);
  c.armL.rotation.set(P.alx, 0, P.alz); c.armR.rotation.set(P.arx, 0, P.arz);
  c.legL.rotation.x = P.ll; c.legR.rotation.x = P.lr;
}
function tl(spec, t, def) { // timeline value lookup [{t, v}] or plain
  if (spec == null) return def;
  if (!Array.isArray(spec) || typeof spec[0] !== 'object' || spec[0] === null || !('t' in spec[0])) return spec;
  let v = spec[0].v; for (const e of spec) if (e.t <= t) v = e.v; return v;
}

// ---------- items ----------
function makeItem(name, rarity) {
  const g = new THREE.Group(); const col = rc(rarity);
  const shiny = (c, e = 0) => mat(c, { metalness: 0.6, roughness: 0.3, emissive: c, emissiveIntensity: e });
  switch (name) {
    case 'key': { const m = mat('#8a5a2b', { metalness: 0.5, roughness: 0.7 }); const ring = mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 16), m, g, 0, 0.75, 0); block(g, 0.18, 1.3, 0.18, m, 0, -0.1, 0); block(g, 0.4, 0.15, 0.18, m, 0.2, -0.6, 0); block(g, 0.3, 0.15, 0.18, m, 0.15, -0.3, 0); break; }
    case 'compass': { const b = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.22, 20), mat('#7b8088', { metalness: 0.6, roughness: 0.45 }), g); b.rotation.x = Math.PI / 2; const f = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), mat('#e8e2cf'), g, 0, 0, 0.1); f.rotation.x = Math.PI / 2; const n = new THREE.Group(); n.position.z = 0.15; g.add(n); block(n, 0.1, 0.42, 0.04, '#d62828', 0, 0.2, 0); block(n, 0.1, 0.42, 0.04, '#333', 0, -0.2, 0); g.userData.needle = n; mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 10), mat('#7b8088'), g, 0, 0.68, 0); break; }
    case 'pendant': { mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 24), mat('#c9a227', { metalness: 0.8, roughness: 0.3 }), g, 0, 0.55, 0); const gem = mesh(new THREE.OctahedronGeometry(0.45), shiny(col, 0.6), g, 0, -0.2, 0); gem.scale.set(0.8, 1.15, 0.5); break; }
    case 'sword': { block(g, 0.32, 2.6, 0.1, mat('#c7ced8', { metalness: 0.8, roughness: 0.25 }), 0, 1.55, 0); block(g, 1.0, 0.18, 0.24, mat('#6b4f2a'), 0, 0.22, 0); block(g, 0.18, 0.7, 0.18, mat('#3b2a17'), 0, -0.2, 0); block(g, 0.26, 0.2, 0.26, mat('#6b4f2a'), 0, -0.6, 0); break; }
    case 'egg': { const e = mesh(new THREE.SphereGeometry(0.8, 18, 14), mat(rarity === 'trash' ? '#8f959e' : col, { roughness: 0.8 }), g); e.scale.set(1, 1.3, 1); const ck = mat('#2b2f36'); block(g, 0.06, 0.5, 0.05, ck, 0.2, 0.3, 0.77).rotation.z = 0.5; block(g, 0.06, 0.4, 0.05, ck, 0.35, -0.05, 0.72).rotation.z = -0.4; break; }
    case 'gauntlet': { const m = mat('#334155', { metalness: 0.7, roughness: 0.35 }); block(g, 0.9, 0.7, 0.9, m, 0, 0, 0, { round: 0.12 }); block(g, 0.8, 0.5, 0.8, m, 0, 0.55, 0, { round: 0.1 }); for (let i = 0; i < 3; i++) mesh(new THREE.OctahedronGeometry(0.13), glowMat(col, 2.5), g, -0.25 + i * 0.25, 0.1, 0.47, false); break; }
    case 'crown': { const m = mat('#f5b301', { metalness: 0.8, roughness: 0.25, emissive: '#6a4a00' }); mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 8, 1, true), m, g, 0, 0, 0); const cg = new THREE.ConeGeometry(0.15, 0.45, 4); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; mesh(cg, m, g, Math.cos(a) * 0.55, 0.38, Math.sin(a) * 0.55); } mesh(new THREE.OctahedronGeometry(0.14), glowMat(col, 2.5), g, 0, 0.05, 0.6, false); break; }
    case 'halfcrown': { const m = mat('#f5b301', { metalness: 0.8, roughness: 0.25, emissive: '#6a4a00' }); mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 8, 1, true, 0, Math.PI), m, g); const cg = new THREE.ConeGeometry(0.15, 0.45, 4); for (let i = 0; i < 3; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; mesh(cg, m, g, Math.sin(a) * 0.55, 0.38, Math.cos(a) * 0.55); } break; }
    case 'orb': { mesh(new THREE.IcosahedronGeometry(0.6, 1), glowMat(col, 1.6), g, 0, 0, 0, false); mesh(new THREE.IcosahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.6 }), g, 0, 0, 0, false); break; }
    case 'hammer': { block(g, 0.22, 2.4, 0.22, mat('#4a3520'), 0, 0, 0); block(g, 1.4, 0.8, 0.8, mat('#6d28d9', { metalness: 0.5, roughness: 0.35, emissive: col, emissiveIntensity: 0.25 }), 0, 1.25, 0, { round: 0.12 }); break; }
    case 'magnet': { const m = mat('#dc2626', { metalness: 0.4, roughness: 0.4 }); block(g, 0.32, 1.1, 0.32, m, -0.4, 0.1, 0); block(g, 0.32, 1.1, 0.32, m, 0.4, 0.1, 0); block(g, 1.12, 0.32, 0.32, m, 0, -0.45, 0); block(g, 0.34, 0.3, 0.34, '#d1d5db', -0.4, 0.8, 0); block(g, 0.34, 0.3, 0.34, '#d1d5db', 0.4, 0.8, 0); break; }
    case 'cube': { block(g, 1, 1, 1, mat('#0b0b12', { metalness: 0.6, roughness: 0.2 }), 0, 0, 0, { round: 0.08 }); mesh(new THREE.BoxGeometry(1.06, 0.06, 1.06), glowMat(col, 2), g, 0, 0, 0, false); mesh(new THREE.BoxGeometry(0.06, 1.06, 1.06), glowMat(col, 2), g, 0, 0, 0, false); break; }
    case 'coin': { const c = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 18), mat('#f5b301', { metalness: 0.8, roughness: 0.3 }), g); c.rotation.x = Math.PI / 2; break; }
    case 'bag': { block(g, 1.4, 1.2, 1.0, mat('#5b4636'), 0, 0, 0, { round: 0.3 }); block(g, 0.5, 0.4, 0.5, mat('#4a382a'), 0, 0.7, 0, { round: 0.1 }); break; }
    case 'shard': { const s = mesh(new THREE.OctahedronGeometry(0.5), glowMat(col, 2), g, 0, 0, 0, false); s.scale.set(0.5, 1.4, 0.5); break; }
    case 'ticket': { block(g, 1.3, 0.04, 2.0, '#fffbeb', 0, 0, 0); const tt = canvasTex(128, 192, (c) => { c.fillStyle = '#fffbeb'; c.fillRect(0, 0, 128, 192); c.fillStyle = '#1f2937'; c.font = '20px Lilita'; c.textAlign = 'center'; c.fillText('YOUR JOB:', 64, 50); c.fillRect(20, 80, 88, 6); c.fillRect(20, 100, 70, 6); c.fillRect(20, 120, 80, 6); }); const p = mesh(new THREE.PlaneGeometry(1.25, 1.9), new THREE.MeshBasicMaterial({ map: tt }), g, 0, 0.03, 0, false); p.rotation.x = -Math.PI / 2; g.rotation.x = Math.PI / 2; break; }
    case 'pie': { mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.35, 16), mat('#d39b55'), g, 0, 0, 0); mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 16), mat('#b91c1c'), g, 0, 0.2, 0); for (let i = 0; i < 4; i++) block(g, 1.6, 0.06, 0.14, '#e8b56f', 0, 0.28, -0.5 + i * 0.33); break; }
    case 'jar': { mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.0, 14), mat('#dbeafe', { transparent: true, opacity: 0.5, roughness: 0.05 }), g, 0, 0, 0, false); mesh(new THREE.SphereGeometry(0.3, 10, 8), glowMat('#a5f3fc', 2.6), g, 0, 0, 0, false); block(g, 0.6, 0.18, 0.6, '#78716c', 0, 0.58, 0); break; }
    case 'photo': { block(g, 1.4, 1.1, 0.06, '#f5f5f4', 0, 0, 0); mesh(new THREE.PlaneGeometry(1.2, 0.9), mat('#a16207'), g, 0, 0, 0.04, false); break; }
    case 'leash': { const m2 = mat('#dc2626'); block(g, 0.12, 1.8, 0.12, m2, 0, -0.5, 0); mesh(new THREE.TorusGeometry(0.3, 0.07, 6, 12), m2, g, 0, 0.5, 0); break; }
    case 'mic': { block(g, 0.18, 1.0, 0.18, '#1f2937', 0, -0.3, 0); mesh(new THREE.SphereGeometry(0.26, 12, 10), mat('#9ca3af', { metalness: 0.6, roughness: 0.4 }), g, 0, 0.3, 0); break; }
    case 'ballot': { block(g, 1.0, 1.4, 0.05, '#ffffff', 0, 0, 0); block(g, 0.6, 0.08, 0.06, '#111', 0, 0.3, 0.01); block(g, 0.6, 0.08, 0.06, '#111', 0, 0, 0.01); break; }
    case 'icecream': { mesh(new THREE.ConeGeometry(0.35, 1.0, 10), mat('#d39b55'), g, 0, -0.4, 0).rotation.x = Math.PI; mesh(new THREE.SphereGeometry(0.42, 12, 10), mat('#f9a8d4'), g, 0, 0.25, 0); break; }
    case 'retainer': { mesh(new THREE.TorusGeometry(0.35, 0.08, 6, 16, Math.PI), mat('#f472b6'), g, 0, 0, 0); break; }
    case 'umbrella': { block(g, 0.12, 3.2, 0.12, '#1f2937', 0, 0.4, 0); const cn = mesh(new THREE.ConeGeometry(2.4, 1.0, 8, 1, true), mat(col === '#ffffff' ? '#2563eb' : col, { side: THREE.DoubleSide }), g, 0, 2.3, 0); break; }
    case 'balloon': { mesh(new THREE.SphereGeometry(0.55, 14, 12), mat('#38bdf8', { roughness: 0.25, transparent: true, opacity: 0.9 }), g, 0, 0, 0); block(g, 0.12, 0.16, 0.12, '#0ea5e9', 0, -0.55, 0); break; }
    case 'book': { block(g, 1.0, 1.4, 0.3, '#1d4ed8', 0, 0, 0, { round: 0.04 }); block(g, 0.9, 1.3, 0.26, '#f5f5f4', 0.06, 0, 0); break; }
    default: block(g, 0.8, 0.8, 0.8, mat(col), 0, 0, 0, { round: 0.1 });
  }
  return g;
}

// ---------- creatures ----------
function makeDragon(color = '#1f2937', eye = '#ffd84a') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const m = mat(color, { roughness: 0.5 }), mb = mat(new THREE.Color(color).offsetHSL(0, 0, 0.12).getStyle());
  mesh(rbox(2.6, 2.2, 4.2, 0.3), m, body, 0, 3, 0);
  mesh(rbox(2.0, 1.2, 3.4, 0.25), mb, body, 0, 2.1, 0.1);
  const neck = new THREE.Group(); neck.position.set(0, 3.8, 1.8); body.add(neck); mesh(rbox(1.1, 2.2, 1.1, 0.2), m, neck, 0, 0.9, 0.2).rotation.x = 0.35;
  const head = new THREE.Group(); head.position.set(0, 2.1, 0.7); neck.add(head);
  mesh(rbox(1.7, 1.3, 1.8, 0.25), m, head, 0, 0, 0); mesh(rbox(1.3, 0.7, 1.4, 0.2), m, head, 0, -0.15, 1.3);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.45, 0.5); head.add(jaw); mesh(rbox(1.2, 0.35, 1.6, 0.12), mb, jaw, 0, 0, 0.7);
  for (const s of [-1, 1]) { mesh(rbox(0.3, 0.3, 0.12, 0.05), glowMat(eye, 3), head, s * 0.52, 0.25, 0.9, false); const h = mesh(new THREE.ConeGeometry(0.2, 0.9, 4), mat('#e5e7eb'), head, s * 0.5, 0.9, -0.5); h.rotation.x = -0.6; }
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 1.2, 3.8, 0.3); body.add(w); const a = mesh(rbox(3.2, 0.18, 2.4, 0.06), mat(new THREE.Color(color).offsetHSL(0.02, 0.1, -0.05).getStyle()), w, s * 1.6, 0, 0); const w2 = new THREE.Group(); w2.position.set(s * 3.2, 0, 0); w.add(w2); mesh(rbox(2.6, 0.14, 2.0, 0.05), a.material, w2, s * 1.3, 0, -0.2); w.userData.s = s; w.userData.w2 = w2; wings.push(w); }
  let prev = body; const tail = [];
  for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.set(0, i === 0 ? 3 : 0, i === 0 ? -2.1 : -1.1 + i * 0.05); prev.add(seg); const s = 1 - i * 0.16; mesh(rbox(1.1 * s, 1.0 * s, 1.3, 0.15), m, seg, 0, 0, -0.55); tail.push(seg); prev = seg; }
  for (const [x, z] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) mesh(rbox(0.7, 2, 0.8, 0.12), m, body, x, 1, z);
  return { kind: 'dragon', root, body, head, jaw, neck, wings, tail };
}
function makeFox(color = '#f97316') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const m = mat(color), w = mat('#fff7ed');
  mesh(rbox(1.0, 0.9, 1.8, 0.15), m, body, 0, 1.0, 0);
  const head = new THREE.Group(); head.position.set(0, 1.6, 0.9); body.add(head);
  mesh(rbox(1.0, 0.9, 0.9, 0.15), m, head, 0, 0, 0); mesh(rbox(0.5, 0.4, 0.5, 0.1), w, head, 0, -0.15, 0.6); mesh(rbox(0.18, 0.18, 0.1, 0.05), mat('#111'), head, 0, -0.05, 0.86);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(0.22, 0.55, 4), m, head, s * 0.32, 0.65, 0); mesh(rbox(0.14, 0.2, 0.05, 0.03), mat('#111'), head, s * 0.24, 0.12, 0.46); }
  const tail = new THREE.Group(); tail.position.set(0, 1.2, -0.9); body.add(tail); mesh(rbox(0.6, 0.6, 1.4, 0.25), m, tail, 0, 0.3, -0.6).rotation.x = -0.5; mesh(rbox(0.5, 0.5, 0.5, 0.2), w, tail, 0, 0.75, -1.25);
  for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) mesh(rbox(0.3, 0.7, 0.3, 0.08), m, body, x, 0.35, z);
  return { kind: 'fox', root, body, head, tail };
}

// ---------- sky ----------
const TIMES = {
  day: { top: '#3d8fe8', hor: '#cfe7ff', bot: '#9fc4e8', sun: '#fff4dd', sunI: 2.6, hemi: 1.15, sunPos: [30, 50, 25], exp: 1.0, fog: [70, 260], bloom: 0.3, stars: 0, win: 0, clouds: '#ffffff' },
  sunset: { top: '#2b2f77', hor: '#ff8c52', bot: '#e8a07a', sun: '#ffb070', sunI: 2.2, hemi: 0.8, sunPos: [-40, 14, -60], exp: 1.0, fog: [60, 240], bloom: 0.42, stars: 0.15, win: 0.6, clouds: '#ffc6a0' },
  night: { top: '#03050f', hor: '#16204a', bot: '#0a0f24', sun: '#8fb0ff', sunI: 0.75, hemi: 0.5, sunPos: [-25, 45, -20], exp: 1.15, fog: [40, 200], bloom: 0.4, stars: 1, win: 1, clouds: '#2a3358' },
  storm: { top: '#121419', hor: '#3b4150', bot: '#1d2129', sun: '#a9b4c8', sunI: 0.7, hemi: 0.45, sunPos: [10, 40, 10], exp: 1.1, fog: [30, 170], bloom: 0.45, stars: 0, win: 0.8, clouds: '#3a3f4a' },
  blood: { top: '#120005', hor: '#8f1020', bot: '#2a0508', sun: '#ff5a4a', sunI: 1.2, hemi: 0.45, sunPos: [-20, 30, -40], exp: 1.1, fog: [40, 200], bloom: 0.55, stars: 0.4, win: 1, clouds: '#4a0b12' },
  void: { top: '#05030c', hor: '#1a0f33', bot: '#05030c', sun: '#c4b5fd', sunI: 1.0, hemi: 0.35, sunPos: [10, 40, 20], exp: 1.1, fog: [30, 120], bloom: 0.55, stars: 0.6, win: 1, clouds: '#1a0f33' },
};
function makeSky(T) {
  const u = { top: { value: new THREE.Color(T.top) }, hor: { value: new THREE.Color(T.hor) }, bot: { value: new THREE.Color(T.bot) }, sunDir: { value: new THREE.Vector3(...T.sunPos).normalize() }, sunC: { value: new THREE.Color(T.sun) }, dark: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor,bot,sunC,sunDir;uniform float dark;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.?mix(hor,top,pow(h,0.55)):mix(hor,bot,pow(-h,0.4));float s=max(dot(vP,sunDir),0.);c+=sunC*(pow(s,600.)*3.+pow(s,12.)*0.18);c=mix(c,vec3(0.01,0.0,0.02),dark);gl_FragColor=vec4(c,1.);}' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), m); sky.userData.u = u; return sky;
}
function makeStars(R, amt) {
  const n = 900, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, e = Math.acos(1 - R() * 0.95); p[i * 3] = Math.sin(e) * Math.cos(a) * 420; p[i * 3 + 1] = Math.cos(e) * 420; p[i * 3 + 2] = Math.sin(e) * Math.sin(a) * 420; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: amt, fog: false, depthWrite: false }));
}
function makeClouds(R, color) {
  const g = new THREE.Group(); const m = mat(color, { roughness: 1, emissive: color, emissiveIntensity: 0.25 });
  for (let i = 0; i < 16; i++) { const c = new THREE.Group(); const a = R() * Math.PI * 2, d = 120 + R() * 160; c.position.set(Math.cos(a) * d, 55 + R() * 40, Math.sin(a) * d); for (let k = 0; k < 4; k++) block(c, 14 + R() * 14, 4 + R() * 3, 10 + R() * 8, m, (R() - 0.5) * 20, R() * 3, (R() - 0.5) * 10, { shadow: false }); g.add(c); }
  return g;
}
function studTex(base, dark) {
  return canvasTex(128, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const cx = 32 + x * 64, cy = 32 + y * 64; g.fillStyle = dark; g.beginPath(); g.arc(cx + 3, cy + 4, 18, 0, 7); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(cx, cy, 17, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 14, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); }, [1, 1]);
}
function groundPlane(G, color, dark, size = 400, rep = 4) {
  const t = studTex(color, dark); t.repeat.set(size / rep, size / rep);
  const m = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), G, 0, 0, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m;
}

// ---------- environment pieces ----------
const PASTEL = ['#e7d7c1', '#c9d6df', '#f2c6b4', '#d4e2c6', '#e9c8d9', '#cfc4e6', '#f3e0a7', '#b8d8e8', '#e5b9a0', '#d9d9d9'];
function makeSign(text, w, h, bg = '#1f2a44', fg = '#ffd84a') {
  const t = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, cw - 20, ch - 20); g.fillStyle = fg; g.font = `${Math.round(ch * 0.55)}px Lilita`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 4); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 }));
}
class WindowBatch { // instanced windows for performance
  constructor() { this.list = []; }
  add(x, y, z, ry, w = 1.6, h = 2) { this.list.push([x, y, z, ry, w, h]); }
  build(G, T, R) {
    if (!this.list.length) return;
    const lit = new THREE.MeshStandardMaterial({ color: '#3a4a66', emissive: '#ffcf7a', emissiveIntensity: 0, roughness: 0.3, metalness: 0.2 });
    const im = new THREE.InstancedMesh(BOX, lit, this.list.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const cols = [];
    this.list.forEach(([x, y, z, ry, w, h], i) => { e.set(0, ry, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(w, h, 0.25)); im.setMatrixAt(i, m4); const on = R() < 0.55 + 0.3 * T.win; const c = new THREE.Color(on && T.win > 0.3 ? pick(R, ['#ffe2a8', '#ffd27a', '#fff1cf', '#b9e1ff']) : '#9fb3c8'); if (on && T.win > 0.3) c.multiplyScalar(1 + T.win * 0.7); else if (T.win > 0.3) c.set('#1b2438'); im.setColorAt(i, c); });
    im.material = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: T.win < 0.3 }); im.instanceColor.needsUpdate = true;
    G.add(im);
  }
}
function house(G, WB, R, x, z, ry, T, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  const w = o.w || 8 + Math.floor(R() * 5), h = o.h || 7 + Math.floor(R() * 9), d = o.d || 8;
  const col = o.color || pick(R, PASTEL);
  block(g, w, h, d, col, 0, h / 2, 0);
  block(g, w + 0.6, 0.6, d + 0.6, new THREE.Color(col).offsetHSL(0, 0, -0.18).getStyle(), 0, h + 0.3, 0);
  if (R() < 0.5 && !o.flat) { const r = block(g, w * 0.72, w * 0.72, d + 0.4, pick(R, ['#8b3a3a', '#3f5a7a', '#5b4b3a', '#2f5d50']), 0, h, 0); r.rotation.z = Math.PI / 4; r.scale.set(w * 0.72, w * 0.72, d + 0.4); }
  block(g, 1.8, 3, 0.3, '#5a3b22', 0, 1.5, d / 2 + 0.1);
  block(g, 2.4, 3.5, 0.2, '#f5f0e6', 0, 1.75, d / 2 + 0.02); block(g, 1.8, 3, 0.3, '#5a3b22', 0, 1.5, d / 2 + 0.12);
  block(g, 0.18, 0.18, 0.12, '#d4a017', 0.6, 1.5, d / 2 + 0.3, { shadow: false });
  block(g, 3, 0.4, 1.2, '#9a948a', 0, 0.2, d / 2 + 0.6); block(g, w, 0.4, 0.3, new THREE.Color(col).offsetHSL(0, 0, -0.1).getStyle(), 0, 0.2, d / 2 + 0.05, { shadow: false });
  if (o.porch) { block(g, 4.2, 0.25, 2.2, '#7a5230', 0, 3.6, d / 2 + 1.1); for (const s of [-1, 1]) block(g, 0.22, 3.6, 0.22, '#f5f0e6', s * 1.9, 1.8, d / 2 + 2); }
  if (R() < 0.45) block(g, 1.2, 3, 1.2, '#7c4a3a', w * 0.28, h + 1.6, -d * 0.2);
  const rows = Math.max(1, Math.floor((h - 3) / 3.2)), cols = Math.max(1, Math.floor(w / 3));
  const cosr = Math.cos(ry), sinr = Math.sin(ry);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (r === 0 && Math.abs((c + 0.5) / cols - 0.5) < 0.18) continue; const lx = -w / 2 + (c + 0.5) * (w / cols), ly = 4.2 + r * 3.2, lz = d / 2 + 0.05; WB.add(x + lx * cosr + lz * sinr, ly, z - lx * sinr + lz * cosr, ry); block(g, 2.0, 0.22, 0.4, '#f5f0e6', lx, ly - 1.1, lz + 0.15, { shadow: false }); }
  return g;
}
function lamp(G, x, z, T, lights) {
  block(G, 0.35, 7, 0.35, '#2b2f36', x, 3.5, z);
  block(G, 1.6, 0.25, 0.35, '#2b2f36', x, 7, z);
  mesh(rbox(0.8, 0.6, 0.8, 0.1), T.win > 0.3 ? glowMat('#ffd58a', 3) : mat('#f5e6c8'), G, x, 6.7, z, false);
  if (T.win > 0.5 && lights && lights.n < 4) { const L = new THREE.PointLight('#ffc874', 30, 22, 1.6); L.position.set(x, 6.2, z); G.add(L); lights.n++; }
}
function tree(G, R, x, z, s = 1) {
  block(G, 0.9 * s, 4 * s, 0.9 * s, '#6b4423', x, 2 * s, z);
  const c = pick(R, ['#2f8f4e', '#3fa45b', '#27733f', '#4caf50']);
  block(G, 4.2 * s, 3.2 * s, 4.2 * s, c, x, 5.4 * s, z, { round: 0.4 });
  block(G, 3 * s, 2.2 * s, 3 * s, new THREE.Color(c).offsetHSL(0, 0, 0.06).getStyle(), x, 7.4 * s, z, { round: 0.4 });
}
function fountain(G, x, z, ctx) {
  const stone = '#b9b2a6';
  const base = mesh(new THREE.CylinderGeometry(6, 6.3, 1.4, 8), mat(stone), G, x, 0.7, z);
  const water = mesh(new THREE.CylinderGeometry(5.4, 5.4, 0.2, 8), new THREE.MeshStandardMaterial({ color: '#3aa0d8', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85, emissive: '#0b4a7a', emissiveIntensity: 0.4 }), G, x, 1.25, z, false);
  mesh(new THREE.CylinderGeometry(1, 1.3, 3.4, 8), mat(stone), G, x, 2.4, z);
  mesh(new THREE.CylinderGeometry(2.4, 2, 0.6, 8), mat(stone), G, x, 4.1, z);
  const jets = [];
  for (let i = 0; i < 3; i++) { const j = mesh(new THREE.CylinderGeometry(0.25 - i * 0.05, 0.4, 2.5, 8), new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.55, emissive: '#5fb8ff', emissiveIntensity: 0.3 }), G, x, 5.6, z, false); jets.push(j); }
  ctx.updaters.push((t) => { water.material.emissiveIntensity = 0.35 + Math.sin(t * 3) * 0.08; jets.forEach((j, i) => { j.scale.y = 1 + Math.sin(t * 6 + i * 2) * 0.12; j.position.y = 5.6 + i * 0.3; }); });
  ctx.water = { x, z, y: 1.3 };
}
function clockTower(G, x, z, T, ctx, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
  const stone = o.color || '#8c8577', dark = '#5c564b';
  block(g, 12, 3, 12, dark, 0, 1.5, 0);
  block(g, 10, 40, 10, stone, 0, 21, 0);
  for (const s of [-1, 1]) for (const s2 of [-1, 1]) block(g, 1.4, 40, 1.4, dark, s * 5, 21, s2 * 5);
  block(g, 11.5, 1, 11.5, dark, 0, 34, 0); block(g, 11.5, 1, 11.5, dark, 0, 41, 0);
  const roof = mesh(new THREE.ConeGeometry(9, 14, 4), mat('#3b2f4a'), g, 0, 48, 0); roof.rotation.y = Math.PI / 4;
  const ct = canvasTex(256, 256, (c) => { c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 10; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillStyle = '#222'; c.fillRect(128 + Math.cos(a) * 95 - 6, 128 + Math.sin(a) * 95 - 6, 12, 12); } c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(185, 150); c.stroke(); });
  const cm = new THREE.MeshStandardMaterial({ map: ct, emissive: '#fff3c4', emissiveMap: ct, emissiveIntensity: T.win > 0.3 ? 0.9 : 0.1 });
  for (let i = 0; i < 4; i++) { const p = mesh(new THREE.PlaneGeometry(7, 7), cm, g, Math.sin(i * Math.PI / 2) * 5.06, 37.5, Math.cos(i * Math.PI / 2) * 5.06, false); p.rotation.y = i * Math.PI / 2; }
  block(g, 4.2, 6.5, 0.4, '#3a2a1a', 0, 3.25 + 3, 5.05);
  const doorGlow = mesh(new THREE.PlaneGeometry(3.8, 6.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.glow || '#ffd84a').multiplyScalar(3), transparent: true, opacity: 0, toneMapped: false }), g, 0, 6.3, 5.3, false);
  mesh(new THREE.TorusGeometry(0.25, 0.08, 6, 12), glowMat(o.glow || '#ffd84a', 2), g, 0.8, 6, 5.35, false);
  ctx.tower = { g, doorGlow, x, z };
  return g;
}
function stall(G, R, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  block(g, 6, 2, 3, '#8b5a2b', 0, 1, 0);
  for (const [px, pz] of [[-2.8, -1.4], [2.8, -1.4], [-2.8, 1.4], [2.8, 1.4]]) block(g, 0.3, 5.5, 0.3, '#5a3b22', px, 2.75, pz);
  const c1 = pick(R, ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed']);
  const at = canvasTex(256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : c1; c.fillRect(i * 32, 0, 32, 64); } });
  const aw = mesh(new THREE.BoxGeometry(6.8, 0.25, 3.8), new THREE.MeshStandardMaterial({ map: at }), g, 0, 5.6, 0); aw.rotation.x = 0.12;
  for (let i = 0; i < 5; i++) block(g, 0.7, 0.7, 0.7, pick(R, ['#fbbf24', '#ef4444', '#a3e635', '#60a5fa', '#f472b6', '#d6d3d1']), -2 + i, 2.35, (R() - 0.5), { round: 0.12 });
}
function lowCrowdRing(G, R, ctx, cx, cz, r0, r1, a0, a1, n, y0 = 0, step = 0) {
  for (let i = 0; i < n; i++) {
    const a = a0 + R() * (a1 - a0), rr = r0 + R() * (r1 - r0); const p = makeLowChar(R);
    const tier = step ? Math.floor((rr - r0) / step) : 0;
    p.root.position.set(cx + Math.cos(a) * rr, y0 + tier * 1.6, cz + Math.sin(a) * rr); p.root.lookAt(cx, p.root.position.y, cz); p.root.scale.setScalar(0.9 + R() * 0.15);
    G.add(p.root); ctx.lowCrowd.push(p);
  }
}

// ---------- environments ----------
function buildEnv(scene, S, R, T, ctx) {
  const G = new THREE.Group(); scene.add(G); const WB = new WindowBatch(); const lights = { n: 0 };
  const type = S.env.type || 'street';
  const ring = (rad, n, start = 0, span = Math.PI * 2, o = {}) => { for (let i = 0; i < n; i++) { const a = start + (i + 0.5) / n * span; house(G, WB, R, Math.sin(a) * rad, Math.cos(a) * rad, a + Math.PI, T, o); } };
  ctx.floorY = 0;
  const H = { block, mesh, mat, rbox, glowMat, canvasTex, makeSign, pick, studTex, groundPlane, house, lamp, tree, fountain, clockTower, stall, softDot };
  if (buildEnvV2(type, G, S, R, T, ctx, WB, lights, H)) { WB.build(G, T, R); return G; }
  if (type === 'street') {
    groundPlane(G, '#5d9e4a', '#4b8a3b');
    const road = mesh(new THREE.PlaneGeometry(400, 10), mat('#3a3d44', { roughness: 0.95 }), G, 0, 0.02, 0); road.rotation.x = -Math.PI / 2; road.castShadow = false;
    for (let i = -20; i < 20; i++) { const d = mesh(new THREE.PlaneGeometry(3, 0.35), mat('#e8e2c8'), G, i * 7, 0.04, 0, false); d.rotation.x = -Math.PI / 2; }
    for (const s of [-1, 1]) block(G, 400, 0.3, 4, '#a7a29a', 0, 0.15, s * 7);
    for (let i = -6; i <= 6; i++) { house(G, WB, R, i * 13 + (R() - 0.5) * 2, -15, 0, T); house(G, WB, R, i * 13 + (R() - 0.5) * 2, 28, Math.PI, T); }
    for (let i = -5; i <= 5; i++) { lamp(G, i * 14 + 3, -6.5, T, lights); if (R() < 0.7) tree(G, R, i * 14 + 9, -8.3, 0.8); }
  } else if (type === 'school') {
    groundPlane(G, '#5d9e4a', '#4b8a3b');
    const yard = mesh(new THREE.PlaneGeometry(70, 44), new THREE.MeshStandardMaterial({ map: studTex('#c9c2b4', '#b0a898'), roughness: 0.9 }), G, 0, 0.03, -2); yard.rotation.x = -Math.PI / 2; yard.material.map.repeat.set(17, 11); yard.castShadow = false;
    const sch = new THREE.Group(); sch.position.set(0, 0, -26); G.add(sch);
    block(sch, 56, 16, 12, '#c8553d', 0, 8, 0); block(sch, 58, 1.2, 13, '#f1e6d2', 0, 16.4, 0); block(sch, 14, 22, 13, '#b4442f', 0, 11, 0.5); block(sch, 15, 1.2, 14, '#f1e6d2', 0, 22.4, 0.5);
    for (let i = -3; i <= 3; i++) block(sch, 1.2, 8, 1.2, '#f1e6d2', i * 2.2, 4, 7.4);
    block(sch, 8, 7, 0.4, '#2c3e50', 0, 3.5, 7.0);
    for (let r = 0; r < 3; r++) for (let c = -11; c <= 11; c++) { if (Math.abs(c) < 3 && r < 2) continue; WB.add(c * 2.4, 3.5 + r * 4.5, -26 + 6.1, 0, 1.6, 2.4); }
    const sign = makeSign('BLOCKHAVEN ACADEMY', 18, 2.6); sign.position.set(0, 18.6, -26 + 7.1); G.add(sign);
    block(G, 0.3, 20, 0.3, '#d1d5db', 16, 10, -12); const flag = block(G, 4, 2.4, 0.1, '#2563eb', 18, 18.5, -12);
    ctx.updaters.push((t) => { flag.rotation.y = Math.sin(t * 3) * 0.2; });
    fountain(G, 0, -8, ctx);
    for (const s of [-1, 1]) { tree(G, R, s * 22, -10); tree(G, R, s * 30, 2); tree(G, R, s * 26, 14); block(G, 5, 0.5, 1.6, '#7a5230', s * 14, 1.4, 4); block(G, 0.4, 1.4, 1.4, '#3b3b3b', s * 14 - 2.2, 0.7, 4); block(G, 0.4, 1.4, 1.4, '#3b3b3b', s * 14 + 2.2, 0.7, 4); }
    ring(60, 14, Math.PI * 0.35, Math.PI * 1.3);
    for (const i of [-2, -1, 1, 2]) lamp(G, i * 13, 12, T, lights);
  } else if (type === 'plaza') {
    groundPlane(G, '#5d9e4a', '#4b8a3b');
    const pz = mesh(new THREE.CylinderGeometry(34, 34, 0.12, 24), new THREE.MeshStandardMaterial({ map: studTex('#cfc6b4', '#b8ae9a'), roughness: 0.9 }), G, 0, 0.06, 0); pz.material.map.repeat.set(17, 17); pz.castShadow = false;
    fountain(G, 0, -10, ctx);
    clockTower(G, 0, -52, T, ctx, S.env);
    ring(50, 16, Math.PI * 0.25, Math.PI * 1.5);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; lamp(G, Math.sin(a) * 30, Math.cos(a) * 30, T, lights); }
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; const b = block(G, 2, 5, 0.1, pick(R, ['#dc2626', '#2563eb', '#f59e0b', '#7c3aed']), Math.sin(a) * 33, 10, -Math.cos(a) * 33); b.lookAt(0, 10, 0); block(G, 0.25, 14, 0.25, '#444', Math.sin(a) * 33, 7, -Math.cos(a) * 33); }
  } else if (type === 'tower') {
    groundPlane(G, '#46703c', '#3b5f33');
    const cob = mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: studTex('#7d7a73', '#67645e'), roughness: 0.95 }), G, 0, 0.03, -6); cob.rotation.x = -Math.PI / 2; cob.material.map.repeat.set(15, 15); cob.castShadow = false;
    clockTower(G, 0, -14, T, ctx, S.env);
    for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; block(G, 0.3, 3, 0.3, '#1f2937', i * 2, 1.5, -5); }
    block(G, 26, 0.25, 0.2, '#1f2937', 0, 2.7, -5);
    ring(55, 12, Math.PI * 0.3, Math.PI * 1.4);
    lamp(G, -7, -4, T, lights); lamp(G, 7, -4, T, lights);
    for (const s of [-1, 1]) tree(G, R, s * 14, -8, 1.1);
  } else if (type === 'market') {
    groundPlane(G, '#c9b99a', '#b5a585', 400, 4);
    for (let i = -4; i <= 4; i++) { stall(G, R, i * 9, -9, 0); if (Math.abs(i) > 0) stall(G, R, i * 9, 11, Math.PI); }
    for (let i = -6; i <= 6; i++) { house(G, WB, R, i * 12, -22, 0, T); house(G, WB, R, i * 12, 24, Math.PI, T); }
    const lm = glowMat('#ffb347', 3);
    for (let i = -16; i <= 16; i++) mesh(rbox(0.5, 0.6, 0.5, 0.15), lm, G, i * 2.3, 9 + Math.cos(i * 0.4) * 0.6, -1, false);
    block(G, 80, 0.06, 0.06, '#222', 0, 9.4, -1, { shadow: false });
    lamp(G, -12, 2, T, lights); lamp(G, 12, 2, T, lights);
  } else if (type === 'arena') {
    groundPlane(G, '#7a6a55', '#6a5b48');
    ctx.floorY = 1.2;
    const st = mesh(new THREE.CylinderGeometry(15, 15.5, 1.2, 8), mat('#8d8f96'), G, 0, 0.6, 0);
    const ringM = mesh(new THREE.CylinderGeometry(15.1, 15.1, 0.08, 8, 1, true), glowMat(S.env.glow || '#f59e0b', 2.5), G, 0, 1.22, 0, false);
    const tiers = new THREE.Group(); G.add(tiers);
    for (let k = 0; k < 6; k++) { const r = 24 + k * 2.6; const tg = mesh(new THREE.CylinderGeometry(r + 1.3, r + 1.3, 1.6, 32, 1, true), mat(k % 2 ? '#5b5f69' : '#6b6f79', { side: THREE.DoubleSide }), tiers, 0, 0.8 + k * 1.6, 0); }
    lowCrowdRing(G, R, ctx, 0, 0, 24.5, 38, 0, Math.PI * 2, 230, 1.6, 2.6);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; block(G, 0.8, 12, 0.8, '#3a3a3a', Math.cos(a) * 20, 6, Math.sin(a) * 20); mesh(rbox(1.2, 1.2, 1.2, 0.2), glowMat('#ffb347', 3), G, Math.cos(a) * 20, 12.6, Math.sin(a) * 20, false); }
    const sp = new THREE.SpotLight('#fff2d6', 400, 80, 0.5, 0.5, 1.2); sp.position.set(0, 40, 10); sp.target.position.set(0, 0, 0); G.add(sp, sp.target);
  } else if (type === 'rooftop' || type === 'machine') {
    ctx.noGround = true;
    block(G, 30, 2, 30, '#5b5f66', 0, -1, 0);
    for (const [x, z, w, d] of [[0, -15, 30, 0.8], [0, 15, 30, 0.8], [-15, 0, 0.8, 30], [15, 0, 0.8, 30]]) block(G, w, 1.2, d, '#4a4e55', x, 0.6, z);
    block(G, 3, 2, 3, '#9aa1a9', -9, 1, -9); block(G, 3, 2, 3, '#9aa1a9', -9, 1, -5); block(G, 2, 8, 2, '#2b2f36', 10, 4, -10); mesh(new THREE.CylinderGeometry(2.4, 2.4, 4, 10), mat('#6b4a2f'), G, 10, 9, -10);
    block(G, 0.2, 10, 0.2, '#888', -12, 5, 11); const blink = mesh(rbox(0.5, 0.5, 0.5, 0.1), glowMat('#ff2020', 4), G, -12, 10.2, 11, false);
    ctx.updaters.push((t) => { blink.visible = Math.sin(t * 4) > 0; });
    for (let i = 0; i < 90; i++) { const a = R() * Math.PI * 2, d = 24 + R() * 150; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 20 && Math.abs(z) < 20) continue; const h = d < 60 ? -4 - R() * 30 : -40 + R() * 70; const w = 8 + R() * 10; const top = h; block(G, w, top + 60, w, pick(R, ['#2d3748', '#374151', '#1f2937', '#334155', '#3f3f46']), x, (top - 60) / 2, z); const rows = Math.min(14, Math.floor((top + 60) / 4)); for (let r = 1; r < rows; r++) for (let c = 0; c < 2; c++) { WB.add(x - w / 4 + c * w / 2, top - r * 4, z + w / 2 + 0.1, 0, 1.6, 2); WB.add(x + w / 2 + 0.1, top - r * 4, z - w / 4 + c * w / 2, Math.PI / 2, 1.6, 2); } }
    if (type === 'machine') {
      const m = new THREE.Group(); m.position.set(0, 0, -8); G.add(m);
      mesh(new THREE.CylinderGeometry(5, 6, 3, 12), mat('#3f4652', { metalness: 0.6, roughness: 0.4 }), m, 0, 1.5, 0);
      const barrel = new THREE.Group(); barrel.position.y = 3; m.add(barrel); barrel.rotation.x = -0.25;
      mesh(new THREE.CylinderGeometry(2.2, 3, 14, 12), mat('#59616e', { metalness: 0.7, roughness: 0.3 }), barrel, 0, 7, 0);
      for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(2.6 - i * 0.12, 0.25, 8, 20), glowMat(S.env.glow || '#38bdf8', 2.5), barrel, 0, 2.5 + i * 3, 0, false).rotation.x = Math.PI / 2;
      const core = mesh(new THREE.IcosahedronGeometry(1.6, 1), glowMat(S.env.glow || '#38bdf8', 2), m, 0, 4, 0, false);
      for (const [cx, cz] of [[-11, 2], [11, 2], [-11, -3]]) { block(G, 3, 2.2, 1.4, '#1f2937', cx, 1.1, cz, { round: 0.1 }); mesh(new THREE.PlaneGeometry(2.4, 1.2), glowMat(pick(R, ['#22d3ee', '#4ade80', '#f43f5e']), 1.5), G, cx, 2.0, cz + 0.72, false); }
      for (let i = 0; i < 6; i++) { const c = block(G, 0.3, 0.3, 10, '#111', -4 + i * 1.6, 0.15, -2); }
      ctx.machine = { barrel, core };
      ctx.updaters.push((t) => { core.rotation.y = t; core.rotation.x = t * 0.7; });
    }
  } else if (type === 'room') {
    ctx.noGround = true;
    const fl = mesh(new THREE.PlaneGeometry(22, 18), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#a0703f' : '#946635'; c.fillRect(0, i * 32, 256, 32); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, i * 32 + 30, 256, 2); } }, [3, 3]), roughness: 0.8 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
    const wallC = S.env.wall || '#c9b8e8';
    block(G, 22, 14, 0.5, wallC, 0, 7, -7); block(G, 0.5, 14, 18, wallC, -11, 7, 2); block(G, 0.5, 14, 18, wallC, 11, 7, 2);
    block(G, 22, 0.6, 18, '#efe7da', 0, 14, 2);
    const win = mesh(new THREE.PlaneGeometry(6, 4.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.win > 0.5 ? '#1b2a5a' : '#a8d8ff').multiplyScalar(T.win > 0.5 ? 1 : 1.3), toneMapped: false }), G, 4, 7.5, -6.7, false);
    block(G, 6.6, 0.4, 0.6, '#f5f5f5', 4, 5.1, -6.6); block(G, 6.6, 0.4, 0.6, '#f5f5f5', 4, 9.9, -6.6); block(G, 0.3, 4.8, 0.5, '#f5f5f5', 4, 7.5, -6.6);
    block(G, 5, 1.4, 8, '#7a5230', -7.5, 0.7, -2.5); block(G, 4.6, 0.8, 7.6, pick(R, ['#3b82f6', '#ef4444', '#22c55e']), -7.5, 1.8, -2.5); block(G, 3.2, 0.6, 1.6, '#f8fafc', -7.5, 2.4, -5.4);
    block(G, 5, 0.4, 2.6, '#8b5a2b', 7.5, 3.2, -5.2); block(G, 0.4, 3, 0.4, '#5a3b22', 5.3, 1.5, -6.2); block(G, 0.4, 3, 0.4, '#5a3b22', 9.7, 1.5, -6.2);
    mesh(new THREE.PlaneGeometry(3, 4), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#7f1d1d', emissiveIntensity: 0.3 }), G, -4, 8, -6.7, false);
    const L = new THREE.PointLight('#ffd9a0', 60, 30, 1.4); L.position.set(0, 11, 2); G.add(L);
  } else if (type === 'void') {
    ctx.noGround = true;
    const gt = canvasTex(256, 256, (c) => { c.fillStyle = '#07060f'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(140,110,255,0.55)'; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256); }, [60, 60]);
    const fl = mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: gt, emissive: '#ffffff', emissiveMap: gt, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.5 }), G, 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  } else if (type === 'forest') {
    groundPlane(G, '#3f7a35', '#356a2d');
    for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, d = 12 + R() * 70; tree(G, R, Math.cos(a) * d, Math.sin(a) * d, 0.9 + R() * 0.8); }
  }
  if (!ctx.noGround && type !== 'street' && type !== 'school' && type !== 'plaza' && type !== 'tower' && type !== 'market' && type !== 'arena' && type !== 'forest') groundPlane(G, '#5d9e4a', '#4b8a3b');
  WB.build(G, T, R);
  return G;
}

// ---------- FX ----------
function beamMaterial(color) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 wp=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-wp.xyz);gl_Position=projectionMatrix*wp;}',
    fragmentShader: 'uniform vec3 c;uniform float o;uniform float t;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float rim=abs(dot(vN,vV));float core=pow(rim,2.4);float fade=smoothstep(0.,0.03,vUv.y)*(1.-smoothstep(0.35,1.,vUv.y)*0.9);float st=0.8+0.2*sin(vUv.y*120.-t*14.);gl_FragColor=vec4(c*(core*1.5+0.05)*st*fade*o,1.);}' });
}
function makeBeam(color, width = 1.6, height = 220) {
  const g = new THREE.Group();
  const outer = mesh(new THREE.CylinderGeometry(width, width, height, 20, 1, true), beamMaterial(color), g, 0, height / 2, 0, false);
  const inner = mesh(new THREE.CylinderGeometry(width * 0.35, width * 0.35, height, 12, 1, true), beamMaterial('#ffffff'), g, 0, height / 2, 0, false);
  g.userData.mats = [outer.material, inner.material]; return g;
}
function makeGlowSprite(color, size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  s.scale.setScalar(size); return s;
}
function makePoints(n, color, size) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ map: softDot(), color: new THREE.Color(color).multiplyScalar(2), size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
}

// ---------- overlay (2D) ----------
const COLORS = { '*': '#ffd84a', '_': '#ff4b4b', '%': '#5ce1ff', '~': '#c084fc', '+': '#4ade80', '^': '#ffb020', '=': '#cbd5e1' };
function parseRich(text) {
  const words = []; let col = null, cur = '', curCol = null;
  const push = () => { if (cur) words.push({ w: cur, c: curCol }); cur = ''; };
  for (const ch of text) {
    if (COLORS[ch]) { push(); col = col ? null : COLORS[ch]; curCol = col; continue; }
    if (ch === ' ') { push(); words.push({ sp: true }); curCol = col; continue; }
    if (ch === '\n') { push(); words.push({ br: true }); curCol = col; continue; }
    if (!cur) curCol = col; cur += ch;
  }
  push();
  // merge adjacent non-space tokens into word groups
  const out = []; let g = null;
  for (const t of words) { if (t.sp || t.br) { if (g) out.push(g); g = null; if (t.br) out.push({ br: true }); continue; } if (!g) g = { parts: [] }; g.parts.push(t); }
  if (g) out.push(g);
  return out;
}
const STYLE = {
  hook: { font: 'Luckiest', size: 104, y: 0.2, stroke: 0.2, gap: 0.085, maxW: 0.9 },
  cap: { font: 'Lilita', size: 84, y: 0.735, stroke: 0.2, gap: 0.075, maxW: 0.88 },
  say: { font: 'Lilita', size: 76, y: 0.69, stroke: 0.2, gap: 0.06, maxW: 0.84 },
  big: { font: 'Luckiest', size: 200, y: 0.43, stroke: 0.14, gap: 0.0, maxW: 0.94 },
  mid: { font: 'Luckiest', size: 120, y: 0.45, stroke: 0.18, gap: 0.08, maxW: 0.9 },
  top: { font: 'Lilita', size: 48, y: 0.075, stroke: 0, gap: 0, maxW: 0.9 },
};
function layoutText(ctx, items, st, size) {
  ctx.font = `${size}px ${st.font}`;
  const space = ctx.measureText(' ').width, maxW = W * st.maxW;
  const lines = [[]]; let lw = 0;
  for (const it of items) {
    if (it.br) { lines.push([]); lw = 0; continue; }
    it.width = it.parts.reduce((a, p) => a + ctx.measureText(p.w).width, 0);
    if (lw > 0 && lw + space + it.width > maxW) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(it); lw += (lw > 0 ? space : 0) + it.width;
  }
  return { lines: lines.filter((l) => l.length), space };
}
function drawRich(ctx, tx, lt) {
  const st = { ...STYLE[tx.s || 'cap'], ...(tx.o || {}) };
  const t0 = tx.t0 || 0, t1 = tx.t1 ?? 999;
  if (lt < t0 || lt > t1) return;
  const items = parseRich(tx.x);
  let size = st.size; let L = layoutText(ctx, items, st, size);
  while (L.lines.length > (tx.s === 'big' ? 2 : 4) && size > 40) { size *= 0.9; L = layoutText(ctx, items, st, size); }
  if (tx.s === 'big') { const wmax = Math.max(...L.lines.map((l) => l.reduce((a, w) => a + w.width, 0) + (l.length - 1) * L.space)); if (wmax > W * 0.94) { size *= (W * 0.94) / wmax; L = layoutText(ctx, items, st, size); } }
  const lh = size * 1.12; const yc = H * (tx.y ?? st.y);
  const totalH = L.lines.length * lh; let y0 = yc - totalH / 2 + lh / 2;
  const fadeOut = sat((t1 - lt) / 0.18);
  let wi = 0;
  if (tx.s === 'top') {
    ctx.font = `${size}px ${st.font}`; const txt = items.map((i) => i.br ? '' : i.parts.map((p) => p.w).join('')).join(' ');
    const w = ctx.measureText(txt).width + 60; const a = sat((lt - t0) / 0.3) * fadeOut;
    ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#000'; roundRect(ctx, W / 2 - w / 2, yc - size * 0.75, w, size * 1.4, size * 0.7); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, yc + 2); ctx.globalAlpha = 1; return;
  }
  if (tx.s === 'say' && tx.who) {
    const nameSize = size * 0.62; ctx.font = `${nameSize}px Luckiest`; const nw = ctx.measureText(tx.who).width + 50; const a = sat((lt - t0) / 0.15) * fadeOut;
    const ny = y0 - lh * 0.5 - nameSize * 0.95; ctx.globalAlpha = a; ctx.fillStyle = tx.c || '#ffd84a'; roundRect(ctx, W / 2 - nw / 2, ny - nameSize * 0.62, nw, nameSize * 1.3, 18); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx.who, W / 2, ny + 4); ctx.globalAlpha = 1;
  }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const punch = tx.s === 'big' ? easeBack(sat((lt - t0) / 0.28)) : 1;
  for (const line of L.lines) {
    const lwid = line.reduce((a, w) => a + w.width, 0) + (line.length - 1) * L.space; let x = W / 2 - lwid / 2;
    for (const it of line) {
      const ws = t0 + wi * (tx.gap ?? st.gap) + 0.02; const k = sat((lt - ws) / 0.16);
      if (k > 0) {
        const sc = tx.s === 'big' ? lerp(2.2, 1, punch) : lerp(1.45, 1, easeBack(k)); const alpha = sat(k * 2) * fadeOut;
        const cx = x + it.width / 2;
        ctx.save(); ctx.translate(cx, y0); ctx.scale(sc, sc);
        if (tx.s === 'big' && tx.shake !== false) ctx.translate(Math.sin(lt * 60) * 3 * sat(1 - (lt - t0) / 0.6), 0);
        ctx.globalAlpha = alpha; ctx.font = `${size}px ${st.font}`;
        let px = -it.width / 2;
        for (const p of it.parts) {
          const pw = ctx.measureText(p.w).width;
          ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(p.w, px + size * 0.03, size * 0.09);
          if (st.stroke) { ctx.lineWidth = size * st.stroke; ctx.strokeStyle = '#000'; ctx.strokeText(p.w, px, 0); }
          const col = p.c || tx.c || '#ffffff';
          if (tx.s === 'big' || p.c) { ctx.shadowColor = col; ctx.shadowBlur = tx.s === 'big' ? 50 : 22; }
          ctx.fillStyle = col; ctx.fillText(p.w, px, 0); ctx.shadowBlur = 0;
          px += pw;
        }
        ctx.restore();
      }
      x += it.width + L.space; wi++;
    }
    y0 += lh;
  }
  ctx.globalAlpha = 1;
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const GLITCH_CH = '#$%&@!?/\\<>[]{}01X';
function glitchStr(s, t, amt) { let o = ''; for (let i = 0; i < s.length; i++) { const r = Math.sin(i * 91.7 + Math.floor(t * 24) * 13.3) * 0.5 + 0.5; o += r < amt ? GLITCH_CH[Math.floor(r * 997) % GLITCH_CH.length] : s[i]; } return o; }
function drawTag(ctx, x, y, text, color, size, alpha, o = {}) {
  ctx.font = `${size}px Luckiest`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  ctx.globalAlpha = alpha; ctx.fillStyle = 'rgba(8,8,14,0.82)'; roundRect(ctx, x - w / 2, y - h / 2, w, h, h * 0.3); ctx.fill();
  ctx.lineWidth = size * 0.1; ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 25; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.glitch) { ctx.fillStyle = '#ff004c'; ctx.fillText(text, x - 5, y + 4); ctx.fillStyle = '#00e5ff'; ctx.fillText(text, x + 5, y + 4); }
  ctx.fillStyle = color; ctx.fillText(text, x, y + size * 0.06); ctx.globalAlpha = 1;
}

// ---------- the player ----------
const HELP = { block, mesh, mat, rbox, glowMat, canvasTex, makeSign, pick, studTex, groundPlane, house, lamp, tree, fountain, clockTower, stall, softDot };
const CRITTERS = ['chicken', 'duck', 'goose', 'parrot', 'cat', 'wolf'];
function shadowify(c) { // a talking shadow: dark translucent twin with glowing eyes
  const m = new THREE.MeshStandardMaterial({ color: '#0b0614', roughness: 1, transparent: true, opacity: 0.82, emissive: '#1e0b3a', emissiveIntensity: 0.6 });
  c.root.traverse((o) => { if (o.isMesh && o !== c.face) { o.material = m; o.castShadow = false; } });
  c.shadowLike = true;
}
const lvlAt = (tk, t) => { if (!tk) return -1; for (const s of tk) if (t >= s.t0 && t < s.t1) { const i = Math.floor((t - s.t0) * 30); const ch = s.env.charCodeAt(Math.min(i, s.env.length - 1)) - 48; return Math.max(0, Math.min(3, ch || 0)); } return -1; };
class Player {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(W, H, false); this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(this.renderer.domElement);
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1200);
    this.out = document.createElement('canvas'); this.out.width = W; this.out.height = H; this.ctx = this.out.getContext('2d');
    this.vig = document.createElement('canvas'); this.vig.width = W; this.vig.height = H; const vg = this.vig.getContext('2d'); const gr = vg.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); vg.fillStyle = gr; vg.fillRect(0, 0, W, H);
    this.grain = document.createElement('canvas'); this.grain.width = this.grain.height = 256; const gg = this.grain.getContext('2d'); const id = gg.createImageData(256, 256); const R = rng(7); for (let i = 0; i < id.data.length; i += 4) { const v = R() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 22; } gg.putImageData(id, 0, 0);
    this.story = null; this.si = -1;
  }
  load(idx) { this.story = window.STORY_JSON || STORIES[idx]; this.si = -1; let t = 0; this.warp = (window.WARPS && window.WARPS[idx]) || null; this.starts = this.story.scenes.map((s, i) => { const a = t; t += this.warp ? this.warp[i].dur : s.dur; return a; }); this.total = t; return { total: t, frames: Math.round(t * FPS), title: this.story.title }; }
  build(si) {
    const S = this.story.scenes[si]; const seed = (this.story.seed || 1) * 1000 + si * 17 + (S.env.seed || 0);
    const R = rng(seed); const T = { ...TIMES[S.env.time || 'day'], ...(S.env.t || {}) };
    const scene = new THREE.Scene(); this.scene = scene; this.T = T;
    const ctx = { updaters: [], lowCrowd: [] }; this.ctx3 = ctx;
    this.sky = makeSky(T); scene.add(this.sky);
    if (T.stars) { this.stars = makeStars(R, T.stars); scene.add(this.stars); } else this.stars = null;
    if (!['room', 'void'].includes(S.env.type)) scene.add(makeClouds(R, T.clouds));
    scene.fog = new THREE.Fog(T.hor, T.fog[0], T.fog[1]);
    const hemi = new THREE.HemisphereLight(T.top, '#5a4a3a', T.hemi); hemi.color.lerp(new THREE.Color('#ffffff'), 0.5); scene.add(hemi);
    const sun = new THREE.DirectionalLight(T.sun, T.sunI); sun.position.set(...T.sunPos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 200; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target); this.sun = sun;
    this.fill = new THREE.PointLight('#dfe6ff', S.env.fill ?? (T.win > 0.5 ? 40 : 8), 60, 1.2); scene.add(this.fill);
    const rim = new THREE.DirectionalLight(S.env.rim || (T.win > 0.5 ? '#7aa2ff' : '#ffe9c9'), T.win > 0.5 ? 1.2 : 0.6); rim.position.set(-T.sunPos[0], 20, -T.sunPos[2] - 30); scene.add(rim);
    if (S.env.key) { const k = new THREE.PointLight(S.env.key, 120, 40, 1.5); k.position.set(4, 9, 10); scene.add(k); }
    this.renderer.toneMappingExposure = T.exp * (S.env.exp || 1);
    buildEnv(scene, S, R, T, ctx);
    // actors
    this.actors = {};
    const cast = this.story.cast || {};
    for (const a of S.actors || []) {
      const base = cast[a.id] || {}; let c;
      const kind = a.kind || base.kind || 'char';
      if (kind === 'dragon') c = makeDragon(a.color || base.color, a.eye || base.eye); else if (kind === 'fox') c = makeFox(a.color || base.color);
      else if (CRITTERS.includes(kind)) c = makeCritter(kind, { ...base, ...a }, HELP);
      else { c = makeChar({ ...(base.look || {}), ...(a.look || {}) }); if (kind === 'shadow' || base.shadow) { shadowify(c); c.kind = 'char'; } }
      c.spec = a; c.kind = CRITTERS.includes(kind) ? 'critter' : (kind === 'shadow' ? 'char' : kind); c.ph = (a.id.length * 1.37) % 5; scene.add(c.root);
      if (a.holds) { const it = makeItem(a.holds.item, a.holds.rarity); const s = a.holds.scale || 0.8; it.scale.setScalar(s); if (a.holds.at === 'chest') { it.position.set(0, 3.4, 1.4); c.root.add(it); } else { it.position.set(0, -0.25, 0.1); it.rotation.x = Math.PI / 2 * (a.holds.flip ? -1 : 1) * 0 ; c.handR.add(it); if (a.holds.item === 'sword' || a.holds.item === 'hammer') { it.rotation.x = Math.PI / 2; it.position.set(0, 0, 0.4); } } c.held = it; if (a.holds.glow) { const gs = makeGlowSprite(rc(a.holds.glow), 3.5); it.add(gs); c.heldGlow = gs; } }
      this.actors[a.id] = c;
    }
    // crowd
    if (S.crowd) {
      const cr = S.crowd; const CR = rng(seed + 5); this.crowd = [];
      const n = cr.n || 10; const [cx, cz] = cr.at || [0, 0];
      for (let i = 0; i < n; i++) {
        let x, z;
        if (cr.grid) { const [cols, rows, dx, dz] = cr.grid; const r = Math.floor(i / cols), cI = i % cols; x = cx + (cI - (cols - 1) / 2) * dx + (CR() - 0.5) * 0.3; z = cz + r * dz; }
        else if (cr.line) { x = cx + (i - (n - 1) / 2) * (cr.spacing || 3.2) + (CR() - 0.5) * 0.8; z = cz + (CR() - 0.5) * (cr.depth || 3); }
        else { const a = (cr.a0 ?? -Math.PI) + (n === 1 ? 0.5 : i / (n - 1)) * ((cr.a1 ?? 0) - (cr.a0 ?? -Math.PI)); const r = (cr.r || 9) + (CR() - 0.5) * (cr.depth || 3); x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r; }
        const look = { skin: pick(CR, ['#f2c79a', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#f1c27d']), shirt: pick(CR, ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#0ea5e9', '#e11d48', '#14b8a6', '#64748b', '#f472b6']), pants: pick(CR, ['#1e293b', '#334155', '#1e3a8a', '#3f2a14']), hair: pick(CR, ['#1b1b1b', '#3a2414', '#6b4423', '#d6a756', '#7c2d12']), hairStyle: pick(CR, ['short', 'short', 'spiky', 'long', 'cap', 'ponytail', 'swoop', 'bun']), cap: pick(CR, ['#dc2626', '#2563eb', '#111827', '#16a34a']), shoes: pick(CR, ['#111', '#f5f5f5', '#7c2d12']), scale: cr.scale || (0.92 + CR() * 0.12) };
        const c = makeChar(look); c.root.position.set(x, this.ctx3.floorY, z);
        const ft = cr.face || [0, 0]; c.root.rotation.y = Math.atan2(ft[0] - x, ft[1] - z);
        c.anim = cr.anim || 'idle'; c.ph = CR() * 5; c.expr = cr.expr || 'laugh'; c.faceMat.map = faceTex(Array.isArray(c.expr) ? pick(CR, c.expr) : c.expr);
        scene.add(c.root); this.crowd.push(c);
      }
    } else this.crowd = [];
    if (S.lowcrowd) { const L = S.lowcrowd; lowCrowdRing(scene, R, ctx, L.at?.[0] || 0, L.at?.[1] || 0, L.r0 || 14, L.r1 || 30, L.a0 ?? Math.PI, L.a1 ?? Math.PI * 2, L.n || 120, 0, 0); }
    // fx
    this.fx = (S.fx || []).map((f, i) => this.makeFx(f, seed + 100 + i));
    this.particles = (S.env.particles ? [].concat(S.env.particles) : []).map((k) => makeParticles(k, rng(seed + 77), HELP)).filter(Boolean);
    for (const P of this.particles) scene.add(P.pts);
    this.bloom.strength = S.bloom ?? T.bloom; this.bloom.threshold = 0.86;
    this.renderPass.scene = scene; this.renderPass.camera = this.camera;
  }
  makeFx(f, seed) {
    const s = this.scene, o = { f, R: rng(seed) };
    const at = f.at ? new THREE.Vector3(f.at[0], f.at.length > 2 ? f.at[1] : this.ctx3.floorY, f.at.length > 2 ? f.at[2] : f.at[1]) : new THREE.Vector3();
    o.at = at;
    switch (f.type) {
      case 'beam': o.obj = makeBeam(rc(f.color), f.width || 1.6); o.obj.position.copy(at); s.add(o.obj); o.light = new THREE.PointLight(rc(f.color), 0, 30, 1.5); o.light.position.copy(at).add(new THREE.Vector3(0, 3, 0)); s.add(o.light); o.pts = makePoints(60, rc(f.color), 0.5); s.add(o.pts); break;
      case 'drop': { o.item = makeItem(f.item, f.rarity); o.item.scale.setScalar(f.scale || 1.4); s.add(o.item); o.beam = makeBeam(rc(f.rarity), f.width || 1.4); o.beam.position.copy(at); s.add(o.beam); o.glow = makeGlowSprite(rc(f.rarity), 6); o.item.add(o.glow); o.light = new THREE.PointLight(rc(f.rarity), 0, 40, 1.4); s.add(o.light); o.ring = mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(rc(f.rarity)).multiplyScalar(3), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), s, at.x, at.y + 0.15, at.z, false); o.ring.rotation.x = -Math.PI / 2; o.burst = makePoints(90, rc(f.rarity), 0.7); s.add(o.burst); o.trail = makePoints(40, rc(f.rarity), 0.9); s.add(o.trail); break; }
      case 'item': { o.item = makeItem(f.item, f.rarity); o.item.scale.setScalar(f.scale || 1.4); o.item.position.copy(at); s.add(o.item); if (f.glow !== false) { o.glow = makeGlowSprite(rc(f.rarity), f.glowSize || 5); o.item.add(o.glow); } if (f.light) { o.light = new THREE.PointLight(rc(f.rarity), f.light, 25, 1.5); o.light.position.copy(at); s.add(o.light); } if (f.sparkle !== false) { o.pts = makePoints(40, rc(f.rarity), 0.35); s.add(o.pts); } break; }
      case 'shockwave': o.ring = mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(rc(f.color)).multiplyScalar(3), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), s, at.x, at.y + 0.2, at.z, false); o.ring.rotation.x = -Math.PI / 2; break;
      case 'burst': o.pts = makePoints(f.n || 120, rc(f.color), f.size || 0.8); s.add(o.pts); break;
      case 'sparkles': o.pts = makePoints(f.n || 70, rc(f.color), f.size || 0.4); s.add(o.pts); break;
      case 'aura': o.obj = makeGlowSprite(rc(f.color), f.size || 9); s.add(o.obj); o.col = mesh(new THREE.CylinderGeometry(2.2, 2.6, 7, 16, 1, true), beamMaterial(rc(f.color)), s, 0, 0, 0, false); o.pts = makePoints(60, rc(f.color), 0.45); s.add(o.pts); o.light = new THREE.PointLight(rc(f.color), 0, 22, 1.5); s.add(o.light); break;
      case 'light': o.light = new THREE.PointLight(rc(f.color), f.i || 60, f.d || 30, 1.5); o.light.position.copy(at); s.add(o.light); break;
      case 'egg': { o.item = makeItem('egg', f.rarity || 'trash'); o.item.scale.setScalar(f.scale || 1.6); o.item.position.copy(at); s.add(o.item); o.pts = makePoints(140, rc(f.color || '#ffb020'), 0.9); s.add(o.pts); o.glow = makeGlowSprite(rc(f.color || '#ffb020'), 6); o.item.add(o.glow); break; }
      case 'rainbow': { const g = new THREE.Group(); const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6']; cols.forEach((cc, i) => { const m = new THREE.MeshBasicMaterial({ color: cc, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false }); const r = mesh(new THREE.TorusGeometry((f.r || 80) - i * 3, 1.6, 6, 64, Math.PI), m, g, 0, 0, 0, false); }); g.position.copy(at); g.rotation.y = f.ry || 0; s.add(g); o.obj = g; break; }
      case 'link': o.obj = mesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 10, 1, true), beamMaterial(rc(f.color)), s, 0, 0, 0, false); break;
      case 'debris': { o.cubes = []; for (let i = 0; i < (f.n || 14); i++) { const c = block(s, 0.6, 0.6, 0.6, f.cubeColor || '#8f959e', at.x, at.y, at.z, { round: 0.05 }); c.userData.v = new THREE.Vector3((o.R() - 0.5) * 12, 4 + o.R() * 8, (o.R() - 0.5) * 12); c.userData.r = new THREE.Vector3(o.R() * 9, o.R() * 9, 0); o.cubes.push(c); } break; }
    }
    return o;
  }
  updateFx(o, t) {
    const f = o.f, R = o.R; const t0 = f.t0 || 0, t1 = f.t1;
    const setPts = (pts, fn) => { const p = pts.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = fn(i); p.setXYZ(i, v[0], v[1], v[2]); } p.needsUpdate = true; pts.geometry.computeBoundingSphere(); };
    const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7 + (o.f.seed || 0)) * 43758.5453; return x - Math.floor(x); };
    switch (f.type) {
      case 'beam': { const e = env01(t, t0, t1, 0.25, 0.5) * (1 + Math.sin(t * 20) * 0.06); o.obj.visible = e > 0.001; o.obj.userData.mats.forEach((m) => { m.uniforms.o.value = e; m.uniforms.t.value = t; }); o.obj.scale.set(1 + (1 - sat((t - t0) / 0.3)) * 2, 1, 1 + (1 - sat((t - t0) / 0.3)) * 2); o.light.intensity = e * 35; o.pts.visible = e > 0; o.pts.material.opacity = e; setPts(o.pts, (i) => { const ph = (t * 0.6 + hash(i, 1)) % 1; const a = hash(i, 2) * 6.28 + t; const r = 0.5 + hash(i, 3) * 2.2; return [o.at.x + Math.cos(a) * r, o.at.y + ph * 9, o.at.z + Math.sin(a) * r]; }); break; }
      case 'drop': {
        const fall = f.fall || 1.2, H0 = f.h || 70, land = t0 + fall; const restY = (f.landY ?? (o.at.y + 1.6));
        const it = o.item; it.visible = t >= t0 - 0.3 && !(t1 != null && t > t1);
        let y, x = o.at.x, z = o.at.z;
        if (t < land) { const k = sat((t - t0) / fall); y = lerp(restY + H0, restY, easeIn(k)); }
        else if (f.bounce) { const k = sat((t - land) / 0.7); const bx = f.bounce[0], bz = f.bounce[1]; x = lerp(o.at.x, bx, k); z = lerp(o.at.z, bz, k); y = lerp(restY, this.ctx3.floorY + 0.7, k) + Math.sin(k * Math.PI) * 3; }
        else { y = restY + (f.hover !== false ? 0.4 + Math.sin((t - land) * 2.5) * 0.25 : 0); }
        it.position.set(x, y, z); it.rotation.y = t * (t < land ? 9 : 1.6); if (t < land) it.rotation.z = t * 5;
        const before = sat((t - t0 + 0.6) / 0.6) * (t < land ? 1 : sat(1 - (t - land) / (f.beamFade || 1.6)));
        const be = (f.beam === false ? 0 : Math.max(before, f.keepBeam && t >= land ? 0.55 : 0)) * (f.beamI || 0.6);
        o.beam.visible = be > 0.001; o.beam.userData.mats.forEach((m) => { m.uniforms.o.value = be; m.uniforms.t.value = t; }); o.beam.position.set(o.at.x, 0, o.at.z);
        o.glow.material.opacity = t < land ? 0.6 : 0.7; o.glow.scale.setScalar((t < land ? 5 : 4 + Math.sin(t * 4) * 0.6) / (f.scale || 1.4));
        o.light.position.set(x, y + 1, z); o.light.intensity = (t >= t0 - 0.3 ? 1 : 0) * (t < land ? 30 : lerp(140, 25, sat((t - land) / 0.8)));
        const sk = t - land; o.ring.visible = sk > 0 && sk < 1.2; const rs = 1 + easeOut(sat(sk / 1.2)) * 22; o.ring.scale.set(rs, rs, rs); o.ring.material.opacity = 1 - sat(sk / 1.2);
        o.burst.visible = sk > 0 && sk < 2.2; o.burst.material.opacity = 1 - sat(sk / 2.2);
        if (o.burst.visible) setPts(o.burst, (i) => { const a = hash(i, 1) * 6.28, e = hash(i, 2) * 1.4, sp = 6 + hash(i, 3) * 14; const d = sp * (1 - Math.exp(-sk * 2.2)) / 2.2 * 2; return [o.at.x + Math.cos(a) * Math.cos(e) * d, restY + Math.sin(e) * d - 4 * sk * sk + 0.5, o.at.z + Math.sin(a) * Math.cos(e) * d]; });
        o.trail.visible = t > t0 - 0.2 && t < land; if (o.trail.visible) setPts(o.trail, (i) => [x + (hash(i, 1) - 0.5) * 1.2, y + hash(i, 2) * 10, z + (hash(i, 3) - 0.5) * 1.2]);
        if (t1 != null && t > t1) { o.glow.visible = false; o.light.intensity = 0; }
        o.landT = land; break;
      }
      case 'item': {
        const vis = t >= t0 && (t1 == null || t <= t1); o.item.visible = vis; if (!vis) { if (o.pts) o.pts.visible = false; if (o.light) o.light.intensity = 0; break; }
        const ap = f.pop ? easeBack(sat((t - t0) / 0.4)) : 1;
        o.item.scale.setScalar((f.scale || 1.4) * Math.max(0.001, ap));
        o.item.position.set(o.at.x, o.at.y + (f.float !== false ? Math.sin(t * 2.2) * 0.25 : 0), o.at.z);
        if (f.spin !== false) o.item.rotation.y = t * (f.spinSpeed || 1.4); if (f.ry != null) o.item.rotation.y = f.ry; if (f.rx != null) o.item.rotation.x = f.rx; if (f.rz != null) o.item.rotation.z = f.rz;
        if (o.item.userData.needle) { const nd = tl(f.needle, t, null); o.item.userData.needle.rotation.z = nd == null ? t * 9 : nd + Math.sin(t * 7) * 0.05; }
        if (f.move) { const m = f.move; const k = (EASE[m.ease || 'io'])(sat((t - m.t0) / (m.t1 - m.t0))); o.item.position.set(lerp(o.at.x, m.to[0], k), lerp(o.at.y, m.to[1], k) + (m.arc ? Math.sin(k * Math.PI) * m.arc : 0), lerp(o.at.z, m.to[2], k)); }
        const gi = tl(f.glowI, t, 1);
        if (o.glow) { o.glow.material.opacity = gi * (0.55 + Math.sin(t * 5) * 0.12); o.glow.material.color.set(rc(tl(f.glowColor, t, f.rarity))); }
        if (o.light) { o.light.position.copy(o.item.position); o.light.intensity = f.light * gi; }
        if (o.pts) { o.pts.visible = gi > 0.05; o.pts.material.color.set(new THREE.Color(rc(tl(f.glowColor, t, f.rarity))).multiplyScalar(2)); const P = o.item.position; setPts(o.pts, (i) => { const a = hash(i, 1) * 6.28 + t * (0.6 + hash(i, 4)); const r = 0.9 + hash(i, 2) * 1.3; const yy = ((t * 0.4 + hash(i, 3)) % 1) * 3 - 1.2; return [P.x + Math.cos(a) * r, P.y + yy, P.z + Math.sin(a) * r]; }); }
        break;
      }
      case 'shockwave': { const k = sat((t - t0) / (f.dur || 1)); o.ring.visible = t >= t0 && k < 1; const sz = 1 + easeOut(k) * (f.size || 20); o.ring.scale.set(sz, sz, sz); o.ring.material.opacity = 1 - k; break; }
      case 'burst': { const sk = t - t0; o.pts.visible = sk > 0 && sk < (f.dur || 2); o.pts.material.opacity = 1 - sat(sk / (f.dur || 2)); if (o.pts.visible) setPts(o.pts, (i) => { const a = hash(i, 1) * 6.28, e = (hash(i, 2) - 0.2) * 1.6, sp = (f.speed || 10) * (0.4 + hash(i, 3)); const d = sp * (1 - Math.exp(-sk * 2.5)) / 2.5 * 2; return [o.at.x + Math.cos(a) * Math.cos(e) * d, o.at.y + Math.sin(e) * d - (f.grav ?? 3) * sk * sk, o.at.z + Math.sin(a) * Math.cos(e) * d]; }); break; }
      case 'sparkles': { const e = env01(t, t0, t1, 0.4, 0.4); o.pts.visible = e > 0; o.pts.material.opacity = e; let P = o.at; if (f.actor && this.actors[f.actor]) { P = this.actors[f.actor].root.position.clone(); P.y += 3; } setPts(o.pts, (i) => { const a = hash(i, 1) * 6.28 + t * (0.5 + hash(i, 4)) * (f.speed || 1); const r = (f.r || 3) * (0.4 + hash(i, 2) * 0.8); const yy = ((t * 0.35 * (f.rise || 1) + hash(i, 3)) % 1) * (f.h || 6) - 1; return [P.x + Math.cos(a) * r, P.y + yy, P.z + Math.sin(a) * r]; }); break; }
      case 'aura': { const a = this.actors[f.actor]; if (!a) break; const e = env01(t, t0, t1, f.fin || 0.5, 0.4) * (0.85 + Math.sin(t * 9) * 0.15); const P = a.root.position; const sc = a.scale || 1; o.obj.position.set(P.x, P.y + 3 * sc + (a.lastPose ? a.lastPose.y : 0), P.z); o.obj.material.opacity = e * 0.2; o.obj.scale.setScalar((f.size || 9) * sc); o.col.position.set(P.x, P.y + 3.4 * sc, P.z); o.col.scale.setScalar(sc * (f.width || 1)); o.col.material.uniforms.o.value = e * 0.28; o.col.material.uniforms.t.value = t; o.col.visible = f.column !== false && e > 0; o.light.position.set(P.x, P.y + 4, P.z + 2); o.light.intensity = e * (f.light || 60); o.pts.visible = e > 0; o.pts.material.opacity = e; setPts(o.pts, (i) => { const an = hash(i, 1) * 6.28 + t * 2; const r = (1.4 + hash(i, 2) * 1.6) * sc; const yy = ((t * 0.8 + hash(i, 3)) % 1) * 7 * sc; return [P.x + Math.cos(an) * r, P.y + yy, P.z + Math.sin(an) * r]; }); break; }
      case 'light': { o.light.intensity = (f.i || 60) * env01(t, t0, t1, f.fin || 0.3, 0.3) * (f.flicker ? 0.8 + Math.sin(t * 23) * 0.2 : 1); break; }
      case 'egg': { const crack = f.crack ?? 99; const hatch = f.hatch ?? 99; const vis = t < hatch; o.item.visible = vis; const sh = t > crack ? Math.sin(t * 50) * 0.08 * sat((t - crack) / 1) : 0; o.item.rotation.z = sh; o.item.position.set(o.at.x, o.at.y + Math.max(0, Math.sin(t * 2) * 0.1), o.at.z); o.glow.material.opacity = t > crack ? sat((t - crack) / (hatch - crack)) : 0; o.glow.scale.setScalar(2 + sat((t - crack) / (hatch - crack + 0.001)) * 5); const sk = t - hatch; o.pts.visible = sk > 0 && sk < 2.5; o.pts.material.opacity = 1 - sat(sk / 2.5); if (o.pts.visible) setPts(o.pts, (i) => { const a = hash(i, 1) * 6.28, e = hash(i, 2) * 1.5, d = (5 + hash(i, 3) * 12) * (1 - Math.exp(-sk * 2)); return [o.at.x + Math.cos(a) * Math.cos(e) * d, o.at.y + Math.sin(e) * d - 3 * sk * sk, o.at.z + Math.sin(a) * Math.cos(e) * d]; }); break; }
      case 'rainbow': { const e = env01(t, t0, t1, f.fin || 2.5, 1); o.obj.children.forEach((m) => { m.material.opacity = e * 0.42; }); break; }
      case 'link': { const A = this.actors[f.a], B = this.actors[f.b]; const e = env01(t, t0, t1, 0.3, 0.3); o.obj.visible = e > 0 && !!A && !!B; if (!o.obj.visible) break; const pa = A.root.position.clone().add(new THREE.Vector3(0, f.h ?? 3.2, 0)), pb = B.root.position.clone().add(new THREE.Vector3(0, f.h ?? 3.2, 0)); const mid = pa.clone().add(pb).multiplyScalar(0.5); o.obj.position.copy(mid); o.obj.scale.set(1 + Math.sin(t * 20) * 0.2, pa.distanceTo(pb), 1 + Math.sin(t * 20) * 0.2); o.obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pb.clone().sub(pa).normalize()); o.obj.material.uniforms.o.value = e * 2; o.obj.material.uniforms.t.value = t; break; }
      case 'debris': { const sk = t - t0; for (const c of o.cubes) { c.visible = sk > 0 && sk < 3; if (!c.visible) continue; const v = c.userData.v; c.position.set(o.at.x + v.x * sk, Math.max(0.3, o.at.y + v.y * sk - 9 * sk * sk), o.at.z + v.z * sk); c.rotation.set(c.userData.r.x * sk, c.userData.r.y * sk, 0); } break; }
    }
  }
  actorPos(c, t) {
    const a = c.spec; const fy = (a.y ?? 0) + this.ctx3.floorY;
    let x = a.pos[0], z = a.pos[1]; let dir = null;
    for (const m of a.move || []) {
      if (t <= m.t0) break;
      const k = (EASE[m.ease || 'io'])(sat((t - m.t0) / (m.t1 - m.t0)));
      const nx = lerp(x, m.to[0], k), nz = lerp(z, m.to[1], k);
      if (t < m.t1) dir = Math.atan2(m.to[0] - x, m.to[1] - z);
      x = nx; z = nz; if (t < m.t1) break;
    }
    if (a.ride && this.actors[a.ride]) { const host = this.actors[a.ride]; const hp = this.actorPos(host, t); const o = a.rideOff || [0, 4.6, 0]; const bob = host.body ? host.body.position.y : 0; return { x: hp.x + o[0], y: hp.y + o[1] + bob, z: hp.z + o[2], dir: null }; }
    let y = fy; if (a.ys) y = fy + tl(a.ys, t, 0);
    if (a.lift) { const L = a.lift; const k = (EASE[L.ease || 'io'])(sat((t - L.t0) / (L.t1 - L.t0))); y += L.h * k; }
    return { x, y, z, dir };
  }
  update(t) {
    const S = this.story.scenes[this.si];
    const fr = S.freeze; const frozenNow = fr && t >= fr.t0 && t < fr.t1; const ft = frozenNow ? fr.t0 : t;
    for (const u of this.ctx3.updaters) u(ft);
    this.sky.userData.u.dark.value = 0;
    this.speakerPos = null;
    for (const id in this.actors) {
      const c = this.actors[id], a = c.spec;
      const ta = frozenNow && !(fr.except || []).includes(id) ? ft : t;
      const p = this.actorPos(c, ta); c.root.position.set(p.x, p.y, p.z);
      // rotation: look timeline > face > rot > movement direction
      let ry = null;
      const lk = a.look ? tl(a.look, ta, null) : null;
      const faceT = lk != null ? lk : a.face;
      if (faceT === 'cam') ry = Math.atan2(this.camera.position.x - p.x, this.camera.position.z - p.z);
      else if (Array.isArray(faceT)) ry = Math.atan2(faceT[0] - p.x, faceT[1] - p.z);
      else if (typeof faceT === 'string' && this.actors[faceT]) { const o = this.actors[faceT].root.position; ry = Math.atan2(o.x - p.x, o.z - p.z); }
      else if (typeof faceT === 'number') ry = faceT * Math.PI / 180;
      if (a.rot != null && lk == null) { const r = tl(a.rot, ta, 0); ry = (r * Math.PI) / 180; }
      if (p.dir != null) ry = p.dir;
      if (ry == null) ry = c.ry ?? 0;
      if (c.ry == null) c.ry = ry; else if (!frozenNow || (fr.except || []).includes(id)) { let d = ry - c.ry; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; c.ry += d * (a.snap ? 1 : 0.2); }
      c.root.rotation.y = c.ry;
      // appear / visibility
      let s = c.kind === 'char' ? c.scale : (c.kind === 'critter' ? c.scale : (a.scale || 1));
      if (a.appear) { const k = sat((ta - a.appear.t0) / (a.appear.dur || 0.6)); s *= Math.max(0.0001, easeBack(k)); }
      if (a.grow) { const k = (EASE[a.grow.ease || 'io'])(sat((ta - a.grow.t0) / (a.grow.t1 - a.grow.t0))); s *= lerp(1, a.grow.to, k); }
      c.root.scale.setScalar(s);
      c.root.visible = !(a.vis && (ta < a.vis[0] || ta > a.vis[1])) && !(a.off && a.off.some((o) => ta >= o[0] && ta < o[1]));
      const lvl = lvlAt(a.talk, ta);
      if (lvl >= 0) this.speakerPos = c.root.position;
      if (c.kind === 'char') {
        const P = evalAnim(a.anim, ta);
        if (lvl >= 0) { P.hx += Math.sin(ta * 7.3) * 0.025 * (1 + lvl) - 0.02; P.hy += Math.sin(ta * 2.1) * 0.06; P.hz += Math.sin(ta * 3.3) * 0.02; }
        applyPose(c, P); c.lastPose = P;
        let f = tl(a.faceAnim ?? a.expr, ta, 'smile');
        if (Array.isArray(a.expr) && typeof a.expr[0] === 'object') f = tl(a.expr, ta, 'smile');
        if (c.shadowLike) f = 'shadow';
        const bl = (ta + (id.length * 0.77)) % 3.6; const blink = bl < 0.12 && ['smile', 'neutral', 'talk', 'worried', 'determined', 'annoyed'].includes(f);
        let key = f, mouth = lvl >= 0 && !['laugh'].includes(f) ? lvl : -1;
        if (blink && mouth < 0) key = 'blink';
        const fk = key + '|' + mouth;
        if (c.curFace !== fk) { c.faceMat.map = blink && mouth >= 0 ? faceTex(f, mouth) : faceTex(key, mouth); c.faceMat.needsUpdate = true; c.curFace = fk; }
        if (c.heldGlow) c.heldGlow.material.opacity = 0.45 + Math.sin(ta * 5) * 0.15;
        if (c.held && a.holds && a.holds.vis) c.held.visible = ta >= a.holds.vis[0] && ta <= a.holds.vis[1];
      } else if (c.kind === 'critter') {
        updateCritter(c, tl(a.anim, ta, 'idle'), ta, lvl >= 0 ? lvl / 3 : 0, c.ph);
      } else if (c.kind === 'dragon') {
        const an = tl(a.anim, ta, 'idle'); const flap = an === 'fly' || an === 'flap' ? Math.sin(ta * 7) : Math.sin(ta * 1.5) * 0.15;
        c.wings.forEach((w) => { w.rotation.z = w.userData.s * (0.25 + flap * 0.6); w.userData.w2.rotation.z = w.userData.s * flap * 0.4; });
        c.tail.forEach((sg, i) => { sg.rotation.y = Math.sin(ta * 2 + i * 0.6) * 0.18; sg.rotation.x = 0.08; });
        const roar = an === 'roar' ? sat(Math.sin(sat((ta - (a.roarT || 0)) / 1.6) * Math.PI) * 1.5) : 0;
        c.jaw.rotation.x = roar * 0.7; c.neck.rotation.x = -roar * 0.35 + Math.sin(ta * 1.4) * 0.04; c.body.position.y = an === 'fly' ? Math.sin(ta * 3.5) * 0.4 : Math.sin(ta * 1.5) * 0.08;
      } else if (c.kind === 'fox') {
        const an = tl(a.anim, ta, 'idle'); c.tail.rotation.y = Math.sin(ta * 6) * 0.4; c.body.position.y = an === 'run' ? Math.abs(Math.sin(ta * 12)) * 0.4 : an === 'leap' ? Math.max(0, Math.sin(sat((ta - (a.leapT || 0)) / 0.6) * Math.PI)) * 3 : 0; c.head.rotation.x = an === 'growl' ? 0.2 + Math.sin(ta * 30) * 0.03 : 0;
      }
    }
    for (const c of this.crowd) {
      const cr = S.crowd; const an = cr && cr.animT ? tl(cr.animT, ft, 'idle') : c.anim;
      const P = evalAnim(an === 'mix' ? (['laugh', 'laughpoint', 'point', 'cheer'][Math.floor(c.ph) % 4]) : an === 'dancemix' ? (['dance', 'dance2', 'dance3', 'clap'][Math.floor(c.ph * 7) % 4]) : an === 'react' ? (['laugh', 'clap', 'cheer', 'laugh'][Math.floor(c.ph * 7) % 4]) : an, ft + c.ph);
      if (cr && cr.exprT) { const e = tl(cr.exprT, ft, null); if (e && c.curE !== e) { c.faceMat.map = faceTex(Array.isArray(e) ? e[Math.floor(c.ph * 7) % e.length] : e); c.faceMat.needsUpdate = true; c.curE = e; } }
      if (cr && cr.look === 'speaker' && this.speakerPos) { const d = Math.atan2(this.speakerPos.x - c.root.position.x, this.speakerPos.z - c.root.position.z); c.root.rotation.y += (d - c.root.rotation.y) * 0.1; }
      applyPose(c, P);
    }
    const lcS = S.lowcrowd; const cheerV = lcS && lcS.cheer != null ? tl(lcS.cheer, ft, 1) : 1;
    for (const p of this.ctx3.lowCrowd) { const cheer = cheerV; p.aL.rotation.x = -2.6 * cheer + Math.sin(ft * 7 + p.ph) * 0.3 * (cheer > 0.2 ? 1 : 0.2); p.aR.rotation.x = -2.6 * cheer - Math.sin(ft * 7 + p.ph) * 0.3 * (cheer > 0.2 ? 1 : 0.2); }
    for (const P of this.particles || []) updateParticles(P, ft, this.camera);
    if (this.ctx3.bell) { let sw = 0; for (const f of S.fx || []) if (f.type === 'ring') { const k = t - (f.t0 || 0); if (k > 0) sw += Math.sin(k * 9) * Math.exp(-k * 1.6) * (f.amt || 0.45); } this.ctx3.bell.pivot.rotation.z = sw; }
    for (const o of this.fx) this.updateFx(o, ft);
    // sky darkening / tower door
    let dark = 0; for (const f of S.fx || []) if (f.type === 'darken') dark = Math.max(dark, env01(t, f.t0 || 0, f.t1, f.fin || 1, 0.5) * (f.amt ?? 0.9));
    this.sky.userData.u.dark.value = dark; if (this.stars) this.stars.material.opacity = (this.T.stars || 0) * (1 - dark * 0.5);
    this.sun.intensity = this.T.sunI * (1 - dark * 0.7);
    if (this.ctx3.tower) { let g = 0; for (const f of S.fx || []) if (f.type === 'door') g = Math.max(g, env01(t, f.t0 || 0, f.t1, f.fin || 1, 0.5)); this.ctx3.tower.doorGlow.material.opacity = g; }
    if (this.ctx3.machine) { for (const f of S.fx || []) if (f.type === 'recoil') { const k = t - f.t0; this.ctx3.machine.barrel.position.y = 3 - (k > 0 && k < 0.6 ? Math.sin(k / 0.6 * Math.PI) * 1.2 : 0); } }
    // camera
    if (S.cams && S.cams.length) {
      let i = 0; for (let k = 0; k < S.cams.length; k++) if (S.cams[k].t0 <= t) i = k;
      const segT1 = (k) => S.cams[k].t1 ?? (S.cams[k + 1] ? S.cams[k + 1].t0 : S.dur);
      const cur = { ...S.cams[i], t1: segT1(i) };
      let pose = this.camPose(cur, t);
      if (i > 0 && cur.blend && t - cur.t0 < cur.blend) { const prev = { ...S.cams[i - 1], t1: segT1(i - 1) }; const pp = this.camPose(prev, t); const k = easeIO(sat((t - cur.t0) / cur.blend)); pose = { p: pp.p.lerp(pose.p, k), l: pp.l.lerp(pose.l, k), fov: lerp(pp.fov, pose.fov, k), roll: lerp(pp.roll, pose.roll, k), still: cur.still }; }
      this.applyCam(pose, t, cur);
    } else this.updateCamera(S.cam || {}, t, S.dur);
  }
  camPose(c, t) {
    const k = (EASE[c.ease || 'io'])(sat((t - (c.t0 || 0)) / Math.max(0.01, c.t1 - (c.t0 || 0))));
    let p, l;
    if (c.orbit) { const o = c.orbit; const a = lerp(o.a0, o.a1, k) * Math.PI / 180; const r = lerp(o.r, o.r2 ?? o.r, k); p = new THREE.Vector3(o.c[0] + Math.sin(a) * r, lerp(o.h, o.h2 ?? o.h, k), o.c[2] + Math.cos(a) * r); l = new THREE.Vector3(...o.c); }
    else { const p1 = c.p || [0, 6, 20], p2 = c.p2 || p1; const l1 = c.l || [0, 3, 0], l2 = c.l2 || l1; p = new THREE.Vector3(lerp(p1[0], p2[0], k), lerp(p1[1], p2[1], k), lerp(p1[2], p2[2], k)); l = new THREE.Vector3(lerp(l1[0], l2[0], k), lerp(l1[1], l2[1], k), lerp(l1[2], l2[2], k)); }
    if (c.follow && this.actors[c.follow]) { const a = this.actors[c.follow]; const P = a.root.position; const off = c.followOff || [0, 4, 0]; const nl = new THREE.Vector3(P.x + off[0], P.y + off[1], P.z + off[2]); if (c.followCam) { const fo = c.followCam; p.set(P.x + fo[0], P.y + fo[1], P.z + fo[2]); } else if (c.followTrack) p.add(nl.clone().sub(l)); l.copy(nl); }
    const fov = lerp(c.fov || 50, c.fov2 || c.fov || 50, k);
    const roll = c.roll ? lerp(c.roll[0], c.roll[1] ?? c.roll[0], k) : 0;
    return { p, l, fov, roll };
  }
  applyCam(pose, t, c) {
    const { p, l } = pose;
    let sh = (c.shake || 0) * 0.15;
    for (const f of this.story.scenes[this.si].fx || []) if (f.type === 'shake') sh += (f.amt || 1) * env01(t, f.t0 || 0, f.t1 ?? (f.t0 || 0) + 0.6, 0.03, 0.5);
    const hh = c.still ? 0 : (c.hand ?? 0.05);
    p.x += Math.sin(t * 0.9) * hh + Math.sin(t * 2.3 + 1) * hh * 0.3 + Math.sin(t * 47.3) * sh * 0.5; p.y += Math.sin(t * 1.3 + 1) * hh * 0.8 + Math.sin(t * 53.1) * sh * 0.5; p.z += Math.cos(t * 0.7) * hh;
    l.x += Math.sin(t * 1.1 + 2) * hh * 0.4 + Math.sin(t * 41.1) * sh * 0.25; l.y += Math.sin(t * 0.8) * hh * 0.3 + Math.sin(t * 37.9) * sh * 0.25;
    this.camera.position.copy(p); this.camera.lookAt(l); if (this.fill) this.fill.position.copy(p).add(new THREE.Vector3(0, 2, 0));
    if (pose.roll) this.camera.rotateZ(pose.roll * Math.PI / 180);
    if (this.camera.fov !== pose.fov) { this.camera.fov = pose.fov; this.camera.updateProjectionMatrix(); }
  }
  updateCamera(c, t, dur) {
    const k = (EASE[c.ease || 'io'])(sat((t - (c.t0 || 0)) / ((c.t1 ?? dur) - (c.t0 || 0))));
    let p, l;
    if (c.orbit) { const o = c.orbit; const a = lerp(o.a0, o.a1, k) * Math.PI / 180; const r = lerp(o.r, o.r2 ?? o.r, k); p = new THREE.Vector3(o.c[0] + Math.sin(a) * r, lerp(o.h, o.h2 ?? o.h, k), o.c[2] + Math.cos(a) * r); l = new THREE.Vector3(...o.c); }
    else { const p1 = c.p || [0, 6, 20], p2 = c.p2 || p1; const l1 = c.l || [0, 3, 0], l2 = c.l2 || l1; p = new THREE.Vector3(lerp(p1[0], p2[0], k), lerp(p1[1], p2[1], k), lerp(p1[2], p2[2], k)); l = new THREE.Vector3(lerp(l1[0], l2[0], k), lerp(l1[1], l2[1], k), lerp(l1[2], l2[2], k)); }
    if (c.follow && this.actors[c.follow]) { const a = this.actors[c.follow]; const P = a.root.position; const off = c.followOff || [0, 4, 0]; l.set(P.x + off[0], P.y + off[1], P.z + off[2]); if (c.followCam) { const fo = c.followCam; p.set(P.x + fo[0], P.y + fo[1], P.z + fo[2]); } }
    // handheld + shake
    let sh = (c.shake || 0) * 0.15;
    for (const f of this.story.scenes[this.si].fx || []) {
      if (f.type === 'shake') sh += (f.amt || 1) * env01(t, f.t0 || 0, f.t1 ?? (f.t0 || 0) + 0.6, 0.03, 0.5);
      if (f.type === 'drop' && f.shake !== false) { const land = (f.t0 || 0) + (f.fall || 1.2); const sk = t - land; if (sk > 0 && sk < 0.8) sh += (f.shakeAmt || 1.4) * (1 - sk / 0.8); }
    }
    const hh = c.still ? 0 : 0.06;
    p.x += Math.sin(t * 1.1) * hh + Math.sin(t * 47.3) * sh * 0.5; p.y += Math.sin(t * 1.7 + 1) * hh + Math.sin(t * 53.1) * sh * 0.5; p.z += Math.cos(t * 0.9) * hh;
    l.x += Math.sin(t * 41.1) * sh * 0.25; l.y += Math.sin(t * 37.9) * sh * 0.25;
    this.camera.position.copy(p); this.camera.lookAt(l); if (this.fill) this.fill.position.copy(p).add(new THREE.Vector3(0, 2, 0));
    if (c.roll) this.camera.rotateZ(lerp(c.roll[0], c.roll[1] ?? c.roll[0], k) * Math.PI / 180);
    const fov = lerp(c.fov || 50, c.fov2 || c.fov || 50, k); if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }
  project(v) { const p = v.clone().project(this.camera); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, ok: p.z < 1 && p.z > -1 }; }
  overlay(t, gt) {
    const ctx = this.ctx, S = this.story.scenes[this.si];
    if (S.freeze) { const fr = S.freeze; const e = env01(t, fr.t0, fr.t1, 0.25, 0.3); if (e > 0) { ctx.save(); ctx.globalAlpha = e; ctx.filter = 'grayscale(0.85) contrast(1.05) brightness(1.02)'; ctx.drawImage(this.renderer.domElement, 0, 0); ctx.filter = 'none'; ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = '#5b8cff'; ctx.globalAlpha = e * 0.45; ctx.fillRect(0, 0, W, H); ctx.restore(); if (fr.except) for (const id of fr.except) { const a = this.actors[id]; if (!a) continue; } } }
    ctx.drawImage(this.vig, 0, 0);
    // projected labels / counters
    for (const f of S.fx || []) {
      if (f.type !== 'label' && f.type !== 'counter') continue;
      const t0 = f.t0 || 0, t1 = f.t1 ?? 999; if (t < t0 || t > t1) continue;
      let pos;
      if (f.actor && this.actors[f.actor]) { const a = this.actors[f.actor]; pos = a.root.position.clone(); pos.y += (f.h ?? 6.6) * (a.scale || 1); }
      else if (f.fx != null) { const o = this.fx[f.fx]; pos = (o.item ? o.item.position : o.at).clone(); pos.y += f.h ?? 2.2; }
      else if (f.at) pos = new THREE.Vector3(...f.at);
      const sp = f.screen ? { x: f.screen[0] * W, y: f.screen[1] * H, ok: true } : this.project(pos);
      if (!sp.ok) continue;
      const a = sat((t - t0) / 0.2) * sat((t1 - t) / 0.2); const pop = easeBack(sat((t - t0) / 0.3));
      let text = f.text, color = rc(f.color), glitch = false;
      if (f.type === 'counter') { const k = (EASE[f.ease || 'in'])(sat((t - (f.c0 ?? t0)) / ((f.c1 ?? t1) - (f.c0 ?? t0)))); const v = Math.round(lerp(f.from, f.to, k)); text = (f.prefix || '') + v.toLocaleString('en-US') + (f.suffix || ''); if (f.colorTo && k >= 1) color = rc(f.colorTo); }
      if (f.glitchAt != null && t >= f.glitchAt) { const gk = t - f.glitchAt; if (gk < (f.glitchDur || 1.2)) { glitch = true; text = glitchStr(f.to || text, t, 0.55); color = Math.floor(t * 20) % 2 ? '#ff2d55' : '#ffffff'; } else { text = f.to || text; color = rc(f.toColor || color); } }
      const sz = (f.size || 58) * pop; const jx = glitch ? (Math.random() - 0.5) * 0 + Math.sin(t * 90) * 10 : 0;
      const shakeC = f.type === 'counter' && f.jitter ? Math.sin(t * 70) * 4 : 0;
      drawTag(ctx, sp.x + jx + shakeC, sp.y, text, color, sz, a, { glitch });
    }
    // tier card
    for (const f of S.fx || []) if (f.type === 'tiers') this.drawTiers(f, t);
    // texts
    for (const tx of S.text || []) { if (tx.s === 'sub' || tx.s === 'nar') drawSpoken(ctx, tx, t, W, H, roundRect); else drawRich(ctx, tx, t); }
    // screen effects
    for (const f of S.fx || []) {
      if (f.type === 'speedlines') { const e = env01(t, f.t0 || 0, f.t1, 0.1, 0.2); if (e > 0) this.speedlines(e * (f.amt || 1), t, f.color); }
      if (f.type === 'glitch') { const e = env01(t, f.t0 || 0, f.t1, 0.02, 0.05); if (e > 0) this.glitch(e * (f.amt || 1), t); }
      if (f.type === 'tint') { const e = env01(t, f.t0 || 0, f.t1, f.fin || 0.4, 0.4) * (f.amt || 0.3); ctx.globalAlpha = e; ctx.globalCompositeOperation = f.mode || 'multiply'; ctx.fillStyle = f.color; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      if (f.type === 'lightning') for (const lt of f.ts || []) { const d = t - lt; if (d > 0 && d < 0.35) { ctx.globalAlpha = (d < 0.06 ? 0.8 : d > 0.12 && d < 0.18 ? 0.6 : 0.15) * (1 - d / 0.35); ctx.fillStyle = '#dfe8ff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
    }
    // flashes (explicit + auto from drops)
    let fl = 0, flc = '#ffffff';
    for (const f of S.fx || []) {
      if (f.type === 'flash') { const d = t - (f.t0 || 0); const dur = f.dur || 0.35; if (d >= 0 && d < dur) { const v = (1 - d / dur) * (f.amt || 1); if (v > fl) { fl = v; flc = rc(f.color) || '#fff'; } } }
      if (f.type === 'drop' && f.flash !== false) { const d = t - ((f.t0 || 0) + (f.fall || 1.2)); if (d >= 0 && d < 0.4) { const v = (1 - d / 0.4) * 0.85; if (v > fl) { fl = v; flc = '#ffffff'; } } }
    }
    if (S.trans === 'flash' && t < 0.3) { const v = 1 - t / 0.3; if (v > fl) { fl = v; flc = '#fff'; } }
    if (fl > 0) { ctx.globalAlpha = fl; ctx.fillStyle = flc; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    // fades
    let black = 0;
    if (S.trans === 'fade' && t < 0.4) black = Math.max(black, 1 - t / 0.4);
    if (gt < 0.35) black = Math.max(black, 1 - gt / 0.35);
    if (this.total - gt < 0.5) black = Math.max(black, 1 - (this.total - gt) / 0.5);
    if (S.fadeOut && S.dur - t < S.fadeOut) black = Math.max(black, 1 - (S.dur - t) / S.fadeOut);
    if (black > 0) { ctx.globalAlpha = black; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    // end card
    for (const f of S.fx || []) if (f.type === 'endcard') this.drawEnd(f, t);
    // grain
    const ox = Math.floor(Math.sin(gt * 91) * 128 + 128), oy = Math.floor(Math.cos(gt * 77) * 128 + 128);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; const pat = ctx.createPattern(this.grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillStyle = pat; ctx.fillRect(ox, oy, W, H); ctx.restore();
  }
  drawTiers(f, t) {
    const ctx = this.ctx; const t0 = f.t0 || 0; if (t < t0 || t > (f.t1 ?? 999)) return;
    const rows = f.rows; const a = sat((t - t0) / 0.3) * sat(((f.t1 ?? 999) - t) / 0.25);
    const pw = W * 0.88, rh = 128, ph = 170 + rows.length * rh, px = (W - pw) / 2, py = H * (f.y ?? 0.5) - ph / 2;
    ctx.globalAlpha = a * 0.86; ctx.fillStyle = '#07070d'; roundRect(ctx, px, py, pw, ph, 36); ctx.fill(); ctx.globalAlpha = a; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
    ctx.font = '74px Luckiest'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(f.title || 'DROP RATES', W / 2, py + 82);
    rows.forEach((r, i) => {
      const rt = t0 + 0.35 + i * (f.step || 0.42); const k = sat((t - rt) / 0.25); if (k <= 0) return;
      const y = py + 170 + i * rh + rh / 2 - 10; const x = px + 40 + (1 - easeOut(k)) * 120; const col = rc(r[2]);
      ctx.globalAlpha = a * k; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 30; roundRect(ctx, x, y - 46, 290, 92, 20); ctx.fill(); ctx.shadowBlur = 0;
      ctx.font = '50px Luckiest'; ctx.fillStyle = '#0b0b0b'; ctx.textAlign = 'center'; ctx.fillText(r[0], x + 145, y + 5);
      ctx.font = '52px Lilita'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(r[1], x + 320, y + 3);
    });
    ctx.globalAlpha = 1;
  }
  drawEnd(f, t) {
    const ctx = this.ctx; const t0 = f.t0 || 0; if (t < t0) return; const k = sat((t - t0) / 0.5);
    const gr = ctx.createLinearGradient(0, H * 0.25, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, `rgba(0,0,0,${0.75 * k})`); gr.addColorStop(1, `rgba(0,0,0,${0.9 * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    drawRich(ctx, { s: 'big', x: f.text || 'PART 2?', t0: t0 + 0.15, c: f.color || '#ffd84a', y: 0.6 }, t);
    if (t > t0 + 0.7) { const p = 1 + Math.sin(t * 6) * 0.04; ctx.save(); ctx.translate(W / 2, H * 0.73); ctx.scale(p, p); ctx.font = '62px Lilita'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; const s = f.sub || 'FOLLOW FOR PART 2'; ctx.globalAlpha = sat((t - t0 - 0.7) / 0.3); ctx.strokeText(s, 0, 0); ctx.fillStyle = '#fff'; ctx.fillText(s, 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
  }
  speedlines(e, t, color) {
    const ctx = this.ctx; const R = rng(Math.floor(t * 15) + 3); ctx.save(); ctx.globalAlpha = 0.55 * e; ctx.fillStyle = color || '#ffffff';
    for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, r0 = H * (0.32 + R() * 0.15), r1 = H * 0.9, w = 0.004 + R() * 0.01; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); ctx.lineTo(W / 2 + Math.cos(a - w) * r1, H / 2 + Math.sin(a - w) * r1); ctx.lineTo(W / 2 + Math.cos(a + w) * r1, H / 2 + Math.sin(a + w) * r1); ctx.fill(); }
    ctx.restore();
  }
  glitch(e, t) {
    const ctx = this.ctx; const R = rng(Math.floor(t * 30) + 11);
    for (let i = 0; i < 9 * e; i++) { const y = R() * H, h = 20 + R() * 120, dx = (R() - 0.5) * 120 * e; ctx.drawImage(this.out, 0, y, W, h, dx, y, W, h); }
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.25 * e; ctx.fillStyle = '#ff0040'; ctx.fillRect(0, R() * H, W, 8 + R() * 30); ctx.fillStyle = '#00e5ff'; ctx.fillRect(0, R() * H, W, 8 + R() * 30); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  frame(n) {
    const gt = n / FPS; let si = 0; for (let i = 0; i < this.starts.length; i++) if (this.starts[i] <= gt) si = i;
    if (si !== this.si) { if (this.si >= 0) { if (!this.prevCanvas) { this.prevCanvas = document.createElement('canvas'); this.prevCanvas.width = W; this.prevCanvas.height = H; } this.prevCanvas.getContext('2d').drawImage(this.out, 0, 0); } this.si = si; this.build(si); }
    let lt = gt - this.starts[si];
    if (this.warp) { // narration time warp: [newT, oldT] knots, piecewise linear
      const k = this.warp[si].warp; let o = k[k.length - 1][1];
      for (let i = 1; i < k.length; i++) if (lt <= k[i][0]) { const [n0, o0] = k[i - 1], [n1, o1] = k[i]; o = o0 + (o1 - o0) * (lt - n0) / Math.max(1e-6, n1 - n0); break; }
      lt = Math.min(o, this.story.scenes[si].dur - 1e-3);
    }
    if (this._lastN !== n - 1) for (let k = 15; k >= 1; k--) if (lt - k / FPS >= 0) this.update(lt - k / FPS); // warm up after a jump (previews)
    this._lastN = n;
    this.update(lt);
    this.composer.render();
    this.ctx.drawImage(this.renderer.domElement, 0, 0);
    this.overlay(lt, gt);
    const S = this.story.scenes[si];
    if (S.trans === 'dissolve' && this.prevCanvas && lt < (S.transDur || 0.5) && si > 0) { this.ctx.globalAlpha = 1 - easeIO(lt / (S.transDur || 0.5)); this.ctx.drawImage(this.prevCanvas, 0, 0); this.ctx.globalAlpha = 1; }
    return { scene: si, t: lt };
  }
  initPost() {
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera); this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.55, 0.82); this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }
}

const player = new Player(); player.initPost();
window.PLAYER = player;
window.loadStory = (i) => player.load(i);
window.renderFrame = (n, q = 0.93) => { player.frame(n); return player.out.toDataURL('image/jpeg', q); };
window.storyMeta = () => STORIES.map((s) => ({ id: s.id, title: s.title, dur: s.scenes.reduce((a, b) => a + b.dur, 0), scenes: s.scenes.length }));
document.fonts.load('80px Luckiest').then(() => document.fonts.load('80px Lilita')).then(() => { window.READY = true; });
