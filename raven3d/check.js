// node check.js day01  -> lists clipping problems over the whole timeline
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(__dirname, u), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': u.endsWith('.js') ? 'text/javascript' : u.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('PAGE', e));
  await pg.goto(`http://localhost:${srv.address().port}/${process.argv[2]}/index.html?render`); await pg.waitForFunction(() => window.READY, null, { timeout: 300000 });
  const res = await pg.evaluate(() => { const out = {}; for (let t = 0; t < DURATION; t += 0.1) { const tt = Math.round(t * 10) / 10; for (const s of checkCollisions(tt)) { const k = s.replace(/\(\d.*cm\)/, '').replace(/(upperArm|forearm|hand|thigh|shin|foot)[LR]/g, '$1').trim(); (out[k] = out[k] || []).push([tt, s.match(/\((.*)cm\)/)?.[1]]); } } return out; });
  for (const [k, v] of Object.entries(res)) { const ranges = []; v.forEach(([t]) => { const r = ranges[ranges.length - 1]; if (r && t - r[1] < 0.25) r[1] = t; else ranges.push([t, t]); }); const mx = Math.max(...v.map(x => +x[1] || 0)); console.log(k.padEnd(48), ranges.map(r => r[0] === r[1] ? r[0] : `${r[0]}-${r[1]}`).join(', '), mx ? `max ${mx}cm` : ''); }
  await b.close(); srv.close();
})();
