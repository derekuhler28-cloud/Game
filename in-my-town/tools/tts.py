#!/usr/bin/env python3
"""Make the narration for one video.

Reads   videos/<slug>/story.json
Writes  videos/<slug>/out/voice.wav    (48 kHz mono, all lines joined with pauses)
        videos/<slug>/out/words.json   (every script word with start/end time and speaker)
        videos/<slug>/out/env.json     (mouth-open envelope per speaker, one value per frame)
        videos/<slug>/out/lines/*.wav  (each line on its own, already pitched, cached)

Each line is made with Kokoro, pitched with ffmpeg rubberband (tempo kept) so the
adult voices sound like kids, then timed word by word with faster-whisper.

Usage: python3 tools/tts.py videos/01-the-egg [--force]
"""
import json, os, re, subprocess, sys, hashlib, difflib
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
FPS = 30

_kokoro = None
_whisper = None


def kokoro():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(ROOT, 'models/kokoro-v1.0.onnx'),
                         os.path.join(ROOT, 'models/voices-v1.0.bin'))
    return _kokoro


def whisper():
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        _whisper = WhisperModel('small.en', device='cpu', compute_type='int8')
    return _whisper


def style_for(v):
    """v['voice'] is a Kokoro voice name, or a blend like 'am_michael:0.6+am_puck:0.4'."""
    k = kokoro()
    spec = v['voice']
    if '+' not in spec and ':' not in spec:
        return spec
    style = None
    for part in spec.split('+'):
        name, w = (part.split(':') + ['1'])[:2]
        s = k.get_voice_style(name) * float(w)
        style = s if style is None else style + s
    return style


def trim(a, sr, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(0.02 * sr))
    e = min(len(a), idx[-1] + int(0.06 * sr))
    return a[s:e]


def make_line(text, v, path):
    k = kokoro()
    audio, sr = k.create(text, voice=style_for(v), speed=v.get('speed', 1.0), lang=v.get('lang', 'en-us'))
    audio = trim(np.asarray(audio, dtype=np.float32), sr)
    raw = path + '.raw.wav'
    sf.write(raw, audio, sr)
    pitch = v.get('pitch', 1.0)
    filt = [f'aresample={SR}']
    if abs(pitch - 1.0) > 1e-3:
        filt.insert(0, f'rubberband=pitch={pitch}:formant=shifted:transients=smooth')
    if v.get('whisper'):
        filt.append('highpass=f=250,volume=0.8')
    if v.get('deep'):
        filt.append('lowpass=f=5000')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', ','.join(filt), '-ac', '1', path], check=True)
    os.remove(raw)


def norm(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())


def align(script_words, clip_path, dur):
    """Return [(t0,t1)] for each script word inside the clip."""
    from scipy.signal import resample_poly
    a16, _sr = sf.read(clip_path, dtype='float32')
    a16 = resample_poly(a16, 1, 3).astype(np.float32)
    segs, _ = whisper().transcribe(a16, language='en', word_timestamps=True, beam_size=5,
                                   initial_prompt=' '.join(script_words), vad_filter=False)
    hw = []
    for s in segs:
        for w in (s.words or []):
            if norm(w.word):
                hw.append((norm(w.word), w.start, w.end))
    a = [norm(w) for w in script_words]
    b = [h[0] for h in hw]
    times = [None] * len(a)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1):
                times[i1 + k] = (hw[j1 + k][1], hw[j1 + k][2])
        elif tag == 'replace' and j2 > j1:
            t0, t1 = hw[j1][1], hw[j2 - 1][2]
            spread(times, script_words, i1, i2, t0, t1)
    # fill words whisper missed, between known neighbours
    i = 0
    n = len(a)
    while i < n:
        if times[i] is None:
            j = i
            while j < n and times[j] is None:
                j += 1
            t0 = times[i - 1][1] if i > 0 else 0.03
            t1 = times[j][0] if j < n else dur - 0.03
            if t1 <= t0:
                t1 = t0 + 0.12 * (j - i)
            spread(times, script_words, i, j, t0, t1)
            i = j
        else:
            i += 1
    # keep monotonic and inside the clip
    out = []
    last = 0.0
    for t0, t1 in times:
        t0 = max(t0, last)
        t1 = max(t1, t0 + 0.06)
        t1 = min(t1, dur)
        out.append((t0, t1))
        last = t0 + 0.02
    return out


def spread(times, words, i1, i2, t0, t1):
    lens = [max(1, len(norm(w))) + 1 for w in words[i1:i2]]
    tot = sum(lens)
    t = t0
    for k, L in enumerate(lens):
        d = (t1 - t0) * L / tot
        times[i1 + k] = (t, t + d)
        t += d


