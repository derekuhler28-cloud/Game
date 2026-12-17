// Usage: node render.js <dayDir> <out.mp4> [--stills t1,t2,...] [--from s --to e]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      fs.readFile(p, (e, d) => { if (e) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); rsp.end(d); });
    }).listen(0, () => res(srv));
  });
}
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const day = process.argv[2], out = process.argv[3];
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e));
  page.on('console', m => { if (!m.text().includes('GL Driver')) console.error('console:', m.type(), m.text()); }); page.on('response', r => { if (r.status() >= 400) console.error('HTTP', r.status(), r.url()); });
  await page.goto(`http://localhost:${srv.address().port}/${day}/index.html?render`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: Number(process.env.READY_TIMEOUT || 300000) });
  const stills = arg('--stills');
  if (stills) {
    for (const t of stills.split(',').map(Number)) {
      const t0 = Date.now();
      await page.evaluate(t => renderAt(t), t);
      await page.screenshot({ path: path.join(out, `t${t}.png`) });
      console.log('still', t, Date.now() - t0, 'ms');
    }
    await browser.close(); srv.close(); return;
  }
  const fps = 30, dur = await page.evaluate(() => DURATION);
  const from = Math.round(Number(arg('--from', 0)) * fps), to = Math.round(Number(arg('--to', dur)) * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'fast', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const t0 = Date.now();
  for (let i = from; i < to; i++) {
    await page.evaluate(t => renderAt(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - from) % 60 === 0) console.log(`frame ${i - from}/${to - from}  ${((Date.now() - t0) / (i - from + 1)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close(); srv.close();
  console.log('done', out);
})();
