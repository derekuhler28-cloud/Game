// Big bold captions, 2-4 words at a time, current word highlighted.
// Kept out of the bottom 20% and the right edge (app buttons).
import { clamp, ease } from './core.js';

export function chunkWords(words) {
  // group by script line, then split each line into 2-4 word chunks
  const byLine = [];
  for (const w of words) {
    const last = byLine[byLine.length - 1];
    if (last && last[0].line === w.line) last.push(w); else byLine.push([w]);
  }
  const chunks = [];
  for (const line of byLine) {
    const out = []; let cur = [];
    for (let i = 0; i < line.length; i++) {
      const w = line[i]; cur.push(w);
      const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
      const punct = /[,.?!;:]$/.test(w.w);
      const last = i === line.length - 1;
      if (last || (punct && cur.length >= 2) || cur.length >= 4 || (len > 17 && cur.length >= 2)) { out.push(cur); cur = []; }
    }
    if (cur.length) out.push(cur);
    // no lonely single word at the end of a longer line
    for (let i = 1; i < out.length; i++) {
      if (out[i].length === 1) {
        if (out[i - 1].length <= 3) { out[i - 1].push(...out[i]); out.splice(i, 1); i--; }
        else { out[i].unshift(out[i - 1].pop()); }
      }
    }
    chunks.push(...out);
  }
  return chunks.map(c => ({ words: c, t0: c[0].t0, t1: c[c.length - 1].t1 }));
}

export class Captions {
  constructor(canvas, words, opts = {}) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.chunks = chunkWords(words);
    this.accent = opts.accent || '#ffe14a';
    this.font = opts.font || 'Luckiest Guy';
    this.size = opts.size || 92;
    this.cx = opts.cx || 470;       // centered a bit left of middle, clear of the right-side buttons
    this.cy = opts.cy || 1270;      // well above the bottom 20% (y > 1536)
    this.maxW = opts.maxW || 800;
  }
  draw(T) {
    const g = this.g;
    const ch = this.chunks;
    let k = -1;
    for (let i = 0; i < ch.length; i++) {
      const end = i + 1 < ch.length ? Math.min(ch[i + 1].t0, ch[i].t1 + .45) : ch[i].t1 + .6;
      if (T >= ch[i].t0 - .03 && T < end) { k = i; break; }
    }
    if (k < 0) return;
    const c = ch[k];
    const pop = ease.back(clamp((T - c.t0 + .03) / .12));
    g.save();
    g.font = `${this.size}px "${this.font}"`;
    g.textBaseline = 'middle'; g.lineJoin = 'round';
    // layout: wrap into lines within maxW
    const sp = this.size * .28;
    const items = c.words.map(w => ({ w, text: w.w.toUpperCase(), width: g.measureText(w.w.toUpperCase()).width }));
    const lines = [[]]; let lw = 0;
    for (const it of items) {
      if (lines[lines.length - 1].length && lw + sp + it.width > this.maxW) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push(it); lw += (lw ? sp : 0) + it.width;
    }
    const lh = this.size * 1.08;
    const totalH = lines.length * lh;
    const s = .82 + .18 * pop;
    g.translate(this.cx, this.cy); g.scale(s, s);
    lines.forEach((ln, li) => {
      const wsum = ln.reduce((a, it) => a + it.width, 0) + sp * (ln.length - 1);
      let x = -wsum / 2; const y = -totalH / 2 + lh * (li + .5);
      for (const it of ln) {
        const active = T >= it.w.t0 - .02 && (T < it.w.t1 + .08 || it === items[items.length - 1] && T >= it.w.t0);
        const nextW = c.words[c.words.indexOf(it.w) + 1];
        const on = active && !(nextW && T >= nextW.t0 - .02);
        g.save();
        g.translate(x + it.width / 2, y);
        if (on) g.scale(1.1, 1.1);
        g.lineWidth = this.size * .2; g.strokeStyle = '#141414';
        g.strokeText(it.text, -it.width / 2, 4);
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(it.text, -it.width / 2 + 3, 10);
        g.fillStyle = on ? this.accent : '#ffffff';
        g.fillText(it.text, -it.width / 2, 4);
        g.restore();
        x += it.width + sp;
      }
    });
    g.restore();
  }
}
