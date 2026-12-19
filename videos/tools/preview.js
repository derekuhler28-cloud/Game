// Render selected frames of a story to JPEGs for checking:  node tools/preview.js <storyIdx> <t1,t2,...> [outdir]
const {chromium}=require('playwright');const start=require('./server');const fs=require('fs');
(async()=>{const [si,ts,out='/tmp/claude-0/s/765556776433/scratchpad/prev']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const srv=await start(8124+Number(si));const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('PAGE',m.text().slice(0,300))});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${8124+Number(si)}/`);await p.waitForFunction('window.READY',{timeout:60000});
const meta=await p.evaluate(i=>window.loadStory(i),Number(si));console.log(meta);
const times=ts==='all'?Array.from({length:Math.ceil(meta.total)},(_,i)=>i+0.5):ts.split(',').map(Number);
for(const t of times){const d=await p.evaluate(n=>window.renderFrame(n,0.85),Math.round(t*30));fs.writeFileSync(`${out}/s${si}_${t.toFixed(1).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
await b.close();srv.close();})();
