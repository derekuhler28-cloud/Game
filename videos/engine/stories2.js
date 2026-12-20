// Blockhaven Stories, season 2: little town stories told through real conversations.
// A scene is a list of beats. Timing comes from the recorded voices (see tools/compile2.mjs):
//   { who, line, to, anim, after, expr, cam, gap, act:{id:{anim,expr,move,dur,look,after}}, acts:[{dt,id,...}], fx:[{...,dt}], sfx:[{n,dt,g}] }
//   { nar: 'narrator line' }    { wait: seconds }    { who, sound:'bawk', text:'*BAWK!*' }
// cam: 'auto' | 'wide' | 'hold' | 'two:a,b' | 'close:a' | 'med:a' | 'ots:b>a' | 'low:a' | {p,l,p2,l2,fov}

const P = Math.PI;
export const LOOK2 = {
  maya: { skin: '#c68642', shirt: '#f472b6', jacket: '#7c3aed', hairStyle: 'ponytail', hair: '#2b1a10', pants: '#1e293b', shoes: '#f5f5f5', sleeve: 'long' },
  brooke: { skin: '#ffdbac', shirt: '#f8fafc', jacket: '#a855f7', hairStyle: 'long', hair: '#f3d27a', pants: '#e2e8f0', shoes: '#a855f7', sleeve: 'long', acc: ['chain'] },
  mayor: { skin: '#f1c27d', shirt: '#f8fafc', jacket: '#111827', hairStyle: 'short', hair: '#d4d4d8', pants: '#111827', shoes: '#111', sleeve: 'long', badge: '#f5b301', scale: 1.05 },
  finch: { skin: '#e0ac69', shirt: '#7c5c3b', hairStyle: 'short', hair: '#e5e5e5', pants: '#3f2a14', shoes: '#3f2a14', sleeve: 'long', acc: ['glasses'], stripe: '#e7d7c1' },
};

