// Blockling Isles: game logic, battles and menus
'use strict';
(function () {
var SAVE_KEY = 'blockling-isles-v1';
var S = null, mode = 'title', T = 0;
var $ = function (id) { return document.getElementById(id); };
function rand(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function ING(id) { for (var i = 0; i < INGREDIENTS.length; i++) if (INGREDIENTS[i].id === id) return INGREDIENTS[i]; }

// ---------- save ----------
function saveGame() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function loadGame() { try { var t = localStorage.getItem(SAVE_KEY); if (t) return JSON.parse(t); } catch (e) {} return null; }
function newCreature(sp, lvl, shiny) {
  var c = {id: S.nextId++, sp: sp, lvl: lvl, xp: 0, shiny: !!shiny, stone: false};
  S.box.push(c);
  S.dex[sp] = (S.dex[sp] || 0) | 1 | (shiny ? 2 : 0);
  S.seen[sp] = 1;
  return c;
}
function newSave(starter) {
  S = {v: 1, box: [], team: [], nextId: 1, dex: {}, seen: {}, cleared: [], clears: [],
    ing: {red: 4, blue: 4, green: 4, yellow: 4, gray: 4, gem: 1}, stones: {}, pots: [null], tips: {}, runs: 0};
  var a = newCreature(starter, 5, false);
  var others = [0, 3, 6].filter(function (x) { return x !== starter; });
  var b = newCreature(others[0], 5, false), c = newCreature(others[1], 5, false);
  S.team = [a.id, b.id, c.id];
  saveGame();
}
function rec(id) { for (var i = 0; i < S.box.length; i++) if (S.box[i].id === id) return S.box[i]; return null; }
function clearedCount() { var n = 0; while (S.cleared[n]) n++; return n; }
function hasCharm() { return ownedCount() >= 45; }
function ownedCount() { var n = 0; for (var k in S.dex) if (S.dex[k] & 1) n++; return n; }
function shinyOdds() { return hasCharm() ? 24 : 64; }
function maxLevel() { var m = 1; S.box.forEach(function (c) { m = Math.max(m, c.lvl); }); return m; }
function dispName(c, burst) { return (burst ? 'Burst ' : '') + SPECIES[c.sp].name; }

// ---------- stats ----------
function statsOf(sp, lvl, burst) {
  var b = SPECIES[sp].base, m = burst ? 1.4 : 1;
  return {hp: Math.round(b.hp * (30 + lvl * 6) * m), atk: b.atk * (6 + lvl * 1.6) * m, def: b.def * (6 + lvl * 1.6) * m, spd: b.spd * (burst ? 1.15 : 1)};
}
function xpNeed(l) { return Math.round(10 + l * l * 0.8); }
function addXp(c, amt) {
  var out = {lv: 0, evo: null};
  if (c.lvl >= 100) return out;
  c.xp += amt;
  while (c.lvl < 100 && c.xp >= xpNeed(c.lvl)) { c.xp -= xpNeed(c.lvl); c.lvl++; out.lv++; }
  var sp = SPECIES[c.sp];
  var from = c.sp;
  while (SPECIES[c.sp].evo >= 0 && c.lvl >= (SPECIES[c.sp].stage === 1 ? 16 : 36)) c.sp = SPECIES[c.sp].evo;
  if (c.sp !== from) { out.evo = [from, c.sp]; S.dex[c.sp] = (S.dex[c.sp] || 0) | 1 | (c.shiny ? 2 : 0); S.seen[c.sp] = 1; }
  return out;
}

// ---------- audio ----------
var AC = null, muted = false;
function sfx(kind) {
  if (muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { return; }
  var now = AC.currentTime;
  function tone(type, f1, f2, dur, vol, delay) {
    var o = AC.createOscillator(), g = AC.createGain(), t0 = now + (delay || 0);
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  switch (kind) {
    case 'hit': tone('square', 260, 120, 0.07, 0.05); break;
    case 'shot': tone('triangle', 600, 900, 0.06, 0.04); break;
    case 'special': tone('sawtooth', 200, 700, 0.25, 0.06); tone('square', 400, 1200, 0.2, 0.03, 0.05); break;
    case 'heal': [523, 659, 784].forEach(function (f, i) { tone('sine', f, f * 1.01, 0.18, 0.06, i * 0.07); }); break;
    case 'ko': tone('square', 300, 60, 0.3, 0.06); break;
    case 'pop': tone('sine', 700, 1300, 0.09, 0.07); break;
    case 'level': [523, 659, 784, 1046].forEach(function (f, i) { tone('square', f, f, 0.12, 0.04, i * 0.09); }); break;
    case 'shiny': [1318, 1760, 2093, 2637, 2093, 2637].forEach(function (f, i) { tone('sine', f, f, 0.15, 0.05, i * 0.06); }); break;
    case 'burst': tone('sawtooth', 100, 900, 0.6, 0.07); [784, 988, 1175, 1568].forEach(function (f, i) { tone('square', f, f, 0.15, 0.04, 0.3 + i * 0.08); }); break;
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone('square', f, f, 0.16, 0.05, i * 0.12); }); break;
    case 'lose': [392, 349, 311, 262].forEach(function (f, i) { tone('triangle', f, f, 0.25, 0.06, i * 0.18); }); break;
    case 'step': tone('sine', 180, 120, 0.04, 0.02); break;
  }
}

// ---------- UI helpers ----------
function toast(msg, cls) {
  var d = document.createElement('div');
  d.className = 'toast ' + (cls || '');
  d.textContent = msg;
  $('toasts').appendChild(d);
  setTimeout(function () { d.classList.add('out'); }, 2400);
  setTimeout(function () { d.remove(); }, 2900);
}
var floats = [];
var tmpV = new THREE.Vector3();
function floatText(pos, text, color, big) {
  if (floats.length > 40) { floats[0].el.remove(); floats.shift(); }
  var el = document.createElement('div');
  el.className = 'ft' + (big ? ' big' : '');
  el.textContent = text; el.style.color = color || '#fff';
  $('fx').appendChild(el);
  floats.push({el: el, pos: pos.clone(), t: 0});
}
function updateFloats(dt) {
  var W = window.innerWidth, H = window.innerHeight;
  for (var i = floats.length - 1; i >= 0; i--) {
    var f = floats[i]; f.t += dt;
    if (f.t > 0.9) { f.el.remove(); floats.splice(i, 1); continue; }
    tmpV.copy(f.pos); tmpV.y += f.t * 1.6; tmpV.project(camera);
    f.el.style.transform = 'translate(' + ((tmpV.x + 1) / 2 * W) + 'px,' + ((1 - tmpV.y) / 2 * H) + 'px) translate(-50%,-50%) scale(' + (f.t < 0.12 ? 0.6 + f.t * 4 : 1) + ')';
    f.el.style.opacity = f.t > 0.6 ? (0.9 - f.t) / 0.3 : 1;
  }
}
var panelOpen = false, panelOnClose = null;
function openPanel(title, html, wide) {
  $('panelTitle').textContent = title;
  $('panelBody').innerHTML = html;
  $('panel').hidden = false;
  $('panel').classList.toggle('wide', !!wide);
  $('panelBody').scrollTop = 0;
  panelOpen = true;
}
function closePanel() {
  $('panel').hidden = true; panelOpen = false;
  var f = panelOnClose; panelOnClose = null;
  if (f) f();
}
function on(sel, fn) {
  var els = $('panelBody').querySelectorAll(sel);
  for (var i = 0; i < els.length; i++) (function (el) { el.addEventListener('click', function (ev) { ev.stopPropagation(); sfx('pop'); fn(el, ev); }); })(els[i]);
}
function typeChip(t) { return '<span class="chip" style="--c:' + TYPES[t].col + '">' + TYPES[t].name + '</span>'; }
function thumbImg(sp, shiny, burst, cls) { return '<img class="' + (cls || 'th') + '" alt="" src="' + thumb(sp, shiny, burst) + '">'; }
function renderHud() {
  if (!S) return;
  var h = '';
  INGREDIENTS.forEach(function (g) { h += '<span class="ing"><i style="background:' + g.col + '"></i>' + (S.ing[g.id] || 0) + '</span>'; });
  $('ingBar').innerHTML = h;
}

// ---------- input ----------
var keys = {}, stick = {x: 0, y: 0, id: null, ox: 0, oy: 0};
window.addEventListener('keydown', function (e) {
  if (e.repeat) return;
  keys[e.key.toLowerCase()] = true;
  if ((e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') && !panelOpen && mode !== 'title') { e.preventDefault(); pressA(); }
  if (e.key === 'Escape' && panelOpen && !$('panelClose').hidden) closePanel();
  if (mode === 'exp' && !panelOpen && '123'.indexOf(e.key) >= 0) tapMove(+e.key - 1);
  if (mode === 'exp' && e.key.toLowerCase() === 'b') tapBurst();
});
window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
function initStick() {
  var zone = $('stickZone'), base = $('stickBase'), knob = $('stickKnob');
  zone.addEventListener('pointerdown', function (e) {
    if (stick.id !== null) return;
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY;
    base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('on');
    knob.style.transform = 'translate(-50%,-50%)';
    try { zone.setPointerCapture(e.pointerId); } catch (x) {}
    sfx('');
  });
  zone.addEventListener('pointermove', function (e) {
    if (e.pointerId !== stick.id) return;
    var dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = Math.hypot(dx, dy), m = 46;
    if (d > m) { dx *= m / d; dy *= m / d; }
    stick.x = dx / m; stick.y = dy / m;
    knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
  });
  function end(e) { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; base.classList.remove('on'); }
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
}
function inputVec() {
  var x = stick.x, y = stick.y;
  if (keys.a || keys.arrowleft) x -= 1; if (keys.d || keys.arrowright) x += 1;
  if (keys.w || keys.arrowup) y -= 1; if (keys.s || keys.arrowdown) y += 1;
  var d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  return {x: x, y: y, d: Math.min(1, d)};
}

// ---------- entities ----------
var ents = [], player = null, interacts = [], nearI = null;
function makeEnt(spId, lvl, shiny, side, o) {
  o = o || {};
  var spec = SPECIES[spId];
  var model = buildCreature(spec, shiny, !!o.burst);
  if (o.boss) model.scale.multiplyScalar(1.45);
  scene.add(model);
  var st = statsOf(spId, lvl, !!o.burst);
  var e = {sp: spId, spec: spec, lvl: lvl, shiny: shiny, side: side, rec: o.rec || null, model: model, pos: model.position,
    maxhp: st.hp * (o.boss ? 4 : side === 'enemy' ? 0.85 : 1), atk: st.atk * (o.boss ? 1.05 : side === 'enemy' ? 0.8 : 1), def: st.def, spd: st.spd,
    atkT: rand(0, 0.8), cd: MOVES[spec.type].cd * rand(0.4, 0.8), stun: 0, slow: 0, shield: 0, shieldT: 0,
    dead: false, deadT: 0, boss: !!o.boss, burst: !!o.burst, group: o.group, aggro: false, wander: 0, wt: null,
    phase: Math.random() * 6, lunge: 0, flash: 0, moving: false, heading: 0, xpGain: 0, slot: o.slot};
  e.hp = e.maxhp;
  e.height = model.userData.height * (o.boss ? 1.45 : 1);
  e.radius = 0.55 * model.scale.x;
  if (o.bar !== false) e.bar = makeBar(o.boss ? 2.4 : 1.1, side === 'ally' ? '#5fe07a' : (o.boss ? '#ff4fa0' : '#ff5a5a'));
  ents.push(e);
  return e;
}
function removeEnt(e) {
  scene.remove(e.model); if (e.bar) scene.remove(e.bar);
  var i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1);
}
function clearEnts() { ents.slice().forEach(removeEnt); ents = []; }
function animEnt(e, dt) {
  var u = e.model.userData, g = u.inner;
  if (e.dead) {
    g.rotation.z += (Math.PI / 2 - g.rotation.z) * Math.min(1, dt * 8);
    g.position.y = 0;
    return;
  }
  g.rotation.z = 0;
  g.position.y = e.moving ? Math.abs(Math.sin(T * 11 + e.phase)) * 0.22 : 0;
  var br = 1 + Math.sin(T * 3 + e.phase) * 0.03;
  g.scale.set(1 / Math.sqrt(br), br, 1 / Math.sqrt(br));
  g.position.z = e.lunge > 0 ? Math.sin(e.lunge / 0.22 * Math.PI) * 0.5 : 0;
  if (e.lunge > 0) e.lunge -= dt;
  u.wings.forEach(function (w) { var s = w.userData.side; w.rotation.z = s * (0.45 + Math.sin(T * (e.moving ? 16 : 6) + e.phase) * 0.35); });
  if (u.flame) u.flame.forEach(function (f, i) { var k = 1 + Math.sin(T * 18 + i * 2 + e.phase) * 0.15; f.scale.y = (i ? 0.26 : 0.38) * k; });
  if (u.aura) { u.aura.rotation.z += dt * 2; u.aura.scale.setScalar(1 + Math.sin(T * 5) * 0.08); }
  if (e.flash > 0) { e.flash -= dt; var f = 1 + e.flash * 1.2; g.scale.multiplyScalar(f > 1.3 ? 1.3 : f); }
  // turn toward heading smoothly
  var dh = e.heading - e.model.rotation.y;
  while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
  e.model.rotation.y += dh * Math.min(1, dt * 12);
  if (e.shiny && Math.random() < dt * 3) sparkle(e.pos, '#fff6a8');
  if (e.burst && Math.random() < dt * 6) sparkle(e.pos, TYPES[e.spec.type].col);
}
function placeBar(e) {
  if (!e.bar) return;
  var show = !e.dead && (e.side === 'ally' ? mode === 'exp' : (e.aggro || e.hp < e.maxhp));
  e.bar.visible = show;
  if (!show) return;
  e.bar.position.set(e.pos.x, e.pos.y + e.height + 0.35, e.pos.z);
  e.bar.quaternion.copy(camera.quaternion);
  setBar(e.bar, e.hp / e.maxhp, e.shield / e.maxhp);
}
function moveToward(e, tx, tz, speed, dt, stopAt) {
  var dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz);
  if (d <= (stopAt || 0.05)) { e.moving = false; return d; }
  var step = Math.min(d - (stopAt || 0), speed * dt);
  e.pos.x += dx / d * step; e.pos.z += dz / d * step;
  e.heading = Math.atan2(dx, dz);
  e.moving = true;
  return d;
}
function collide(p, r) {
  if (!world) return;
  world.colliders.forEach(function (c) {
    var dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
    if (d < m && d > 0.0001) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; }
  });
  var b = world.bounds;
  if (b.type === 'circle') {
    var d2 = Math.hypot(p.x, p.z); if (d2 > b.r) { p.x *= b.r / d2; p.z *= b.r / d2; }
  } else {
    p.x = Math.max(b.x0, Math.min(b.x1, p.x));
    var z0 = exp && !exp.gateOpen ? exp.gateZ + 0.9 : b.z0;
    p.z = Math.max(z0, Math.min(b.z1, p.z));
  }
}
function separate(dt) {
  for (var i = 0; i < ents.length; i++) {
    var a = ents[i]; if (a.dead) continue;
    for (var j = i + 1; j < ents.length; j++) {
      var b = ents[j]; if (b.dead) continue;
      var dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), m = a.radius + b.radius;
      if (d < m && d > 0.001) { var push = (m - d) * 0.5; a.pos.x -= dx / d * push; a.pos.z -= dz / d * push; b.pos.x += dx / d * push; b.pos.z += dz / d * push; }
    }
  }
}

// ---------- player & camera ----------
var camOff = new THREE.Vector3(0, 13, 11.5), camLook = new THREE.Vector3();
function updatePlayer(dt) {
  if (!player) return;
  var v = panelOpen ? {x: 0, y: 0, d: 0} : inputVec();
  player.moving = v.d > 0.1;
  if (player.moving) {
    var sp = 6.2 * v.d;
    player.pos.x += v.x * sp * dt; player.pos.z += v.y * sp * dt;
    player.heading = Math.atan2(v.x, v.y);
    collide(player.pos, 0.4);
  }
  var g = player.model.userData.inner;
  g.position.y = player.moving ? Math.abs(Math.sin(T * 12)) * 0.18 : 0;
  var dh = player.heading - player.model.rotation.y;
  while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
  player.model.rotation.y += dh * Math.min(1, dt * 14);
}
function updateCamera(dt, snap) {
  var asp = window.innerWidth / window.innerHeight;
  var k = asp < 0.8 ? 1.45 : asp < 1.2 ? 1.15 : 1;
  if (mode === 'exp') k *= 1.08;
  var target = player ? player.pos : new THREE.Vector3();
  var want = new THREE.Vector3(target.x + camOff.x * k, target.y + camOff.y * k, target.z + camOff.z * k);
  if (mode === 'title') { var a = T * 0.15; want.set(Math.sin(a) * 18, 12, Math.cos(a) * 18); }
  camera.position.lerp(want, snap ? 1 : Math.min(1, dt * 5));
  camLook.lerp(mode === 'title' ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(target.x, 1, target.z), snap ? 1 : Math.min(1, dt * 6));
  camera.lookAt(camLook);
  sun.position.set(camLook.x + 8, 18, camLook.z + 6); sun.target.position.set(camLook.x, 0, camLook.z);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 1.2; camera.position.y += (Math.random() - 0.5) * shake * 1.2; }
}
var shake = 0;
function followFormation(e, i, dt, fast) {
  var off = [[-1.5, -1.3], [1.5, -1.3], [0, -2.4]][i % 3];
  var h = player.heading, c = Math.cos(h), s = Math.sin(h);
  var tx = player.pos.x + off[0] * c + off[1] * s, tz = player.pos.z - off[0] * s + off[1] * c;
  var d = Math.hypot(tx - e.pos.x, tz - e.pos.z);
  moveToward(e, tx, tz, (d > 4 ? 8.5 : 6.4) * (fast || 1), dt, 0.3);
}

