// Compile season-2 dialogue scripts into timed engine scenes.
//   node tools/compile2.mjs lines            -> build/s2/lines.json  (every line that needs a voice)
//   node tools/compile2.mjs <idx|all>         -> build/s2/<idx>.json  (needs build/s2/voice/<idx>.json from tools/voice2.py)
import { STORIES2 } from '../engine/stories2.js';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'build', 's2');
fs.mkdirSync(OUT, { recursive: true });

const CRIT = ['chicken', 'duck', 'goose', 'parrot', 'cat', 'wolf'];
const HEAD = { char: 4.7, chicken: 1.6, duck: 1.25, goose: 2.7, parrot: 1.6, cat: 2.0, wolf: 3.0, shadow: 4.7 };
const SOUND_LEN = { bawk: 0.55, quack: 0.45, quacks: 1.3, meow: 0.8, honk: 0.7, hiss: 1.1, squawk: 0.6, whimper: 1.1, purr: 1.2 };
const key = (si, ci, bi) => `${si}-${ci}-${bi}`;

function linesList() {
  const out = [];
  STORIES2.forEach((S, si) => S.scenes.forEach((sc, ci) => sc.beats.forEach((b, bi) => {
    if (b.line || b.nar) {
      const who = b.nar ? (b.voiceAs || S.narrator) : b.who; const c = S.cast[who] || {};
      out.push({ key: key(si, ci, bi), story: si, text: b.line || b.nar, who, nar: !!b.nar, voice: b.voice || c.voice || 'af_heart', speed: (b.speed || 1) * (c.speed || 1), pitch: b.pitch ?? c.pitch ?? 0, filter: c.filter || null });
    }
  })));
  return out;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const len = (a) => Math.hypot(a[0], a[1]) || 1e-6;
const norm = (a) => mul(a, 1 / len(a));
const rot = (a, ang) => [a[0] * Math.cos(ang) - a[1] * Math.sin(ang), a[0] * Math.sin(ang) + a[1] * Math.cos(ang)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function compileStory(si, V) {
  const S = STORIES2[si];
  const outScenes = []; const clips = []; const sfx = []; const amb = [];
  let gstart = 0;
  S.scenes.forEach((sc, ci) => {
    // ---- pass 1: beat timing ----
    let t = sc.lead ?? 0.3; let prevEnd = t;
    const beats = sc.beats.map((b, bi) => {
      let L = 0, v = null;
      if (b.line || b.nar) { v = V[key(si, ci, bi)]; if (!v) throw new Error('missing voice ' + key(si, ci, bi)); L = v.dur; }
      else if (b.sound) L = b.len || SOUND_LEN[b.sound] || 0.6;
      else if (b.wait) L = b.wait;
      let s = t + (b.pre || 0); if (b.overlap) s = prevEnd - b.overlap;
      const e = s + L; prevEnd = e;
      const gap = b.gap ?? (b.wait ? 0 : b.nar ? 0.32 : b.sound ? 0.25 : 0.3);
      t = e + gap;
      return { ...b, _s: s, _e: e, _v: v, _i: bi };
    });
    const dur = +(t + (sc.tail ?? 0.35)).toFixed(3);
    const rt = (v) => { // resolve beat-relative time strings like 'b3', 'b3+0.5', 'b3.end-0.2'
      if (typeof v !== 'string') return v;
      const m = v.match(/^b(\d+)(\.end)?([+-][\d.]+)?$/); if (!m) throw new Error('bad time ' + v);
      const b = beats[+m[1]]; return (m[2] ? b._e : b._s) + (m[3] ? parseFloat(m[3]) : 0);
    };
    // ---- actors ----
    const A = {};
    for (const a0 of sc.actors || []) {
      const c = S.cast[a0.id] || {}; const kind = a0.kind || c.kind || 'char';
      const a = JSON.parse(JSON.stringify(a0)); a.kind = kind;
      a.anim = typeof a.anim === 'string' || a.anim == null ? [{ t: 0, a: a.anim || 'idle' }] : a.anim.map((e) => ({ ...e, t: rt(e.t) }));
      a.expr = typeof a.expr === 'string' || a.expr == null ? [{ t: 0, v: a.expr || (kind === 'char' ? 'smile' : null) }] : a.expr.map((e) => ({ ...e, t: rt(e.t) }));
      a.look = []; a.talk = [];
      a.move = (a.move || []).map((m) => ({ ...m, t0: rt(m.t0), t1: rt(m.t1) }));
      if (a.appear != null) a.appear = typeof a.appear === 'object' ? { ...a.appear, t0: rt(a.appear.t0) } : { t0: rt(a.appear), dur: 0.55 };
      if (a.vis) a.vis = a.vis.map(rt);
      a._base = a.anim[a.anim.length - 1].a;
      A[a.id] = a;
    }
    const posAt = (a, tt) => { let p = [a.pos[0], a.pos[1]]; for (const m of a.move) { if (tt <= m.t0) break; const k = easeIO(Math.min(1, (tt - m.t0) / Math.max(0.01, m.t1 - m.t0))); const np = [p[0] + (m.to[0] - p[0]) * k, p[1] + (m.to[1] - p[1]) * k]; if (tt < m.t1) return np; p = [m.to[0], m.to[1]]; } return p; };
    const headY = (a) => (a.y || 0) + (HEAD[a.kind] || 4.7) * (a.scale || (S.cast[a.id] || {}).look?.scale || 1);
    const side = sc.side || [0, 1];
    const sortAnim = (a) => a.anim.sort((x, y) => x.t - y.t);
    const doAct = (id, o, tt) => {
      const a = A[id]; if (!a) throw new Error('no actor ' + id + ' in scene ' + ci);
      if (o.move) { const from = posAt(a, tt); const d = o.dur || Math.max(0.8, len(sub(o.move, from)) / (o.speed || 4.2)); a.move.push({ t0: tt, t1: tt + d, to: o.move, ease: o.ease || 'io' }); a.move.sort((x, y) => x.t0 - y.t0); if (a.kind === 'char' || CRIT.includes(a.kind)) { a.anim.push({ t: tt, a: o.anim || (o.run ? 'run' : 'walk') }); a.anim.push({ t: tt + d, a: o.after || a._base }); if (o.after) a._base = o.after; } }
      else if (o.anim) { a.anim.push({ t: tt, a: o.anim }); a._base = o.anim; }
      if (o.expr) a.expr.push({ t: tt, v: o.expr });
      if (o.look !== undefined) a.look.push({ t: tt, v: o.look });
      if (o.hide) { a.off = a.off || []; a.off.push([tt, 999]); } if (o.show) { if (a.off && a.off.length && a.off[a.off.length - 1][1] > 900) a.off[a.off.length - 1][1] = tt; else a.vis = [tt, 999]; }
    };
    // ---- pass 2: beats ----
    const texts = []; const fx = []; const cams = []; const listenLock = {};
    let lastSpeaker = null, lastShotKind = null, altFlip = false;
    const shot = (spec, b) => {
      const sp = b.who && A[b.who] ? b.who : null; const s = b._s;
      const others = Object.values(A).filter((x) => x.id !== sp && (x.kind === 'char' || x.kind === 'shadow'));
      const toId = typeof b.to === 'string' && A[b.to] ? b.to : (lastSpeaker && lastSpeaker !== sp && A[lastSpeaker] ? lastSpeaker : null);
      if (spec === 'auto' || spec == null) {
        if (!sp) spec = 'hold';
        else if (sp === lastSpeaker && lastShotKind) spec = 'hold';
        else if (toId) { spec = altFlip ? `med:${sp}` : `close:${sp}`; altFlip = !altFlip; }
        else spec = `med:${sp}`;
      }
      if (spec === 'hold') return null;
      if (typeof spec === 'object') return { ...spec };
      const [kind, arg] = spec.split(':');
      if (kind === 'wide') { if (sc.wide) return { ...sc.wide }; const ids = Object.values(A).filter((x) => x.kind === 'char'); const c = ids.reduce((m, x) => add(m, mul(posAt(x, s), 1 / ids.length)), [0, 0]); const p = add(c, mul(side, 26)); return { p: [p[0], 10, p[1]], p2: [p[0], 9, p[1] - 3 * side[1]], l: [c[0], 3, c[1]], fov: 50 }; }
      if (kind === 'two') { const [x, y] = arg.split(','); const P1 = posAt(A[x], s), P2 = posAt(A[y], s); const M = mul(add(P1, P2), 0.5); let n = norm(rot(sub(P2, P1), Math.PI / 2)); if (dot(n, side) < 0) n = mul(n, -1); const d = Math.max(12, len(sub(P2, P1)) * 1.7 + 7); const p = add(M, mul(n, d)), p2 = add(M, mul(n, d * 0.9)); const h = Math.max(headY(A[x]), headY(A[y])); return { p: [p[0], h + 0.6, p[1]], p2: [p2[0], h + 0.4, p2[1]], l: [M[0], h - 1.2, M[1]], fov: 46 }; }
      if (kind === 'close' || kind === 'med' || kind === 'low') {
        const a = A[arg]; const P = posAt(a, s); const tgt = typeof b.to === 'string' && A[b.to] && b.who === arg ? posAt(A[b.to], s) : (toId && A[toId] ? posAt(A[toId], s) : null);
        let u = tgt ? norm(sub(tgt, P)) : norm(side); if (dot(u, side) < -0.2 && !tgt) u = norm(side);
        // swing toward the camera side by 25-35 degrees so we see the face, not the profile
        const ang = 0.5; let u1 = rot(u, ang), u2 = rot(u, -ang); u = dot(u1, side) > dot(u2, side) ? u1 : u2;
        for (let k = 0; k < 12 && dot(u, side) < 0.45; k++) u = norm(add(u, mul(side, 0.35)));
        const hy = headY(a); const crit = CRIT.includes(a.kind);
        const d = kind === 'close' ? (crit ? 4.2 : 7.2) : kind === 'low' ? 6 : (crit ? 7 : 12.5);
        const p = add(P, mul(u, d)), p2 = add(P, mul(u, d * 0.9));
        const ly = kind === 'close' ? hy - 0.35 : kind === 'low' ? hy + 0.4 : hy - 1.6;
        const py = kind === 'low' ? Math.max(0.8, hy - 2.4) : kind === 'close' ? hy + 0.2 : hy - 0.3;
        return { p: [p[0], py, p[1]], p2: [p2[0], py, p2[1]], l: [P[0], ly, P[1]], fov: kind === 'close' ? 38 : 44 };
      }
      if (kind === 'ots') {
        const [fg, bgId] = arg.split('>'); const F = posAt(A[fg], s), Bp = posAt(A[bgId], s);
        const v = norm(sub(F, Bp)); let n = rot(v, Math.PI / 2); if (dot(n, side) < 0) n = mul(n, -1);
        const p = add(add(F, mul(v, 8)), mul(n, 5.2)); const p2 = add(add(F, mul(v, 7.4)), mul(n, 5.0)); const hb = headY(A[bgId]), hf = headY(A[fg]); const L = add(Bp, mul(n, -0.7));
        return { p: [p[0], hf + 0.15, p[1]], p2: [p2[0], hf + 0.1, p2[1]], l: [L[0], hb - 0.6, L[1]], fov: 42 };
      }
      if (kind === 'track') { const a = A[arg]; return { follow: arg, followOff: [0, headY(a) - 1.5, 0], followTrack: true, p: sc.trackP || [0, 6, 16], l: [0, 3, 0], fov: 46 }; }
      throw new Error('bad cam ' + spec);
    };
    for (const b of beats) {
      const s = b._s, e = b._e;
      // actions
      for (const [id, o] of Object.entries(b.act || {})) { doAct(id, o, s + (o.dt || 0)); if (o.look !== undefined) listenLock[id] = s; }
      for (const o of b.acts || []) { doAct(o.id, o, s + (o.dt || 0)); if (o.look !== undefined) listenLock[o.id] = s; }
      for (const f of b.fx || []) fx.push(shiftFx(f, s + (f.dt || 0)));
      for (const x of b.sfx || []) sfx.push({ t: gstart + s + (x.dt || 0), n: x.n, g: x.g ?? 1 });
      const c = S.cast[b.who] || {};
      if (b.line) {
        const a = A[b.who];
        if (a) {
          if (a.kind === 'char') { a.anim.push({ t: s, a: b.anim || 'talk' }); a.anim.push({ t: e, a: b.after || a._base }); if (b.after) a._base = b.after; }
          if (b.expr) a.expr.push({ t: s, v: b.expr });
          const lookT = b.to ?? (lastSpeaker && lastSpeaker !== b.who ? lastSpeaker : undefined);
          if (lookT !== undefined) a.look.push({ t: Math.max(0, s - 0.15), v: lookT });
          a.talk.push({ t0: s, t1: e, env: b._v.env });
          for (const o of Object.values(A)) if (o.id !== b.who && (o.kind === 'char' || o.kind === 'shadow' || o.listen) && o.listen !== false && !(listenLock[o.id] >= 0 && listenLock[o.id] >= s - 0.01 && b.keepLooks)) { if (b.act && b.act[o.id] && b.act[o.id].look !== undefined) continue; if ((b.acts || []).some((q) => q.id === o.id && q.look !== undefined)) continue; o.look.push({ t: s + 0.12 + (o.id.length % 3) * 0.08, v: b.who }); }
        }
        texts.push({ s: 'sub', who: b.label || c.name || b.who.toUpperCase(), c: b.color || c.color || '#ffd84a', t0: s, t1: e, words: b._v.words.map((w) => ({ w: w.w, t0: s + w.t0, t1: s + w.t1 })) });
        clips.push({ t: +(gstart + s).toFixed(3), key: key(si, ci, b._i), who: b.who, g: b.vol ?? 1 });
        lastSpeaker = b.who;
      } else if (b.nar) {
        texts.push({ s: 'nar', t0: s, t1: e, y: b.y, words: b._v.words.map((w) => ({ w: w.w, t0: s + w.t0, t1: s + w.t1 })) });
        clips.push({ t: +(gstart + s).toFixed(3), key: key(si, ci, b._i), who: 'NARRATOR', g: b.vol ?? 1, nar: true });
      } else if (b.sound) {
        const a = A[b.who];
        if (a) { const n = Math.round((e - s) * 30); a.talk.push({ t0: s, t1: e, env: Array.from({ length: n }, (_, i) => String(Math.round(2.5 * Math.sin(Math.PI * i / n)))).join('') }); }
        if (b.text) { const ws = b.text.split(' '); texts.push({ s: 'sub', who: c.name || b.who.toUpperCase(), c: c.color || '#ffd84a', t0: s, t1: e + 0.3, words: ws.map((w, i) => ({ w: w.replace(/\*/g, ''), t0: s + i * 0.15, t1: s + i * 0.15 + 0.3 })) }); }
        sfx.push({ t: gstart + s, n: b.sound, g: b.g ?? 1, who: b.who });
      }
      // camera
      const sh = shot(b.cam, b);
      if (sh) { sh.t0 = Math.max(cams.length ? cams[cams.length - 1].t0 + 0.4 : 0, s - 0.12); if (!cams.length) sh.t0 = 0; if (b.blend) sh.blend = b.blend; cams.push(sh); lastShotKind = typeof b.cam === 'string' ? b.cam : 'custom'; }
      else if (!cams.length) { const w = shot('wide', b); w.t0 = 0; cams.push(w); }
    }
    for (const a of Object.values(A)) { sortAnim(a); a.expr.sort((x, y) => x.t - y.t); a.look.sort((x, y) => x.t - y.t); if (!a.look.length) delete a.look; else if (a.face == null) a.face = a.look[0].v; delete a._base; if (a.expr.length === 1 && a.expr[0].v == null) delete a.expr; }
    const scene = { dur, env: sc.env, actors: Object.values(A), fx: [...(sc.fx || []).map((f) => resolveFx(f, rt)), ...fx], cams, text: texts, trans: sc.trans, transDur: sc.transDur, crowd: sc.crowd, lowcrowd: sc.lowcrowd, freeze: sc.freeze ? { ...sc.freeze, t0: rt(sc.freeze.t0), t1: rt(sc.freeze.t1) } : undefined };
    if (scene.crowd && scene.crowd.animT) scene.crowd = { ...scene.crowd, animT: scene.crowd.animT.map((e) => ({ ...e, t: rt(e.t) })) };
    if (scene.crowd && scene.crowd.exprT) scene.crowd = { ...scene.crowd, exprT: scene.crowd.exprT.map((e) => ({ ...e, t: rt(e.t) })) };
    if (scene.lowcrowd && Array.isArray(scene.lowcrowd.cheer)) scene.lowcrowd = { ...scene.lowcrowd, cheer: scene.lowcrowd.cheer.map((e) => ({ ...e, t: rt(e.t) })) };
    amb.push({ t0: gstart, t1: gstart + dur, env: sc.env, amb: sc.amb, music: sc.music });
    outScenes.push(scene);
    gstart += dur;
  });
  const cast = {}; for (const [id, c] of Object.entries(S.cast)) cast[id] = { kind: c.kind, look: c.look, color: c.color, name: c.name };
  return { id: S.id, title: S.title, seed: S.seed, cast, scenes: outScenes, audio: { clips, sfx, amb, music: S.music || {} }, total: +gstart.toFixed(3) };
}

const TIME_KEYS = ['t0', 't1', 'crack', 'hatch', 'c0', 'c1', 'glitchAt'];
function shiftFx(f, s) { const o = JSON.parse(JSON.stringify(f)); delete o.dt; o.t0 = s; if (f.dur != null && f.type !== 'flash' && f.type !== 'shockwave') o.t1 = s + f.dur; for (const k of ['crack', 'hatch']) if (typeof f[k] === 'number') o[k] = s + f[k]; if (o.move) { o.move.t0 = s + (f.move.t0 || 0); o.move.t1 = s + f.move.t1; } if (o.ts) o.ts = o.ts.map((x) => s + x); return o; }
function resolveFx(f, rt) { const o = JSON.parse(JSON.stringify(f)); for (const k of TIME_KEYS) if (o[k] != null) o[k] = rt(o[k]); if (o.move) { o.move.t0 = rt(o.move.t0); o.move.t1 = rt(o.move.t1); } if (o.ts) o.ts = o.ts.map(rt); return o; }

const arg = process.argv[2];
if (arg === 'lines') { const L = linesList(); fs.writeFileSync(path.join(OUT, 'lines.json'), JSON.stringify(L, null, 1)); console.log('lines', L.length); }
else {
  const idxs = arg === 'all' ? STORIES2.map((_, i) => i) : [Number(arg)];
  for (const i of idxs) {
    const V = JSON.parse(fs.readFileSync(path.join(OUT, 'voice', `${i}.json`), 'utf8'));
    const C = compileStory(i, V);
    fs.writeFileSync(path.join(OUT, `${i}.json`), JSON.stringify(C));
    console.log(`[${i}] ${C.title}: ${C.total.toFixed(1)}s  scenes=${C.scenes.length} lines=${C.audio.clips.length} ` + C.scenes.map((s) => s.dur.toFixed(1)).join('+'));
  }
}
