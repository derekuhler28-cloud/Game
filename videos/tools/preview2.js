// Render selected frames of a season-2 story:  node tools/preview2.js <idx> <t1,t2,...|all|every:N> [outdir]
const { chromium } = require('playwright'); const start = require('./server'); const fs = require('fs'); const path = require('path');
(async () => {
  const [si, ts, out = '/tmp/claude-0/s/765556776433/scratchpad/p2'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const port = 8300 + Number(si) + Math.floor(Math.random() * 50);
  const srv = await start(port); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log('PAGE', m.text().slice(0, 300)); });
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction('window.READY', { timeout: 60000 });
  const story = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'build', 's2', `${si}.json`), 'utf8'));
  await p.evaluate((s) => { window.STORY_JSON = s; }, story);
  const meta = await p.evaluate(() => window.loadStory(0)); console.log(meta.title, meta.total);
  let times;
  if (ts === 'all') times = Array.from({ length: Math.ceil(meta.total) }, (_, i) => i + 0.5);
  else if (ts.startsWith('every:')) { const n = parseFloat(ts.slice(6)); times = []; for (let t = 0.3; t < meta.total; t += n) times.push(+t.toFixed(2)); }
  else times = ts.split(',').map(Number);
  // frames must be rendered in order for transitions; render sequential from nearest scene start
  for (const t of times) { const d = await p.evaluate((n) => window.renderFrame(n, 0.85), Math.round(t * 30)); fs.writeFileSync(`${out}/s${si}_${t.toFixed(1).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})();