// ---------- camp ----------
function goCamp() {
  mode = 'camp'; exp = null;
  clearFx(); clearEnts();
  if (player) scene.remove(player.model);
  buildCampWorld();
  interacts = [];
  var potPos = [[-6, -4], [-9, 0], [-6, 4], [-9, -7]];
  var nPots = Math.min(4, 1 + Math.floor(clearedCount() / 3));
  while (S.pots.length < nPots) S.pots.push(null);
  S.pots.forEach(function (p, i) {
    var ready = p && p.left <= 0;
    var m = buildPotModel(ready); m.position.set(potPos[i][0], 0, potPos[i][1]); world.group.add(m);
    world.colliders.push({x: potPos[i][0], z: potPos[i][1], r: 1});
    interacts.push({x: potPos[i][0], z: potPos[i][1], label: ready ? 'Open pot!' : p ? 'Pot (cooking)' : 'Cook', fn: function () { potPanel(i); }, steam: !!p, ready: ready, model: m});
  });
  var board = buildBoard(); board.position.set(6, 0, -3); board.rotation.y = -0.4; world.group.add(board);
  world.colliders.push({x: 6, z: -3, r: 1.2});
  interacts.push({x: 6, z: -2, label: 'Team', fn: teamPanel});
  var table = buildMapTable(); table.position.set(0, 0, -9); world.group.add(table);
  world.colliders.push({x: 0, z: -9, r: 1.3});
  interacts.push({x: 0, z: -7.8, label: 'Expedition', fn: mapPanel});
  var shrine = buildShrine(); shrine.position.set(7, 0, 5); shrine.rotation.y = -0.6; world.group.add(shrine);
  world.colliders.push({x: 7, z: 5, r: 1.3}); world.shrine = shrine;
  interacts.push({x: 6.2, z: 6.2, label: 'Burst Shrine', fn: shrinePanel});
  var book = buildDexBook(); book.position.set(-2.5, 0, -10); world.group.add(book);
  world.colliders.push({x: -2.5, z: -10, r: 0.5});
  interacts.push({x: -2.5, z: -9, label: 'Blocklingdex', fn: dexPanel});
  player = {model: buildTrainer(), heading: Math.PI, moving: false};
  player.pos = player.model.position; player.pos.set(0, 0, 6);
  scene.add(player.model);
  S.team.forEach(function (id, i) {
    var c = rec(id); if (!c) return;
    var e = makeEnt(c.sp, c.lvl, c.shiny, 'ally', {rec: c, bar: false, slot: i});
    e.pos.set(i * 1.5 - 1.5, 0, 8);
  });
  // a few non-team blocklings wander around camp
  S.box.filter(function (c) { return S.team.indexOf(c.id) < 0; }).slice(-6).forEach(function (c) {
    var e = makeEnt(c.sp, c.lvl, c.shiny, 'pet', {rec: c, bar: false});
    var a = Math.random() * 6.28, d = 4 + Math.random() * 6;
    e.pos.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    e.home = {x: e.pos.x, z: e.pos.z};
  });
  updateCamera(0, true);
  setHudMode();
  renderHud();
  saveGame();
  if (!S.tips.camp) { S.tips.camp = 1; setTimeout(function () { toast('Welcome to camp! Walk to the map table to go on an expedition.'); }, 600); }
}
function updateCamp(dt) {
  var allies = ents.filter(function (e) { return e.side === 'ally'; });
  allies.forEach(function (e, i) { followFormation(e, i, dt); });
  ents.forEach(function (e) {
    if (e.side !== 'pet') return;
    e.wander -= dt;
    if (e.wander <= 0) { e.wander = rand(2, 5); e.wt = {x: e.home.x + rand(-2.5, 2.5), z: e.home.z + rand(-2.5, 2.5)}; }
    var near = Math.hypot(player.pos.x - e.pos.x, player.pos.z - e.pos.z) < 2.5;
    if (near) { e.moving = false; e.heading = Math.atan2(player.pos.x - e.pos.x, player.pos.z - e.pos.z); }
    else if (e.wt) moveToward(e, e.wt.x, e.wt.z, 1.6, dt, 0.2);
  });
  ents.forEach(function (e) { collide(e.pos, 0.3); });
  separate(dt);
  // steam / ready pot
  interacts.forEach(function (it) {
    if (it.steam && Math.random() < dt * (it.ready ? 10 : 4)) {
      var p = new THREE.Vector3(it.x + rand(-0.4, 0.4), 1.4, it.z + rand(-0.4, 0.4));
      if (it.ready) sparkle(p, pick(['#ffd84d', '#ff8ad8', '#8fe3ff'])); else sparkle(p, '#ffffff');
    }
  });
  if (world.flames) { world.flames[0].scale.y = 0.6 + Math.sin(T * 14) * 0.1; world.flames[1].scale.y = 0.4 + Math.sin(T * 19) * 0.08; if (Math.random() < dt * 5) sparkle(new THREE.Vector3(0, 0.8, 2), '#ffb84d'); }
  if (world.shrine) world.shrine.userData.gem.rotation.y += dt * 1.5;
  // nearest interactable
  nearI = null; var best = 2.4;
  interacts.forEach(function (it) { var d = Math.hypot(player.pos.x - it.x, player.pos.z - it.z); if (d < best) { best = d; nearI = it; } });
  var btn = $('btnA');
  btn.hidden = !nearI;
  if (nearI) $('btnALabel').textContent = nearI.label;
}
function pressA() { if (mode === 'camp' && nearI && !panelOpen) { sfx('pop'); nearI.fn(); } }

