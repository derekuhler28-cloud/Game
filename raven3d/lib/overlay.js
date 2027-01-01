// 2D overlay (TikTok-style captions, phone UI, stats + poll cards), drawn as SVG on top of the 3D canvas.
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t, a, b) => { const x = lin(t, a, b); return x * x * (3 - 2 * x); };
export const outBack = (t, a, b) => { const x = lin(t, a, b), c = 1.9; return x === 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const win = (t, a, b, f = 0.15) => smooth(t, a, a + f) * (1 - smooth(t, b - f, b));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- auto captions from narration lines: [{start, dur, text}] -> 2-4 word chunks ----
const HL = { raven: '#c77dff', "raven's": '#c77dff', ashley: '#ff8fb8', tyler: '#ff5a5a', bri: '#ffd23b', damien: '#7aa7ff', today: '#ffd23b', you: '#ffd23b', thirty: '#ffd23b', flies: '#9cdb5a', teeth: '#e8d25a', biohazard: '#9cdb5a', vanilla: '#ffd9a0', 'a.': '#ff3b5c', 'b.': '#3bc9ff', 'c.': '#ffd23b', 'd.': '#7dff8a', was: '#ff3b5c', basement: '#9cdb5a', shower: '#7fd4ff', 'mom:': '#ffb347', 'raven:': '#c77dff', gerald: '#9cdb5a', kevin: '#9cdb5a', steve: '#9cdb5a', brown: '#b07a3c', black: '#8a8a8a', hair: '#e8d25a', clean: '#7fd4ff', hashtag: '#ff8fb8', girl: '#9cdb5a', views: '#ff3b5c', evacuated: '#ff3b5c', obviously: '#9cdb5a', yeah: '#ff3b5c', coconut: '#fff3c4', shampoo: '#7fd4ff', conditioner: '#7fd4ff', gray: '#9a9a9a', everything: '#ffd23b', whiter: '#ffffff', masquerade: '#c77dff', void: '#ff3b5c', screamers: '#ff3b5c', songs: '#ff3b5c', 'songs?': '#ff3b5c', her: '#ffd23b', lil: '#9cdb5a', 'mascara?': '#c77dff', mascara: '#c77dff', tattoo: '#ff3b5c', 'hailey': '#ff8fb8', seventeen: '#ff3b5c', roaches: '#b07a3c', 'roaches...': '#b07a3c', carl: '#b07a3c', 'carl.': '#b07a3c', nonna: '#c77dff', damien: '#7aa7ff', pizza: '#ffb347', burger: '#ffb347', laundry: '#7fd4ff', uniquekid67: '#ff8fb8', 'uniquekid67:': '#ff8fb8', fits: '#ffd23b', jacket: '#c77dff', 'chat.': '#9cdb5a', earthquake: '#ff3b5c', band: '#ff3b5c', 'band.': '#ff3b5c', solo: '#3bc9ff', 'solo.': '#3bc9ff', 'song.': '#ff3b5c', song: '#ff3b5c', pancakes: '#ffb347', eleven: '#7fd4ff', 'one...': '#ff3b5c', seven: '#9cdb5a', 'seven.': '#9cdb5a', 'clean.': '#7fd4ff', 'baaasement!': '#ff8fb8', twenty: '#c77dff', haircut: '#3bc9ff', 'haircut.': '#3bc9ff', 'teeth.': '#e8d25a', 'first...': '#ffd23b', 'thing.': '#ffd23b', 'band.': '#ff3b5c', fang: '#7fd4ff', 'fang.': '#7fd4ff', 'fang:': '#7fd4ff', braces: '#c8ccd4', 'braces.': '#c8ccd4', 'black.': '#8a8a8a', smiled: '#ffd23b', 'smiled.': '#ffd23b', milo: '#8fbf9f', jax: '#ff3b5c', 'jax:': '#ff3b5c', 'jax.': '#ff3b5c', feminine_angell: '#ff8fb8', 'feminine_angell:': '#ff8fb8', tube: '#9cdb5a', 'tube.': '#9cdb5a', 'x-ray.': '#7fd4ff', rizz: '#ff8fb8', 'rizz?': '#ff8fb8', 'food4life.mina.m:': '#ffb84a', 'flyer.': '#ffd23b', posers: '#ff3b5c', damiens: '#ff3b5c', 'damiens.': '#ff3b5c', 'tyler': '#ffd23b', keytar: '#8fbf9f', 'keytar.': '#8fbf9f', 'in.': '#8fbf9f', 'cool.': '#ffd23b', two: '#ffd23b', 'two.': '#ffd23b', 'caption.': '#ff3b5c', guitar: '#ff3b5c', 'guitar.': '#ff3b5c', 'perfect.': '#ffd23b', 'tristianus1:': '#7fd4ff', 'self-esteem!': '#ffd23b', 'not.': '#ff3b5c', rox: '#c77dff', 'rox:': '#c77dff', wolf: '#ffb84a', hime: '#ff8fb8', jellyfish: '#7fd4ff', 'haunted.': '#ff8fb8', 'stare.': '#7fd4ff', 'me.': '#ffd23b', 'cut.': '#ffd23b', 'darkness.': '#c77dff', 'scissors.': '#ff3b5c', 'sophiagilbert08:': '#ff8fb8', peekaboo: '#c77dff', 'peekaboo.': '#c77dff', purple: '#c77dff', 'purple.': '#c77dff', 'taste.': '#ffd23b', 'it.': '#ff3b5c', 'floor.': '#ff3b5c', 'ready?': '#c77dff', 'me?': '#ffd23b', 'miss.': '#c77dff', 'wow.': '#8fbf9f', 'locker.': '#ffd23b', 'phone.': '#ff8fb8', vex: '#ff3b5c', 'vex:': '#ff3b5c', 'girl.': '#ff3b5c', drummer: '#ff3b5c', 'drummer.': '#ff3b5c', 'hair.': '#c77dff', 'koithorne27:': '#ff8fb8', flies: '#9cdb5a', 'flies.': '#9cdb5a', 'eviction': '#ff3b5c', 'crying.': '#7fd4ff', 'tears.': '#7fd4ff', 'fine.': '#ff8fb8', 'anyway.': '#ff8fb8', 'husksangel:': '#ff8fb8', kevin: '#9cdb5a', 'kevin.': '#9cdb5a', steve: '#9cdb5a', 'house.': '#c77dff', 'door.': '#c77dff', 'deal?': '#ffd23b', 'dust.': '#b8b0a0', 'bells.': '#ffd23b', 'move.': '#9cdb5a', 'me.': '#ff3b5c', 'laughs?': '#ff8fb8', 'here.': '#7fd4ff', 'people.': '#7fd4ff', 'strings.': '#c8ccd4', 'right.': '#ffd23b', 'sticker.': '#c77dff', 'truth.': '#ffd23b', 'chord.': '#ffd23b', 'danced.': '#9cdb5a', 'again.': '#ffd23b', 'rehearse.': '#c77dff', 'practice.': '#7fd4ff', 'voted.': '#9cdb5a', '_d3ad_143_:': '#ff8fb8', 'disaster.': '#ff3b5c', 'nova.': '#ffd23b', 'flickered.': '#ff3b5c', 'word.': '#ff3b5c', 'crash.': '#ff3b5c', 'vibe.': '#ffd23b', 'slower.': '#7fd4ff', 'setting!': '#8fbf9f', 'clicked.': '#ffd23b', 'band.': '#c77dff', 'good?': '#ffd23b', 'good.': '#ffd23b', 'pick.': '#9cdb5a', roses: '#ff3b5c', 'roses.': '#ff3b5c', 'rosa.': '#ff3b5c', 'honest.': '#7fd4ff', 'four!': '#ffd23b', 'online.': '#7fd4ff', 'listening.': '#c77dff', 'crying.': '#7fd4ff', 'okay.': '#ff8fb8', 'stay.': '#ff8fb8', 'not.': '#7fd4ff', 'running.': '#7fd4ff', 'band?': '#c77dff', 'keytar.': '#8fbf9f', 'metal.': '#ff3b5c', 'in.': '#ffd23b', 'name.': '#c77dff', 'guitar.': '#ff3b5c', 'voting.': '#9cdb5a', 'problem?': '#ff3b5c' };
export function buildCaptions(lines) {
  const out = [];
  for (const L of lines) {
    const words = L.text.split(/\s+/);
    const chunks = []; let cur = [];
    words.forEach((w, i) => { cur.push(w); const end = /[.,?!…]$/.test(w); if (cur.length >= 3 || end || i === words.length - 1) { chunks.push(cur.join(' ')); cur = []; } });
    const total = chunks.reduce((a, c) => a + c.length + 4, 0), speak = L.dur - 0.25;
    let t = L.start;
    chunks.forEach(c => { const d = speak * (c.length + 4) / total; out.push({ a: t, b: t + d, text: c }); t += d; });
  }
  return out;
}
export function captions(t, caps, y = 360) {
  const c = caps.find(c => t >= c.a && t < c.b + 0.05);
  if (!c) return '';
  const pop = 0.75 + 0.25 * outBack(t, c.a, c.a + 0.18);
  const words = c.text.toUpperCase().split(' ');
  const size = words.join(' ').length > 16 ? 86 : 100;
  const spans = words.map(w => { const k = w.toLowerCase().replace(/[,!?…"]/g, ''); return `<tspan fill="${HL[k] || HL[k.replace(/\.$/, '')] || '#fff'}">${esc(w)} </tspan>`; }).join('');
  return `<g transform="translate(510 ${y}) scale(${pop})"><text x="0" y="0" font-size="${size}" text-anchor="middle" stroke="#000" stroke-width="${size * 0.17}" stroke-linejoin="round" paint-order="stroke" style="font-family:Anton, 'Noto Color Emoji'">${spans}</text></g>`;
}

export function nameTag(t, a, b, name, sub, x, y, col) {
  const v = outBack(t, a, a + 0.3) * (1 - smooth(t, b - 0.2, b));
  if (v <= 0) return '';
  if (y < 520) y = 560; x = Math.min(Math.max(x, 170), 900); // keep inside the frame / TikTok safe zone
  return `<g transform="translate(${x} ${y}) scale(${v})">
    <rect x="-130" y="-58" width="260" height="96" rx="20" fill="${col}"/>
    <text x="0" y="-10" font-size="46" text-anchor="middle" fill="#fff" style="font-family:Anton">${esc(name)}</text>
    <text x="0" y="26" font-size="26" text-anchor="middle" fill="#fff" style="font-family:Inter;font-weight:700">${esc(sub)}</text>
    <path d="M-14 38 L0 58 L14 38 Z" fill="${col}"/></g>`;
}

export function sparkles(t, x, y, seed) {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const ph = (t * 1.3 + i * 0.25 + seed) % 1, k = Math.sin(ph * Math.PI);
    const dx = Math.cos(i * 2.3 + seed) * 120, dy = Math.sin(i * 1.7 + seed) * 120;
    s += `<path transform="translate(${x + dx} ${y + dy}) scale(${k * 1.2})" d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" fill="#fff8d0" opacity="${k}"/>`;
  }
  return s;
}

export function callout(t, a, b, text, tx, ty, px, py, rot = 0) {
  const v = outBack(t, a, a + 0.35) * (1 - smooth(t, b - 0.2, b));
  if (v <= 0) return '';
  const len = smooth(t, a, a + 0.3);
  return `<g opacity="${clamp(v)}">
    <line x1="${tx}" y1="${ty}" x2="${tx + (px - tx) * len}" y2="${ty + (py - ty) * len}" stroke="#ff3b5c" stroke-width="7" stroke-linecap="round"/>
    <circle cx="${px}" cy="${py}" r="${12 * len}" fill="#ff3b5c"/>
    <g transform="translate(${tx} ${ty}) rotate(${rot}) scale(${v})">
      <text x="0" y="12" font-size="50" text-anchor="middle" fill="#fff" stroke="#ff3b5c" stroke-width="14" stroke-linejoin="round" paint-order="stroke" style="font-family:Marker, 'Noto Color Emoji'">${esc(text)}</text>
    </g></g>`;
}

export function phone(t, t0, t1, msgs, contact) {
  const inT = outBack(t, t0, t0 + 0.5), out = smooth(t, t1 - 0.4, t1);
  if (inT <= 0 || out >= 1) return '';
  const y = 1960 - (1960 - 800) * inT + out * 1300;
  let shake = 0;
  msgs.forEach(([at, , me]) => { if (!me && t > at && t < at + 0.25) shake = Math.sin((t - at) * 120) * 10 * (1 - (t - at) / 0.25); });
  let s = `<g transform="translate(${150 + shake} ${y})">
    <rect x="-10" y="-10" width="800" height="1010" rx="70" fill="#0a0a0c"/>
    <rect width="780" height="990" rx="62" fill="#f2f2f7"/>
    <rect x="300" y="18" width="180" height="40" rx="20" fill="#0a0a0c"/>
    <rect y="70" width="780" height="150" fill="#e9e9ef"/>
    <circle cx="390" cy="122" r="38" fill="#2b2b30"/><text x="390" y="136" font-size="40" text-anchor="middle">🖤</text>
    <text x="390" y="198" font-size="30" text-anchor="middle" fill="#111" style="font-family:Inter;font-weight:600">${esc(contact)}</text>
    <text x="40" y="132" font-size="48" fill="#0a84ff" style="font-family:Inter">‹</text>`;
  let my = 270;
  msgs.forEach(([at, txt, me]) => {
    const k = outBack(t, at, at + 0.3);
    if (k <= 0) {
      if (!me && t > at - 0.6 && t < at) s += `<g transform="translate(40 ${my})"><rect width="130" height="74" rx="37" fill="#e5e5ea"/>` + [0, 1, 2].map(d => `<circle cx="${38 + d * 27}" cy="37" r="9" fill="#8e8e93" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d))}"/>`).join('') + `</g>`;
      return;
    }
    const lines = txt.length > 26 ? [txt.slice(0, txt.lastIndexOf(' ', 26)), txt.slice(txt.lastIndexOf(' ', 26) + 1)] : [txt];
    const w = Math.min(700, Math.max(...lines.map(l => l.length)) * 20 + 90), h = 40 + lines.length * 44;
    const x = me ? 740 - w : 40;
    s += `<g transform="translate(${x + (me ? w : 0)} ${my}) scale(${k}) translate(${me ? -w : 0} 0)">
      <rect width="${w}" height="${h}" rx="40" fill="${me ? '#0a84ff' : '#e5e5ea'}"/>` +
      lines.map((l, i) => `<text x="${w / 2}" y="${58 + i * 44}" font-size="36" text-anchor="middle" fill="${me ? '#fff' : '#111'}" style="font-family:Inter, 'Noto Color Emoji'">${esc(l)}</text>`).join('') + `</g>`;
    my += h + 22;
  });
  const nd = msgs.notDelivered;
  if (nd && t > nd) s += `<text x="740" y="${my + 12}" font-size="28" text-anchor="end" fill="#ff3b30" opacity="${smooth(t, nd, nd + 0.15)}" style="font-family:Inter;font-weight:700">❗ Not Delivered</text>`;
  return s + '</g>';
}

export function statsCard(t, a, b, rows, title, sub) {
  const v = outBack(t, a, a + 0.4) * (1 - smooth(t, b - 0.3, b));
  if (v <= 0) return '';
  let s = `<g transform="translate(510 1150) scale(${v}) translate(-410 -330)">
    <rect width="820" height="660" rx="40" fill="#120c18" opacity=".93" stroke="#c77dff" stroke-width="5"/>
    <text x="410" y="100" font-size="70" text-anchor="middle" fill="#fff" style="font-family:Anton">${esc(title)}</text>
    <text x="410" y="148" font-size="32" text-anchor="middle" fill="#a28bb5" style="font-family:Inter;font-weight:700">${esc(sub)}</text>`;
  rows.forEach(([name, val], i) => {
    const y = 210 + i * 105, f = smooth(t, a + 0.4 + i * 0.25, a + 1.0 + i * 0.25);
    const flick = val === 0 ? (Math.sin(t * 20) > 0 ? 1 : 0.4) : 1;
    s += `<text x="60" y="${y + 34}" font-size="42" fill="#fff" style="font-family:Anton">${name}</text>
      <rect x="400" y="${y}" width="340" height="46" rx="23" fill="#2a2033"/>
      <rect x="400" y="${y}" width="${Math.max(18, 340 * val / 100) * f}" height="46" rx="23" fill="#ff3b5c"/>
      <text x="740" y="${y + 38}" font-size="38" text-anchor="end" fill="#ff8095" opacity="${flick}" style="font-family:Anton">${Math.round(val * f)}%</text>`;
  });
  return s + '</g>';
}

export function pollCard(t, a, opts, title1, title2, header, footer, voiceTimes, cta) {
  const v = outBack(t, a, a + 0.45);
  if (v <= 0) return '';
  const cols = ['#ff3b5c', '#3bc9ff', '#ffd23b', '#7dff8a'];
  const n = opts.length, rowH = n <= 2 ? 190 : 120, gap = n <= 2 ? 50 : 30, top = 350;
  const footY = top + n * (rowH + gap) + 90, Hc = footY + 110;
  let s = `<g transform="translate(510 1090) scale(${v}) translate(-420 ${-Hc / 2})">
    <rect width="840" height="${Hc}" rx="46" fill="#0f0a14" opacity=".94" stroke="#c77dff" stroke-width="5"/>
    <text x="420" y="110" font-size="56" text-anchor="middle" fill="#c77dff" style="font-family:Anton">${esc(header)}</text>
    <text x="420" y="200" font-size="74" text-anchor="middle" fill="#fff" style="font-family:Anton">${esc(title1)}</text>
    <text x="420" y="285" font-size="74" text-anchor="middle" fill="#fff" style="font-family:Anton">${esc(title2)}</text>`;
  opts.forEach(([L, txt, emo], i) => {
    const at = voiceTimes[i];
    const k = outBack(t, at, at + 0.35);
    if (k <= 0) return;
    const y = top + i * (rowH + gap), cy = y + rowH / 2, glow = win(t, at, at + 1.4, 0.2);
    const fs = n <= 2 ? 66 : 54;
    s += `<g transform="translate(420 ${cy}) scale(${k * (1 + 0.04 * glow)}) translate(-420 ${-cy})">
      <rect x="40" y="${y}" width="760" height="${rowH}" rx="${rowH / 2}" fill="${glow > 0.05 ? cols[i] : '#1e1626'}" fill-opacity="${glow > 0.05 ? 0.25 * glow : 1}" stroke="${cols[i]}" stroke-width="6"/>
      <circle cx="${40 + rowH / 2}" cy="${cy}" r="${rowH * 0.36}" fill="${cols[i]}"/>
      <text x="${40 + rowH / 2}" y="${cy + fs * 0.36}" font-size="${fs + 6}" text-anchor="middle" fill="#0f0a14" style="font-family:Anton">${L}</text>
      <text x="${60 + rowH}" y="${cy + fs * 0.36}" font-size="${fs}" fill="#fff" style="font-family:Anton">${txt}</text>
      <text x="770" y="${cy + fs * 0.4}" font-size="${fs + 10}" text-anchor="end" style="font-family:'Noto Color Emoji'">${emo}</text></g>`;
  });
  const fa = voiceTimes[n], pulse = 1 + 0.05 * Math.sin(t * 7), k = smooth(t, fa, fa + 0.3);
  s += `<g opacity="${k}" transform="translate(420 ${footY}) scale(${pulse}) translate(-420 ${-footY})">
      <text x="420" y="${footY}" font-size="66" text-anchor="middle" fill="#ffd23b" style="font-family:Anton, 'Noto Color Emoji'">${esc(cta)}</text></g>
    <text x="420" y="${footY + 62}" font-size="32" text-anchor="middle" fill="#a28bb5" opacity="${k}" style="font-family:Inter, 'Noto Color Emoji';font-weight:700">${esc(footer)}</text>`;
  return s + '</g>';
}

// TikTok-style phone showing a video (img = data URL), with a climbing view counter and rising comments
export function tiktok(t, t0, t1, img, o) {
  const inT = outBack(t, t0, t0 + 0.5), out = smooth(t, t1 - 0.35, t1);
  if (inT <= 0 || out >= 1) return '';
  const y = 1960 - (1960 - 330) * inT + out * 1500, x = 160;
  const views = o.views(t), fmt = v => v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v));
  let s = `<g transform="translate(${x} ${y})">
    <rect x="-12" y="-12" width="784" height="1374" rx="74" fill="#050505"/>
    <clipPath id="ttclip"><rect width="760" height="1350" rx="64"/></clipPath>
    <g clip-path="url(#ttclip)">
      <rect width="760" height="1350" fill="#111"/>
      <image href="${img}" x="${-20 - 10 * lin(t, t0, t1)}" y="${-10}" width="${800 + 20 * lin(t, t0, t1)}" height="${1112 + 28 * lin(t, t0, t1)}" preserveAspectRatio="xMidYMid slice"/>
      <rect y="1000" width="760" height="350" fill="#000" opacity=".55"/>
      <text x="380" y="80" font-size="34" text-anchor="middle" fill="#fff" opacity=".7" style="font-family:Inter;font-weight:700">Following   <tspan fill="#fff" opacity="1" font-weight="900">For You</tspan></text>
      <rect x="350" y="92" width="80" height="5" rx="2" fill="#fff"/>`;
  // right rail
  const hearts = fmt(views * 0.31), comm = fmt(views * 0.04);
  [['❤️', hearts, 560], ['💬', comm, 700], ['↗️', fmt(views * 0.02), 840]].forEach(([e, n, yy], i) => {
    const pop = i === 0 ? 1 + 0.15 * Math.max(0, Math.sin(t * 9)) * win(t, o.heartAt || 0, (o.heartAt || 0) + 2, 0.2) : 1;
    s += `<g transform="translate(680 ${yy}) scale(${pop})"><text x="0" y="0" font-size="64" text-anchor="middle" style="font-family:'Noto Color Emoji'">${e}</text></g>
      <text x="680" y="${yy + 52}" font-size="28" text-anchor="middle" fill="#fff" style="font-family:Inter;font-weight:800">${n}</text>`;
  });
  s += `<circle cx="680" cy="440" r="44" fill="#ff8fb8" stroke="#fff" stroke-width="4"/><text x="680" y="458" font-size="46" text-anchor="middle">👑</text>
      <text x="40" y="1110" font-size="40" fill="#fff" style="font-family:Inter;font-weight:800">${esc(o.user)}</text>
      <text x="40" y="1165" font-size="32" fill="#fff" style="font-family:Inter, 'Noto Color Emoji'">${esc(o.cap1)}</text>
      <text x="40" y="1210" font-size="32" fill="#fff" style="font-family:Inter, 'Noto Color Emoji'">${esc(o.cap2)} <tspan fill="#fff" font-weight="900">${esc(o.tag)}</tspan></text>
      <text x="40" y="1265" font-size="28" fill="#ddd" style="font-family:Inter, 'Noto Color Emoji'">♫ original sound - ${esc(o.user)}</text>
      <rect x="0" y="1340" width="${760 * ((t - t0) % 4) / 4}" height="10" fill="#fff" opacity=".85"/>`;
  // comments floating up
  (o.comments || []).forEach(([at, txt], i) => {
    const k = lin(t, at, at + 3.2); if (k <= 0 || k >= 1) return;
    const cy = 960 - k * 520, op = Math.min(1, k * 6) * (1 - smooth(k, 0.75, 1));
    s += `<g opacity="${op}" transform="translate(${30 + (i % 2) * 40} ${cy})"><rect width="${txt.length * 19 + 60}" height="62" rx="31" fill="#000" opacity=".55"/>
      <text x="30" y="42" font-size="32" fill="#fff" style="font-family:Inter, 'Noto Color Emoji';font-weight:600">${esc(txt)}</text></g>`;
  });
  s += `</g>`;
  // views pill (outside the screen, big)
  const vp = outBack(t, o.viewsAt, o.viewsAt + 0.4);
  if (vp > 0) s += `<g transform="translate(380 1410) scale(${vp})"><rect x="-260" y="-60" width="520" height="110" rx="55" fill="#ff3b5c" stroke="#000" stroke-width="6"/>
      <text x="0" y="22" font-size="64" text-anchor="middle" fill="#fff" style="font-family:Anton, 'Noto Color Emoji'">👁 ${fmt(views)} VIEWS</text></g>`;
  return s + '</g>';
}
