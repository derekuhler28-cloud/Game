// Buildings, nature and props. Everything is blocks, everything static unless the scene animates it.
// Builders return a THREE.Group. Pass col:'name' to k.add(...) to make a prop solid for the collision check.
import { THREE, box, block, group, mat, canvasTex, rng, collider, colliderAll, fx, shade, STYLE } from './core.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

let FONT = null;
export async function loadFont() {
  const loader = new TTFLoader();
  const json = await new Promise((res, rej) => loader.load('../node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff', res, undefined, rej));
  FONT = new Font(json);
}

// 3D text (numbers over heads, signs). Centered on x, bottom at y=0.
export function text3D(str, size = .5, color = '#ffffff', o = {}) {
  const geo = new TextGeometry(String(str), { font: FONT, size, depth: o.depth ?? size * .25, curveSegments: 3, bevelEnabled: true, bevelThickness: size * .04, bevelSize: size * .03, bevelSegments: 2 });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  geo.computeBoundingBox();
  const m = new THREE.Mesh(geo, mat(color, { emissive: o.emissive ?? color, ei: o.ei ?? .55, rough: .35 }));
  m.castShadow = o.cast ?? false;
  const g = new THREE.Group(); g.add(m); g.userData.mesh = m;
  g.userData.width = bb.max.x - bb.min.x;
  return g;
}

// Flat sign with text painted on (canvas)
export function sign(text, w = 2, h = .6, bg = '#ffffff', fg = '#222222', o = {}) {
  const res = 256;
  const tex = canvasTex(Math.round(res * w / h), res, (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = ch * .08; g.strokeRect(ch * .04, ch * .04, cw - ch * .08, ch * .08 > 0 ? ch - ch * .08 : ch); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = ch * (o.scale ?? .62);
    g.font = `${fs}px "Luckiest Guy"`;
    while (g.measureText(text).width > cw * .9 && fs > 10) { fs *= .92; g.font = `${fs}px "Luckiest Guy"`; }
    g.fillText(text, cw / 2, ch * .56);
  }, { smooth: true });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, o.d ?? .06), [mat(shade(bg, .8).getStyle()), mat(shade(bg, .8).getStyle()), mat(shade(bg, .8).getStyle()), mat(shade(bg, .8).getStyle()), new THREE.MeshStandardMaterial({ map: tex, roughness: .6, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow || 0 }), mat(shade(bg, .8).getStyle())]);
  m.castShadow = true; m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}

// ---------- ground ----------
export function ground(k, color = '#7cc96b', o = {}) {
  const size = o.size || 400;
  const tex = canvasTex(64, 64, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 64, 64);
    g.fillStyle = shade(color, o.check ?? .94).getStyle(); g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32);
    if (STYLE.v2) { g.fillStyle = shade(color, 1.07).getStyle(); g.fillRect(0, 0, 64, 1); g.fillRect(0, 0, 1, 64); g.fillRect(0, 32, 64, 1); g.fillRect(32, 0, 1, 64); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(size / (o.tile || 4), size / (o.tile || 4));
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, 1, size), new THREE.MeshStandardMaterial({ map: tex, roughness: .95 }));
  m.position.set(o.x || 0, (o.y || 0) - .5, o.z || 0); m.receiveShadow = true;
  collider(m, 'ground', false);
  k.world.add(m);
  if (o.backdrop !== false) k.__outdoor = true;
  return m;
}
export function road(len = 60, w = 4, o = {}) {
  const g = group();
  box(w, .04, len, o.color || '#55575e', { parent: g, y: .02, r: 0, cast: false });
  for (let z = -len / 2 + 1; z < len / 2; z += 3) box(.15, .045, 1.4, '#f4e9a3', { parent: g, y: .025, z, r: 0, cast: false });
  for (const s of [-1, 1]) box(1.2, .1, len, o.walk || '#d8d2c4', { parent: g, x: s * (w / 2 + .6), y: .05, r: .01, cast: false });
  return g;
}