// ---------- expeditions ----------
var exp = null;
function startExpedition(ri) {
  closePanel();
  var R = REGIONS[ri];
  mode = 'exp';
  clearFx(); clearEnts();
  if (player) scene.remove(player.model);
  buildWorldCommon(R.biome);
  var rnd = seeded(1000 + ri * 97);
  var x0 = -18, x1 = 18, z0 = -90, z1 = 10;
  buildGround(world.group, R.biome, x0 - 2, x1 + 2, z0 - 2, z1 + 2, rnd, function (x, z) {
    var edge = 2 * Math.sin(z * 0.3 + ri) + 1.5 * Math.cos(z * 0.13);
    return Math.abs(x) < 19 + edge;
  });
  world.bounds = {type: 'rect', x0: x0 + 1, x1: x1 - 1, z0: z0 + 2, z1: z1 - 1};
  var deco = BIOMES[R.biome].deco;
  for (var i = 0; i < 110; i++) {
    var x = rand(x0, x1), z = rand(z0, z1);
    if (Math.abs(x) < 6) x = (x < 0 ? -1 : 1) * rand(6, 17);
    addDecor(deco[Math.floor(rnd() * deco.length)], x, z, rnd);
  }
  for (i = 0; i < 40; i++) addDecor(R.biome === 'crater' ? 'star' : R.biome === 'coast' || R.biome === 'reef' ? 'shell' : 'flower', rand(x0, x1), rand(z0, z1), rnd);
  exp = {ri: ri, R: R, groups: [], gateZ: -68, gateOpen: false, gauge: 0, over: false, loot: {}, recruits: [], kills: 0, time: 0, auto: !!S.auto};
  exp.gate = buildGate(36); exp.gate.position.set(0, 0, exp.gateZ); world.group.add(exp.gate);
  player = {model: buildTrainer(), heading: Math.PI, moving: false};
  player.pos = player.model.position; player.pos.set(0, 0, 6);
  scene.add(player.model);
  exp.allies = [];
  S.team.forEach(function (id, i) {
    var c = rec(id); if (!c) return;
    var e = makeEnt(c.sp, c.lvl, c.shiny, 'ally', {rec: c, slot: i});
    e.pos.set(i * 1.5 - 1.5, 0, 8);
    exp.allies.push(e);
  });
  var nGroups = 6;
  for (var gI = 0; gI < nGroups; gI++) {
    var gz = -6 - gI * 10, gx = (gI % 2 ? 1 : -1) * rand(2, 8);
    var grp = {i: gI, x: gx, z: gz, ents: [], cleared: false};
    var n = 2 + (gI >= 2 && Math.random() < 0.5 ? 1 : 0) + (ri >= 4 && Math.random() < 0.5 ? 1 : 0);
    for (var k = 0; k < n; k++) {
      var lvl = Math.max(1, Math.round(R.rec + gI * 0.6 + rand(-2, 1)));
      var line = pick(R.lines), st = lvl >= 36 ? 2 : lvl >= 16 ? 1 : 0;
      var shiny = Math.random() < 1 / 120;
      var e2 = makeEnt(line + st, lvl, shiny, 'enemy', {group: grp});
      e2.pos.set(gx + rand(-2, 2), 0, gz + rand(-2, 2));
      e2.home = {x: e2.pos.x, z: e2.pos.z};
      e2.heading = 0;
      grp.ents.push(e2);
      S.seen[e2.sp] = 1;
    }
    exp.groups.push(grp);
  }
  var bossG = {i: 99, x: 0, z: -80, ents: [], cleared: false, boss: true};
  var boss = makeEnt(R.legend, R.rec + 6, Math.random() < 1 / 120, 'enemy', {group: bossG, boss: true});
  boss.pos.set(0, 0, -80); boss.home = {x: 0, z: -80}; bossG.ents.push(boss); S.seen[R.legend] = 1;
  [-3, 3].forEach(function (dx) {
    var lv = R.rec + 3, line = pick(R.lines), st = lv >= 36 ? 2 : lv >= 16 ? 1 : 0;
    var m = makeEnt(line + st, lv, false, 'enemy', {group: bossG}); m.pos.set(dx, 0, -77); m.home = {x: dx, z: -77}; bossG.ents.push(m);
  });
  exp.bossG = bossG; exp.boss = boss;
  updateCamera(0, true);
  setHudMode();
  buildMoveBar();
  updateExpInfo();
  toast(R.name + ': defeat every wild group, then the boss!');
  if (!S.tips.exp) { S.tips.exp = 1; setTimeout(function () { toast('Your team fights on its own. Tap their buttons below for special moves!'); }, 2600); }
}
function aggroGroup(g) {
  if (!g || g.aggroed) return;
  if (g.boss && !exp.gateOpen) return;
  g.aggroed = true;
  g.ents.forEach(function (e) { e.aggro = true; });
  if (g.boss) { toast(SPECIES[exp.boss.sp].name + ' appears!', 'big'); shake = 0.4; }
}
function foesOf(e) { return ents.filter(function (o) { return !o.dead && o.side !== e.side && o.side !== 'pet' && (e.side === 'ally' ? o.aggro : true); }); }
function friendsOf(e) { return ents.filter(function (o) { return !o.dead && o.side === e.side; }); }
function nearest(e, list) {
  var best = null, bd = 1e9;
  list.forEach(function (o) { var d = Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z); if (d < bd) { bd = d; best = o; } });
  return best;
}
function dist(a, b) { return Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); }
function updateExp(dt) {
  if (!exp) return;
  exp.time += dt;
  var allies = exp.allies;
  var combat = false;
  ents.forEach(function (e) {
    if (e.dead) {
      if (e.side === 'enemy') { e.deadT += dt; e.model.scale.multiplyScalar(Math.max(0.6, 1 - dt * 3)); if (e.deadT > 0.5 && e.model.parent) { scene.remove(e.model); } }
      return;
    }
    e.atkT -= dt; e.cd -= dt * (e.burst ? 1.35 : 1);
    if (e.stun > 0) { e.stun -= dt; e.moving = false; if (Math.random() < dt * 8) sparkle(new THREE.Vector3(e.pos.x, e.height, e.pos.z), '#ffe14d'); return; }
    if (e.slow > 0) e.slow -= dt;
    if (e.shieldT > 0) { e.shieldT -= dt; if (e.shieldT <= 0) e.shield = 0; }
    var spd = (e.boss ? 3.6 : 4.4) * e.spd * (e.slow > 0 ? 0.5 : 1);
    if (e.side === 'ally') {
      var foes = foesOf(e).filter(function (o) { return Math.hypot(o.pos.x - player.pos.x, o.pos.z - player.pos.z) < 16; });
      if (foes.length) { combat = true; fight(e, nearest(e, foes), spd, dt); }
      else {
        followFormation(e, e.slot, dt);
        e.hp = Math.min(e.maxhp, e.hp + e.maxhp * 0.05 * dt);
      }
    } else if (e.side === 'enemy') {
      if (!e.aggro) {
        e.wander -= dt;
        if (e.wander <= 0) { e.wander = rand(1.5, 4); e.wt = {x: e.home.x + rand(-2.5, 2.5), z: e.home.z + rand(-2.5, 2.5)}; }
        if (e.wt) moveToward(e, e.wt.x, e.wt.z, 1.4, dt, 0.2);
        var trig = e.boss ? 9 : 7;
        if (Math.hypot(player.pos.x - e.pos.x, player.pos.z - e.pos.z) < trig || allies.some(function (a) { return !a.dead && dist(a, e) < trig - 1; })) aggroGroup(e.group);
      } else {
        var tgts = allies.filter(function (a) { return !a.dead; });
        if (tgts.length) fight(e, nearest(e, tgts), spd, dt);
        else e.moving = false;
      }
    }
    if (e.side !== 'enemy' || e.aggro) collide(e.pos, 0.3);
  });
  separate(dt);
  updateProjectiles(dt);
  updateTimers(dt);
  // gate
  if (exp.gateOpen && exp.gate.position.y > -2.6) exp.gate.position.y -= dt * 2;
  exp.combat = combat;
  updateMoveBar();
}
function fight(e, t, spd, dt) {
  if (!t) return;
  var ranged = e.spec.role === 'ranged';
  var range = (ranged ? 5.5 : 1.3) + t.radius + e.radius * 0.6;
  var d = dist(e, t);
  if (d > range) moveToward(e, t.pos.x, t.pos.z, spd, dt, range - 0.1);
  else {
    e.moving = false;
    e.heading = Math.atan2(t.pos.x - e.pos.x, t.pos.z - e.pos.z);
    if (e.atkT <= 0) {
      e.atkT = 1.15 / e.spd * (e.boss ? 1.1 : 1);
      if (ranged) { shoot(e, t, 1, TYPES[e.spec.type].col); sfx('shot'); }
      else { e.lunge = 0.22; later(0.11, function () { hit(e, t, 1); }); }
    }
  }
  var auto = e.side === 'enemy' || exp.auto;
  if (auto && e.cd <= 0 && d < range + 3) useSpecial(e, t);
}
var projectiles = [];
function shoot(e, t, power, color, opts) {
  var m = new THREE.Mesh(BOX, mat(color, true));
  m.scale.setScalar(0.32 * (e.boss ? 1.6 : 1));
  m.position.set(e.pos.x, e.height * 0.55, e.pos.z);
  scene.add(m);
  projectiles.push({m: m, e: e, t: t, power: power, opts: opts || {}});
}
function updateProjectiles(dt) {
  for (var i = projectiles.length - 1; i >= 0; i--) {
    var p = projectiles[i];
    if (p.t.dead || !p.t.model.parent) { scene.remove(p.m); projectiles.splice(i, 1); continue; }
    tmpV.set(p.t.pos.x, p.t.height * 0.5, p.t.pos.z).sub(p.m.position);
    var d = tmpV.length();
    if (d < 0.5) { scene.remove(p.m); projectiles.splice(i, 1); hit(p.e, p.t, p.power, p.opts); continue; }
    p.m.position.addScaledVector(tmpV.normalize(), Math.min(d, 16 * dt));
    p.m.rotation.x += dt * 10; p.m.rotation.y += dt * 8;
    if (Math.random() < dt * 20) sparkle(p.m.position, p.m.material.color.getStyle());
  }
}
var timers = [];
function later(t, fn) { timers.push({t: t, fn: fn}); }
function updateTimers(dt) {
  for (var i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { var f = timers[i].fn; timers.splice(i, 1); f(); } }
}
function hit(a, t, power, opts) {
  if (!exp || t.dead || a.dead && !(opts && opts.ignoreDead)) return 0;
  opts = opts || {};
  var eff = typeMult(a.spec.type, t.spec.type);
  var dmg = power * a.atk * eff * (a.atk / (a.atk + t.def)) * 1.7 * rand(0.9, 1.1);
  var crit = Math.random() < 0.08;
  if (crit) dmg *= 1.5;
  dmg = Math.max(1, Math.round(dmg));
  if (t.shield > 0) { var ab = Math.min(t.shield, dmg); t.shield -= ab; dmg -= ab; }
  t.hp -= dmg;
  t.flash = 0.15;
  var top = new THREE.Vector3(t.pos.x, t.height + 0.2, t.pos.z);
  floatText(top, (crit ? 'CRIT ' : '') + dmg, eff > 1 ? '#ffe14d' : t.side === 'ally' ? '#ff8a8a' : '#ffffff', eff > 1 || crit);
  burstParticles(new THREE.Vector3(t.pos.x, t.height * 0.5, t.pos.z), TYPES[a.spec.type].col, eff > 1 ? 7 : 4, 4, 0.16);
  sfx('hit');
  if (a.side === 'ally') exp.gauge = Math.min(100, exp.gauge + (opts.special ? 4 : 2.5));
  if (t.side === 'enemy' && !t.aggro) aggroGroup(t.group);
  if (t.hp <= 0) kill(t, a);
  return dmg;
}
function kill(t, a) {
  t.hp = 0; t.dead = true; t.moving = false;
  sfx('ko');
  burstParticles(new THREE.Vector3(t.pos.x, t.height * 0.5, t.pos.z), '#ffffff', 12, 5, 0.22);
  if (t.side === 'enemy') {
    exp.kills++;
    exp.gauge = Math.min(100, exp.gauge + 8);
    var xp = Math.round((8 + t.lvl * 4) * (t.boss ? 6 : 1));
    exp.allies.forEach(function (al) { if (!al.dead) al.xpGain += xp; else al.xpGain += Math.round(xp / 2); });
    // drops
    var ing = INGREDIENTS.filter(function (g) { return g.types.indexOf(t.spec.type) >= 0; })[0] || INGREDIENTS[0];
    var n = t.boss ? 5 : 1 + (Math.random() < 0.3 ? 1 : 0);
    addLoot(ing.id, n, t);
    if (Math.random() < (t.boss ? 1 : 0.06)) addLoot('gem', t.boss ? 2 : 1, t);
    if (t.shiny) { exp.recruits.push({sp: t.spec.evo >= 0 || true ? t.sp : t.sp, lvl: t.lvl, shiny: true}); toast('The shiny ' + t.spec.name + ' wants to join your team!', 'shiny'); sfx('shiny'); }
    var g = t.group;
    if (g && g.ents.every(function (e) { return e.dead; }) && !g.cleared) {
      g.cleared = true;
      if (g.boss) { victory(); }
      else {
        exp.allies.forEach(function (al) { if (al.dead) { al.dead = false; al.hp = al.maxhp * 0.3; al.model.userData.inner.rotation.z = 0; floatText(new THREE.Vector3(al.pos.x, al.height, al.pos.z), 'Back up!', '#5fe07a'); } });
        var left = exp.groups.filter(function (x) { return !x.cleared; }).length;
        if (left === 0) { exp.gateOpen = true; toast('The gate is open! The boss waits to the north.', 'big'); sfx('win'); shake = 0.3; }
        else toast('Group cleared! ' + left + ' left');
      }
      updateExpInfo();
    }
  } else {
    floatText(new THREE.Vector3(t.pos.x, t.height + 0.4, t.pos.z), 'Fainted', '#ff8a8a');
    if (exp.allies.every(function (al) { return al.dead; })) defeat();
  }
}
function addLoot(id, n, t) {
  exp.loot[id] = (exp.loot[id] || 0) + n;
  var g = ING(id);
  floatText(new THREE.Vector3(t.pos.x, t.height + 0.9, t.pos.z), '+' + n + ' ' + g.name, g.col);
  burstParticles(new THREE.Vector3(t.pos.x, 0.6, t.pos.z), g.col, 5, 3, 0.25);
}
function useSpecial(e, t) {
  if (e.dead || e.cd > 0) return false;
  var type = e.spec.type, M = MOVES[type], col = TYPES[type].col;
  var foes = ents.filter(function (o) { return !o.dead && o.side !== e.side && o.side !== 'pet'; });
  var friends = friendsOf(e);
  if (!t || t.dead) t = nearest(e, foes);
  if (type !== 'grass' && type !== 'mind' && !t) return false;
  e.cd = M.cd * (e.boss ? 1.4 : e.side === 'enemy' ? 1.6 : 1);
  sfx('special');
  floatText(new THREE.Vector3(e.pos.x, e.height + 0.8, e.pos.z), M.name, col, true);
  e.lunge = 0.22;
  var o = {special: true};
  function around(c, r) { return foes.filter(function (f) { return dist(f, c) < r; }); }
  switch (type) {
    case 'fire': shockRing(t.pos, col, 3); burstParticles(new THREE.Vector3(t.pos.x, 0.5, t.pos.z), col, 18, 6, 0.24); around(t, 2.8).forEach(function (f) { hit(e, f, 1.8, o); }); break;
    case 'water': shockRing(e.pos, col, 5.5); around(e, 5.5).forEach(function (f) { hit(e, f, 1.35, o); var dx = f.pos.x - e.pos.x, dz = f.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1; f.pos.x += dx / d * 1.2; f.pos.z += dz / d * 1.2; }); burstParticles(new THREE.Vector3(e.pos.x, 0.5, e.pos.z), '#d8f1ff', 20, 7, 0.2); break;
    case 'grass': friends.forEach(function (f) { var h = Math.round(f.maxhp * 0.25); f.hp = Math.min(f.maxhp, f.hp + h); floatText(new THREE.Vector3(f.pos.x, f.height + 0.3, f.pos.z), '+' + h, '#5fe07a'); burstParticles(new THREE.Vector3(f.pos.x, 1, f.pos.z), '#7bf07a', 8, 3, 0.18); }); sfx('heal'); if (e.side === 'ally') exp.gauge = Math.min(100, exp.gauge + 6); break;
    case 'spark': var chain = foes.slice().sort(function (a, b) { return dist(a, e) - dist(b, e); }).slice(0, 3); var prev = new THREE.Vector3(e.pos.x, e.height * 0.6, e.pos.z); chain.forEach(function (f) { var p = new THREE.Vector3(f.pos.x, f.height * 0.5, f.pos.z); beam(prev, p, '#fff27a', 0.25); prev = p; hit(e, f, 1.3, o); if (!f.boss) f.stun = 1.2; }); break;
    case 'rock': shake = 0.25; e.lunge = 0.22; var b = new THREE.Vector3(t.pos.x, 4, t.pos.z); burstParticles(b, '#a8865a', 6, 2, 0.4); later(0.25, function () { hit(e, t, 2.8, o); burstParticles(new THREE.Vector3(t.pos.x, 0.4, t.pos.z), '#a8865a', 14, 6, 0.3); }); break;
    case 'ice': shockRing(e.pos, col, 4.5); around(e, 4.5).forEach(function (f) { hit(e, f, 1.2, o); f.slow = 3; burstParticles(new THREE.Vector3(f.pos.x, 1, f.pos.z), '#ffffff', 6, 2, 0.2); }); break;
    case 'ghost': var dmg = hit(e, t, 1.9, o); beam(new THREE.Vector3(t.pos.x, t.height * 0.5, t.pos.z), new THREE.Vector3(e.pos.x, e.height * 0.5, e.pos.z), col, 0.35); e.hp = Math.min(e.maxhp, e.hp + dmg * 0.6); floatText(new THREE.Vector3(e.pos.x, e.height + 0.2, e.pos.z), '+' + Math.round(dmg * 0.6), '#5fe07a'); break;
    case 'mind': friends.forEach(function (f) { f.shield = f.maxhp * 0.3; f.shieldT = 7; shockRing(f.pos, col, 1.4); }); sfx('heal'); if (e.side === 'ally') exp.gauge = Math.min(100, exp.gauge + 6); break;
    case 'brawl': [0, 0.15, 0.3].forEach(function (d) { later(d, function () { e.lunge = 0.15; hit(e, t, 1.0, o); }); }); break;
    case 'wind': shockRing(e.pos, col, 4.5); burstParticles(new THREE.Vector3(e.pos.x, 1, e.pos.z), '#ffffff', 16, 6, 0.18); around(e, 4.5).forEach(function (f) { hit(e, f, 1.6, o); }); break;
  }
  return true;
}
function tapMove(i) {
  if (!exp || exp.over) return;
  var e = exp.allies[i]; if (!e || e.dead) return;
  if (e.cd > 0) return;
  var foes = foesOf(e);
  var t = nearest(e, foes);
  if (!t && e.spec.type !== 'grass' && e.spec.type !== 'mind') { toast('No enemies nearby'); return; }
  useSpecial(e, t);
}
function canBurstEnt(e) { return !e.dead && !e.burst && e.spec.burst && e.rec && e.rec.stone; }
function tapBurst() {
  if (!exp || exp.over || exp.gauge < 100) return;
  var e = exp.allies.filter(canBurstEnt)[0];
  if (!e) return;
  exp.gauge = 0;
  var old = e.model;
  var nm = buildCreature(e.spec, e.shiny, true);
  nm.position.copy(old.position); nm.rotation.y = old.rotation.y;
  scene.remove(old); scene.add(nm);
  e.model = nm; e.pos = nm.position;
  e.height = nm.userData.height; e.radius = 0.55 * nm.scale.x;
  e.burst = true;
  var st = statsOf(e.sp, e.lvl, true);
  var ratio = e.hp / e.maxhp;
  e.maxhp = st.hp; e.hp = Math.min(e.maxhp, e.maxhp * ratio + e.maxhp * 0.3); e.atk = st.atk; e.def = st.def; e.spd = st.spd;
  e.cd = 0; e.burstSeen = 1;
  shake = 0.6; sfx('burst');
  shockRing(e.pos, TYPES[e.spec.type].col, 6); shockRing(e.pos, '#ffffff', 4);
  burstParticles(new THREE.Vector3(e.pos.x, 1, e.pos.z), TYPES[e.spec.type].col, 40, 8, 0.28);
  toast(SPECIES[e.sp].name + ' Burst evolved!', 'big');
  S.burstDex = S.burstDex || {}; S.burstDex[e.sp] = 1;
  buildMoveBar();
}
function victory() {
  if (exp.over) return; exp.over = true;
  sfx('win'); shake = 0.5;
  toast('Victory! ' + exp.R.name + ' cleared!', 'big');
  burstParticles(new THREE.Vector3(exp.boss.pos.x, 2, exp.boss.pos.z), '#ffd84d', 40, 9, 0.3);
  later(2.2, function () { endExpedition('win'); });
}
function defeat() {
  if (exp.over) return; exp.over = true;
  sfx('lose');
  toast('Your team fainted...', 'big');
  later(2, function () { endExpedition('lose'); });
}
function retreat() {
  if (!exp || exp.over) return;
  openPanel('Leave expedition?', '<p>You keep the ingredients and XP earned so far, but the boss reward is lost.</p><div class="row"><button class="btn" id="rtYes">Leave</button><button class="btn ghost" id="rtNo">Keep going</button></div>');
  on('#rtYes', function () { closePanel(); exp.over = true; endExpedition('retreat'); });
  on('#rtNo', closePanel);
}
function endExpedition(result) {
  if (!exp) return;
  var R = exp.R, ri = exp.ri, lines = [];
  var first = result === 'win' && !S.cleared[ri];
  S.runs++;
  // xp
  var xpHtml = '';
  exp.allies.forEach(function (e) {
    var c = e.rec, before = c.sp, mult = result === 'lose' ? 0.6 : 1;
    var gain = Math.round(e.xpGain * mult);
    var r = addXp(c, gain);
    xpHtml += '<div class="res-mon">' + thumbImg(c.sp, c.shiny, false) + '<div><b>' + esc(SPECIES[c.sp].name) + '</b> Lv ' + c.lvl + '<br><small>+' + gain + ' XP' + (r.lv ? ' · <span class="up">Level up ×' + r.lv + '!</span>' : '') + '</small>' +
      (r.evo ? '<div class="evo">' + esc(SPECIES[r.evo[0]].name) + ' evolved into <b>' + esc(SPECIES[r.evo[1]].name) + '</b>!</div>' : '') + '</div></div>';
  });
  // loot
  var lootHtml = '';
  for (var k in exp.loot) { S.ing[k] = (S.ing[k] || 0) + exp.loot[k]; lootHtml += '<span class="ing big"><i style="background:' + ING(k).col + '"></i>' + esc(ING(k).name) + ' ×' + exp.loot[k] + '</span>'; }
  // stone
  var stoneHtml = '';
  if (result === 'win') {
    S.cleared[ri] = true;
    S.clears[ri] = (S.clears[ri] || 0) + 1;
    if (first || Math.random() < 0.35) {
      var stType = first && ri === 0 ? SPECIES[S.box[0].sp].type : SPECIES[pick(R.lines)].type;
      if (Math.random() < 0.3 && !first) stType = SPECIES[R.legend].type;
      S.stones[stType] = (S.stones[stType] || 0) + 1;
      stoneHtml = '<div class="stone-get"><span class="stone" style="--c:' + TYPES[stType].col + '"></span> You found a <b>' + TYPES[stType].name + ' Burst Stone</b>! Take it to the Burst Shrine at camp.</div>';
    }
    if (first) stoneHtml += '<p class="note">New: cook 5 Rainbow Gems in a pot to invite <b>' + esc(SPECIES[R.legend].name) + '</b>, the legend of ' + esc(R.name) + '.' + (ri < 8 ? ' ' + esc(REGIONS[ri + 1].name) + ' is now open!' : '') + '</p>';
  }
  // recruits
  var recHtml = '';
  exp.recruits.forEach(function (r) { var c = newCreature(r.sp, r.lvl, r.shiny); recHtml += '<div class="res-mon shiny">' + thumbImg(c.sp, true, false) + '<div><b>★ ' + esc(SPECIES[c.sp].name) + '</b> joined you! Lv ' + c.lvl + '</div></div>'; });
  // pots
  var potsReady = 0;
  S.pots.forEach(function (p) { if (p && p.left > 0) { p.left--; if (p.left <= 0) potsReady++; } });
  saveGame();
  var title = result === 'win' ? 'Expedition complete!' : result === 'lose' ? 'Team fainted' : 'Back to camp';
  var html = '<div class="res">' + xpHtml + '</div>' + (lootHtml ? '<h3>Ingredients</h3><div class="loot">' + lootHtml + '</div>' : '') + stoneHtml + recHtml +
    (potsReady ? '<p class="note">🍲 ' + potsReady + ' pot' + (potsReady > 1 ? 's are' : ' is') + ' ready at camp! Go see who came to eat.</p>' : '') +
    '<button class="btn wide" id="resOk">Back to camp</button>';
  openPanel(title, html);
  $('panelClose').hidden = true;
  on('#resOk', function () { $('panelClose').hidden = false; closePanel(); goCamp(); });
}
function updateExpInfo() {
  if (!exp) return;
  var left = exp.groups.filter(function (g) { return !g.cleared; }).length;
  $('expInfo').innerHTML = '<b>' + esc(exp.R.name) + '</b><span>' + (left ? 'Wild groups left: ' + left : exp.bossG.cleared ? 'Cleared!' : 'Boss: ' + esc(SPECIES[exp.R.legend].name)) + '</span>';
}
function buildMoveBar() {
  var h = '';
  exp.allies.forEach(function (e, i) {
    var M = MOVES[e.spec.type];
    h += '<button class="mv" data-i="' + i + '" style="--c:' + TYPES[e.spec.type].col + '"><img src="' + thumb(e.sp, e.shiny, e.burst) + '" alt=""><span class="mvn">' + esc(M.name) + '</span><span class="mvhp"><i></i></span><span class="mvcd"></span><span class="mvk">' + (i + 1) + '</span></button>';
  });
  $('moveBar').innerHTML = h;
  var bs = $('moveBar').querySelectorAll('.mv');
  for (var i = 0; i < bs.length; i++) (function (b) { b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); tapMove(+b.dataset.i); }); })(bs[i]);
  $('btnAuto').classList.toggle('on', exp.auto);
}
function updateMoveBar() {
  var bs = $('moveBar').querySelectorAll('.mv');
  exp.allies.forEach(function (e, i) {
    var b = bs[i]; if (!b) return;
    var M = MOVES[e.spec.type];
    var cdr = e.dead ? 1 : Math.max(0, e.cd) / M.cd;
    b.style.setProperty('--cd', (cdr * 100).toFixed(1) + '%');
    b.classList.toggle('ready', !e.dead && e.cd <= 0);
    b.classList.toggle('dead', e.dead);
    b.querySelector('.mvhp i').style.width = (e.hp / e.maxhp * 100) + '%';
  });
  var elig = exp.allies.some(canBurstEnt);
  $('burstWrap').hidden = !exp.allies.some(function (e) { return e.spec.burst && e.rec && e.rec.stone && !e.burst; });
  $('burstFill').style.width = exp.gauge + '%';
  $('btnBurst').classList.toggle('ready', exp.gauge >= 100 && elig);
}
function setHudMode() {
  $('expHud').hidden = mode !== 'exp';
  $('campHud').hidden = mode !== 'camp';
  $('hud').hidden = mode === 'title';
  $('stickZone').hidden = mode === 'title';
  $('btnA').hidden = true;
  $('place').textContent = mode === 'camp' ? 'Base Camp' : exp ? exp.R.name : '';
}

