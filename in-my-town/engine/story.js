// The director: turns a video's scene script into shots timed to the voice.
//
// A scene script (videos/<slug>/scene.js) exports default function(S, lib) and calls:
//   S.shot('words the shot starts on', k => { ...build...; return (t, k) => { ...animate... } }, {lead})
//   S.sfx('crack', 'words it lands on', {at: +0.2, gain: 1})
//   S.music([{at: 0, mood: 'warm'}, {at: 'words', mood: 'epic'}])
// Times inside a shot are local seconds; k.at('words') gives the local time those words are said.
import { THREE, clamp, lerp, ease, noise1, FPS, collider } from './core.js';
import { Person, setLipSource, resetIds } from './people.js';
import { checkScene } from './collide.js';
import { resetAnimalIds } from './animals.js';
import { backdrop, roomAir } from './kit.js';

const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');

export class Story {
  constructor(stage, data) {
    this.stage = stage;
    this.data = data;            // {story, words, env}
    this.words = data.words.words;
    this.duration = data.words.duration + (data.story.tail ?? .35);
    this.shots = []; this.cues = []; this.musicSecs = []; this.castSpecs = {};
    this.cursor = 0;
    this.cur = null;
    const env = data.env;
    setLipSource((spk, T) => { const a = env.speakers[spk]; if (!a) return 0; const f = T * env.fps; const i = Math.floor(f); const x = a[i] || 0, y = a[i + 1] || 0; return lerp(x, y, f - i); });
  }

  find(phrase, from = 0) {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    const W = this.words;
    for (let i = from; i <= W.length - toks.length; i++) {
      let ok = true;
      for (let j = 0; j < toks.length; j++) if (norm(W[i + j].w) !== toks[j]) { ok = false; break; }
      if (ok) return i;
    }
    return -1;
  }
  // time (global) a phrase starts; searches forward from the cursor
  timeOf(phrase, from = this.cursor, end = false) {
    if (typeof phrase === 'number') return phrase;
    const i = this.find(phrase, from);
    if (i < 0) throw new Error(`phrase not found after word ${from}: "${phrase}"`);
    if (end) { const n = phrase.split(/\s+/).filter(Boolean).length; return this.words[i + n - 1].t1; }
    return this.words[i].t0;
  }

  cast(name, spec) { this.castSpecs[name] = { name, ...spec }; return this.castSpecs[name]; }

  shot(anchor, build, o = {}) {
    let t0 = 0, wi = 0;
    if (this.shots.length) {
      wi = this.find(anchor, this.cursor);
      if (wi < 0) throw new Error(`shot anchor not found: "${anchor}"`);
      t0 = this.words[wi].t0 - (o.lead ?? .12) + (o.at || 0);
      this.cursor = wi + 1;
    }
    this.shots.push({ anchor, t0, build, o, wi, name: o.name || anchor });
    return this;
  }

  sfx(name, anchor, o = {}) {
    // sfx anchors search from the start so they can be listed anywhere
    let t;
    if (typeof anchor === 'number') t = anchor;
    else { const i = this.find(anchor, o.from ? this.find(o.from) : 0); if (i < 0) throw new Error(`sfx anchor not found: "${anchor}"`); t = o.end ? this.words[i + anchor.split(/\s+/).length - 1].t1 : this.words[i].t0; }
    this.cues.push({ name, t: +(t + (o.at || 0)).toFixed(3), gain: o.gain ?? 1, ...(o.opts || {}) });
  }

  music(secs) {
    this.musicSecs = secs.map(s => ({ ...s, t: typeof s.at === 'number' ? s.at : this.timeOf(s.at, 0) + (s.off || 0) }));
  }

  finalize() {
    for (let i = 0; i < this.shots.length; i++) this.shots[i].t1 = i + 1 < this.shots.length ? this.shots[i + 1].t0 : this.duration;
  }

