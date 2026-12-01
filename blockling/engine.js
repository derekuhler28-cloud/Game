// Blockling Isles: 3D models, world building and effects (three.js)
'use strict';
var renderer, scene, camera, sun, hemi, clock;
var BOX = null, matCache = {};
function initRenderer(canvas) {
  renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200);
  hemi = new THREE.HemisphereLight(0xffffff, 0x88aa77, 0.75);
  scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(8, 18, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  var sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.001;
  scene.add(sun); scene.add(sun.target);
  BOX = new THREE.BoxGeometry(1, 1, 1);
  clock = new THREE.Clock();
}
function mat(c, basic) {
  var k = c + (basic ? 'b' : '');
  if (!matCache[k]) matCache[k] = basic ? new THREE.MeshBasicMaterial({color: c}) : new THREE.MeshLambertMaterial({color: c});
  return matCache[k];
}
function part(g, c, w, h, d, x, y, z, basic) {
  var m = new THREE.Mesh(BOX, mat(c, basic));
  m.scale.set(w, h, d); m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}
function shade(hex, amt) { var c = new THREE.Color(hex); c.offsetHSL(0, 0, amt); return '#' + c.getHexString(); }
function hueShift(hex, h, s, l) { var c = new THREE.Color(hex); c.offsetHSL(h, s || 0, l || 0); return '#' + c.getHexString(); }