// ---------- pot ----------
var potDraft = [];
function potQuality(ings) { return ings.reduce(function (s, id) { return s + ING(id).val; }, 0); }
function potForecast(ings) {
  var w = {};
  ings.forEach(function (id) { ING(id).types.forEach(function (t) { w[t] = (w[t] || 0) + 1; }); });
  return Object.keys(w).sort(function (a, b) { return w[b] - w[a]; }).slice(0, 3);
}
function legendTarget() {
  for (var i = 0; i < REGIONS.length; i++) { var L = REGIONS[i].legend; if (S.cleared[i] && !(S.dex[L] & 1)) return L; }
  return -1;
}
function rollRecruit(ings) {
  var q = potQuality(ings), gems = ings.filter(function (x) { return x === 'gem'; }).length;
  var shiny = Math.random() < 1 / shinyOdds();
  var lvl = Math.max(1, Math.min(100, Math.round(maxLevel() * (0.5 + q * 0.03)) - Math.floor(rand(0, 3))));
  if (gems === 5) { var L = legendTarget(); if (L >= 0) return {sp: L, lvl: Math.max(lvl, REGIONS[SPECIES[L].region].rec + 4), shiny: shiny}; }
  var w = {};
  ings.forEach(function (id) { ING(id).types.forEach(function (t) { w[t] = (w[t] || 0) + 1; }); });
  var open = Math.min(8, clearedCount());
  var pool = [];
  for (var r = 0; r <= open; r++) REGIONS[r].lines.forEach(function (l) { pool.push({l: l, w: 1 + 5 * (w[SPECIES[l].type] || 0) * (w[SPECIES[l].type] || 0)}); });
  var tot = pool.reduce(function (s, p) { return s + p.w; }, 0), x = Math.random() * tot, line = pool[0].l;
  for (var i = 0; i < pool.length; i++) { x -= pool[i].w; if (x <= 0) { line = pool[i].l; break; } }
  var st = 0, rr = Math.random();
  if (rr < (q >= 15 ? 0.12 : 0)) st = 2; else if (rr < (q >= 13 ? 0.4 : q >= 9 ? 0.18 : 0.04)) st = 1;
  if (lvl >= 36) st = Math.max(st, 2); else if (lvl >= 16) st = Math.max(st, 1);
  return {sp: line + st, lvl: lvl, shiny: shiny};
}
function potPanel(i) {
  var p = S.pots[i];
  if (p && p.left <= 0) {
    var r = rollRecruit(p.ing);
    var c = newCreature(r.sp, r.lvl, r.shiny);
    S.pots[i] = null; saveGame();
    var sp = SPECIES[c.sp];
    openPanel(r.shiny ? '★ A shiny visitor! ★' : 'Someone came to eat!',
      '<div class="reveal' + (c.shiny ? ' shiny' : '') + (sp.legendary ? ' legend' : '') + '">' + thumbImg(c.sp, c.shiny, false, 'big') +
      '<h3>' + (c.shiny ? '★ ' : '') + esc(sp.name) + '</h3><p>' + typeChip(sp.type) + ' Lv ' + c.lvl + (sp.legendary ? ' · <b>Legendary!</b>' : '') + '</p>' +
      '<p>' + esc(sp.name) + ' joined your camp. Add it to your team from the Team board.</p></div><button class="btn wide" id="rvOk">Yay!</button>');
    if (c.shiny) { sfx('shiny'); } else sfx('level');
    on('#rvOk', closePanel);
    panelOnClose = goCamp;
    return;
  }
  if (p) {
    openPanel('Pot ' + (i + 1) + ': cooking', '<div class="potview">' + p.ing.map(function (id) { return '<span class="slot" style="--c:' + ING(id).col + '"></span>'; }).join('') +
      '</div><p>The smell is drifting across the island... Come back after <b>' + p.left + '</b> more expedition' + (p.left > 1 ? 's' : '') + '.</p><button class="btn wide" id="pkOk">OK</button>');
    on('#pkOk', closePanel);
    return;
  }
  potDraft = [];
  renderPot(i);
}
function renderPot(i) {
  var q = potQuality(potDraft), fc = potForecast(potDraft), gems = potDraft.filter(function (x) { return x === 'gem'; }).length;
  var stars = q >= 13 ? '★★★' : q >= 9 ? '★★' : '★';
  var html = '<p class="sub">Drop in 5 ingredients. Colors attract matching types; Rainbow Gems attract stronger Blocklings.</p><div class="potview">';
  for (var k = 0; k < 5; k++) html += potDraft[k] ? '<button class="slot" data-k="' + k + '" style="--c:' + ING(potDraft[k]).col + '" aria-label="Remove"></button>' : '<span class="slot empty"></span>';
  html += '</div><div class="ings">';
  INGREDIENTS.forEach(function (g) {
    var have = (S.ing[g.id] || 0) - potDraft.filter(function (x) { return x === g.id; }).length;
    html += '<button class="ingb" data-id="' + g.id + '"' + (have <= 0 || potDraft.length >= 5 ? ' disabled' : '') + '><i style="background:' + g.col + '"></i><span>' + esc(g.name) + '</span><b>' + have + '</b></button>';
  });
  html += '</div>';
  if (potDraft.length) {
    var L = legendTarget();
    html += '<div class="forecast"><span>Quality ' + stars + '</span><span>' + (gems === 5 && L >= 0 ? 'Legend recipe: <b>' + esc(SPECIES[L].name) + '</b>!' : 'Likely types: ' + fc.map(typeChip).join(' ')) + '</span><span>Cooks in ' + (1 + (q >= 10 ? 1 : 0) + (q >= 14 ? 1 : 0)) + ' expedition(s)</span></div>';
  }
  html += '<div class="row"><button class="btn" id="potCook"' + (potDraft.length < 5 ? ' disabled' : '') + '>Cook!</button><button class="btn ghost" id="potAuto">Auto-fill</button></div>';
  openPanel('Cooking pot ' + (i + 1), html);
  on('.ingb', function (el) { if (potDraft.length < 5) { potDraft.push(el.dataset.id); renderPot(i); } });
  on('.slot[data-k]', function (el) { potDraft.splice(+el.dataset.k, 1); renderPot(i); });
  on('#potAuto', function () {
    var avail = {}; INGREDIENTS.forEach(function (g) { avail[g.id] = (S.ing[g.id] || 0) - potDraft.filter(function (x) { return x === g.id; }).length; });
    var order = INGREDIENTS.filter(function (g) { return g.id !== 'gem'; }).sort(function (a, b) { return avail[b.id] - avail[a.id]; });
    while (potDraft.length < 5) { var g = order.filter(function (o) { return avail[o.id] > 0; })[0]; if (!g) break; potDraft.push(g.id); avail[g.id]--; }
    renderPot(i);
  });
  on('#potCook', function () {
    if (potDraft.length < 5) return;
    potDraft.forEach(function (id) { S.ing[id]--; });
    var q = potQuality(potDraft);
    S.pots[i] = {ing: potDraft.slice(), left: 1 + (q >= 10 ? 1 : 0) + (q >= 14 ? 1 : 0)};
    saveGame(); closePanel();
    toast('The pot is bubbling! Go on an expedition and see who shows up.');
    goCamp();
  });
}

