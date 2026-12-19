const {chromium}=require('playwright');const start=require('./server');
(async()=>{const srv=await start(8123);const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log('PAGE',m.text()));
await p.goto('http://localhost:8123/engine/perf.html');await p.waitForFunction('window.ready');
console.log(await p.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl2');const e=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(e.UNMASKED_RENDERER_WEBGL)}));
let t=Date.now();for(let i=0;i<10;i++){const d=await p.evaluate(i=>window.frame(i),i);if(i==9)require('fs').writeFileSync('/tmp/claude-0/s/765556776433/scratchpad/perf.jpg',Buffer.from(d.split(',')[1],'base64'));}
console.log('ms/frame',(Date.now()-t)/10);await b.close();srv.close();})();
