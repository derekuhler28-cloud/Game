// Collision checker: samples every limb as spheres and tests them against other people,
// each body's own torso, and set pieces. Used offline to find clipping; not used when rendering.
import * as THREE from 'three';
const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
function samples(p) {
  const out = [], m = p.meta;
  const seg = (A, B, r, tag, n = 5, skip = 0) => { A.getWorldPosition(a); B.getWorldPosition(b); for (let i = skip; i <= n; i++) out.push({ p: a.clone().lerp(b, i / n), r, tag }); };
  p.arms.forEach(({ sh, el, hand, s }) => { const n = s < 0 ? 'L' : 'R'; seg(sh, el, m.armR, 'upperArm' + n, 5, 2); seg(el, hand, m.foreR, 'forearm' + n); hand.getWorldPosition(v); out.push({ p: v.clone().add(new THREE.Vector3(0, -0.03, 0)), r: 0.04, tag: 'hand' + n }); });
  p.legs.forEach(({ hp, kn, ft, s }) => { const n = s < 0 ? 'L' : 'R'; seg(hp, kn, m.thighR, 'thigh' + n, 5, 1); seg(kn, ft, 0.056, 'shin' + n); ft.getWorldPosition(v); out.push({ p: v.clone(), r: 0.06, tag: 'foot' + n }); });
  return out;
}
function torsoR(m, y) { const P = m.prof; for (let i = 0; i < P.length - 1; i++) if (y >= P[i][1] && y <= P[i + 1][1]) { const k = (y - P[i][1]) / (P[i + 1][1] - P[i][1]); return P[i][0] + (P[i + 1][0] - P[i][0]) * k; } return -1; }
// penetration depth of a sphere into a person's torso / pelvis / head (0 = none)
function bodyDepth(p, pt, r) {
  const m = p.meta; let d = 0;
  const l = p.chest.worldToLocal(pt.clone());
  const R = torsoR(m, l.y);
  if (R > 0.02) { const e = Math.hypot(l.x / R, l.z / (R * m.depth)); const pen = (1 - e) * R + r; if (pen > d) d = pen; }
  const h = p.hips.worldToLocal(pt.clone());
  if (h.y < 0.02 && h.y > -0.14) { const e = Math.hypot(h.x / 0.155, h.y / 0.124, h.z / 0.116); const pen = (1 - e) * 0.12 + r; if (pen > d) d = pen; }
  p.head.getWorldPosition(v); const hd = Math.hypot(pt.x - v.x, (pt.y - v.y) / 1.16, pt.z - v.z); const pen = 0.13 - hd + r; if (pen > d) d = pen;
  return d;
}
export function checkPeople(people, t, tol = 0.012) {
  const issues = [], S = people.map(samples);
  people.forEach((p, i) => {
    if (p.root.position.z > 40) return;
    // self: arms vs own torso
    S[i].filter(s => /Arm|forearm|hand/.test(s.tag)).forEach(s => { const d = bodyDepth(p, s.p, s.r); if (d > tol + 0.02) issues.push(`${p.name}: ${s.tag} inside own body (${(d * 100).toFixed(1)}cm)`); });
    // self: legs vs each other
    const Lg = S[i].filter(s => /thighL|shinL/.test(s.tag)), Rg = S[i].filter(s => /thighR|shinR/.test(s.tag));
    Lg.forEach(x => Rg.forEach(y => { const d = x.r + y.r - x.p.distanceTo(y.p); if (d > tol) issues.push(`${p.name}: legs cross (${(d * 100).toFixed(1)}cm)`); }));
    // vs other people
    people.forEach((q, j) => {
      if (j <= i || q.root.position.z > 40) return;
      if (p.root.position.distanceTo(q.root.position) > 1.6) return;
      S[i].forEach(s => { const d = bodyDepth(q, s.p, s.r); if (d > tol) issues.push(`${p.name} ${s.tag} inside ${q.name} (${(d * 100).toFixed(1)}cm)`); });
      S[j].forEach(s => { const d = bodyDepth(p, s.p, s.r); if (d > tol) issues.push(`${q.name} ${s.tag} inside ${p.name} (${(d * 100).toFixed(1)}cm)`); });
      S[i].forEach(x => S[j].forEach(y => { const d = x.r + y.r - x.p.distanceTo(y.p); if (d > tol) issues.push(`${p.name} ${x.tag} hits ${q.name} ${y.tag}`); }));
      // torso vs torso: sample the other's chest axis
      for (let k = 0; k <= 4; k++) { const c = q.chest.localToWorld(new THREE.Vector3(0, 0.1 + k * 0.1, 0)); const R = torsoR(q.meta, 0.1 + k * 0.1); const d = bodyDepth(p, c, R * q.meta.depth); if (d > tol) { issues.push(`${q.name} torso inside ${p.name} (${(d * 100).toFixed(1)}cm)`); break; } }
    });
  });
  return issues;
}
export function checkSet(people, test) { // test(pt, r) -> depth
  const issues = [];
  people.forEach(p => { if (p.root.position.z > 40) return; samples(p).forEach(s => { const d = test(s.p, s.r); if (d > 0.012) issues.push(`${p.name}: ${s.tag} inside set (${(d * 100).toFixed(1)}cm)`); });
    for (let k = 0; k <= 4; k++) { p.chest.localToWorld(v.set(0, 0.1 + k * 0.1, 0)); const R = torsoR(p.meta, 0.1 + k * 0.1); const d = test(v.clone(), R * p.meta.depth); if (d > 0.012) { issues.push(`${p.name}: torso inside set (${(d * 100).toFixed(1)}cm)`); break; } } });
  return issues;
}