// ---------- team ----------
var teamSel = null;
function teamPanel() { teamSel = null; renderTeam(); }
function monTile(c, extra) {
  var sp = SPECIES[c.sp];
  return '<button class="mon' + (c.shiny ? ' shiny' : '') + '" data-id="' + c.id + '" style="--c:' + TYPES[sp.type].col + '">' + thumbImg(c.sp, c.shiny, false) +
    '<span class="mn">' + (c.shiny ? '★' : '') + esc(sp.name) + '</span><span class="ml">Lv ' + c.lvl + (c.stone ? ' ◆' : '') + '</span>' + (extra || '') + '</button>';
}
function renderTeam() {
  var html = '<h3>Team</h3><div class="teamrow">';
  S.team.forEach(function (id, i) { var c = rec(id); html += c ? monTile(c, '<span class="slotn">' + (i + 1) + '</span>') : '<span class="mon empty"></span>'; });
  html += '</div><h3>All Blocklings (' + S.box.length + ')</h3><div class="grid">';
  S.box.slice().sort(function (a, b) { return b.lvl - a.lvl || a.sp - b.sp; }).forEach(function (c) { if (S.team.indexOf(c.id) < 0) html += monTile(c); });
  html += '</div>';
  openPanel('Team', html, true);
  on('.mon[data-id]', function (el) { monDetail(+el.dataset.id); });
}
function monDetail(id, sub) {
  var c = rec(id); if (!c) return renderTeam();
  var sp = SPECIES[c.sp], st = statsOf(c.sp, c.lvl, false), M = MOVES[sp.type];
  var inTeam = S.team.indexOf(id);
  var nextEvo = sp.evo >= 0 ? (sp.stage === 1 ? 16 : 36) : 0;
  var html = '<div class="detail"><div class="dpic' + (c.shiny ? ' shiny' : '') + '">' + thumbImg(c.sp, c.shiny, false, 'big') + (sp.burst && (S.burstDex || {})[c.sp] ? thumbImg(c.sp, c.shiny, true, 'mini') : '') + '</div><div class="dinfo">' +
    '<h3>' + (c.shiny ? '★ ' : '') + esc(sp.name) + '</h3><p>' + typeChip(sp.type) + ' ' + (sp.role === 'melee' ? 'Close combat' : 'Long range') + (sp.legendary ? ' · Legendary' : '') + '</p>' +
    '<p class="lv">Lv ' + c.lvl + ' <span class="xpbar"><i style="width:' + (c.lvl >= 100 ? 100 : c.xp / xpNeed(c.lvl) * 100) + '%"></i></span></p>' +
    '<div class="stats"><span>HP <b>' + st.hp + '</b></span><span>ATK <b>' + Math.round(st.atk) + '</b></span><span>DEF <b>' + Math.round(st.def) + '</b></span><span>SPD <b>' + st.spd.toFixed(2) + '</b></span></div>' +
    '<p><b>' + esc(M.name) + '</b>: ' + esc(M.desc) + '</p>' +
    (nextEvo ? '<p class="sub">Evolves into ' + esc(SPECIES[sp.evo].name) + ' at Lv ' + nextEvo + '</p>' : '') +
    (sp.burst ? '<p class="sub">' + (c.stone ? '◆ Holding a ' + TYPES[sp.type].name + ' Burst Stone: can Burst evolve in battle!' : 'Can Burst evolve with a ' + TYPES[sp.type].name + ' Burst Stone.') + '</p>' : '') +
    '</div></div>';
  if (sub === 'train') {
    var food = S.box.filter(function (o) { return o.id !== id && S.team.indexOf(o.id) < 0; });
    html += '<h3>Pick a Blockling to train with</h3><p class="sub">It will leave camp and pass its experience to ' + esc(sp.name) + '.</p><div class="grid">';
    food.forEach(function (o) { html += monTile(o, '<span class="gain">+' + feedXp(o) + ' XP</span>'); });
    html += food.length ? '</div>' : '</div><p>No spare Blocklings yet. Cook more pots!</p>';
    html += '<button class="btn ghost" id="dBack">Back</button>';
  } else if (sub && sub.feed) {
    var f = rec(sub.feed);
    html += '<div class="confirm"><p>Train with <b>' + esc(SPECIES[f.sp].name) + ' (Lv ' + f.lvl + ')</b>? It will leave your camp.</p><div class="row"><button class="btn" id="fYes">Train +' + feedXp(f) + ' XP</button><button class="btn ghost" id="dBack">Cancel</button></div></div>';
  } else if (sub === 'release') {
    html += '<div class="confirm"><p>Say goodbye to <b>' + esc(sp.name) + '</b>? You get 3 ingredients as thanks.</p><div class="row"><button class="btn danger" id="rYes">Release</button><button class="btn ghost" id="dBack">Cancel</button></div></div>';
  } else {
    html += '<div class="row wrap">';
    [0, 1, 2].forEach(function (s) { if (inTeam !== s) html += '<button class="btn" data-slot="' + s + '">' + (inTeam >= 0 ? 'Swap to slot ' : 'Put in slot ') + (s + 1) + '</button>'; });
    html += '</div><div class="row wrap">';
    if (sp.burst) {
      if (c.stone) html += '<button class="btn ghost" id="dUnstone">Take stone back</button>';
      else if ((S.stones[sp.type] || 0) > 0) html += '<button class="btn gold" id="dStone">Give ' + TYPES[sp.type].name + ' Burst Stone</button>';
    }
    html += '<button class="btn ghost" id="dTrain">Train</button>' + (inTeam < 0 && S.box.length > 3 ? '<button class="btn ghost danger" id="dRel">Release</button>' : '') + '<button class="btn ghost" id="dBack">Back</button></div>';
  }
  openPanel(sp.name, html, true);
  on('[data-slot]', function (el) {
    var s = +el.dataset.slot;
    if (inTeam >= 0) { var tmp = S.team[s]; S.team[s] = id; S.team[inTeam] = tmp; } else S.team[s] = id;
    saveGame(); toast(sp.name + ' is now in slot ' + (s + 1)); panelOnClose = goCamp; renderTeam();
  });
  on('#dStone', function () { S.stones[sp.type]--; c.stone = true; saveGame(); sfx('shiny'); monDetail(id); });
  on('#dUnstone', function () { S.stones[sp.type] = (S.stones[sp.type] || 0) + 1; c.stone = false; saveGame(); monDetail(id); });
  on('#dTrain', function () { monDetail(id, 'train'); });
  on('#dRel', function () { monDetail(id, 'release'); });
  on('#dBack', function () { if (sub) monDetail(id); else renderTeam(); });
  if (sub === 'train') on('.mon[data-id]', function (el) { monDetail(id, {feed: +el.dataset.id}); });
  on('#fYes', function () {
    var f = rec(sub.feed); if (!f) return;
    if (f.stone) S.stones[SPECIES[f.sp].type] = (S.stones[SPECIES[f.sp].type] || 0) + 1;
    S.box.splice(S.box.indexOf(f), 1);
    var r = addXp(c, feedXp(f));
    sfx(r.lv ? 'level' : 'pop');
    if (r.evo) toast(SPECIES[r.evo[0]].name + ' evolved into ' + SPECIES[r.evo[1]].name + '!', 'big');
    else if (r.lv) toast(SPECIES[c.sp].name + ' grew to Lv ' + c.lvl + '!');
    saveGame(); panelOnClose = goCamp; monDetail(id);
  });
  on('#rYes', function () {
    if (c.stone) S.stones[sp.type] = (S.stones[sp.type] || 0) + 1;
    S.box.splice(S.box.indexOf(c), 1);
    for (var k = 0; k < 3; k++) { var g = pick(INGREDIENTS.slice(0, 5)); S.ing[g.id]++; }
    saveGame(); renderHud(); toast('Bye bye, ' + sp.name + '!'); panelOnClose = goCamp; renderTeam();
  });
}
function feedXp(o) { return Math.round(20 + o.lvl * o.lvl * 1.2 * (o.shiny ? 2 : 1) * (SPECIES[o.sp].legendary ? 3 : 1)); }