// ===================== 1. THE HATCHING =====================
const S1 = {
  id: 'hatching', title: 'The Hatching', seed: 101, narrator: 'maya',
  cast: {
    maya: { name: 'MAYA', voice: 'af_heart', speed: 1.06, color: '#f472b6', look: LOOK2.maya },
    brooke: { name: 'BROOKE', voice: 'af_bella', speed: 1.04, color: '#c084fc', look: LOOK2.brooke },
    mayor: { name: 'MAYOR', voice: 'am_onyx', speed: 1.0, color: '#fbbf24', look: LOOK2.mayor },
    finch: { name: 'MR. FINCH', voice: 'bm_george', speed: 0.98, color: '#a3e635', look: LOOK2.finch },
    chick: { name: 'CHICKEN', kind: 'chicken', color: '#fbbf24' },
    rex: { name: 'REX', kind: 'wolf', color: '#64748b' },
    duck1: { kind: 'duck' }, duck2: { kind: 'duck' }, cat: { kind: 'cat', color: '#9ca3af' },
  },
  scenes: [
    { env: { type: 'hall', time: 'day', banner: 'HATCHING DAY', prop: 'eggs', podiumX: 0, chairs: false, particles: 'dust' }, side: [0, 1], lead: 0.2,
      actors: [
        { id: 'mayor', pos: [0, -16.3], y: 2.45, face: 'cam', anim: 'idle' },
        { id: 'brooke', pos: [-5.4, -14.2], y: 2.45, face: [0, 8], anim: 'crossed', expr: 'smirk' },
        { id: 'maya', pos: [5.4, -14.2], y: 2.45, face: [0, 8], anim: 'idle', expr: 'worried' },
        { id: 'rex', pos: [-8, -12.6], y: 2.45, face: [0, 10], anim: 'idle', appear: 'b5', scale: 0.95 },
        { id: 'chick', pos: [8, -16], y: 4.95, face: [0, 10], anim: 'idle', appear: 'b9', scale: 1.0 },
      ],
      lowcrowd: { at: [0, -16], r0: 20, r1: 34, a0: 0.3 * P, a1: 0.7 * P, n: 170, cheer: 0 },
      fx: [{ type: 'egg', at: [-8, 6.2, -16], rarity: 'epic', color: '#c084fc', scale: 1.1, crack: 'b5-1.4', hatch: 'b5' }, { type: 'egg', at: [8, 6.2, -16], rarity: 'common', color: '#fde68a', scale: 1.1, crack: 'b9-1.4', hatch: 'b9' }],
      beats: [
        { nar: 'In Blockhaven, on your sixteenth birthday, the town gives you an egg.', cam: { p: [0, 13, 30], p2: [0, 9, 18], l: [0, 6, -14], fov: 48 } },
        { nar: 'Whatever hatches out of it is your partner for life.', cam: { p: [-14, 6, -4], p2: [-11, 6, -6], l: [-6, 5.5, -16], fov: 42 } },
        { who: 'mayor', line: 'Brooke Sterling! Your egg, please.', to: 'brooke', cam: 'med:mayor', act: { brooke: { look: [-8, -16] } } },
        { wait: 1.5, cam: { p: [-3, 6.5, -4], p2: [-4, 6.8, -6], l: [-7.5, 5.5, -15], fov: 40 }, act: { brooke: { anim: 'crossed', look: [-8, -16] } }, sfx: [{ n: 'crack', dt: 0.1 }, { n: 'crack', dt: 0.8 }] },
        { wait: 1.4, cam: { p: [-6, 5, -2], p2: [-6.5, 5.2, -3.5], l: [-8, 4, -13], fov: 44 }, sfx: [{ n: 'hatch', dt: 0 }, { n: 'crowd_ooh', dt: 0.3 }], fx: [{ type: 'burst', at: [-8, 6, -16], color: '#c084fc', dt: 0, n: 140, speed: 9, grav: 5 }], act: { rex: { anim: 'idle' } } },
        { who: 'brooke', line: 'A wolf. Obviously.', to: 'cam', expr: 'smirk', anim: 'hipsTalk', after: 'hips', cam: 'close:brooke', sfx: [{ n: 'applause', dt: 0.2, g: 0.6 }] },
        { who: 'mayor', line: 'Maya Reyes! You\'re next.', to: 'maya', cam: 'med:mayor', act: { maya: { look: [8, -16] } } },
        { who: 'maya', line: 'Please be cool. Please be cool. Please be cool.', to: [8, -16], expr: 'worried', anim: 'talk', after: 'idle', cam: 'close:maya', sfx: [{ n: 'crack', dt: 1.1 }] },
        { wait: 1.2, cam: { p: [7, 6.5, -6], p2: [7.5, 6.6, -8], l: [8, 6, -16], fov: 40 }, sfx: [{ n: 'crack', dt: 0.2 }] },
        { wait: 0.9, cam: 'hold', sfx: [{ n: 'hatch', dt: 0, g: 0.6 }], fx: [{ type: 'burst', at: [8, 6, -16], color: '#fde68a', dt: 0, n: 90, speed: 6, grav: 5 }] },
        { who: 'chick', sound: 'bawk', text: '*BAWK.*', cam: { p: [8, 6.3, -11.5], p2: [8, 6.1, -12.4], l: [8, 5.9, -16], fov: 40 } },
        { wait: 0.6, cam: { p: [0, 9, 10], l: [0, 4, -14], fov: 50 }, sfx: [{ n: 'crowd_laugh', dt: 0 }], act: { maya: { expr: 'shock', anim: 'shock' }, brooke: { anim: 'laugh', expr: 'laugh' } } },
        { who: 'brooke', line: 'A chicken? Wow, Maya. That\'s honestly perfect for you.', to: 'maya', expr: 'smirk', anim: 'laughpoint', after: 'crossed', cam: 'ots:maya>brooke' },
        { who: 'maya', line: 'Okay. Hi there. You\'re... very small.', to: 'chick', expr: 'worried', anim: 'talk', after: 'idle', cam: { p: [12, 7.2, -8], p2: [11.5, 7, -9], l: [7, 5.6, -15.5], fov: 44 } },
        { who: 'chick', sound: 'bawk', text: '*Bawk.*', cam: 'hold', gap: 0.5 },
      ] },
    { env: { type: 'street2', time: 'day', particles: 'dust' }, side: [0, 1], trans: 'dissolve', lead: 0.1,
      actors: [
        { id: 'maya', pos: [-16, -7.6], move: [{ t0: 0, t1: 4.6, to: [-3.5, -7.6], ease: 'lin' }], anim: [{ t: 0, a: 'walk' }, { t: 4.6, a: 'idle' }], expr: 'smile' },
        { id: 'chick', pos: [-18, -6.4], move: [{ t0: 0, t1: 4.8, to: [-5.6, -6.4], ease: 'lin' }], anim: [{ t: 0, a: 'walk' }, { t: 4.8, a: 'idle' }] },
        { id: 'brooke', pos: [16, -7.6], move: [{ t0: 0.8, t1: 3.9, to: [5, -7.6], ease: 'out' }], anim: [{ t: 0, a: 'walk' }, { t: 3.9, a: 'hips' }], expr: 'smirk' },
        { id: 'rex', pos: [18, -6.0], move: [{ t0: 0.8, t1: 4.0, to: [7.2, -6.0], ease: 'out' }], anim: [{ t: 0, a: 'walk' }, { t: 4.0, a: 'idle' }] },
        { id: 'finch', pos: [-1, -10.3], face: [0, 0], anim: 'idle', expr: 'neutral' },
        { id: 'duck1', pos: [-4, 6], scale: 1.0 }, { id: 'duck2', pos: [-1.5, 7.5], scale: 0.95 }, { id: 'cat', pos: [9, 5.5], scale: 0.9 },
      ],
      beats: [
        { nar: 'The next morning, I took her for a walk.', cam: { p: [-13, 4.5, 7], p2: [-6, 4.5, 8], l: [-12, 2.5, -7], l2: [-4, 2.5, -7], fov: 48 } },
        { who: 'brooke', line: 'Look, Rex. Breakfast.', to: 'chick', anim: 'hipsTalk', after: 'hips', cam: 'med:brooke', act: { maya: { look: 'brooke', expr: 'annoyed' } } },
        { wait: 1.6, cam: { p: [1.5, 3.4, 4], p2: [2.2, 3.1, 2.8], l: [6.5, 1.8, -6], fov: 44 }, act: { rex: { anim: 'whimper', look: 'chick' } }, sfx: [{ n: 'whimper', dt: 0.2 }] },
        { who: 'brooke', line: 'Rex? Rex! What are you doing? Get up!', to: 'rex', expr: 'shock', anim: 'talk', after: 'shock', cam: 'close:brooke' },
        { wait: 2.0, cam: { p: [-2, 7, 13], p2: [-2.5, 6.4, 10], l: [-2, 1, -5], fov: 50 },
          acts: [{ dt: 0, id: 'duck1', move: [-4.5, -4.4], dur: 1.6, anim: 'walk', after: 'bow', look: 'chick' }, { dt: 0.2, id: 'duck2', move: [-2.3, -4.6], dur: 1.6, anim: 'walk', after: 'bow', look: 'chick' }, { dt: 0.4, id: 'cat', move: [-0.5, -5.2], dur: 1.8, anim: 'walk', after: 'bow', look: 'chick' }],
          sfx: [{ n: 'quack', dt: 0.3 }, { n: 'meow', dt: 1.2, g: 0.7 }] },
        { who: 'maya', line: 'Why is everyone... bowing?', to: 'finch', expr: 'shock', cam: 'close:maya', act: { brooke: { expr: 'shock', anim: 'shock' } } },
        { who: 'finch', line: 'Kid. In eighty years, I\'ve only seen that once.', to: 'maya', anim: 'talk', expr: 'neutral', cam: 'med:finch' },
        { who: 'finch', line: 'That\'s not a chicken. That\'s the one they all answer to.', to: 'maya', anim: 'explain', cam: 'ots:maya>finch' },
        { who: 'chick', sound: 'bawk', text: '*BAWK!*', cam: { p: [-5.6, 1.6, -2.4], p2: [-5.6, 1.5, -3.2], l: [-5.6, 1.4, -6.4], fov: 42 }, act: { chick: { anim: 'flap' } } },
        { who: 'maya', line: 'Huh. Okay then.', to: 'cam', expr: 'grin', anim: 'hips', after: 'hips', cam: { p: [-3.5, 4.8, -0.4], p2: [-3.5, 4.7, -1.8], l: [-3.5, 4.4, -7.6], fov: 42 }, gap: 0.9 },
      ] },
  ],
};

import { MORE2 } from './stories2b.js';
export const STORIES2 = [S1, ...MORE2];