  report() {
    return this.shots.map((s, i) => ({ i, name: s.name, t0: +s.t0.toFixed(2), dur: +(s.t1 - s.t0).toFixed(2) }));
  }

  shotAt(T) {
    let k = 0;
    for (let i = 0; i < this.shots.length; i++) if (T >= this.shots[i].t0) k = i;
    return k;
  }

  // set the world to global time T
  seek(T) {
    const idx = this.shotAt(T);
    const sh = this.shots[idx];
    if (!this.cur || this.cur.idx !== idx) {
      this.stage.clear();
      resetIds(); resetAnimalIds();
      const k = new ShotCtx(this, sh, idx);
      this.cur = { idx, k, update: null };
      this.cur.update = sh.build(k) || (() => {});
      k.ready();
    }
    const k = this.cur.k;
    k.T = T; k.t = T - sh.t0;
    this.cur.update(k.t, k);
    k.applyCamera(k.t);
    for (const f of k.tickers) f(k.t, k);
    return k;
  }

  collisions(T) {
    const k = this.seek(T);
    return checkScene(this.stage.world, k.allows);
  }

  // Is the main character (the narrator) on screen at time T? Checks the head and the chest against the frame
  // (with a margin) and casts a ray from the camera to see if anything solid is in front of them.
  visibility(T) {
    const k = this.seek(T);
    const main = this.data.story.narrator, cam = this.stage.camera;
    cam.updateMatrixWorld(true); this.stage.world.updateMatrixWorld(true);
    const mine = k.people.filter(p => p.speaker === main && p.root.visible !== false);
    if (!mine.length) return { ok: false, why: 'not in shot' };
    const solids = []; const walk = (o, on) => { on = on && o.visible !== false; if (!on) return; if (o.isMesh && !o.userData.fx && o.material && !(o.material.opacity < .9) && !o.material.transparent) solids.push(o); for (const c of o.children) walk(c, on); }; walk(this.stage.world, true);
    const rc = new THREE.Raycaster(), v = new THREE.Vector3(), best = { ok: false, why: 'off screen' };
    for (const p of mine) {
      let vis = true; for (let o = p.root; o; o = o.parent) if (o.visible === false) vis = false;
      if (!vis) continue;
      const own = new Set(); p.root.traverse(m => own.add(m));
      for (const [part, dy] of [['head', .5], ['torso', .5]]) {
        const l = p.limbs[part]; if (!l) continue;
        const bb = new THREE.Box3().setFromObject(l.p); bb.getCenter(v);
        const c = v.clone().project(cam);
        if (c.z > 1 || Math.abs(c.x) > .92 || Math.abs(c.y) > .95) continue;
        const sz = bb.getSize(new THREE.Vector3()).y / Math.max(.01, v.distanceTo(cam.position)) / Math.tan(cam.fov * Math.PI / 360) * 960;
        rc.set(cam.position, v.clone().sub(cam.position).normalize());
        const d = v.distanceTo(cam.position);
        const hit = rc.intersectObjects(solids, false).find(h => h.distance < d - .05 && !own.has(h.object));
        if (hit) { best.why = 'hidden by ' + (hit.object.userData.col || hit.object.name || 'something'); continue; }
        if (sz < 22) { best.why = 'tiny'; continue; }
        return { ok: true, part, px: Math.round(sz) };
      }
    }
    return best;
  }
}