// ---------- map, dex, shrine, bag ----------
function mapPanel() {
  var html = '<p class="sub">Your strongest Blockling is Lv ' + maxLevel() + '. Clear a region\'s boss to open the next one.</p><div class="regions">';
  REGIONS.forEach(function (R, i) {
    var open = i === 0 || S.cleared[i - 1];
    var B = BIOMES[R.biome];
    html += '<button class="region' + (open ? '' : ' locked') + (S.cleared[i] ? ' done' : '') + '" data-r="' + i + '"' + (open ? '' : ' disabled') + ' style="--g:' + B.ground + ';--s:' + B.sky + '">' +
      '<span class="rn">' + (i + 1) + '. ' + esc(R.name) + '</span><span class="rl">Recommended Lv ' + R.rec + '</span>' +
      (open ? '<span class="rb">' + (S.seen[R.legend] ? thumbImg(R.legend, false, false, 'tiny') : '<span class="q">?</span>') + '</span>' : '<span class="rb">🔒</span>') +
      (S.cleared[i] ? '<span class="rd">Cleared ×' + (S.clears[i] || 1) + '</span>' : '') + '</button>';
  });
  html += '</div><label class="tog"><input type="checkbox" id="autoT"' + (S.auto ? ' checked' : '') + '> Auto-use special moves</label>';
  openPanel('Expedition map', html, true);
  on('.region[data-r]', function (el) { startExpedition(+el.dataset.r); });
  $('autoT').addEventListener('change', function (e) { S.auto = e.target.checked; saveGame(); });
}
function dexPanel() {
  var own = ownedCount(), sh = 0;
  for (var k in S.dex) if (S.dex[k] & 2) sh++;
  var html = '<p class="sub">Caught <b>' + own + '</b> / ' + SPECIES.length + ' · Shiny <b>' + sh + '</b> · ' + (hasCharm() ? '✨ Shiny Charm active: shinies are 1 in 24!' : 'Catch 45 kinds to earn the Shiny Charm (shiny odds 1 in 64 → 1 in 24)') + '</p>';
  REGIONS.forEach(function (R) {
    html += '<h3>' + esc(R.name) + '</h3><div class="dex">';
    var ids = [];
    R.lines.forEach(function (l) { ids.push(l, l + 1, l + 2); }); ids.push(R.legend);
    ids.forEach(function (id) {
      var d = S.dex[id] || 0, sp = SPECIES[id];
      if (d & 1) html += '<div class="dx' + (d & 2 ? ' shiny' : '') + '" title="' + esc(sp.name) + '">' + thumbImg(id, !!(d & 2), false) + '<span>' + (d & 2 ? '★' : '') + esc(sp.name) + '</span></div>';
      else if (S.seen[id]) html += '<div class="dx seen">' + thumbImg(id, false, false, 'th sil') + '<span>' + esc(sp.name) + '</span></div>';
      else html += '<div class="dx unk"><span class="q">?</span><span>#' + (id + 1) + '</span></div>';
    });
    html += '</div>';
  });
  openPanel('Blocklingdex', html, true);
}
function shrinePanel() {
  var html = '<p class="sub">Final-stage and legendary Blocklings can <b>Burst evolve</b> in battle. Give one a Burst Stone of its own type, then fill the Burst gauge by fighting and tap BURST. It grows bigger, stronger (+40% stats) and its special move recharges faster until the expedition ends.</p>';
  html += '<h3>Your Burst Stones</h3><div class="stones">';
  var any = false;
  Object.keys(TYPES).forEach(function (t) { if (S.stones[t]) { any = true; html += '<span class="stonec"><span class="stone" style="--c:' + TYPES[t].col + '"></span>' + TYPES[t].name + ' ×' + S.stones[t] + '</span>'; } });
  html += any ? '</div>' : '</div><p>None yet. Beat region bosses to find them.</p>';
  var able = S.box.filter(function (c) { return SPECIES[c.sp].burst; });
  html += '<h3>Can Burst evolve</h3><div class="grid">';
  able.forEach(function (c) { html += monTile(c, '<span class="gain">' + (c.stone ? '◆ Ready' : TYPES[SPECIES[c.sp].type].name + ' stone') + '</span>'); });
  html += able.length ? '</div>' : '</div><p>None yet. Blocklings reach their final stage at Lv 36, and legends can be invited with 5 Rainbow Gems.</p>';
  var bd = Object.keys(S.burstDex || {});
  if (bd.length) { html += '<h3>Burst forms seen</h3><div class="grid">'; bd.forEach(function (id) { html += '<div class="mon">' + thumbImg(+id, false, true) + '<span class="mn">Burst ' + esc(SPECIES[id].name) + '</span></div>'; }); html += '</div>'; }
  openPanel('Burst Shrine', html, true);
  on('.mon[data-id]', function (el) { monDetail(+el.dataset.id); });
}
function bagPanel() {
  var html = '<h3>Ingredients</h3><div class="ings">';
  INGREDIENTS.forEach(function (g) { html += '<div class="ingb"><i style="background:' + g.col + '"></i><span>' + esc(g.name) + '<small>' + (g.types.length ? g.types.map(function (t) { return TYPES[t].name; }).join(', ') + ' types' : 'Better quality, legends') + '</small></span><b>' + (S.ing[g.id] || 0) + '</b></div>'; });
  html += '</div><h3>Burst Stones</h3><div class="stones">';
  var any = false;
  Object.keys(TYPES).forEach(function (t) { if (S.stones[t]) { any = true; html += '<span class="stonec"><span class="stone" style="--c:' + TYPES[t].col + '"></span>' + TYPES[t].name + ' ×' + S.stones[t] + '</span>'; } });
  html += any ? '</div>' : '</div><p class="sub">None yet.</p>';
  html += '<p class="sub">Expeditions: ' + S.runs + ' · Regions cleared: ' + clearedCount() + ' / 9' + (hasCharm() ? ' · ✨ Shiny Charm' : '') + '</p>';
  html += '<div class="row"><button class="btn ghost danger" id="bagReset">Start over</button></div>';
  openPanel('Bag', html);
  on('#bagReset', function () {
    openPanel('Start over?', '<p>This deletes your whole save: every Blockling, item and cleared region.</p><div class="row"><button class="btn danger" id="rsYes">Delete save</button><button class="btn ghost" id="rsNo">Cancel</button></div>');
    on('#rsYes', function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} S = null; closePanel(); showTitle(); });
    on('#rsNo', bagPanel);
  });
}

