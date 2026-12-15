// Builds the voice-over + music bed for every video and a timeline the 3D scene follows.
// Usage: node build-audio.mjs <piperDir> <botVoice.onnx> <personVoice.onnx>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Usage: node build-audio.mjs [ids...]   (default: every tip in scripts.json)
// Piper lives in $PIPER_DIR (default /opt/piper): piper/piper plus en-us-lessac-medium/ and en-us-ryan-medium/.
const PIPER = process.env.PIPER_DIR || '/opt/piper';
const piperDir = path.join(PIPER, 'piper');
const botVoice = path.join(PIPER, 'en-us-lessac-medium', 'en-us-lessac-medium.onnx');
const personVoice = path.join(PIPER, 'en-us-ryan-medium', 'en-us-ryan-medium.onnx');
const onlyIds = process.argv.slice(2).map(Number);
const SR = 44100, FPS = 30;
const INTRO = 1.0, GAP_SWITCH = 0.45, GAP_SAME = 0.3, OUTRO = 2.4;
const outDir = path.resolve('build');
fs.mkdirSync(outDir, { recursive: true });
const scripts = JSON.parse(fs.readFileSync('scripts.json', 'utf8'));

function tts(text, who, file, override) {
  // A recording dropped into voices/ (e.g. voices/v3-l1.wav) replaces the synthetic voice for that line.
  if (fs.existsSync(override)) {
    const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', override, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
      '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
    return new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
  }
  const raw = file + '.piper.wav';
  execFileSync(path.join(piperDir, 'piper'), ['-m', who === 'bot' ? botVoice : personVoice, '-f', raw,
    '--length_scale', who === 'bot' ? '1.04' : '0.95', '--sentence_silence', '0.15'],
    { input: text, stdio: ['pipe', 'ignore', 'ignore'] });
  // Bot: natural, calm and warm (no pitch shift): a little low-end warmth, softened highs, light room.
  const filt = who === 'bot'
    ? 'aresample=44100,highpass=f=70,equalizer=f=220:t=q:w=1:g=2.5,equalizer=f=6500:t=q:w=1.2:g=-2.5,aecho=0.8:0.5:18:0.08'
    : 'aresample=44100,highpass=f=80';
  const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', raw, '-af', filt, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'],
    { maxBuffer: 1 << 28 });
  return new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
}

// Gentle procedural music bed: pentatonic plucks + soft bass, 96 BPM.
function music(len, seed) {
  const out = new Float32Array(len);
  const beat = 60 / 96;
  const scale = [0, 2, 4, 7, 9, 12, 14, 16];
  const root = 261.63 * Math.pow(2, ((seed * 5) % 12 - 5) / 12);
  let r = seed * 9301 + 49297;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const notes = [];
  for (let t = 0, i = 0; t < len / SR; t += beat / 2, i++) {
    if (i % 8 === 0) notes.push({ t, f: root / 2 * Math.pow(2, [0, 5, 7, 3][(i / 8) % 4] / 12), a: 0.09, d: 2.2, bass: true });
    if (rnd() < 0.62) notes.push({ t, f: root * Math.pow(2, scale[Math.floor(rnd() * scale.length)] / 12), a: 0.05, d: 0.5 });
  }
  for (const n of notes) {
    const s0 = Math.floor(n.t * SR), n1 = Math.min(len, s0 + Math.floor(n.d * 3 * SR));
    for (let s = s0; s < n1; s++) {
      const x = (s - s0) / SR;
      const env = Math.min(1, x * 200) * Math.exp(-x / n.d * 3);
      const w = n.bass ? Math.sin(2 * Math.PI * n.f * x) : Math.sin(2 * Math.PI * n.f * x) + 0.3 * Math.sin(4 * Math.PI * n.f * x);
      out[s] += n.a * env * w;
    }
  }
  return out;
}

for (const v of scripts.filter(v => !onlyIds.length || onlyIds.includes(v.id))) {
  const lineAudio = v.lines.map((l, i) => tts(l.text, l.who, path.join(outDir, `v${v.id}-l${i}`), path.join('voices', `v${v.id}-l${i}.wav`)));
  const segs = [];
  let t = INTRO;
  v.lines.forEach((l, i) => {
    if (i > 0) t += v.lines[i - 1].who === l.who ? GAP_SAME : GAP_SWITCH;
    const dur = lineAudio[i].length / SR;
    segs.push({ who: l.who, text: l.caption || l.text, start: +t.toFixed(3), end: +(t + dur).toFixed(3) });
    t += dur;
  });
  const total = t + OUTRO;
  const len = Math.ceil(total * SR);
  const voice = new Float32Array(len);
  segs.forEach((s, i) => voice.set(lineAudio[i].subarray(0, len - Math.floor(s.start * SR)), Math.floor(s.start * SR)));

  // Mouth envelope per frame per speaker.
  const frames = Math.ceil(total * FPS);
  const env = { bot: new Array(frames).fill(0), person: new Array(frames).fill(0) };
  for (let f = 0; f < frames; f++) {
    const a = Math.floor(f / FPS * SR), b = Math.min(len, Math.floor((f + 1) / FPS * SR));
    let sum = 0;
    for (let s = a; s < b; s++) sum += voice[s] * voice[s];
    const rms = Math.sqrt(sum / Math.max(1, b - a));
    const tt = f / FPS;
    const seg = segs.find(s => tt >= s.start && tt <= s.end);
    if (seg) env[seg.who][f] = +Math.min(1, rms * 6).toFixed(3);
  }

  const bed = music(len, v.id);
  const mix = Buffer.alloc(len * 4);
  for (let s = 0; s < len; s++) {
    const tt = s / SR;
    const fade = Math.min(1, tt / 0.6, (total - tt) / 0.8);
    const talking = segs.some(g => tt > g.start - 0.1 && tt < g.end + 0.1);
    const m = bed[s] * (talking ? 0.55 : 1) * fade;
    mix.writeFloatLE(Math.max(-1, Math.min(1, voice[s] * 0.95 + m)), s * 4);
  }
  const rawPath = path.join(outDir, `audio-${v.id}.f32`);
  fs.writeFileSync(rawPath, mix);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', rawPath,
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', String(SR), path.join(outDir, `audio-${v.id}.wav`)]);
  fs.unlinkSync(rawPath);
  fs.writeFileSync(path.join(outDir, `timeline-${v.id}.json`),
    JSON.stringify({ ...v, duration: +total.toFixed(3), fps: FPS, segments: segs, env }));
  console.log(`video ${v.id}: ${total.toFixed(1)}s`);
}
