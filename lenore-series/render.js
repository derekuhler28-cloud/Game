// Usage: node render.js <dayDir> [outFile] [--stills t1,t2,...]
const { chromium } = require('playwright');
const path = require('path');
const { spawn } = require('child_process');
(async () => {
  const dir = path.resolve(process.argv[2] || 'day01');
  const out = process.argv[3] || path.join(dir, 'video_silent.mp4');
  const si = process.argv.indexOf('--stills');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e));
  await page.goto('file://' + path.join(dir, 'index.html') + '?render');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => renderAt(0));
  await page.waitForTimeout(500);
  if (si > 0) {
    for (const t of process.argv[si + 1].split(',').map(Number)) {
      await page.evaluate(t => renderAt(t), t);
      await page.screenshot({ path: path.join(out, `t${t}.png`) });
    }
    await browser.close(); return;
  }
  const fps = 30, dur = await page.evaluate(() => DURATION), n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => renderAt(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 90 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done', out);
})();