// ---------- creatures ----------
function speciesColors(sp, shiny) {
  if (!shiny) return [sp.col, sp.col2];
  return [hueShift(sp.col, 0.42, 0.1, 0.03), hueShift(sp.col2, 0.3, 0.1, 0.04)];
}
function buildCreature(sp, shiny, burst) {
  var cols = speciesColors(sp, shiny), col = cols[0], col2 = cols[1];
  if (burst) { col2 = hueShift(col2, 0, 0.2, 0.06); }
  var dark = shade(col, -0.18);
  var root = new THREE.Group(), g = new THREE.Group();
  root.add(g);
  var b = {}; // body metrics
  var hs, hx = 0, hy, hz;
  if (sp.shape === 'quad') {
    part(g, col, 1.0, 0.75, 1.3, 0, 0.65, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { part(g, dark, 0.28, 0.42, 0.28, p[0] * 0.33, 0.21, p[1] * 0.45); });
    hs = 0.95; hy = 1.3; hz = 0.55; b = {w: 1.0, d: 1.3, y: 0.65, top: 1.02, back: -0.65};
  } else if (sp.shape === 'biped') {
    part(g, col, 0.85, 0.85, 0.65, 0, 0.85, 0);
    part(g, dark, 0.3, 0.45, 0.32, -0.22, 0.22, 0); part(g, dark, 0.3, 0.45, 0.32, 0.22, 0.22, 0);
    var a1 = part(g, col, 0.24, 0.55, 0.26, -0.56, 0.92, 0.05), a2 = part(g, col, 0.24, 0.55, 0.26, 0.56, 0.92, 0.05);
    a1.rotation.z = -0.25; a2.rotation.z = 0.25;
    hs = 1.0; hy = 1.75; hz = 0; b = {w: 0.85, d: 0.65, y: 0.85, top: 1.27, back: -0.33};
  } else if (sp.shape === 'bird') {
    part(g, col, 0.85, 0.8, 0.95, 0, 0.72, 0);
    part(g, '#ffa63d', 0.12, 0.32, 0.12, -0.2, 0.16, 0.05); part(g, '#ffa63d', 0.12, 0.32, 0.12, 0.2, 0.16, 0.05);
    hs = 0.82; hy = 1.42; hz = 0.18; b = {w: 0.85, d: 0.95, y: 0.72, top: 1.12, back: -0.48};
  } else { // blob
    hs = 1.25; hy = 0.72; hz = 0; b = {w: 1.25, d: 1.25, y: 0.72, top: 1.35, back: -0.62};
    part(g, dark, 0.38, 0.18, 0.4, -0.32, 0.09, 0.15); part(g, dark, 0.38, 0.18, 0.4, 0.32, 0.09, 0.15);
  }
  var head = part(g, col, hs, hs, hs, hx, hy, hz);
  var fz = hz + hs / 2 + 0.012, ty = hy + hs / 2;
  // face
  [-1, 1].forEach(function (s) {
    part(g, '#1e1b2e', 0.15 * hs, 0.24 * hs, 0.03, s * 0.2 * hs, hy + 0.06 * hs, fz);
    part(g, '#ffffff', 0.06 * hs, 0.08 * hs, 0.03, s * 0.2 * hs - 0.03 * hs, hy + 0.12 * hs, fz + 0.012, true);
    part(g, '#ff9ab8', 0.15 * hs, 0.07 * hs, 0.03, s * 0.34 * hs, hy - 0.12 * hs, fz);
  });
  part(g, '#5a2a2a', 0.12 * hs, 0.05 * hs, 0.03, 0, hy - 0.16 * hs, fz);
  if (sp.shape === 'bird') part(g, '#ffa63d', 0.24, 0.16, 0.28, 0, hy - 0.05, fz + 0.12);
  var wings = [];
  var tailEnd = null;
  sp.feats.forEach(function (f) {
    if (f === 'ears') {
      [-1, 1].forEach(function (s) {
        var e = part(g, col, 0.24 * hs, 0.38 * hs, 0.16 * hs, s * 0.3 * hs, ty + 0.17 * hs, hz);
        e.rotation.z = -s * 0.15;
        part(g, col2, 0.12 * hs, 0.24 * hs, 0.02, s * 0.3 * hs, ty + 0.15 * hs, hz + 0.09 * hs);
      });
    } else if (f === 'horn') {
      part(g, col2, 0.18, 0.32, 0.18, 0, ty + 0.15, hz + 0.12);
      part(g, shade(col2, 0.1), 0.1, 0.22, 0.1, 0, ty + 0.4, hz + 0.12);
    } else if (f === 'tail') {
      var t = part(g, col, 0.24, 0.24, 0.65, 0, b.y + 0.15, b.back - 0.25);
      t.rotation.x = -0.55;
      var tt = part(g, col2, 0.3, 0.3, 0.3, 0, b.y + 0.42, b.back - 0.5);
      tailEnd = tt.position;
    } else if (f === 'wings') {
      [-1, 1].forEach(function (s) {
        var w = new THREE.Group();
        w.position.set(s * (b.w / 2 + 0.02), b.y + 0.15, 0);
        part(w, col2, 0.08, 0.5, 0.75, s * 0.2, 0.15, 0);
        part(w, shade(col2, 0.08), 0.08, 0.3, 0.5, s * 0.36, 0.35, -0.05);
        w.rotation.z = s * 0.5;
        w.userData.side = s;
        g.add(w); wings.push(w);
      });
    } else if (f === 'spikes') {
      for (var i = 0; i < 3; i++) {
        var sp2 = part(g, col2, 0.18, 0.26, 0.18, 0, b.top + 0.08, b.back + 0.2 + i * (b.d - 0.4) / 2.2);
        sp2.rotation.x = 0.3;
      }
    } else if (f === 'leaf') {
      part(g, '#3d8a3d', 0.06, 0.22, 0.06, 0, ty + 0.11, hz);
      var l1 = part(g, '#5fd35f', 0.42, 0.06, 0.24, 0.18, ty + 0.24, hz); l1.rotation.z = 0.35;
      var l2 = part(g, '#4cc04c', 0.36, 0.06, 0.2, -0.15, ty + 0.22, hz); l2.rotation.z = -0.35;
    } else if (f === 'flame') {
      var fx = 0, fy = ty + 0.2, fzz = hz - 0.1;
      if (sp.feats.indexOf('tail') >= 0) { fx = 0; fy = b.y + 0.7; fzz = b.back - 0.55; }
      var f1 = part(g, '#ff6a2a', 0.32, 0.38, 0.32, fx, fy, fzz, true);
      var f2 = part(g, '#ffe14d', 0.18, 0.26, 0.18, fx, fy + 0.12, fzz, true);
      f1.castShadow = f2.castShadow = false;
      root.userData.flame = [f1, f2];
    } else if (f === 'fin') {
      part(g, col2, 0.08, 0.45, 0.55, 0, b.top + 0.18, b.back + b.d * 0.4);
    } else if (f === 'antenna') {
      [-1, 1].forEach(function (s) {
        part(g, '#3a3450', 0.05, 0.36, 0.05, s * 0.22 * hs, ty + 0.18, hz);
        part(g, col2, 0.13, 0.13, 0.13, s * 0.22 * hs, ty + 0.38, hz, true);
      });
    } else if (f === 'shell') {
      part(g, col2, b.w * 0.92, 0.32, b.d * 0.8, 0, b.top + 0.12, b.back * 0.15 - 0.1);
      part(g, shade(col2, -0.1), b.w * 0.6, 0.12, b.d * 0.5, 0, b.top + 0.33, b.back * 0.15 - 0.1);
    } else if (f === 'crown') {
      part(g, '#ffd84d', hs * 0.7, 0.1, hs * 0.7, 0, ty + 0.05, hz);
      [-1, 0, 1].forEach(function (s) { part(g, '#ffd84d', 0.12, 0.24, 0.12, s * hs * 0.26, ty + 0.2, hz + hs * 0.25); });
      part(g, '#ff4f8a', 0.1, 0.1, 0.04, 0, ty + 0.06, hz + hs * 0.36, true);
    }
  });
  if (burst) {
    var tc = TYPES[sp.type].col;
    // burst crest, shoulder spikes and a glowing aura
    part(g, tc, 0.16, 0.5, 0.16, -hs * 0.3, ty + 0.3, hz - 0.05, true).rotation.z = 0.4;
    part(g, tc, 0.16, 0.5, 0.16, hs * 0.3, ty + 0.3, hz - 0.05, true).rotation.z = -0.4;
    part(g, tc, 0.18, 0.6, 0.18, 0, ty + 0.38, hz - 0.15, true);
    [-1, 1].forEach(function (s) {
      var sh = part(g, '#ffffff', 0.22, 0.4, 0.22, s * (b.w / 2 + 0.05), b.top, 0, true); sh.rotation.z = -s * 0.6;
    });
    var ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.08, 6, 24), new THREE.MeshBasicMaterial({color: tc, transparent: true, opacity: 0.75}));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.08;
    root.add(ring); root.userData.aura = ring;
  }
  var sc = [0, 0.72, 0.92, 1.12, 1.4][sp.stage] * (burst ? 1.2 : 1);
  root.scale.setScalar(sc);
  root.userData.inner = g;
  root.userData.wings = wings;
  root.userData.height = (ty + 0.5) * sc;
  root.userData.scale = sc;
  return root;
}
function buildTrainer() {
  var root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  part(g, '#2f3a6a', 0.26, 0.42, 0.28, -0.15, 0.21, 0); part(g, '#2f3a6a', 0.26, 0.42, 0.28, 0.15, 0.21, 0);
  part(g, '#ff4f5a', 0.62, 0.55, 0.42, 0, 0.7, 0);
  part(g, '#ffd8b0', 0.18, 0.45, 0.2, -0.42, 0.72, 0).rotation.z = -0.2;
  part(g, '#ffd8b0', 0.18, 0.45, 0.2, 0.42, 0.72, 0).rotation.z = 0.2;
  part(g, '#e0b070', 0.5, 0.5, 0.25, 0, 0.75, -0.32);
  part(g, '#ffd8b0', 0.72, 0.68, 0.68, 0, 1.33, 0);
  part(g, '#5a3a2a', 0.76, 0.22, 0.72, 0, 1.6, -0.03);
  part(g, '#ff4f5a', 0.78, 0.2, 0.74, 0, 1.72, 0);
  part(g, '#ffffff', 0.3, 0.14, 0.04, 0, 1.73, 0.37);
  part(g, '#ff4f5a', 0.7, 0.06, 0.32, 0, 1.64, 0.5);
  [-1, 1].forEach(function (s) {
    part(g, '#1e1b2e', 0.1, 0.16, 0.03, s * 0.15, 1.33, 0.35);
    part(g, '#ffffff', 0.04, 0.05, 0.03, s * 0.15 - 0.02, 1.37, 0.362, true);
    part(g, '#ff9ab8', 0.1, 0.05, 0.03, s * 0.25, 1.22, 0.35);
  });
  root.userData.inner = g; root.userData.height = 2;
  return root;
}