def main():
    vdir = os.path.abspath(sys.argv[1])
    force = '--force' in sys.argv
    story = json.load(open(os.path.join(vdir, 'story.json')))
    out = os.path.join(vdir, 'out')
    ldir = os.path.join(out, 'lines')
    os.makedirs(ldir, exist_ok=True)
    voices = story['voices']
    lead = story.get('lead', 0.15)
    gap_default = story.get('gap', 0.28)

    pieces = []      # (audio, speaker)
    words = []
    lines = []
    t = lead
    pieces.append((np.zeros(int(lead * SR), np.float32), None))
    for li, line in enumerate(story['lines']):
        if 'pause' in line:
            pieces.append((np.zeros(int(line['pause'] * SR), np.float32), None))
            t += line['pause']
            continue
        spk = line['s']
        v = voices[spk]
        key = hashlib.md5(json.dumps([line['text'], v], sort_keys=True).encode()).hexdigest()[:10]
        path = os.path.join(ldir, f'{li:03d}_{spk}_{key}.wav')
        if force or not os.path.exists(path):
            make_line(line.get('say', line['text']), v, path)
        audio, sr = sf.read(path, dtype='float32')
        spks = [spk]
        if line.get('with'):
            # two characters say the line at the same time
            v2 = voices[line['with']]
            key2 = hashlib.md5(json.dumps([line['text'], v2], sort_keys=True).encode()).hexdigest()[:10]
            path2 = os.path.join(ldir, f'{li:03d}_{line["with"]}_{key2}.wav')
            if force or not os.path.exists(path2):
                make_line(line.get('say', line['text']), v2, path2)
            a2, _ = sf.read(path2, dtype='float32')
            n = max(len(audio), len(a2))
            audio = (np.pad(audio, (0, n - len(audio))) * .62 + np.pad(a2, (0, n - len(a2))) * .62).astype(np.float32)
            spks.append(line['with'])
        dur = len(audio) / SR
        cache = path + '.align.json'
        sw = line['text'].split()
        if os.path.exists(cache) and not force:
            tw = json.load(open(cache))
        else:
            tw = align(sw, path, dur)
            json.dump(tw, open(cache, 'w'))
        for wi, (w, (a0, a1)) in enumerate(zip(sw, tw)):
            words.append({'w': w, 't0': round(t + a0, 3), 't1': round(t + a1, 3), 's': spk, 'line': li})
        lines.append({'s': spk, 'text': line['text'], 't0': round(t, 3), 't1': round(t + dur, 3), 'i': li})
        pieces.append((audio * v.get('gain', 1.0), spks))
        t += dur
        g = line.get('gap')
        if g is None:
            g = 0.1 if line['text'].rstrip().endswith(',') else gap_default
        pieces.append((np.zeros(int(g * SR), np.float32), None))
        t += g
        print(f'{t:6.2f}s  {spk:8s} {line["text"]}')

    voice = np.concatenate([p[0] for p in pieces])
    peak = np.max(np.abs(voice))
    if peak > 0:
        voice = voice / peak * 0.89
    sf.write(os.path.join(out, 'voice.wav'), voice, SR)

    # mouth envelope per speaker, one value per video frame
    nfr = int(np.ceil(len(voice) / SR * FPS)) + 1
    env = {}
    pos = 0
    for audio, spk in pieces:
        n = len(audio)
        for spk in (spk or []):
            e = env.setdefault(spk, np.zeros(nfr))
            hop = SR // FPS
            for f in range(pos // hop, min(nfr, (pos + n) // hop + 1)):
                s0 = f * hop - pos
                seg = audio[max(0, s0):max(0, s0 + hop)]
                if len(seg):
                    e[f] = max(e[f], float(np.sqrt(np.mean(seg ** 2))))
        pos += n
    for k in env:
        m = np.percentile(env[k][env[k] > 0], 95) if np.any(env[k] > 0) else 1
        env[k] = [round(min(1.0, x / m), 3) for x in env[k]]
    json.dump({'fps': FPS, 'speakers': env}, open(os.path.join(out, 'env.json'), 'w'))
    json.dump({'duration': round(len(voice) / SR, 3), 'words': words, 'lines': lines},
              open(os.path.join(out, 'words.json'), 'w'), indent=0)
    print(f'voice length {len(voice) / SR:.2f}s, {len(words)} words')


if __name__ == '__main__':
    main()
