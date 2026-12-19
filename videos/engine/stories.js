// Ten original short stories set in Blockhaven, a world where item drops are almost impossibly rare.
// Text markup: *yellow*  _red_  %cyan%  ~purple~  +green+  ^gold^  =gray=
// Each scene: dur (s), env {type,time}, actors, crowd, fx, cam, text.  Coordinates: ground y=0, camera usually looks toward -z.

const P = Math.PI;
const LOOKS = {
  kai: { shirt: '#334155', jacket: '#f97316', hairStyle: 'swoop', hair: '#1b1b1b', pants: '#1e293b', shoes: '#f5f5f5', sleeve: 'long' },
  vex: { shirt: '#f8fafc', jacket: '#111827', hairStyle: 'spiky', hair: '#f1f5f9', pants: '#0f172a', shoes: '#ef4444', acc: ['chain'], sleeve: 'long' },
};

// ===================== 1. THE GRAY KEY =====================
const S1 = {
  id: 'gray-key', title: 'The Gray Key', seed: 11,
  cast: { kai: { name: 'KAI', look: LOOKS.kai }, vex: { name: 'VEX', look: LOOKS.vex } },
  scenes: [
    { dur: 4.2, env: { type: 'street', time: 'night' },
      actors: [{ id: 'kai', pos: [-6, 3], move: [{ t0: 0, t1: 1.6, to: [-2.5, 3], ease: 'out' }], anim: [{ t: 0, a: 'walk' }, { t: 1.6, a: 'lookup' }], expr: [{ t: 0, v: 'neutral' }, { t: 1.6, v: 'shock' }], face: [0, 30] }],
      fx: [{ type: 'beam', at: [-18, -40], color: 'common', t0: 0.5, width: 2.2 }, { type: 'shake', t0: 0.5, t1: 1.0, amt: 0.6 }],
      cam: { p: [5, 1.6, 13], p2: [3.5, 2.2, 10], l: [-3, 5, 0], l2: [-4, 9, -10] },
      text: [{ s: 'top', x: 'BLOCKHAVEN  •  11:58 PM', t1: 2.5 }, { s: 'hook', x: 'Nobody in my town had seen an item drop in *12 YEARS.*' }] },
    { dur: 4.0, env: { type: 'street', time: 'night' },
      actors: [{ id: 'kai', pos: [0, 3], rot: 0, anim: [{ t: 0, a: 'lookup' }, { t: 1.85, a: 'fall' }], expr: [{ t: 0, v: 'shock' }, { t: 1.85, v: 'scared' }] }],
      fx: [{ type: 'drop', item: 'key', rarity: 'common', at: [0, 3], landY: 5.9, t0: 0.55, fall: 1.3, bounce: [2.6, 5.5], scale: 1.1 }],
      cam: { p: [4.5, 3.0, 17], p2: [3.2, 2.8, 13.5], l: [0, 4.4, 3], l2: [0.6, 2.6, 3] },
      text: [{ s: 'hook', x: 'Then one landed...', t0: 0.1 }, { s: 'mid', x: '*RIGHT ON MY HEAD.*', t0: 1.9, y: 0.36 }] },
    { dur: 6.4, env: { type: 'void', time: 'void' },
      fx: [{ type: 'item', item: 'orb', rarity: 'common', at: [-7, 6, -10], scale: 1.2 }, { type: 'item', item: 'orb', rarity: 'rare', at: [-3.5, 8, -12], scale: 1.3 }, { type: 'item', item: 'orb', rarity: 'epic', at: [0, 9.5, -13], scale: 1.4 }, { type: 'item', item: 'orb', rarity: 'legendary', at: [3.5, 8, -12], scale: 1.3 }, { type: 'item', item: 'orb', rarity: 'mythic', at: [7, 6, -10], scale: 1.2 },
        { type: 'tiers', t0: 0.6, y: 0.53, rows: [['COMMON', '~2 in your whole life', 'common'], ['RARE', '1 in 1,000 people', 'rare'], ['EPIC', '1 per city', 'epic'], ['LEGENDARY', '1 per century', 'legendary'], ['MYTHIC', 'never confirmed', 'mythic']] }],
      cam: { p: [0, 5, 14], p2: [0, 6, 11], l: [0, 6, -8] },
      text: [{ s: 'hook', x: 'In Blockhaven, items are *RARE.*', y: 0.14 }, { s: 'cap', x: 'Most people die without ever *touching* one.', t0: 3.4, y: 0.87 }] },
    { dur: 5.2, env: { type: 'school', time: 'day' },
      actors: [{ id: 'kai', pos: [0, 1], rot: 0, anim: 'hold', expr: 'worried', holds: { item: 'key', rarity: 'common', scale: 0.7 } }],
      crowd: { n: 10, at: [0, 1], r: 8, a0: -P * 0.97, a1: -P * 0.03, face: [0, 1], anim: 'mix', expr: ['laugh', 'grin', 'laugh'] },
      fx: [{ type: 'label', actor: 'kai', text: 'COMMON', color: 'common', t0: 0.6, h: 6.8 }],
      cam: { p: [0, 5.2, 18], p2: [0, 4.6, 12.5], l: [0, 3.4, 1] },
      text: [{ s: 'cap', x: 'My first drop EVER... a rusty *gray key.*', t1: 2.6 }, { s: 'cap', x: 'The whole school *laughed.*', t0: 2.7 }] },
    { dur: 6.6, env: { type: 'school', time: 'day' },
      actors: [
        { id: 'kai', pos: [-1.6, 3.2], face: 'vex', anim: [{ t: 0, a: 'hold' }, { t: 4.1, a: 'shock' }, { t: 4.8, a: 'reach' }], expr: [{ t: 0, v: 'worried' }, { t: 4.1, v: 'shock' }], holds: { item: 'key', rarity: 'common', scale: 0.7, vis: [0, 4.05] } },
        { id: 'vex', pos: [2.0, -0.6], face: 'kai', anim: [{ t: 0, a: 'crossed' }, { t: 2.6, a: 'talk' }, { t: 3.7, a: 'grab' }, { t: 4.05, a: 'throw' }, { t: 4.8, a: 'laugh' }], expr: [{ t: 0, v: 'smirk' }, { t: 4.8, v: 'evil' }], holds: { item: 'gauntlet', rarity: 'rare', glow: 'rare', scale: 0.85 } }],
      fx: [{ type: 'label', actor: 'vex', text: 'RARE', color: 'rare', t0: 0.3, t1: 2.6 },
        { type: 'item', item: 'key', rarity: 'common', at: [-0.6, 4.2, 4.0], scale: 0.9, t0: 4.05, glow: false, sparkle: false, move: { t0: 4.05, t1: 5.3, to: [0, 1.2, -8], arc: 6, ease: 'lin' } },
        { type: 'burst', at: [0, 1.4, -8], color: '#7fd3ff', t0: 5.3, n: 80, speed: 6, grav: 6 }],
      cam: { p: [1.5, 5.0, 17], p2: [1.0, 4.6, 13.5], l: [0.3, 3.8, 1], l2: [0.2, 3.4, -1] },
      text: [{ s: 'cap', x: 'Then *Vex* showed up. The only kid in school with a %RARE.%', t1: 2.5 }, { s: 'say', who: 'VEX', c: '#a855f7', x: 'A _trash_ drop... for a _trash_ kid.', t0: 2.6, t1: 4.6 }, { s: 'cap', x: 'He threw it in the fountain.', t0: 4.7 }] },
    { dur: 5.4, env: { type: 'school', time: 'day' },
      actors: [{ id: 'kai', pos: [4, 0], move: [{ t0: 0, t1: 1.0, to: [3, -4.2], ease: 'in' }, { t0: 1.0, t1: 1.5, to: [2.6, -6.6], ease: 'out' }], anim: [{ t: 0, a: 'run' }, { t: 1.0, a: 'dive' }], ys: [{ t: 0, v: 0 }, { t: 1.45, v: 0.2 }], expr: 'determined', rot: 180 }],
      fx: [{ type: 'item', item: 'key', rarity: 'common', at: [3.0, 1.15, -8.6], scale: 0.9, rz: P / 2, spin: false, float: false, glowI: [{ t: 0, v: 0.25 }, { t: 2.6, v: 0.6 }, { t: 3.6, v: 1.0 }], glowColor: [{ t: 0, v: 'common' }, { t: 3.2, v: '#ffffff' }], light: 80, glowSize: 7 },
        { type: 'burst', at: [2.6, 1.6, -7], color: '#9fe3ff', t0: 1.45, n: 120, speed: 8, grav: 7 }, { type: 'shockwave', at: [2.8, 1.3, -8], color: '#9fe3ff', t0: 1.5, size: 5 }],
      cam: { p: [13, 7, 2], p2: [8.5, 4.6, -4.5], l: [3, 1.6, -6], l2: [3, 1.2, -8.4] },
      text: [{ s: 'cap', x: 'So I dove in after it.', t1: 2.4 }, { s: 'cap', x: 'But the second it touched the water...', t0: 2.5 }] },
    { dur: 6.0, env: { type: 'school', time: 'day' },
      actors: [{ id: 'kai', pos: [0, -6.5], y: 1.2, rot: 0, anim: [{ t: 0, a: 'hold' }, { t: 2.0, a: 'raise' }], expr: [{ t: 0, v: 'neutral' }, { t: 1.2, v: 'shock' }], holds: { item: 'key', rarity: 'unknown', glow: '#ffffff', scale: 0.8 } }],
      fx: [{ type: 'label', actor: 'kai', text: 'COMMON', color: 'common', t0: 0.2, h: 8.0, size: 76, glitchAt: 1.2, glitchDur: 1.3, to: '???', toColor: '#ffffff' },
        { type: 'glitch', t0: 1.2, t1: 2.4 }, { type: 'darken', t0: 1.2, amt: 0.7, fin: 0.8 }, { type: 'aura', actor: 'kai', color: '#e0e7ff', t0: 2.3, size: 10 }, { type: 'flash', t0: 2.5, dur: 0.4 }, { type: 'shake', t0: 2.5, t1: 3.2, amt: 1 }],
      cam: { p: [0, 3, 6], p2: [0, 3.6, 9.5], l: [0, 5.5, -6.5], fov: 55 },
      text: [{ s: 'cap', x: '...its label *changed.*', t0: 0.2, t1: 2.4, y: 0.8 }, { s: 'big', x: 'RARITY: ???', t0: 2.6, c: '#ffffff', y: 0.8 }] },
    { dur: 6.0, env: { type: 'tower', time: 'night', glow: '#fff2b0' },
      actors: [{ id: 'kai', pos: [0, 9], move: [{ t0: 0, t1: 6, to: [0, -2.5], ease: 'lin' }], rot: 180, anim: 'walk', expr: 'determined', holds: { item: 'key', rarity: 'unknown', glow: '#ffffff', scale: 0.7 } }],
      fx: [{ type: 'door', t0: 3.2, fin: 1.6 }, { type: 'light', at: [0, 6, -8], color: '#fff2b0', i: 60, d: 30, t0: 3.2, fin: 1.6 }],
      cam: { p: [3.5, 2.2, 17], p2: [2.2, 2.6, 7], l: [0, 6, -9], l2: [0, 8, -9] },
      text: [{ s: 'cap', x: 'Every drop *unlocks* something.', t1: 2.9 }, { s: 'cap', x: 'Mine pulled me to the one place we\'re told to *never* go.', t0: 3.0 }] },
    { dur: 3.6, env: { type: 'tower', time: 'night', glow: '#fff2b0' },
      actors: [{ id: 'kai', pos: [0, -7.6], rot: 180, anim: [{ t: 0, a: 'holdout' }, { t: 1.2, a: 'shock' }], expr: 'shock', holds: { item: 'key', rarity: 'unknown', glow: '#ffffff', scale: 0.7 } }],
      fx: [{ type: 'door', t0: 0, fin: 0.01 }, { type: 'light', at: [0, 6, -8], color: '#fff2b0', i: 70, d: 30, t0: 0.9, fin: 0.4 }, { type: 'flash', t0: 1.2, dur: 0.6, color: '#fff6d0' }, { type: 'burst', at: [0, 6, -8.6], color: '#fff2b0', t0: 1.2, n: 140, speed: 12, grav: 1 }, { type: 'shake', t0: 1.2, t1: 2.2, amt: 1.2 }, { type: 'speedlines', t0: 1.2, t1: 3.6, amt: 0.8 }],
      cam: { p: [0, 4, 2], p2: [0, 5, -1.5], l: [0, 6, -10] },
      text: [{ s: 'mid', x: 'The door *OPENED.*', t0: 1.3, y: 0.78 }] },
    { dur: 5.0, env: { type: 'tower', time: 'night', glow: '#fff2b0' },
      actors: [{ id: 'vex', pos: [11, -4], face: [0, -9], anim: [{ t: 0, a: 'crossed' }, { t: 2.7, a: 'point' }], expr: [{ t: 0, v: 'smirk' }, { t: 2.7, v: 'evil' }], holds: { item: 'gauntlet', rarity: 'rare', glow: 'rare', scale: 0.85 } },
        { id: 'kai', pos: [0, -8.5], rot: 180, anim: 'holdout', expr: 'shock' }],
      fx: [{ type: 'door', t0: 0, fin: 0.01 }, { type: 'light', at: [0, 6, -8], color: '#fff2b0', i: 60, d: 30 }, { type: 'aura', actor: 'vex', color: 'rare', t0: 2.7, size: 6, column: false, light: 30 }],
      cam: { p: [4.5, 5.0, 0.5], p2: [6.6, 4.9, -1.2], l: [11, 4.5, -4.2] },
      text: [{ s: 'cap', x: 'But I wasn\'t the *only one* watching.', t1: 2.6 }, { s: 'say', who: 'VEX', c: '#a855f7', x: 'Whatever\'s in there... is _MINE._', t0: 2.7 }] },
    { dur: 4.2, env: { type: 'tower', time: 'night', glow: '#fff2b0' },
      actors: [{ id: 'kai', pos: [0, -8.4], rot: 180, anim: 'holdout', expr: 'determined' }],
      fx: [{ type: 'door', t0: 0, fin: 0.01 }, { type: 'light', at: [0, 6, -8], color: '#fff2b0', i: 60, d: 30 }, { type: 'endcard', t0: 0.6, text: 'PART 2?', sub: 'WHAT\'S BEHIND THE DOOR?' }],
      cam: { orbit: { c: [0, 10, -12], r: 34, h: 6, h2: 14, a0: -25, a1: 15 } },
      text: [] },
  ],
};

import { MORE } from './stories_more.js';
export const STORIES = [S1, ...MORE];