// ---------- buildings ----------
// house: w x d footprint, h wall height, stepped block roof. Front faces +z.
export function house(o = {}) {
  const w = o.w ?? 5, d = o.d ?? 4.5, h = o.h ?? 3, g = group();
  const wall = o.wall || '#f3d9a4', roof = o.roof || '#d9534f', trim = o.trim || '#ffffff';
  block(w, h, d, wall, { parent: g, r: .05 });
  // trim band and base
  block(w + .06, .14, d + .06, trim, { parent: g, y: h - .14, r: .02 });
  block(w + .06, .2, d + .06, shade(wall, .8).getStyle(), { parent: g, r: .02 });
  // roof: stepped layers
  const roofG = group(g, 0, h, 0);
  if (o.flat) block(w + .3, .3, d + .3, roof, { parent: roofG, r: .04 });
  else {
    const layers = o.layers ?? 5; const rh = o.roofH ?? Math.min(w, d) * .45;
    for (let i = 0; i < layers; i++) {
      const f = 1 - i / layers;
      block(w + .5 - (1 - f) * 0, rh / layers, (d + .5) * f, i % 2 ? roof : shade(roof, .9).getStyle(), { parent: roofG, y: i * rh / layers, r: .03 });
    }
    if (o.chimney !== false) block(.5, rh * 1.1, .5, shade(wall, .7).getStyle(), { parent: roofG, x: w * .28, z: -d * .15, r: .03 });
  }
  g.userData.roof = roofG;
  // door
  const dw = Math.min(1, w * .22), dh = Math.min(1.9, h * .68);
  const door = block(dw, dh, .12, o.door || '#8a4b2a', { parent: g, x: o.doorX ?? 0, z: d / 2 + .03, r: .02 });
  box(.08, .08, .05, '#ffd34d', { parent: door, x: dw * .3, y: 0, z: .08, r: 0 });
  g.userData.door = door;
  // windows
  const lit = o.lit ?? 0;
  const winMat = lit ? mat(o.winColor || '#ffd98a', { emissive: o.winColor || '#ffcf6a', ei: lit }) : mat('#9fd3ff', { rough: .2 });
  g.userData.windows = [];
  for (const sx of [-1, 1]) {
    const wx = sx * w * .3;
    if (Math.abs(wx - (o.doorX ?? 0)) < dw) continue;
    const wn = box(.8, .8, .08, winMat, { parent: g, x: wx, y: h * .55, z: d / 2 + .03, r: .01 });
    box(.95, .12, .12, trim, { parent: g, x: wx, y: h * .55 - .46, z: d / 2 + .05, r: .01 });
    box(.06, .8, .1, trim, { parent: g, x: wx, y: h * .55, z: d / 2 + .06, r: 0 });
    g.userData.windows.push(wn);
  }
  for (const sx of [-1, 1]) { const wn = box(.08, .8, .8, winMat, { parent: g, x: sx * (w / 2 + .03), y: h * .55, z: 0, r: .01 }); g.userData.windows.push(wn); }
  return g;
}

// big building with rows of windows and a sign
export function building(o = {}) {
  const w = o.w ?? 10, d = o.d ?? 6, h = o.h ?? 6, g = group();
  const c = o.color || '#e8eef5', trim = o.trim || '#ffffff';
  block(w, h, d, c, { parent: g, r: .06 });
  block(w + .2, .3, d + .2, o.roofColor || shade(c, .8).getStyle(), { parent: g, y: h, r: .04 });
  const lit = o.lit ?? 0;
  const winMat = lit ? mat(o.winColor || '#ffe1a0', { emissive: o.winColor || '#ffd27a', ei: lit }) : mat('#8fc9f2', { rough: .2 });
  const floors = Math.max(1, Math.floor(h / 2.2)), cols = Math.max(2, Math.floor(w / 1.8));
  g.userData.windows = [];
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
    const x = -w / 2 + (i + .5) * w / cols, y = 1.2 + f * 2.1 + (f ? .3 : 0);
    if (f === 0 && Math.abs(x) < 1.3 && o.door !== false) continue;
    if (y + .5 > h - .2) continue;
    g.userData.windows.push(box(.9, .9, .08, winMat, { parent: g, x, y, z: d / 2 + .03, r: .01 }));
  }
  if (o.door !== false) {
    block(1.8, 2.2, .1, o.doorColor || '#6fb0d8', { parent: g, z: d / 2 + .03, r: .02, m: { rough: .2 } });
    box(.05, 2.2, .12, '#ffffff', { parent: g, y: 1.1, z: d / 2 + .05, r: 0 });
  }
  if (o.sign) { const s = sign(o.sign, Math.min(w * .7, o.sign.length * .55 + 1), .9, o.signBg || '#ffffff', o.signFg || '#d63a3a'); s.position.set(0, h - .65, d / 2 + .08); g.add(s); }
  return g;
}