// ---------- title ----------
function showTitle() {
  mode = 'title'; exp = null;
  clearFx(); clearEnts();
  if (player) { scene.remove(player.model); player = null; }
  buildCampWorld();
  [0, 3, 6, 9, 12, 21, 31, 40].forEach(function (id, i) {
    var a = i / 8 * Math.PI * 2;
    var e = makeEnt(id, 5, i === 5, 'pet', {bar: false}); e.pos.set(Math.cos(a) * 5, 0, Math.sin(a) * 5); e.home = {x: e.pos.x, z: e.pos.z};
  });
  setHudMode();
  $('title').hidden = false;
  var saved = loadGame();
  $('btnContinue').hidden = !saved;
  $('starterPick').hidden = true;
  $('titleMain').hidden = false;
}
function chooseStarter() {
  $('titleMain').hidden = true;
  $('starterPick').hidden = false;
  var h = '';
  [0, 3, 6].forEach(function (id) {
    var sp = SPECIES[id];
    h += '<button class="starter" data-sp="' + id + '" style="--c:' + TYPES[sp.type].col + '">' + thumbImg(id, false, false, 'big') + '<b>' + esc(sp.name) + '</b>' + typeChip(sp.type) + '</button>';
  });
  $('starters').innerHTML = h;
  var bs = $('starters').querySelectorAll('.starter');
  for (var i = 0; i < bs.length; i++) (function (b) { b.addEventListener('click', function () {
    sfx('level');
    newSave(+b.dataset.sp);
    $('title').hidden = true;
    goCamp();
    toast(SPECIES[+b.dataset.sp].name + ' and two friends joined you!', 'big');
  }); })(bs[i]);
}

