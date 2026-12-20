// Full render: node tools/render.js <storyIdx> [port]
// Renders every frame in headless Chromium, pipes JPEGs into ffmpeg (H.264), then muxes the generated soundtrack.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const start = require('./server');
(async () => {
  const idx = Number(process.argv[2]); const port = Number(process.argv[3] || 8200 + idx);
  const root = path.resolve(__dirname, '..'); const outDir = path.join(root, 'out'), build = path.join(root, 'build');
  fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(build, { recursive: true });
  const srv = await start(port);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction('window.READY', { timeout: 60000 });
  const narr = path.join(build, 'narr', idx + '.json');
  if (fs.existsSync(narr)) { const plan = JSON.parse(fs.readFileSync(narr, 'utf8')); await p.evaluate(([i, w]) => { window.WARPS = { [i]: w }; }, [idx, plan.scenes]); }
  const meta = await p.evaluate((i) => window.loadStory(i), idx);
  const slug = String(idx + 1).padStart(2, '0') + '-' + meta.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const silent = path.join(build, slug + '-video.mp4');
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  const t0 = Date.now();
  for (let f = 0; f < meta.frames; f++) {
    const d = await p.evaluate((n) => window.renderFrame(n, 0.94), f);
    const buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`[${slug}] frame ${f}/${meta.frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  await b.close(); srv.close();
  const wav = path.join(build, slug + '.wav');
  execFileSync('python3', [path.join(__dirname, 'audio.py'), String(idx), wav], { stdio: 'inherit' });
  const final = path.join(outDir, slug + '.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final]);
  console.log(`[${slug}] DONE -> ${final} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