export function tree(o = {}) {
  const g = group(); const h = o.h ?? 3; const R = rng(o.seed ?? 3);
  const trunk = o.trunk || '#8a5a3b', leaf = o.leaf || '#4caf50';
  block(.4 * h / 3, h * .55, .4 * h / 3, trunk, { parent: g });
  if (o.pine) {
    for (let i = 0; i < 4; i++) block((2.2 - i * .5) * h / 3, h * .22, (2.2 - i * .5) * h / 3, i % 2 ? leaf : shade(leaf, .88).getStyle(), { parent: g, y: h * (.35 + i * .2) });
  } else {
    block(1.9 * h / 3, 1.4 * h / 3, 1.9 * h / 3, leaf, { parent: g, y: h * .5 });
    for (let i = 0; i < 4; i++) box(R.range(.7, 1.1) * h / 3, R.range(.6, .9) * h / 3, R.range(.7, 1.1) * h / 3, shade(leaf, R.range(.85, 1.1)).getStyle(), { parent: g, x: R.range(-.6, .6) * h / 3, y: h * .5 + R.range(1, 1.6) * h / 3, z: R.range(-.6, .6) * h / 3 });
  }
  return g;
}
export function bush(s = 1, c = '#4f9e48') { const g = group(); block(1 * s, .7 * s, .9 * s, c, { parent: g }); block(.6 * s, .4 * s, .6 * s, shade(c, 1.1).getStyle(), { parent: g, y: .55 * s, x: .15 * s }); return g; }
export function rock(s = 1, c = '#9a9aa6') { const g = group(); block(1 * s, .6 * s, .8 * s, c, { parent: g, ry: .3 }); block(.5 * s, .4 * s, .5 * s, shade(c, 1.1).getStyle(), { parent: g, y: .5 * s, ry: .7 }); return g; }
export function flower(c = '#ff6b9a') { const g = group(); block(.04, .3, .04, '#3f8f3a', { parent: g, r: 0 }); box(.14, .1, .14, c, { parent: g, y: .34, r: .02 }); box(.06, .06, .06, '#ffe14a', { parent: g, y: .4, r: 0 }); return g; }

export function fence(len = 6, c = '#ffffff') {
  const g = group();
  const n = Math.max(2, Math.round(len / .5));
  for (let i = 0; i <= n; i++) block(.12, .8, .12, c, { parent: g, x: -len / 2 + i * len / n });
  for (const y of [.3, .62]) box(len, .08, .06, c, { parent: g, y, r: .01 });
  return g;
}

export function streetlight(o = {}) {
  const g = group(); const h = o.h ?? 4.2;
  block(.16, h, .16, o.pole || '#3c4250', { parent: g });
  box(.9, .1, .16, o.pole || '#3c4250', { parent: g, x: .38, y: h - .05 });
  const lamp = box(.42, .16, .32, o.on ? '#fff3c4' : '#dddddd', { parent: g, x: .7, y: h - .18, m: o.on ? { emissive: '#ffe9a8', ei: 2 } : {} });
  g.userData.lamp = lamp; g.userData.lampPos = new THREE.Vector3(.7, h - .3, 0);
  return g;
}

