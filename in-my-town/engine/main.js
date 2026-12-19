// Page entry: loads a video's data and scene, exposes window.IMT for the renderer.
import * as core from './core.js';
import * as people from './people.js';
import { Stage } from './stage.js';
import { Story } from './story.js';
import { Captions } from './captions.js';
import * as world from './world.js';
import * as fxm from './fx.js';
import * as animals from './animals.js';
import * as kit from './kit.js';
import * as v2kit from './v2kit.js';

const q = new URLSearchParams(location.search);
const slug = q.get('video');
const base = `../videos/${slug}/`;
const j = u => fetch(u).then(r => { if (!r.ok) throw new Error('missing ' + u); return r.json(); });

async function boot() {
  await document.fonts.load('92px "Luckiest Guy"');
  await world.loadFont();
  const [story, words, env] = await Promise.all([j(base + 'story.json'), j(base + 'out/words.json'), j(base + 'out/env.json')]);
  core.STYLE.v2 = story.style === 'v2';
  const stage = new Stage(document.getElementById('gl'));
  const S = new Story(stage, { story, words, env });
  const mod = await import(base + 'scene.js?v=' + Date.now());
  const lib = { ...core, ...people, ...world, ...fxm, ...animals, ...kit, ...v2kit, S };
  mod.default(S, lib);
  S.finalize();
  const out = document.getElementById('out'); const g = out.getContext('2d');
  const cap = new Captions(out, words.words, { accent: story.accent || '#ffe14a' });
  const draw = (T, captions = true) => {
    S.seek(T);
    fxm.tickFx(T);
    stage.render();
    g.drawImage(stage.renderer.domElement, 0, 0);
    if (captions && !q.get('nocap')) cap.draw(T);
  };
  window.IMT = {
    duration: S.duration,
    report: () => S.report(),
    cues: () => ({ duration: S.duration, sfx: S.cues, music: S.musicSecs, palette: story.music || null }),
    frame: (T, type = 'image/jpeg', qual = .93) => { draw(T); return out.toDataURL(type, qual); },
    collisions: (T) => S.collisions(T),
    visibility: (T) => S.visibility(T),
    chunks: () => cap.chunks.map(c => ({ t0: c.t0, text: c.words.map(w => w.w).join(' ') })),
  };
  window.ready = true;
}
boot().catch(e => { console.error('BOOT ERROR', e.stack || e); window.bootError = String(e.stack || e); });
