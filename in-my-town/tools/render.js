#!/usr/bin/env node
// Drive the engine in headless Chrome.
//   node tools/render.js <slug> --report            shot list + sound cues -> out/cues.json, out/shots.json
//   node tools/render.js <slug> --stills 1.5,20      still frames -> out/stills/   (--stills shots = middle of every shot)
//   node tools/render.js <slug> --check [--step 1]   collision check on every frame -> out/collisions.json
//   node tools/render.js <slug> --visible            is the main character on screen in every frame -> out/visibility.json
//   node tools/render.js <slug> --video [--workers 2] [--from s --to s]  frames -> out/video.mp4 (no audio)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const slug = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const VDIR = path.join(ROOT, 'videos', slug), OUT = path.join(VDIR, 'out');
const FPS = 30;

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
  return new Promise(res => {
    const srv = http.createServer((q, s) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(ROOT)) { s.writeHead(403); return s.end(); }
      fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); s.end(d); });
    }).listen(0, () => res(srv));
  });
}

async function openPage(port, extra = '') {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('[page]', t); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:${port}/engine/index.html?video=${slug}${extra}`);
  await page.waitForFunction('window.ready || window.bootError', null, { timeout: 120000 });
  const err = await page.evaluate('window.bootError');
  if (err) { console.error(err); process.exit(1); }
  return { browser, page };
}

const b64 = s => Buffer.from(s.slice(s.indexOf(',') + 1), 'base64');

async function main() {
  const srv = await serve(); const port = srv.address().port;
  fs.mkdirSync(OUT, { recursive: true });
  if (opt('report')) {
    const { browser, page } = await openPage(port);
    const rep = await page.evaluate('IMT.report()');
    const cues = await page.evaluate('IMT.cues()');
    fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(rep, null, 1));
    fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(cues, null, 1));
    for (const s of rep) console.log(`${String(s.i).padStart(2)} ${s.t0.toFixed(2).padStart(6)}s  ${s.dur.toFixed(2)}s ${s.dur < 2.4 || s.dur > 6.5 ? '  <-- length' : ''}  ${s.name}`);
    console.log('duration', cues.duration.toFixed(2), 'sfx', cues.sfx.length);
    await browser.close();
  }
  if (opt('stills')) {
    const { browser, page } = await openPage(port, opt('nocap') ? '&nocap=1' : '');
    const sd = path.join(OUT, 'stills'); fs.mkdirSync(sd, { recursive: true });
    let times = String(opt('stills'));
    if (times === 'shots' || times === 'true') { const rep = await page.evaluate('IMT.report()'); times = rep.map(s => (s.t0 + s.dur * .55).toFixed(2)).join(','); }
    for (const t of times.split(',').map(Number)) {
      const d = await page.evaluate(([t]) => IMT.frame(t, 'image/jpeg', .9), [t]);
      const f = path.join(sd, `t${t.toFixed(2).padStart(6, '0')}.jpg`); fs.writeFileSync(f, b64(d)); console.log(f);
    }
    await browser.close();
  }
  if (opt('check')) {
    const { browser, page } = await openPage(port);
    const dur = await page.evaluate('IMT.duration');
    const step = +opt('step', 1);
    const hits = [];
    const n = Math.ceil(dur * FPS);
    for (let f = 0; f < n; f += step) {
      const t = f / FPS;
      const h = await page.evaluate(([t]) => IMT.collisions(t), [t]);
      for (const x of h) hits.push({ f, t: +t.toFixed(3), ...x });
    }
    fs.writeFileSync(path.join(OUT, 'collisions.json'), JSON.stringify(hits, null, 1));
    // summarise by pair
    const by = new Map();
    for (const h of hits) { const k = h.a + ' x ' + h.b; const e = by.get(k) || { n: 0, depth: 0, t0: h.t, t1: h.t }; e.n++; e.depth = Math.max(e.depth, h.depth); e.t1 = h.t; by.set(k, e); }
    console.log(`collision check: ${n} frames, ${hits.length} hits`);
    for (const [k, e] of by) console.log(`  ${k}: ${e.n} frames, max ${e.depth}m, ${e.t0}s-${e.t1}s`);
    await browser.close();
  }
  if (opt('visible')) {
    // the main character must be on screen in every shot: sample every 3rd frame, report gaps over 0.3 s
    const { browser, page } = await openPage(port);
    const dur = await page.evaluate('IMT.duration');
    const rep = await page.evaluate('IMT.report()');
    const bad = [];
    const vf = Math.round(+opt('from', 0) * FPS), vt = Math.ceil(Math.min(+opt('to', dur), dur) * FPS);
    for (let f = vf; f < vt; f += 3) {
      const t = f / FPS; const r = await page.evaluate(([t]) => IMT.visibility(t), [t]);
      if (!r.ok) bad.push({ t: +t.toFixed(2), why: r.why });
    }
    const runs = [];
    for (const b of bad) { const l = runs[runs.length - 1]; if (l && b.t - l.t1 < .15 && l.why === b.why) l.t1 = b.t; else runs.push({ t0: b.t, t1: b.t, why: b.why }); }
    const long = runs.filter(r => r.t1 - r.t0 >= .3);
    for (const r of long) { const s = rep.filter(s => s.t0 <= r.t0).pop(); console.log(`  ${r.t0.toFixed(2)}-${r.t1.toFixed(2)}s  ${r.why}  (shot ${s.i} "${s.name}")`); }
    console.log(`visibility check: ${long.length} gaps`);
    fs.writeFileSync(path.join(OUT, 'visibility.json'), JSON.stringify(long, null, 1));
    await browser.close();
  }
  if (opt('video')) await renderVideo(port);
  srv.close();
}

async function renderVideo(port) {
  const probe = await openPage(port);
  const dur = await probe.page.evaluate('IMT.duration');
  await probe.browser.close();
  const from = +opt('from', 0), to = Math.min(+opt('to', dur), dur);
  const f0 = Math.round(from * FPS), f1 = Math.ceil(to * FPS);
  const workers = +opt('workers', 2);
  const per = Math.ceil((f1 - f0) / workers);
  const parts = [];
  const t0 = Date.now();
  let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const a = f0 + w * per, b = Math.min(f1, a + per);
    if (a >= b) return;
    const file = path.join(OUT, `part${w}.mp4`); parts[w] = file;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const { browser, page } = await openPage(port);
    for (let f = a; f < b; f++) {
      const d = await page.evaluate(([t]) => IMT.frame(t, 'image/jpeg', .95), [f / FPS]);
      if (!ff.stdin.write(b64(d))) await new Promise(r => ff.stdin.once('drain', r));
      done++;
      if (done % 150 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${f1 - f0} frames, ${(el / done).toFixed(2)}s/frame, eta ${((f1 - f0 - done) * el / done / 60).toFixed(1)} min`); }
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    await browser.close();
  }));
  const list = path.join(OUT, 'parts.txt');
  fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  const outFile = path.join(OUT, opt('name', 'video') + '.mp4');
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outFile], { stdio: 'inherit' }).on('close', r));
  parts.filter(Boolean).forEach(p => fs.unlinkSync(p)); fs.unlinkSync(list);
  console.log('wrote', outFile, ((Date.now() - t0) / 60000).toFixed(1), 'min');
}

main().catch(e => { console.error(e); process.exit(1); });