export function car(c = '#e94b3c', o = {}) {
  const g = group();
  block(2.2, .7, 1.2, c, { parent: g, y: .25, r: .08 });
  block(1.3, .55, 1.1, shade(c, 1.05).getStyle(), { parent: g, y: .95, x: -.1, r: .08 });
  for (const sx of [-1, 1]) box(.02, .38, .9, '#9fd3ff', { parent: g, x: -.1 + sx * .655, y: 1.2, r: 0, m: { rough: .1 } });
  box(1.1, .38, .02, '#9fd3ff', { parent: g, x: -.1, y: 1.2, z: .555, r: 0 }); box(1.1, .38, .02, '#9fd3ff', { parent: g, x: -.1, y: 1.2, z: -.555, r: 0 });
  for (const x of [-.7, .7]) for (const z of [-.6, .6]) box(.5, .5, .2, '#222', { parent: g, x, y: .25, z, r: .06 });
  box(.1, .15, .3, '#fff6c0', { parent: g, x: 1.1, y: .55, z: .35, r: 0, m: { emissive: '#fff2a0', ei: o.lights ? 1.5 : 0 } });
  box(.1, .15, .3, '#fff6c0', { parent: g, x: 1.1, y: .55, z: -.35, r: 0, m: { emissive: '#fff2a0', ei: o.lights ? 1.5 : 0 } });
  return g;
}

export function cloud(s = 1, c = '#ffffff', seed = 1) {
  const g = group(); const R = rng(seed);
  const m = mat(c, { rough: 1 });
  box(2.2 * s, .9 * s, 1.3 * s, m, { parent: g, cast: false, receive: false });
  for (let i = 0; i < 4; i++) box(R.range(.8, 1.3) * s, R.range(.6, .9) * s, R.range(.8, 1.1) * s, m, { parent: g, x: R.range(-.9, .9) * s, y: R.range(.2, .55) * s, z: R.range(-.2, .2) * s, cast: false, receive: false });
  return fx(g);
}

export function mountain(s = 10, c = '#7f8fa6', snow = '#ffffff') {
  const g = group();
  const L = 6;
  for (let i = 0; i < L; i++) { const f = 1 - i / L; block(s * f, s * .18, s * f * .9, i >= L - 2 ? snow : shade(c, 1 - i * .04).getStyle(), { parent: g, y: i * s * .18, r: .1, ry: i * .1 }); }
  return g;
}