class ShotCtx {
  constructor(story, sh, idx) {
    this.story = story; this.sh = sh; this.idx = idx;
    this.stage = story.stage; this.world = new THREE.Group(); this.stage.world.add(this.world);
    this.dur = sh.t1 - sh.t0; this.t0 = sh.t0;
    this.allows = [];
    this.camKeys = null; this.camFn = null; this.shakes = []; this.fov = 50;
    this.people = [];
    this.tickers = [];
    this.handheld = sh.o.handheld ?? .6;
    this.stage.setPalette(story.palette || {});
    this.stage.shadowAt(0, 0, 0, 14);
  }
  // every shot gets a background and some air: houses/trees/haze/particles outside, dust inside
  ready() {
    if (this.__outdoor && !this.__room) backdrop(this, this.backdropStyle || 'town', this.backdropOpts || {});
    else if (this.__room) roomAir(this, { w: this.__room.w * .8, d: this.__room.d * .8 });
  }
  tick(fn) { this.tickers.push(fn); }
  palette(p) { this.stage.setPalette({ ...(this.story.palette || {}), ...p }); }
  shadow(x, y, z, size) { this.stage.shadowAt(x, y, z, size); }
  add(obj, o = {}) { (o.parent || this.world).add(obj); if (o.col) obj.traverse(m => { if (m.isMesh && !m.userData.fx && !m.userData.nocol) collider(m, o.col, o.dyn); }); return obj; }
  // a person from the cast (by name) or a spec
  person(spec, o = {}) {
    if (typeof spec === 'string') spec = this.story.castSpecs[spec];
    if (o.as) spec = { ...spec, ...o.as };
    const p = new Person(spec, { parent: o.parent || this.world, x: o.x ?? 0, z: o.z ?? 0, face: o.face ?? 0 });
    if (o.y != null) p.baseY = o.y;
    if (o.floor != null) p.floor = o.floor;
    this.people.push(p);
    return p;
  }
  allow(a, b) { this.allows.push([a, b]); }
  light(l) { return this.stage.addLight(l); }
  // local time when a phrase is said (searching from the start of this shot)
  at(phrase, end = false) {
    const st = this.story;
    const i = st.find(phrase, Math.max(0, this.sh.wi - 2));
    if (i < 0) throw new Error(`k.at phrase not found: "${phrase}" (shot "${this.sh.name}")`);
    if (end) { const n = phrase.split(/\s+/).filter(Boolean).length; return st.words[i + n - 1].t1 - this.t0; }
    return st.words[i].t0 - this.t0;
  }
  // camera: list of keys [{t (0..1 of shot, or seconds with abs:true), pos:[x,y,z], look:[x,y,z], fov}], eased between
  cam(keys, o = {}) { this.camKeys = keys.map(k => ({ fov: this.fov, ...k })); this.camEase = o.ease || ease.inOut; this.camAbs = !!o.abs; }
  camFunc(fn) { this.camFn = fn; }
  shake(t, dur, amp = .15) { this.shakes.push({ t, dur, amp }); }
  applyCamera(t) {
    const c = this.stage.camera;
    let pos, look, fov = this.fov;
    if (this.camFn) ({ pos, look, fov = this.fov } = this.camFn(t, this));
    else if (this.camKeys) {
      const K = this.camKeys;
      const u = this.camAbs ? t : t / this.dur;
      let i = 0; while (i < K.length - 1 && u > (K[i + 1].t ?? 1)) i++;
      const a = K[i], b = K[Math.min(i + 1, K.length - 1)];
      const ta = a.t ?? 0, tb = b.t ?? 1;
      const e = (a.ease || this.camEase)(tb > ta ? (u - ta) / (tb - ta) : 1);
      pos = a.pos.map((v, j) => lerp(v, b.pos[j], e)); look = a.look.map((v, j) => lerp(v, b.look[j], e)); fov = lerp(a.fov, b.fov, e);
    } else { pos = [0, 2, 8]; look = [0, 1, 0]; }
    // gentle handheld drift keeps every shot alive
    const hh = this.handheld * .02, T = this.T;
    let sx = noise1(T * .7, 1) * hh, sy = noise1(T * .6, 2) * hh;
    for (const s of this.shakes) {
      if (t >= s.t && t < s.t + s.dur) { const f = 1 - (t - s.t) / s.dur; sx += noise1(T * 40, 5) * s.amp * f; sy += noise1(T * 43, 7) * s.amp * f; }
    }
    c.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    c.lookAt(look[0] + sx * .5, look[1] + sy * .5, look[2]);
    c.fov = fov; c.updateProjectionMatrix();
  }
}