// ---------- loop ----------
function resize() {
  var w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
function frame() {
  var dt = Math.min(clock.getDelta(), 0.05);
  T += dt;
  if (mode === 'camp' || mode === 'exp') updatePlayer(dt);
  if (mode === 'camp') updateCamp(dt);
  else if (mode === 'exp' && !panelOpen) updateExp(dt);
  else if (mode === 'title') {
    ents.forEach(function (e) {
      e.wander -= dt;
      if (e.wander <= 0) { e.wander = rand(1, 3); e.wt = {x: e.home.x + rand(-1.5, 1.5), z: e.home.z + rand(-1.5, 1.5)}; }
      if (e.wt) moveToward(e, e.wt.x, e.wt.z, 1.5, dt, 0.2);
    });
  }
  ents.forEach(function (e) { animEnt(e, dt); placeBar(e); });
  updateFx(dt);
  updateCamera(dt);
  updateFloats(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
function boot() {
  initRenderer($('scene'));
  window.addEventListener('resize', resize); resize();
  initStick();
  $('btnA').addEventListener('click', pressA);
  $('panelClose').addEventListener('click', closePanel);
  $('btnTeam').addEventListener('click', function () { if (mode === 'camp') teamPanel(); });
  $('btnDex').addEventListener('click', function () { if (mode === 'camp') dexPanel(); });
  $('btnBag').addEventListener('click', function () { if (mode === 'camp') bagPanel(); });
  $('btnMap').addEventListener('click', function () { if (mode === 'camp') mapPanel(); });
  $('btnSound').addEventListener('click', function () { muted = !muted; $('btnSound').classList.toggle('off', muted); $('btnSound').setAttribute('aria-pressed', String(!muted)); });
  $('btnRetreat').addEventListener('click', retreat);
  $('btnAuto').addEventListener('click', function () { exp.auto = !exp.auto; S.auto = exp.auto; $('btnAuto').classList.toggle('on', exp.auto); saveGame(); });
  $('btnBurst').addEventListener('click', tapBurst);
  $('btnNew').addEventListener('click', function () {
    if (loadGame() && !$('btnNew').dataset.sure) { $('btnNew').dataset.sure = 1; $('btnNew').textContent = 'Erase save & start new?'; return; }
    chooseStarter();
  });
  $('btnContinue').addEventListener('click', function () {
    S = loadGame(); if (!S) return;
    $('title').hidden = true; goCamp();
  });
  try { if (window.claude && window.claude.hot) window.claude.hot.snapshot(function () { return S; }); } catch (e) {}
  showTitle();
  requestAnimationFrame(frame);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