// ---------- furniture & small props ----------
export function table(w = 1.4, d = .9, h = .75, c = '#b9784a') {
  const g = group();
  block(w, .08, d, c, { parent: g, y: h - .08 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.08, h - .08, .08, shade(c, .85).getStyle(), { parent: g, x: sx * (w / 2 - .08), z: sz * (d / 2 - .08) });
  g.userData.top = h; return g;
}
export function chair(c = '#d9534f', o = {}) {
  const g = group(); const h = o.h ?? .42, w = o.w ?? .6;
  block(w, .07, w, c, { parent: g, y: h - .07 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(.06, h - .07, .06, shade(c, .8).getStyle(), { parent: g, x: sx * (w / 2 - .05), z: sz * (w / 2 - .05) });
  if (o.back !== false) block(w, .7, .07, c, { parent: g, y: h, z: -w / 2 + .035 });
  g.userData.seat = h; return g;
}
export function desk(c = '#c98d5a') { const g = table(1.1, .65, .72, c); return g; }
export function stairs(n = 6, w = 1.2, rise = .2, run = .28, c = '#a0785a') {
  const g = group(); for (let i = 0; i < n; i++) block(w, rise * (i + 1), run, i % 2 ? c : shade(c, .92).getStyle(), { parent: g, z: -i * run, r: .01 }); return g;
}
export function crate(s = .6, c = '#c8a165') { const g = group(); block(s, s, s, c, { parent: g, r: .02 }); box(s * 1.01, .05, s * 1.01, shade(c, .8).getStyle(), { parent: g, y: s * .5, r: 0 }); return g; }
export function bed(c = '#5b8def') { const g = group(); block(1, .35, 2, '#8a5a3b', { parent: g }); block(.95, .15, 1.95, '#fff', { parent: g, y: .35 }); block(.95, .1, 1.3, c, { parent: g, y: .5, z: .3 }); block(.6, .12, .35, '#fff', { parent: g, y: .5, z: -.7 }); block(1, .8, .1, '#8a5a3b', { parent: g, z: -1 }); return g; }
export function crib(c = '#ffffff') {
  const g = group();
  block(.9, .5, .6, c, { parent: g, y: .3 });
  for (let i = 0; i <= 6; i++) for (const sz of [-1, 1]) block(.04, .35, .04, c, { parent: g, x: -.43 + i * .143, y: .8, z: sz * .28 });
  for (const sz of [-1, 1]) box(.9, .05, .05, c, { parent: g, y: 1.17, z: sz * .28 });
  for (const sx of [-1, 1]) block(.05, .9, .6, c, { parent: g, x: sx * .45 });
  block(.86, .05, .56, '#bfe3ff', { parent: g, y: .8 });
  g.userData.top = .85; return g;
}
export function lamp(on = true) { const g = group(); block(.3, .05, .3, '#444', { parent: g }); block(.05, .6, .05, '#444', { parent: g }); box(.36, .26, .36, '#ffe6a8', { parent: g, y: .7, m: on ? { emissive: '#ffd27a', ei: 1.6 } : {} }); return g; }
export function balloon(c = '#ff4d6d', h = 1.6) { const g = group(); box(.04, h, .04, '#eeeeee', { parent: g, y: h / 2, r: 0, cast: false }); box(.42, .5, .42, c, { parent: g, y: h + .25, r: .12, m: { rough: .3 } }); return g; }
export function bunting(len = 6, colors = ['#ff4d6d', '#ffd23f', '#3fa7ff', '#5fd068']) {
  const g = group(); box(len, .02, .02, '#ffffff', { parent: g, r: 0, cast: false });
  const n = Math.floor(len / .45);
  for (let i = 0; i < n; i++) box(.26, .28, .02, colors[i % colors.length], { parent: g, x: -len / 2 + .22 + i * .45, y: -.16, rz: .785, r: 0, cast: false });
  return fx(g);
}
export function partyLights(len = 6, n = 12, c = ['#ffd23f', '#ff6b9a', '#6bd5ff']) {
  const g = group(); box(len, .015, .015, '#333', { parent: g, r: 0, cast: false });
  for (let i = 0; i < n; i++) box(.1, .12, .1, c[i % c.length], { parent: g, x: -len / 2 + (i + .5) * len / n, y: -.08, r: .02, m: { emissive: c[i % c.length], ei: 1.6 }, cast: false });
  return fx(g);
}
export function cake(o = {}) {
  const g = group();
  block(.7, .3, .7, o.c1 || '#ffb3c7', { parent: g });
  block(.5, .25, .5, o.c2 || '#fff1f5', { parent: g, y: .3 });
  for (let i = 0; i < (o.candles ?? 5); i++) { const a = i / (o.candles ?? 5) * Math.PI * 2; block(.04, .14, .04, '#6bd5ff', { parent: g, x: Math.cos(a) * .16, z: Math.sin(a) * .16, y: .55, r: 0 }); box(.04, .06, .04, '#ffcf3a', { parent: g, x: Math.cos(a) * .16, z: Math.sin(a) * .16, y: .72, r: 0, m: { emissive: '#ffb000', ei: 2 }, cast: false }); }
  return g;
}
export function bookStack(n = 3, w = .7, d = .5, th = .14, colors = ['#f2c94c', '#56a3f2', '#eb5757']) {
  const g = group(); for (let i = 0; i < n; i++) block(w - i * .02, th, d - i * .01, colors[i % colors.length], { parent: g, y: i * th, ry: (i % 2 ? .06 : -.04), r: .01 }); g.userData.top = n * th; return g;
}
export function podium(c = '#2f4f8f', o = {}) {
  const g = group(); block(1, 1.1, .7, c, { parent: g }); block(1.1, .08, .8, shade(c, 1.2).getStyle(), { parent: g, y: 1.1 });
  if (o.mic !== false) { block(.04, .35, .04, '#333', { parent: g, y: 1.18, z: .2, r: 0 }); box(.08, .1, .08, '#222', { parent: g, y: 1.58, z: .2, r: .02 }); }
  if (o.seal) { box(.4, .4, .03, '#ffd23f', { parent: g, y: .6, z: .36, r: .02 }); }
  return g;
}
export function stagePlatform(w = 8, d = 4, h = .8, c = '#8b5a3c', o = {}) {
  const g = group(); block(w, h, d, c, { parent: g }); block(w + .1, .08, d + .1, shade(c, 1.15).getStyle(), { parent: g, y: h - .04 });
  if (o.curtain) { for (const s of [-1, 1]) block(1, 4, .2, o.curtain, { parent: g, x: s * (w / 2 - .5), y: h, z: -d / 2 + .1 }); block(w, .8, .2, o.curtain, { parent: g, y: h + 3.2, z: -d / 2 + .1 }); }
  g.userData.top = h; return g;
}
export function flagpole(h = 6, flag = '#e94b3c') {
  const g = group(); block(.12, h, .12, '#cfd6de', { parent: g, m: { metal: .6, rough: .3 } }); box(.2, .2, .2, '#ffd23f', { parent: g, y: h + .1, r: .05 });
  const f = box(1.2, .75, .03, flag, { parent: g, x: .66, y: h - .5, r: 0 }); g.userData.flag = f;
  box(.02, h * .9, .02, '#ffffff', { parent: g, x: .08, y: h * .48, r: 0, cast: false });
  return g;
}
export function statue(person, base = '#cfcfd6') {
  const g = group(); block(1.4, .8, 1.4, base, { parent: g }); block(1.55, .12, 1.55, shade(base, .85).getStyle(), { parent: g });
  for (let i = 0; i < 4; i++) box(.18, .08, .02, '#777', { parent: g, x: -.45 + i * .3, y: .4, z: .71, r: 0 });
  g.userData.top = .8; return g;
}
export function bolt(s = 1) { const g = group(); box(.14 * s, .08 * s, .14 * s, '#888', { parent: g, r: .02, m: { metal: .8, rough: .3 } }); return g; }
export function vendingMachine(o = {}) {
  const g = group(); const c = o.color || '#ff3b6b';
  block(1.6, 2.8, 1.1, c, { parent: g, r: .08, m: { emissive: c, ei: o.glow ?? .25 } });
  const glass = box(1.1, 1.7, .05, '#bff3ff', { parent: g, x: -.12, y: 1.6, z: .56, r: .02, m: { emissive: '#9ff0ff', ei: .8, rough: .1 } });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) box(.18, .3, .03, ['#ffd23f', '#6bd5ff', '#8cff7a', '#ff8af2'][(r + i) % 4], { parent: g, x: -.5 + i * .26, y: 2.2 - r * .4, z: .6, r: .03, m: { emissive: ['#ffd23f', '#6bd5ff', '#8cff7a', '#ff8af2'][(r + i) % 4], ei: .5 } });
  box(.3, .6, .05, '#333', { parent: g, x: .6, y: 1.8, z: .56, r: .02 });
  box(.12, .04, .05, '#ffd23f', { parent: g, x: .6, y: 2.0, z: .59, r: 0, m: { emissive: '#ffd23f', ei: 1 } });
  box(1.0, .3, .05, '#222', { parent: g, x: -.1, y: .45, z: .56, r: .02 });
  const sg = sign(o.label || 'POWERS', 1.4, .3, '#fff', c, { glow: .6 }); sg.position.set(0, 2.62, .58); g.add(sg);
  g.userData.slot = new THREE.Vector3(-.1, .45, .62);
  return g;
}
export function door(o = {}) {
  const g = group(); const c = o.color || '#c62828', w = o.w ?? 1, h = o.h ?? 2;
  const fr = o.frame || '#5d4037';
  block(w + .3, .15, .3, fr, { parent: g, y: h });
  for (const s of [-1, 1]) block(.15, h, .3, fr, { parent: g, x: s * (w / 2 + .075) });
  const panel = group(g, -w / 2, 0, 0); // hinge on the left
  block(w - .02, h - .02, .1, c, { parent: panel, x: w / 2, m: { rough: .5 } });
  for (const y of [h * .3, h * .7]) box(w * .7, h * .25, .03, shade(c, .8).getStyle(), { parent: panel, x: w / 2, y, z: .06, r: .01 });
  box(.1, .1, .08, '#ffd34d', { parent: panel, x: w * .85, y: h * .5, z: .08, r: .02 });
  g.userData.panel = panel; return g;
}
export function mirror(w = 1.1, h = 1.5) {
  const g = group(); block(w + .16, h + .16, .08, '#8a5a3b', { parent: g });
  box(w, h, .02, '#d9f2ff', { parent: g, y: h / 2 + .08, z: .05, r: 0, m: { metal: .9, rough: .05, emissive: '#3a5a70', ei: .4 } });
  return g;
}
export function throne(c = '#6d6d78') {
  const g = group(); block(1.6, .6, 1.2, c, { parent: g }); block(1.6, 2.2, .3, shade(c, .9).getStyle(), { parent: g, z: -.45 });
  for (const s of [-1, 1]) block(.25, .5, 1.2, shade(c, 1.1).getStyle(), { parent: g, x: s * .68, y: .6 });
  for (let i = -1; i <= 1; i++) block(.22, .35, .3, shade(c, .8).getStyle(), { parent: g, x: i * .55, y: 2.2, z: -.45 });
  g.userData.seat = .6; return g;
}

// ---------- tiny items ----------
export function egg(c = '#f4ead8', s = 1, o = {}) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, a = t * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * .5 * (1 - .18 * t) * s, (-Math.cos(a) * .62 + .62) * s)); }
  const geo = new THREE.LatheGeometry(pts, o.seg ?? 10);
  geo.computeBoundingBox();
  const m = new THREE.Mesh(geo, mat(c, { rough: .45, flat: o.flat ?? true, emissive: o.glow || '#000000', ei: o.glow ? .35 : 0 }));
  m.castShadow = true; m.receiveShadow = true;
  if (o.spots) { const R = rng(o.seed || 4); for (let i = 0; i < 6; i++) { const a = R.range(0, 6.28), y = R.range(.2, .9) * s; const r = Math.sin(y / s / 1.24 * Math.PI) * .5 * s; box(.12 * s, .12 * s, .03 * s, o.spots, { parent: m, x: Math.cos(a) * r * .98, y, z: Math.sin(a) * r * .98, ry: -a + Math.PI / 2, r: 0, cast: false, nocol: true }); } }
  const g = new THREE.Group(); g.add(m); g.userData.mesh = m; return g;
}
export function can(label = 'TOAST', c = '#ff8a1f') {
  const g = group();
  const tex = canvasTex(256, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(0, 34, w, 60); x.fillStyle = '#c0392b'; x.font = '52px "Luckiest Guy"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, 68); }, { smooth: true });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .45, 20), [new THREE.MeshStandardMaterial({ map: tex, roughness: .35, metalness: .3 }), mat('#d8d8d8', { metal: .8, rough: .3 }), mat('#d8d8d8', { metal: .8, rough: .3 })]);
  body.castShadow = true; body.position.y = .225; g.add(body);
  return g;
}
export function sock(c = '#ff6b9a', stripe = '#ffffff') { const g = group(); block(.14, .34, .1, c, { parent: g, r: .02 }); box(.14, .06, .1, stripe, { parent: g, y: .27, r: .01 }); block(.22, .1, .1, c, { parent: g, x: .04, r: .02 }); return g; }
export function key(c = '#ffd23f') { const g = group(); box(.16, .16, .03, c, { parent: g, y: .32, r: .02, m: { metal: .7, rough: .3 } }); box(.05, .3, .03, c, { parent: g, y: .13, r: 0, m: { metal: .7, rough: .3 } }); box(.08, .04, .03, c, { parent: g, x: .05, y: .04, r: 0, m: { metal: .7, rough: .3 } }); box(.06, .04, .03, c, { parent: g, x: .04, y: .12, r: 0, m: { metal: .7, rough: .3 } }); return g; }
export function umbrella(c = '#3fa7ff', open = true) {
  const g = group();
  block(.04, 1, .04, '#444', { parent: g, r: 0 });
  if (open) { block(1.3, .12, 1.3, c, { parent: g, y: .95, r: .04 }); block(.8, .12, .8, shade(c, 1.1).getStyle(), { parent: g, y: 1.07, r: .04 }); }
  else block(.18, .7, .18, c, { parent: g, y: .3, r: .04 });
  box(.14, .04, .04, '#444', { parent: g, x: .05, y: 0, r: 0 });
  return g;
}
export function backpack(c = '#ff7043') { const g = group(); block(.4, .48, .22, c, { parent: g, r: .05 }); block(.3, .18, .06, shade(c, .8).getStyle(), { parent: g, y: .06, z: .13, r: .02 }); box(.3, .05, .05, shade(c, .7).getStyle(), { parent: g, y: .5, r: .02 }); return g; }
export function paper(c = '#ffffff', lines = true) { const g = group(); box(.42, .012, .56, c, { parent: g, y: .006, r: 0 }); if (lines) for (let i = 0; i < 6; i++) box(.32, .013, .015, '#8aa7d8', { parent: g, y: .007, z: -.2 + i * .07, r: 0, cast: false }); return g; }
export function bowl(c = '#ffffff', soup = '#e6a23c') { const g = group(); block(.5, .2, .5, c, { parent: g, r: .05 }); box(.42, .02, .42, soup, { parent: g, y: .19, r: 0 }); return g; }
export function rope(len = 3, c = '#d8b27a', th = .05) { const g = group(); box(th, len, th, c, { parent: g, y: -len / 2, r: 0 }); return g; }
export function map(c = '#f3e4b5') { const g = group(); box(.6, .44, .02, c, { parent: g, r: 0 }); box(.2, .1, .021, '#7cc96b', { parent: g, x: -.1, y: .05, r: 0 }); box(.1, .2, .021, '#56a3f2', { parent: g, x: .15, y: -.05, r: 0 }); box(.04, .04, .022, '#e33', { parent: g, x: .02, y: -.1, r: 0 }); return g; }
export function marker(c = '#9b59b6') { const g = group(); block(.07, .26, .07, c, { parent: g, r: .015 }); block(.05, .06, .05, '#f2f2f2', { parent: g, y: .26, r: .01 }); return g; }
export function sandwich() { const g = group(); block(.3, .05, .3, '#f3d28a', { parent: g, r: .02 }); block(.31, .03, .31, '#6bbf59', { parent: g, y: .05, r: 0 }); block(.3, .05, .3, '#f3d28a', { parent: g, y: .08, r: .02 }); return g; }
export function toast(c = '#c8843a') { const g = group(); block(.3, .3, .06, c, { parent: g, r: .04 }); box(.24, .24, .065, shade(c, 1.15).getStyle(), { parent: g, y: .14, r: .02 }); return g; }
export function bread() { return toast('#f5deb3'); }
export function phone() { const g = group(); block(.12, .22, .03, '#222', { parent: g, r: .01 }); return g; }
export function comic(c = '#ff5252') { const g = group(); box(.35, .48, .03, c, { parent: g, y: .24, r: 0 }); box(.25, .15, .031, '#ffe14a', { parent: g, y: .36, r: 0 }); return g; }