// ---------- decor ----------
function seeded(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
function buildDecor(kind, rnd) {
  var g = new THREE.Group(), r = 0.6;
  switch (kind) {
    case 'tree': part(g, '#8a5a3a', 0.4, 1.2, 0.4, 0, 0.6, 0); part(g, '#4fb84a', 1.8, 1.2, 1.8, 0, 1.7, 0); part(g, '#6ad35f', 1.2, 0.8, 1.2, 0, 2.6, 0); r = 0.7; break;
    case 'bigtree': part(g, '#5a3a2a', 0.7, 2, 0.7, 0, 1, 0); part(g, '#2f6a3f', 2.6, 1.6, 2.6, 0, 2.6, 0); part(g, '#3f8a4f', 1.8, 1.1, 1.8, 0, 3.8, 0); r = 1; break;
    case 'pine': part(g, '#7a5a3a', 0.35, 0.8, 0.35, 0, 0.4, 0); part(g, '#3a7a5a', 1.6, 0.8, 1.6, 0, 1.2, 0); part(g, '#4a8a6a', 1.1, 0.8, 1.1, 0, 1.9, 0); part(g, '#ffffff', 0.6, 0.5, 0.6, 0, 2.5, 0); r = 0.6; break;
    case 'palm': part(g, '#b8885a', 0.3, 2.4, 0.3, 0, 1.2, 0); [0, 1, 2, 3].forEach(function (i) { var l = part(g, '#3fb85a', 1.4, 0.1, 0.4, Math.cos(i * 1.57) * 0.6, 2.4, Math.sin(i * 1.57) * 0.6); l.rotation.y = -i * 1.57; l.rotation.z = -0.3; }); r = 0.4; break;
    case 'flower': var fc = ['#ff6a8a', '#ffd84d', '#ffffff', '#b88aff'][Math.floor(rnd() * 4)]; part(g, '#3f9a3f', 0.06, 0.3, 0.06, 0, 0.15, 0); part(g, fc, 0.22, 0.12, 0.22, 0, 0.32, 0, true); r = 0; break;
    case 'bush': part(g, '#4aa84a', 1, 0.7, 1, 0, 0.35, 0); part(g, '#5fc05a', 0.6, 0.4, 0.6, 0.15, 0.8, 0.1); if (rnd() < 0.5) part(g, '#ff4f5a', 0.14, 0.14, 0.14, 0.3, 0.6, 0.45, true); r = 0.5; break;
    case 'rock': var s = 0.6 + rnd() * 0.7; part(g, '#9a948a', s * 1.2, s * 0.8, s, 0, s * 0.4, 0); part(g, '#b0aaa0', s * 0.6, s * 0.4, s * 0.6, 0.1, s * 0.95, 0); r = s * 0.6; break;
    case 'shell': part(g, '#ffb8c8', 0.4, 0.2, 0.4, 0, 0.1, 0); r = 0; break;
    case 'ice': part(g, '#bfefff', 0.6, 1.6, 0.6, 0, 0.8, 0); part(g, '#e8faff', 0.4, 1.0, 0.4, 0.4, 0.5, 0.2); r = 0.5; break;
    case 'rod': part(g, '#6a6a7a', 0.2, 2.4, 0.2, 0, 1.2, 0); part(g, '#ffe14d', 0.35, 0.35, 0.35, 0, 2.5, 0, true); r = 0.3; break;
    case 'mushroom': part(g, '#f0e8d8', 0.3, 0.6, 0.3, 0, 0.3, 0); part(g, rnd() < 0.5 ? '#b88aff' : '#ff6a8a', 0.9, 0.35, 0.9, 0, 0.75, 0); r = 0.4; break;
    case 'coral': var cc = ['#ff7a8a', '#ffb84d', '#b88aff'][Math.floor(rnd() * 3)]; part(g, cc, 0.3, 1.2, 0.3, 0, 0.6, 0); part(g, cc, 0.25, 0.7, 0.25, 0.3, 0.8, 0).rotation.z = -0.5; part(g, cc, 0.25, 0.6, 0.25, -0.3, 0.7, 0).rotation.z = 0.5; r = 0.4; break;
    case 'cloud': part(g, '#ffffff', 1.6, 0.6, 1.2, 0, 0.3, 0); part(g, '#f0f6ff', 1, 0.5, 0.8, 0.3, 0.75, 0); r = 0.8; break;
    case 'pillar': part(g, '#e8dcc0', 0.8, 3, 0.8, 0, 1.5, 0); part(g, '#d8ccb0', 1.1, 0.25, 1.1, 0, 3.05, 0); part(g, '#d8ccb0', 1.1, 0.25, 1.1, 0, 0.12, 0); r = 0.6; break;
    case 'cactus': part(g, '#4aa85a', 0.5, 1.8, 0.5, 0, 0.9, 0); part(g, '#4aa85a', 0.3, 0.6, 0.3, 0.4, 1.1, 0); part(g, '#4aa85a', 0.3, 0.5, 0.3, -0.4, 0.8, 0); r = 0.4; break;
    case 'crystal': var kc = ['#b88aff', '#6ae0ff', '#ff8ad8'][Math.floor(rnd() * 3)]; var c1 = part(g, kc, 0.5, 1.6, 0.5, 0, 0.8, 0, true); c1.rotation.z = 0.15; part(g, shade(kc, 0.1), 0.35, 1, 0.35, 0.35, 0.5, 0.1, true).rotation.z = -0.3; r = 0.4; break;
    case 'star': part(g, '#ffe86a', 0.18, 0.18, 0.18, 0, 0.1, 0, true); r = 0; break;
  }
  g.rotation.y = rnd() * Math.PI * 2;
  g.userData.r = r;
  return g;
}
// ---------- world ----------
var world = null; // {group, colliders, bounds, water}
function clearWorld() {
  if (world) scene.remove(world.group);
  world = null;
}
function buildGround(group, biome, x0, x1, z0, z1, rnd, shapeFn) {
  var B = BIOMES[biome], tile = 2;
  var cells = [];
  for (var x = x0; x < x1; x += tile) for (var z = z0; z < z1; z += tile) if (!shapeFn || shapeFn(x + 1, z + 1)) cells.push([x + 1, z + 1]);
  var im = new THREE.InstancedMesh(BOX, new THREE.MeshLambertMaterial({color: 0xffffff}), cells.length);
  var m4 = new THREE.Matrix4(), c = new THREE.Color(), c1 = new THREE.Color(B.ground), c2 = new THREE.Color(B.ground2);
  cells.forEach(function (p, i) {
    var h = 1 + rnd() * 0.08;
    m4.makeScale(tile, h, tile); m4.setPosition(p[0], -h / 2, p[1]);
    im.setMatrixAt(i, m4);
    c.copy((Math.floor(p[0] / 2) + Math.floor(p[1] / 2)) % 2 ? c1 : c2).offsetHSL(0, 0, (rnd() - 0.5) * 0.03);
    im.setColorAt(i, c);
  });
  im.receiveShadow = true;
  group.add(im);
  // cliff skirt
  var water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({color: B.water}));
  water.rotation.x = -Math.PI / 2; water.position.y = -1.1;
  group.add(water);
  return cells;
}
function buildWorldCommon(biome) {
  clearWorld();
  var B = BIOMES[biome];
  scene.background = new THREE.Color(B.sky);
  scene.fog = new THREE.Fog(B.sky, 40, 90);
  var dark = biome === 'crater' || biome === 'forest';
  hemi.intensity = dark ? 0.6 : 0.78; sun.intensity = dark ? 0.55 : 0.78;
  world = {group: new THREE.Group(), colliders: [], props: [], biome: biome};
  scene.add(world.group);
}
function addDecor(kind, x, z, rnd) {
  var d = buildDecor(kind, rnd);
  d.position.set(x, 0, z);
  world.group.add(d);
  if (d.userData.r > 0) world.colliders.push({x: x, z: z, r: d.userData.r});
  return d;
}
function buildCampWorld() {
  buildWorldCommon('camp');
  var rnd = seeded(77);
  var R = 17;
  buildGround(world.group, 'camp', -R - 1, R + 1, -R - 1, R + 1, rnd, function (x, z) { return x * x + z * z < R * R; });
  world.bounds = {type: 'circle', r: R - 1.2};
  // paths
  for (var i = -6; i <= 6; i += 2) part(world.group, '#e8d8a8', 2, 0.06, 2, 0, 0.03, i).receiveShadow = true;
  for (var k = 0; k < 40; k++) {
    var a = rnd() * Math.PI * 2, d = 9 + rnd() * 6.5;
    var x = Math.cos(a) * d, z = Math.sin(a) * d;
    var kinds = BIOMES.camp.deco;
    addDecor(kinds[Math.floor(rnd() * kinds.length)], x, z, rnd);
  }
  for (k = 0; k < 30; k++) { var a2 = rnd() * 6.28, d2 = 3 + rnd() * 12; addDecor('flower', Math.cos(a2) * d2, Math.sin(a2) * d2, rnd); }
  // tent
  var tent = new THREE.Group(); tent.position.set(7, 0, -8);
  part(tent, '#ff8a4c', 3, 0.2, 3, 0, 1.6, 0).rotation.z = 0.0;
  var t1 = part(tent, '#ff8a4c', 0.2, 2.4, 3, -0.8, 0.9, 0); t1.rotation.z = -0.6;
  var t2 = part(tent, '#ffb84d', 0.2, 2.4, 3, 0.8, 0.9, 0); t2.rotation.z = 0.6;
  world.group.add(tent); world.colliders.push({x: 7, z: -8, r: 1.6});
  // campfire
  var fire = new THREE.Group(); fire.position.set(0, 0, 2);
  [0, 1, 2, 3, 4, 5].forEach(function (i) { part(fire, '#8a8a8a', 0.4, 0.3, 0.4, Math.cos(i) * 0.7, 0.15, Math.sin(i) * 0.7); });
  var fl = part(fire, '#ff6a2a', 0.5, 0.6, 0.5, 0, 0.35, 0, true), fl2 = part(fire, '#ffe14d', 0.3, 0.4, 0.3, 0, 0.55, 0, true);
  world.group.add(fire); world.colliders.push({x: 0, z: 2, r: 0.9});
  world.flames = [fl, fl2];
  return world;
}
function buildPotModel(ready) {
  var g = new THREE.Group();
  part(g, '#2a2a36', 1.5, 1.0, 1.5, 0, 0.7, 0);
  part(g, '#3a3a4a', 1.7, 0.18, 1.7, 0, 1.2, 0);
  part(g, ready ? '#ffd84d' : '#ff8a6a', 1.3, 0.08, 1.3, 0, 1.2, 0, true);
  [-1, 1].forEach(function (s) { part(g, '#2a2a36', 0.2, 0.4, 0.2, s * 0.55, 0.15, s * 0.55); part(g, '#2a2a36', 0.2, 0.4, 0.2, s * 0.55, 0.15, -s * 0.55); });
  part(g, '#8a8a8a', 0.5, 0.25, 0.5, -0.9, 0.12, 0.6); part(g, '#8a8a8a', 0.5, 0.25, 0.5, 0.9, 0.12, 0.6);
  return g;
}
function buildBoard() {
  var g = new THREE.Group();
  part(g, '#8a5a3a', 0.2, 1.6, 0.2, -1, 0.8, 0); part(g, '#8a5a3a', 0.2, 1.6, 0.2, 1, 0.8, 0);
  part(g, '#c8925a', 2.4, 1.3, 0.15, 0, 1.6, 0);
  part(g, '#ffffff', 0.6, 0.7, 0.04, -0.6, 1.6, 0.09); part(g, '#ffe14d', 0.6, 0.7, 0.04, 0.15, 1.65, 0.09); part(g, '#8fe3ff', 0.5, 0.6, 0.04, 0.8, 1.55, 0.09);
  return g;
}
function buildMapTable() {
  var g = new THREE.Group();
  part(g, '#8a5a3a', 2.4, 0.2, 1.6, 0, 1.0, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { part(g, '#6a4a2a', 0.2, 1, 0.2, p[0] * 1.0, 0.5, p[1] * 0.6); });
  part(g, '#f4e8c8', 2.0, 0.04, 1.3, 0, 1.12, 0);
  part(g, '#7ed36a', 0.5, 0.04, 0.4, -0.5, 1.15, 0.2); part(g, '#f0c878', 0.4, 0.04, 0.3, 0.4, 1.15, -0.2); part(g, '#f4fbff', 0.4, 0.04, 0.3, 0.1, 1.15, 0.35);
  part(g, '#ff4f5a', 0.12, 0.3, 0.12, 0.4, 1.3, -0.2, true);
  return g;
}
function buildShrine() {
  var g = new THREE.Group();
  part(g, '#a8a0b8', 2.2, 0.4, 2.2, 0, 0.2, 0);
  part(g, '#c8c0d8', 0.6, 2.4, 0.6, -0.8, 1.6, 0); part(g, '#c8c0d8', 0.6, 2.4, 0.6, 0.8, 1.6, 0);
  part(g, '#e8e0f8', 2.4, 0.4, 0.8, 0, 3.0, 0);
  var gem = part(g, '#ff6ac1', 0.5, 0.5, 0.5, 0, 1.6, 0, true);
  g.userData.gem = gem;
  return g;
}
function buildDexBook() {
  var g = new THREE.Group();
  part(g, '#8a5a3a', 0.3, 1.0, 0.3, 0, 0.5, 0);
  var bk = part(g, '#ff4f5a', 1.0, 0.18, 0.8, 0, 1.1, 0); bk.rotation.x = -0.4;
  part(g, '#ffffff', 0.85, 0.05, 0.7, 0, 1.2, 0.04).rotation.x = -0.4;
  return g;
}
function buildGate(width) {
  var g = new THREE.Group();
  for (var x = -width / 2; x <= width / 2; x += 1.2) { part(g, '#8a5a3a', 0.35, 2.2, 0.35, x, 1.1, 0); }
  part(g, '#a8784a', width + 0.5, 0.3, 0.25, 0, 1.7, 0.1); part(g, '#a8784a', width + 0.5, 0.3, 0.25, 0, 0.8, 0.1);
  part(g, '#ff4f5a', 1.4, 1.0, 0.1, 0, 2.6, 0.2);
  return g;
}

