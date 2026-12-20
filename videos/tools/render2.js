// Full render of a season-2 story: node tools/render2.js <storyIdx> [port]
// Needs build/s2/<idx>.json (compile2.mjs) and build/s2/<idx>.wav (audio2.py). Writes out/season2/NN-title.mp4
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const start = require('./server');
(async () => {
  const idx = Number(process.argv[2]); const port = Number(process.argv[3] || 8400 + idx);
  const root = path.resolve(__dirname, '..'); const outDir = path.join(root, 'out', 'season2'), build = path.join(root, 'build', 's2');
  fs.mkdirSync(outDir, { recursive: true });
  const story = JSON.parse(fs.readFileSync(path.join(build, `${idx}.json`), 'utf8'));
  const wav = path.join(build, `${idx}.wav`);
  if (!fs.existsSync(wav)) execFileSync('python3', ['-W', 'ignore', path.join(__dirname, 'audio2.py'), String(idx)], { stdio: 'inherit' });
  const srv = await start(port);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction('window.READY', { timeout: 60000 });
  await p.evaluate((s) => { window.STORY_JSON = s; }, story);
  const meta = await p.evaluate(() => window.loadStory(0));
  const frames = Math.ceil(story.total * 30);
  const slug = String(idx + 1).padStart(2, '0') + '-' + story.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const silent = path.join(build, slug + '-video.mp4');
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    const d = await p.evaluate((n) => window.renderFrame(n, 0.94), f);
    const buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`[${slug}] frame ${f}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  await b.close(); srv.close();
  const final = path.join(outDir, slug + '.mp4');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final]);
  console.log(`[${slug}] DONE -> ${final} in ${((Date.now() - t0) / 1000).toFixed(0)}s (${meta.title})`);
})();
