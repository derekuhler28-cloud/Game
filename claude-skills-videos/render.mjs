// Renders build/timeline-N.json + build/audio-N.wav into out/claude-skill-tip-N.mp4 (1080x1920, 30fps).
// Usage: node render.mjs [ids...] [--stills t1,t2,...] [--jobs N]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const stills = opt('--stills', null)?.split(',').map(Number);
const jobs = Number(opt('--jobs', 3));
const ids = args.length ? args.map(a => /^\d+$/.test(a) ? Number(a) : a) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const root = path.resolve('.');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;
fs.mkdirSync('out/long', { recursive: true }); fs.mkdirSync('out/stills', { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function renderOne(id) {
  const data = JSON.parse(fs.readFileSync(`build/timeline-${id}.json`, 'utf8'));
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error(`[${id}] page error:`, e.message));
  page.on('console', m => m.type() === 'error' && console.error(`[${id}]`, m.text()));
  await page.goto(`http://localhost:${port}/scene.html`);
  await page.waitForFunction(() => window.sceneReady === true);
  await page.evaluate(d => window.setup(d), data);
  if (stills) {
    for (const t of stills) {
      await page.evaluate(t => window.renderAt(t), t);
      await page.screenshot({ path: `out/stills/tip${id}-t${t}.jpg`, type: 'jpeg', quality: 85 });
    }
    await page.close(); return;
  }
  const frames = Math.round(data.duration * data.fps);
  const out = typeof id === 'string' ? `out/long/${id}.mp4` : `out/claude-skill-tip-${String(id).padStart(2, '0')}.mp4`;
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(data.fps), '-c:v', 'mjpeg', '-i', '-',
    '-i', `build/audio-${id}.wav`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    // Warm-up: step through the previous frame so time-smoothed state is consistent.
    await page.evaluate(t => window.renderAt(t), f / data.fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 90 === 0) console.log(`[${id}] frame ${f}/${frames} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  console.log(`[${id}] done -> ${out} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  await page.close();
}

const queue = [...ids];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => { while (queue.length) await renderOne(queue.shift()); }));
await browser.close(); server.close();