// ---------- effects ----------
var particles = [];
function burstParticles(pos, color, n, speed, size) {
  for (var i = 0; i < n; i++) {
    if (particles.length > 220) break;
    var m = new THREE.Mesh(BOX, mat(color, true));
    var s = (size || 0.18) * (0.6 + Math.random() * 0.6);
    m.scale.setScalar(s);
    m.position.copy(pos);
    var a = Math.random() * Math.PI * 2, u = Math.random() * 0.8 + 0.4, sp = (speed || 4) * (0.5 + Math.random() * 0.7);
    m.userData = {v: new THREE.Vector3(Math.cos(a) * sp * 0.6, u * sp, Math.sin(a) * sp * 0.6), life: 0.5 + Math.random() * 0.4, s: s};
    m.userData.max = m.userData.life;
    scene.add(m);
    particles.push(m);
  }
}
function updateParticles(dt) {
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i], u = p.userData;
    u.life -= dt;
    if (u.life <= 0) { scene.remove(p); particles.splice(i, 1); continue; }
    u.v.y -= 9 * dt * (u.float ? 0.1 : 1);
    p.position.addScaledVector(u.v, dt);
    if (p.position.y < 0.05 && !u.float) { p.position.y = 0.05; u.v.multiplyScalar(0.5); u.v.y *= -0.4; }
    p.scale.setScalar(u.s * Math.max(0.05, u.life / u.max));
    p.rotation.x += dt * 5; p.rotation.y += dt * 4;
  }
}
function sparkle(pos, color) {
  var m = new THREE.Mesh(BOX, mat(color || '#fff6a8', true));
  m.scale.setScalar(0.14);
  m.position.set(pos.x + (Math.random() - 0.5) * 1.2, pos.y + Math.random() * 1.4, pos.z + (Math.random() - 0.5) * 1.2);
  m.userData = {v: new THREE.Vector3(0, 0.8, 0), life: 0.7, max: 0.7, s: 0.14, float: true};
  scene.add(m); particles.push(m);
}
var beams = [];
function beam(a, b, color, life) {
  var len = a.distanceTo(b);
  var m = new THREE.Mesh(BOX, mat(color, true));
  m.scale.set(0.12, 0.12, len);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.lookAt(b);
  m.userData = {life: life || 0.18};
  scene.add(m); beams.push(m);
}
var rings = [];
function shockRing(pos, color, radius) {
  var m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 6, 28), new THREE.MeshBasicMaterial({color: color, transparent: true, opacity: 0.9}));
  m.rotation.x = Math.PI / 2; m.position.set(pos.x, 0.15, pos.z);
  m.userData = {life: 0.45, max: 0.45, r: radius};
  scene.add(m); rings.push(m);
}
function updateFx(dt) {
  updateParticles(dt);
  for (var i = beams.length - 1; i >= 0; i--) { var b = beams[i]; b.userData.life -= dt; if (b.userData.life <= 0) { scene.remove(b); beams.splice(i, 1); } }
  for (i = rings.length - 1; i >= 0; i--) {
    var r = rings[i], u = r.userData; u.life -= dt;
    if (u.life <= 0) { scene.remove(r); r.geometry.dispose(); r.material.dispose(); rings.splice(i, 1); continue; }
    var t = 1 - u.life / u.max; r.scale.setScalar(0.3 + t * u.r); r.material.opacity = 0.9 * (1 - t);
  }
}
function clearFx() {
  particles.forEach(function (p) { scene.remove(p); }); particles = [];
  beams.forEach(function (p) { scene.remove(p); }); beams = [];
  rings.forEach(function (p) { scene.remove(p); }); rings = [];
}
// health bars
var BAR_GEO = null;
function makeBar(w, color) {
  if (!BAR_GEO) BAR_GEO = new THREE.PlaneGeometry(1, 1);
  var g = new THREE.Group();
  var bg = new THREE.Mesh(BAR_GEO, new THREE.MeshBasicMaterial({color: 0x1e1b2e, depthTest: false, transparent: true}));
  bg.scale.set(w + 0.08, 0.2, 1); bg.renderOrder = 10;
  var fg = new THREE.Mesh(BAR_GEO, new THREE.MeshBasicMaterial({color: color, depthTest: false, transparent: true}));
  fg.scale.set(w, 0.13, 1); fg.position.z = 0.001; fg.renderOrder = 11;
  var sh = new THREE.Mesh(BAR_GEO, new THREE.MeshBasicMaterial({color: 0x8fe3ff, depthTest: false, transparent: true}));
  sh.scale.set(0.001, 0.06, 1); sh.position.set(0, 0.11, 0.002); sh.renderOrder = 12; sh.visible = false;
  g.add(bg); g.add(fg); g.add(sh);
  g.userData = {fg: fg, sh: sh, w: w};
  scene.add(g);
  return g;
}
function setBar(bar, ratio, shieldRatio) {
  var u = bar.userData, r = Math.max(0, Math.min(1, ratio));
  u.fg.scale.x = Math.max(0.001, u.w * r);
  u.fg.position.x = -u.w * (1 - r) / 2;
  if (shieldRatio > 0) {
    var s = Math.min(1, shieldRatio); u.sh.visible = true; u.sh.scale.x = u.w * s; u.sh.position.x = -u.w * (1 - s) / 2;
  } else u.sh.visible = false;
}
// thumbnails
var thumbR = null, thumbScene, thumbCam, thumbCache = {};
function thumb(spId, shiny, burst) {
  var key = spId + (shiny ? 's' : '') + (burst ? 'b' : '');
  if (thumbCache[key]) return thumbCache[key];
  if (!thumbR) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 160;
    thumbR = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true});
    thumbScene = new THREE.Scene();
    thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x998877, 0.85));
    var dl = new THREE.DirectionalLight(0xffffff, 0.6); dl.position.set(3, 5, 6); thumbScene.add(dl);
    thumbCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  }
  var sp = SPECIES[spId];
  var m = buildCreature(sp, shiny, burst);
  var aura = m.userData.aura; if (aura) aura.visible = false;
  m.rotation.y = -0.55;
  var h = m.userData.height;
  m.position.y = -h / 2;
  thumbScene.add(m);
  var dist = h * 2.6 + 1.2;
  thumbCam.position.set(0, h * 0.25, dist); thumbCam.lookAt(0, 0, 0);
  thumbR.render(thumbScene, thumbCam);
  var url = thumbR.domElement.toDataURL('image/png');
  thumbScene.remove(m);
  thumbCache[key] = url;
  return url;
}
