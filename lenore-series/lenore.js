// Lenore character renderer, shared by every day of the series.
// drawLenore(p, t) returns an SVG <g> string in a 1080x1920 space.
// Every "bad" trait is a 0..1 knob so later days can dial it down as she glows up.
(function () {
  const DEFAULTS = {
    grease: 1,      // oily hair shine + clumps
    dandruff: 1,
    smear: 1,       // raccoon eyeliner
    bags: 1,        // eye bags
    pimples: 1,
    teeth: 1,       // 1 = yellow + gap, 0 = clean white
    stink: 1,       // green stink lines
    flies: 3,       // number of flies
    stains: 1,      // hoodie stains
    dirt: 1,        // face smudges
    sad: 0,         // 0 = deadpan, 1 = crying face
    cry: 0,         // tears + mascara run amount
    look: 0,        // pupils: -1 left .. 1 right
    tilt: 0,        // head tilt in degrees
  };

  const SKIN = '#dcdccb', SKIN_D = '#b3b29e', LIP = '#22121b';

  function clamp(x, a = 0, b = 1) { return Math.max(a, Math.min(b, x)); }

  function blinkAmount(t) {
    // blink every ~3.4s, 0.16s long
    const c = (t + 0.7) % 3.4;
    if (c < 0.16) return Math.sin((c / 0.16) * Math.PI);
    return 0;
  }

  function eye(cx, cy, p, t, side) {
    const rx = 40, ry = 24;
    const droop = 0.42 + 0.1 * p.sad;               // tired heavy lids
    const open = clamp((1 - droop) * (1 - blinkAmount(t)));
    const lidY = cy - ry + (1 - open) * 2 * ry;
    const px = cx + p.look * 12 + (side < 0 ? 2 : -2);
    const py = cy + 4 + p.sad * 5;
    const id = 'eyeclip' + (side < 0 ? 'L' : 'R');
    // bloodshot veins
    const veins = [
      [cx - rx + 4, cy + 2, cx - 20, cy - 2, cx - 14, cy + 6],
      [cx + rx - 4, cy + 4, cx + 22, cy, cx + 16, cy + 8],
      [cx - rx + 8, cy + 10, cx - 24, cy + 12, cx - 18, cy + 16],
    ].map(v => `<path d="M${v[0]} ${v[1]} Q${v[2]} ${v[3]} ${v[4]} ${v[5]}" stroke="#c4483f" stroke-width="1.6" fill="none" opacity=".8"/>`).join('');
    return `
      <defs><clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ebe4cc"/>
        ${veins}
        <circle cx="${px}" cy="${py}" r="17" fill="#4a2330"/>
        <circle cx="${px}" cy="${py}" r="17" fill="none" stroke="#1d0d13" stroke-width="3"/>
        <circle cx="${px}" cy="${py}" r="7.5" fill="#0b0508"/>
        <circle cx="${px - 6}" cy="${py - 6}" r="4" fill="#fff" opacity=".85"/>
        <rect x="${cx - rx - 2}" y="${cy - ry - 2}" width="${rx * 2 + 4}" height="${lidY - (cy - ry) + 2}" fill="${SKIN}"/>
        <rect x="${cx - rx - 2}" y="${lidY - 10}" width="${rx * 2 + 4}" height="10" fill="#9c8f9a" opacity=".55"/>
      </g>
      <path d="M${cx - rx - 4} ${lidY + 2} Q${cx} ${lidY - 8} ${cx + rx + 4} ${lidY + 2}" stroke="#0c070a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M${cx + side * (rx + 2)} ${lidY + 1} l${side * 26} ${-14} l${-side * 6} 14 z" fill="#0c070a"/>
      <path d="M${cx - rx + 2} ${cy + ry - 2} Q${cx} ${cy + ry + 8} ${cx + rx - 2} ${cy + ry - 2}" stroke="#20131c" stroke-width="3" fill="none" opacity=".8"/>`;
  }

  function brow(x1, y1, x2, y2, inner, sad, gap) {
    // inner end rises when sad
    const iy = (inner === 1 ? y1 : y2) - sad * 20;
    const oy = (inner === 1 ? y2 : y1) + sad * 8;
    const ax = inner === 1 ? x1 : x2, bx = inner === 1 ? x2 : x1;
    const mx = (ax + bx) / 2, my = (iy + oy) / 2 - 10;
    let s = `<path d="M${ax} ${iy} Q${mx} ${my} ${bx} ${oy}" stroke="#151015" stroke-width="13" fill="none" stroke-linecap="round"/>`;
    if (gap) { // shaved slit (badly)
      const gx = ax + (bx - ax) * 0.62, gy = iy + (oy - iy) * 0.62 - 6;
      s += `<path d="M${gx - 3} ${gy - 10} l8 20" stroke="${SKIN}" stroke-width="7"/>`;
    }
    return s;
  }

  function pimple(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r * 2}" fill="#d86a5e" opacity=".35"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#c9443b"/>
      <circle cx="${x - r * 0.2}" cy="${y - r * 0.25}" r="${r * 0.42}" fill="#fff6d8"/>`;
  }

  function fly(x, y, t, i) {
    const flap = Math.sin(t * 90 + i) > 0 ? 1 : 0.45;
    const ang = Math.cos(t * 3 + i) * 25;
    return `<g transform="translate(${x} ${y}) rotate(${ang})">
      <ellipse cx="-6" cy="-7" rx="9" ry="${6 * flap}" fill="#e8eef2" opacity=".55" transform="rotate(-25 -6 -7)"/>
      <ellipse cx="6" cy="-7" rx="9" ry="${6 * flap}" fill="#e8eef2" opacity=".55" transform="rotate(25 6 -7)"/>
      <ellipse cx="0" cy="0" rx="6" ry="9" fill="#0d0d0d"/>
      <circle cx="0" cy="-8" r="4.5" fill="#3b0a0a"/>
    </g>`;
  }

  function stinkLine(x, baseY, t, phase, scale) {
    const cyc = ((t * 0.55 + phase) % 1);
    const y = baseY - cyc * 260;
    const op = Math.sin(cyc * Math.PI) * 0.75;
    const w = 18 * scale;
    let d = `M${x} ${y}`;
    for (let k = 1; k <= 6; k++) d += ` Q${x + (k % 2 ? w : -w)} ${y - k * 22 + 11} ${x} ${y - k * 22}`;
    return `<path d="${d}" stroke="#9cc24a" stroke-width="7" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  }

  function teethRow(p) {
    const yel = p.teeth;
    const col = (i) => {
      const base = [216, 196, 106], clean = [248, 246, 236];
      const c = base.map((v, k) => Math.round(clean[k] + (v - clean[k]) * yel * (i === 3 ? 1.25 : 1)));
      return `rgb(${c.join(',')})`;
    };
    let s = '';
    const xs = [500, 517, 534, 551, 568];
    xs.forEach((x, i) => {
      if (i === 2 && yel > 0.5) return; // the gap
      const rot = yel * [-6, 4, 0, -8, 7][i];
      s += `<rect x="${x}" y="1016" width="16" height="${i === 1 ? 17 : 15}" rx="3" fill="${col(i)}" stroke="#7a6a2a" stroke-width="${1.2 * yel}" transform="rotate(${rot} ${x + 8} 1022)"/>`;
    });
    return s;
  }

  window.drawLenore = function (opts, t) {
    const p = Object.assign({}, DEFAULTS, opts || {});
    const breathe = Math.sin(t * 1.6) * 4;
    const sway = Math.sin(t * 0.7) * 1.2 + p.tilt;
    let s = `<g transform="translate(0 ${breathe})">`;

    // ---------- back hair ----------
    s += `<path d="M300 760 C280 600 400 520 540 520 C690 520 800 600 780 760 C800 950 830 1150 795 1330 L765 1285 L745 1365 L705 1300 L380 1300 L340 1365 L318 1285 L288 1330 C255 1150 280 950 300 760 Z" fill="url(#hairG)"/>`;

    // ---------- hoodie body ----------
    s += `<ellipse cx="540" cy="1238" rx="250" ry="78" fill="#0d0c11"/>`;
    s += `<path d="M50 1920 C60 1500 150 1330 330 1262 C420 1232 460 1222 540 1226 C620 1222 660 1232 750 1262 C930 1330 1020 1500 1030 1920 Z" fill="url(#hoodG)"/>`;
    // folds
    s += `<path d="M230 1500 C270 1600 260 1750 240 1900" stroke="#0b0a0e" stroke-width="10" fill="none" opacity=".6"/>
          <path d="M850 1500 C810 1620 830 1760 845 1900" stroke="#0b0a0e" stroke-width="10" fill="none" opacity=".6"/>`;
    // faded skull logo
    s += `<g opacity=".32" transform="translate(540 1650)">
      <path d="M-70 -10 C-70 -80 70 -80 70 -10 C70 25 45 35 40 60 L-40 60 C-45 35 -70 25 -70 -10 Z" fill="#cfc9d6"/>
      <ellipse cx="-28" cy="-8" rx="18" ry="20" fill="#1b1a20"/><ellipse cx="28" cy="-8" rx="18" ry="20" fill="#1b1a20"/>
      <path d="M0 14 l-8 16 h16 z" fill="#1b1a20"/>
      <path d="M-30 60 v-14 M-10 60 v-14 M10 60 v-14 M30 60 v-14" stroke="#1b1a20" stroke-width="5"/>
      <path d="M-60 -40 l30 25 l-8 20" stroke="#1b1a20" stroke-width="4" fill="none"/>
    </g>`;
    if (p.stains > 0) {
      s += `<g opacity="${0.85 * p.stains}">
        <path d="M680 1500 c20 -18 50 -10 55 12 c18 4 20 30 2 38 c-4 22 -34 24 -44 8 c-22 4 -34 -20 -18 -32 c-8 -12 -4 -22 5 -26 z" fill="#7d2618"/>
        <circle cx="752" cy="1572" r="7" fill="#7d2618"/><circle cx="668" cy="1560" r="5" fill="#7d2618"/>
        <path d="M330 1720 c30 -20 80 -14 90 10 c14 30 -30 52 -64 42 c-34 -6 -48 -34 -26 -52 z" fill="#8c8263" opacity=".55"/>
        ${[[600, 1440], [612, 1452], [590, 1470], [430, 1500], [445, 1512], [700, 1700], [716, 1690]].map(c => `<rect x="${c[0]}" y="${c[1]}" width="6" height="5" fill="#c49a52" transform="rotate(${c[0] % 40} ${c[0]} ${c[1]})"/>`).join('')}
      </g>`;
    }

    // ---------- neck + choker ----------
    s += `<path d="M472 1050 L470 1240 C500 1262 580 1262 610 1240 L608 1050 Z" fill="${SKIN_D}"/>`;
    s += `<path d="M472 1050 L608 1050 L608 1120 C580 1140 500 1140 472 1120 Z" fill="#8f8d7c" opacity=".6"/>`;
    s += `<rect x="468" y="1168" width="144" height="24" rx="6" fill="#121014"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${480 + i * 20} 1192 l6 16 l6 -16 z" fill="#a9a7b3"/>`;
    s += `<circle cx="540" cy="1210" r="9" fill="none" stroke="#a9a7b3" stroke-width="4"/>`;

    // hood rim + strings
    s += `<path d="M322 1258 C400 1336 680 1336 758 1258 L768 1302 C690 1396 390 1396 312 1302 Z" fill="#2a2830"/>`;
    s += `<path d="M482 1340 C478 1420 470 1470 468 1540" stroke="#b8b4bf" stroke-width="7" fill="none"/>
          <path d="M600 1340 C604 1390 612 1420 616 1452" stroke="#b8b4bf" stroke-width="7" fill="none"/>
          <rect x="462" y="1536" width="12" height="26" rx="3" fill="#6d6a74"/>`;
    // dandruff on shoulders
    if (p.dandruff > 0) {
      const flakes = [[350, 1290], [372, 1302], [400, 1285], [690, 1288], [715, 1300], [740, 1312], [420, 1300], [660, 1296], [300, 1320], [770, 1320]];
      s += flakes.map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="3" fill="#f3f0e6" opacity="${0.9 * p.dandruff}"/>`).join('');
    }

    // ---------- head ----------
    s += `<g transform="rotate(${sway} 540 1080)">`;
    // ears
    s += `<ellipse cx="362" cy="905" rx="24" ry="42" fill="${SKIN_D}"/><ellipse cx="718" cy="905" rx="24" ry="42" fill="${SKIN_D}"/>`;
    s += `<circle cx="724" cy="942" r="9" fill="none" stroke="#a9a7b3" stroke-width="4"/>`;
    // face
    s += `<path d="M360 860 C360 690 450 640 540 640 C630 640 720 690 720 860 C720 990 640 1100 540 1110 C440 1100 360 990 360 860 Z" fill="url(#skinG)"/>`;
    // cheek/jaw shading
    s += `<path d="M380 960 C410 1040 470 1090 540 1100 C610 1090 670 1040 700 960 C690 1060 620 1112 540 1114 C460 1112 390 1060 380 960 Z" fill="#8d8b78" opacity=".35"/>`;
    // forehead grease shine
    s += `<ellipse cx="560" cy="735" rx="70" ry="22" fill="#fff" opacity="${0.28 * p.grease}" transform="rotate(-8 560 735)"/>`;
    s += `<ellipse cx="555" cy="935" rx="10" ry="26" fill="#fff" opacity="${0.25 * p.grease}"/>`;
    // dirt smudges
    if (p.dirt > 0) {
      s += `<ellipse cx="668" cy="960" rx="26" ry="14" fill="#6b5a45" opacity="${0.35 * p.dirt}" filter="url(#soft)"/>
            <ellipse cx="420" cy="1040" rx="18" ry="10" fill="#6b5a45" opacity="${0.3 * p.dirt}" filter="url(#soft)"/>`;
    }
    // raccoon eyeliner smear
    if (p.smear > 0) {
      s += `<g filter="url(#smudge)" opacity="${0.85 * p.smear}">
        <ellipse cx="472" cy="895" rx="70" ry="50" fill="#1a1120"/>
        <ellipse cx="610" cy="898" rx="66" ry="54" fill="#1a1120"/>
        <ellipse cx="462" cy="945" rx="20" ry="26" fill="#1a1120"/>
        <ellipse cx="625" cy="950" rx="16" ry="22" fill="#1a1120"/>
      </g>`;
    }
    // eye bags
    s += `<path d="M435 915 Q475 950 515 915" stroke="#6e4f78" stroke-width="7" fill="none" opacity="${0.7 * p.bags}"/>
          <path d="M565 915 Q605 950 645 915" stroke="#6e4f78" stroke-width="7" fill="none" opacity="${0.7 * p.bags}"/>`;
    s += eye(475, 880, p, t, -1) + eye(605, 880, p, t, 1);
    // brows (left one badly shaved)
    s += brow(428, 828, 512, 822, 2, p.sad, true) + brow(568, 820, 652, 830, 1, p.sad, false);
    // nose
    s += `<path d="M543 880 C540 925 522 948 527 962 C536 974 552 974 562 964" stroke="#8a8774" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="530" cy="966" rx="7" ry="4" fill="#5a4a48"/><ellipse cx="556" cy="966" rx="7" ry="4" fill="#5a4a48"/>`;
    if (p.pimples > 0.3) s += pimple(557, 950, 9);
    // pimples
    const pims = [[500, 760, 7], [606, 748, 6], [468, 792, 5], [428, 962, 8], [446, 988, 5], [652, 978, 7], [632, 1000, 5], [566, 1078, 6], [415, 930, 4], [690, 920, 5]];
    const nP = Math.round(pims.length * p.pimples);
    for (let i = 0; i < nP; i++) s += pimple(...pims[i]);

    // mouth: deadpan grimace (teeth showing) cross-fading into a wobbly frown
    const neutral = 1 - p.sad;
    if (neutral > 0.01) {
      s += `<g opacity="${neutral}">
        <path d="M476 1022 C506 1004 574 1004 604 1022 C584 1060 496 1060 476 1022 Z" fill="${LIP}"/>
        <path d="M490 1022 C515 1012 565 1012 590 1022 C572 1046 508 1046 490 1022 Z" fill="#3b0f16"/>
        ${teethRow(p)}
        <path d="M604 1022 c14 4 22 16 14 26 c-8 -2 -12 -10 -14 -26 z" fill="${LIP}" opacity=".8"/>
        <path d="M498 1048 c-6 10 -2 20 6 22" stroke="${LIP}" stroke-width="5" fill="none" opacity=".6"/>
      </g>`;
    }
    if (p.sad > 0.01) {
      const q = Math.sin(t * 38) * 2.5 * p.sad;
      s += `<g opacity="${p.sad}">
        <path d="M488 ${1050 + q} C514 ${1016 - q} 566 ${1016 + q} 592 ${1050 - q} C566 ${1034} 514 ${1034} 488 ${1050 + q} Z" fill="${LIP}"/>
        <path d="M498 1060 c-6 10 -2 20 6 22" stroke="${LIP}" stroke-width="5" fill="none" opacity=".6"/>
      </g>`;
    }

    // tears + mascara run
    if (p.cry > 0) {
      const len = 40 + 170 * p.cry;
      s += `<path d="M462 908 C456 ${930 + len * 0.3} 470 ${930 + len * 0.6} 460 ${908 + len}" stroke="#120a12" stroke-width="8" fill="none" opacity="${0.75 * p.cry}" stroke-linecap="round"/>
            <path d="M488 912 C494 ${940 + len * 0.3} 482 ${930 + len * 0.6} 490 ${900 + len * 0.8}" stroke="#120a12" stroke-width="5" fill="none" opacity="${0.6 * p.cry}" stroke-linecap="round"/>
            <path d="M618 912 C612 ${940 + len * 0.3} 628 ${930 + len * 0.6} 620 ${905 + len}" stroke="#120a12" stroke-width="8" fill="none" opacity="${0.75 * p.cry}" stroke-linecap="round"/>`;
      for (let i = 0; i < 4; i++) {
        const c = (t * 0.9 + i * 0.25) % 1;
        const ex = i % 2 ? 622 : 458, ey = 915 + c * c * 220;
        s += `<path d="M${ex} ${ey - 14} C${ex + 9} ${ey} ${ex + 9} ${ey + 10} ${ex} ${ey + 10} C${ex - 9} ${ey + 10} ${ex - 9} ${ey} ${ex} ${ey - 14} Z" fill="#9fd6ff" opacity="${(1 - c) * 0.9 * p.cry}"/>`;
      }
    }

    // ---------- front hair: chopped bangs + greasy clumps ----------
    s += `<path d="M352 860 C340 680 430 596 540 596 C664 596 742 680 728 860 L706 790 L694 846 L668 770 L642 822 L616 760 L590 826 L566 764 L545 812 L515 752 L490 836 L464 768 L440 820 L420 764 L396 858 L378 792 Z" fill="url(#hairG)"/>`;
    s += `<path d="M372 800 C356 900 352 1020 372 1150 L392 1130 C380 1020 382 900 396 820 Z" fill="#141018"/>
          <path d="M708 800 C726 900 734 1020 712 1160 L694 1136 C706 1020 702 900 686 820 Z" fill="#141018"/>
          <path d="M400 830 C396 900 404 960 414 1010" stroke="#141018" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    // grease sheen strands
    s += `<g stroke="#5d7a55" stroke-width="5" fill="none" opacity="${0.55 * p.grease}" stroke-linecap="round">
      <path d="M430 640 C470 615 520 610 560 615"/><path d="M590 622 C640 630 680 660 700 700"/>
      <path d="M372 860 C366 950 368 1040 378 1120"/><path d="M712 870 C720 960 718 1050 708 1130"/>
      <path d="M318 900 C306 1000 304 1120 312 1250"/><path d="M768 900 C780 1000 784 1120 776 1250"/>
    </g>`;
    if (p.dandruff > 0) {
      const fl = [[470, 640], [520, 625], [610, 640], [655, 668], [430, 700], [700, 740], [380, 760], [560, 612]];
      s += fl.map(f => `<circle cx="${f[0]}" cy="${f[1]}" r="3.2" fill="#f3f0e6" opacity="${0.9 * p.dandruff}"/>`).join('');
    }
    s += `</g>`; // head

    // stink + flies (screen space around her)
    if (p.stink > 0) {
      s += stinkLine(300, 1300, t, 0, 1) + stinkLine(780, 1290, t, 0.4, 1) + stinkLine(250, 1450, t, 0.7, 0.8) + stinkLine(830, 1440, t, 0.15, 0.8) + stinkLine(470, 600, t, 0.55, 0.9) + stinkLine(620, 590, t, 0.9, 0.9);
    }
    for (let i = 0; i < p.flies; i++) {
      const ph = i * 2.1;
      const fx = 540 + Math.cos(t * (2.2 + i * 0.4) + ph) * (300 + i * 30) + Math.sin(t * 7 + i) * 10;
      const fy = 840 + Math.sin(t * (2.9 + i * 0.3) + ph) * (210 + i * 25) + Math.cos(t * 9 + i) * 8;
      s += fly(fx, fy, t, i);
    }
    s += `</g>`;
    return s;
  };

  window.lenoreDefs = function () {
    return `
      <radialGradient id="skinG" cx="50%" cy="42%" r="62%">
        <stop offset="0" stop-color="#e3e3d3"/><stop offset=".7" stop-color="${SKIN}"/><stop offset="1" stop-color="#a9a894"/>
      </radialGradient>
      <linearGradient id="hairG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#231b27"/><stop offset=".5" stop-color="#120d15"/><stop offset="1" stop-color="#1c2219"/>
      </linearGradient>
      <linearGradient id="hoodG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b2932"/><stop offset="1" stop-color="#141318"/>
      </linearGradient>
      <filter id="smudge" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
  };
})();
