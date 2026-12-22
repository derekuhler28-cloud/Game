import * as THREE from 'three';
import { makePerson } from './people.js';

function logoTex(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const skullLogo = () => logoTex(g => {
  g.globalAlpha = 0.45; g.fillStyle = '#d8d2de';
  g.beginPath(); g.arc(128, 110, 70, Math.PI, 0); g.lineTo(198, 150); g.quadraticCurveTo(170, 170, 165, 200); g.lineTo(91, 200); g.quadraticCurveTo(86, 170, 58, 150); g.closePath(); g.fill();
  g.globalAlpha = 1; g.fillStyle = '#16151a'; g.beginPath(); g.ellipse(100, 120, 20, 24, 0, 0, 7); g.ellipse(156, 120, 20, 24, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(128, 140); g.lineTo(118, 162); g.lineTo(138, 162); g.fill();
});
const letter = (ch, col) => logoTex(g => { g.fillStyle = col; g.font = 'bold 200px serif'; g.textAlign = 'center'; g.fillText(ch, 128, 200); });

// "glow-up" knobs: 1 = Day 1 state, 0 = fixed. Later days pass lower values.
// fit = makePerson overrides for a different outfit (Day 7 try-on), e.g. { hoodie: false, jacket: '#0d0c10', skirt: '#16141a' }
export function makeRaven(k = {}, fit = {}) {
  k = Object.assign({ grease: 1, smear: 1, pimples: 1, teeth: 1, dirt: 1, stains: 1, bags: 1 }, k);
  return makePerson({
    seed: 13, skin: k.pimples < .5 ? '#e4ded2' : k.dirt < .5 ? '#d6d6c8' : '#cfd1bf', eye: '#5b2a35', hairColor: k.grease > .5 ? '#14120f' : '#1a1622', hair: 'greasy', hairLen: 0.36, hairClean: k.grease < .5,
    top: '#1e1d22', topRough: .95, hoodie: true, pants: '#17161a', shoes: '#111', boots: true, build: 'f', height: 0.97,
    smear: k.smear, bags: k.bags, pimples: k.pimples, dirt: k.dirt, nosePimple: k.pimples > .5, mouthOpen: 1, teeth: k.teeth,
    stains: k.stains > .5, logo: skullLogo(), choker: true, earring: true, liner: true, droop: 0.1, noseSize: 1.1, greasySkin: k.grease > .5,
    dandruff: k.grease > .5, jaw: 0.9, nails: '#111', browColor: '#14120f', ...fit,
  });
}
export const makeAshley = () => makePerson({
  seed: 3, skin: '#f1c9a5', eye: '#3a7bd5', hairColor: '#e8c37a', hair: 'long', hairLen: 0.5, top: '#ff8fb8', shortSleeve: true,
  pants: '#f4f1ec', shoes: '#ffffff', build: 'f', height: 1.0, blush: 'rgba(255,120,140,.35)', lips: '#d9566f', smile: 1,
  lashes: true, eyeshadow: 'rgba(200,120,160,.25)', contour: true, droop: 0.05,
});
export const makeBri = () => makePerson({
  seed: 5, skin: '#9a6440', eye: '#3a2212', hairColor: '#1a110c', hair: 'bun', top: '#ffd23b', shortSleeve: true,
  pants: '#2a4d8f', shoes: '#ffffff', build: 'f', height: 0.98, blush: 'rgba(200,90,70,.25)', lips: '#8a3a3a', smile: 1, lashes: true, droop: 0.05,
});
export const makeTyler = () => makePerson({
  seed: 9, skin: '#e2b08a', eye: '#3d6b45', hairColor: '#6b4424', hair: 'short', top: '#ffffff', jacket: '#b3202e', sleeve: '#f2f2f2',
  pants: '#3a4b6b', shoes: '#f5f5f5', build: 'm', height: 1.08, lips: '#b77066', contour: true, stubble: true, droop: 0.1, logo: letter('R', '#b3202e'),
});
export const makeDamien = () => makePerson({
  seed: 21, skin: '#e9c7a6', eye: '#4a6fa5', hairColor: '#0d0d12', hair: 'swoop', top: '#2b2b30', jacket: '#0e0e10', jacketRough: .3, sleeve: '#0e0e10',
  pants: '#141418', shoes: '#0b0b0b', boots: true, build: 'm', height: 1.06, lips: '#a86a62', contour: true, liner: true, droop: 0.15, earring: true,
});

// Milo: spa night-shift kid, keytar nerd, glasses (added by the scene)
export const makeMilo = () => makePerson({
  seed: 21, skin: '#c99272', eye: '#4a2e1a', hairColor: '#3b2416', hair: 'short', top: '#8fbf9f', shortSleeve: true,
  pants: '#2e2e36', shoes: '#e9e4da', build: 'm', height: 1.02, lips: '#a8665a', smile: 1, droop: 0.08, blush: 'rgba(200,90,80,.18)',
});

// Mom (Denise): tired single mom, pink robe over a tee, messy bun (first on screen Day 5)
export const makeMom = () => makePerson({
  seed: 31, skin: '#e9d3bf', eye: '#5b3a2a', hairColor: '#4a382c', hair: 'bun', top: '#d9c7cf', jacket: '#e7a9c2', jacketRough: .95, sleeve: '#e7a9c2',
  pants: '#7a6a8a', shoes: '#f0d9e2', build: 'f', height: 0.99, lips: '#b0707a', droop: 0.15, bags: 0.6, blush: 'rgba(200,110,110,.15)',
});
// Milo's mom: owns the Moonlight Spa; shows up in a yellow hazmat suit (helmet added by the scene)
export const makeSpaMom = () => makePerson({
  seed: 41, skin: '#c08868', eye: '#3a2414', hairColor: '#1c120c', hair: 'bun', top: '#f2cf2e', topRough: .6, sleeve: '#f2cf2e',
  pants: '#f2cf2e', shoes: '#2a2a2a', boots: true, build: 'f', height: 1.0, lips: '#9a4e46', smile: 1, droop: 0.05,
});
