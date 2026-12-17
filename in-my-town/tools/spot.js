// usage: node spot.js '<json keys [[pos,look,fov],...]>' [h=1.1] [xmin xmax zmin zmax]
// prints grid spots where a point at height h (and h-.5) stays inside the portrait frame for all lerped keys
const keys = JSON.parse(process.argv[2]); const h = +(process.argv[3] || 1.1);
const [x0, x1, z0, z1] = (process.argv[4] || '-6,6,-6,8').split(',').map(Number);
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
function proj(pos, look, fov, p) { const f = norm(sub(look, pos)), r = norm(cross(f, [0,1,0])), u = cross(r, f); const d = sub(p, pos);
  const z = dot(d, f); if (z < .5) return null; const ty = Math.tan(fov * Math.PI / 360), tx = ty * .5625; return [dot(d, r) / z / tx, dot(d, u) / z / ty, z]; }
const samples = []; for (let i = 0; i < keys.length - 1; i++) for (let s = 0; s <= 1; s += .1) { const [p0,l0,f0] = keys[i], [p1,l1,f1] = keys[i+1];
  samples.push([p0.map((v,j)=>v+(p1[j]-v)*s), l0.map((v,j)=>v+(l1[j]-v)*s), f0+(f1-f0)*s]); }
if (keys.length === 1) samples.push(keys[0]);
const out = [];
for (let x = x0; x <= x1; x += .25) for (let z = z0; z <= z1; z += .25) {
  let worst = 0, dmin = 1e9, ok = true;
  for (const [p, l, f] of samples) for (const hh of [h, h - .5]) { const q = proj(p, l, f, [x, hh, z]); if (!q) { ok = false; break; }
    worst = Math.max(worst, Math.abs(q[0]) / .85, Math.abs(q[1]) / .9); dmin = Math.min(dmin, q[2]); }
  if (ok && worst < 1) out.push([worst, x, z, dmin]); }
out.sort((a, b) => a[0] - b[0]);
console.log(out.length + ' spots'); for (const o of out.slice(0, +(process.env.N || 12))) console.log(`x ${o[1]} z ${o[2]}  edge ${o[0].toFixed(2)}  near ${o[3].toFixed(1)}m`);
