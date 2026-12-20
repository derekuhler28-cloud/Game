"""Record every season-2 line with Kokoro (offline neural TTS) and measure it.

usage: python3 tools/voice2.py [storyIdx|all]
Reads  build/s2/lines.json (from `node tools/compile2.mjs lines`)
Writes build/s2/clips/<hash>.wav   (44.1 kHz mono, trimmed, level-matched)
       build/s2/voice/<story>.json  {key: {dur, words:[{w,t0,t1}], env:'0123..' (mouth openness at 30 fps), file}}
Word times come from forced alignment with faster-whisper, so captions light up as each word is said.
"""
import json, os, sys, re, hashlib, wave, difflib, warnings
import numpy as np

warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S2 = os.path.join(ROOT, 'build', 's2')
KDIR = os.path.join(ROOT, 'voices', 'kokoro')
SR = 44100

_k = None
_w = None


def kokoro():
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(os.path.join(KDIR, 'kokoro-v1.0.onnx'), os.path.join(KDIR, 'voices-v1.0.bin'))
    return _k


def whisper():
    global _w
    if _w is None:
        from faster_whisper import WhisperModel
        _w = WhisperModel('small.en', device='cpu', compute_type='int8')
    return _w


def speak_text(t):
    """What the TTS reads: strip caption markup, keep punctuation for natural prosody."""
    s = re.sub(r'[*_%~+^=]', '', t)
    s = s.replace('—', ', ').replace('…', '...')
    return s


def resample(x, sr_in, semis=0.0):
    rate = 2 ** (semis / 12)
    n_out = int(len(x) * SR / sr_in / rate)
    src = np.arange(n_out) * rate * sr_in / SR
    return np.interp(src, np.arange(len(x)), x)


def synth(line):
    voice = line['voice']
    k = kokoro()
    if '+' in voice:  # blend two voices, e.g. "af_heart+af_sky"
        a, b = voice.split('+')
        style = (k.get_voice_style(a) + k.get_voice_style(b)) / 2
        x, sr = k.create(speak_text(line['text']), voice=style, speed=line['speed'], lang='en-us')
    else:
        x, sr = k.create(speak_text(line['text']), voice=voice, speed=line['speed'], lang='en-us')
    x = x.astype(np.float64)
    a = np.abs(x); th = 0.01 * a.max(); nz = np.where(a > th)[0]
    if len(nz):
        x = x[max(0, nz[0] - int(0.02 * sr)): nz[-1] + int(0.06 * sr)]
    y = resample(x, sr, line.get('pitch', 0))
    # gentle de-ess / warmth: tiny lowpass blend
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.1
    pk = np.max(np.abs(y))
    if pk > 0.95:
        y *= 0.95 / pk
    return y


def norm_word(w):
    return re.sub(r"[^a-z0-9']", '', w.lower())


def align(y, text):
    """Script words with start/end times (seconds), using whisper word timestamps."""
    words = [w for w in text.split() if w.strip()]
    disp = [re.sub(r'[*_%~+^=]', '', w) for w in words]
    x16 = resample(y, SR, 0)  # copy
    x16 = np.interp(np.arange(0, len(y), SR / 16000), np.arange(len(y)), y).astype(np.float32)
    x16 = np.concatenate([np.zeros(3200, np.float32), x16, np.zeros(3200, np.float32)])
    segs, _ = whisper().transcribe(x16, beam_size=3, word_timestamps=True, language='en', initial_prompt=speak_text(text))
    ww = []
    for s in segs:
        for w in s.words or []:
            ww.append((norm_word(w.word), max(0.0, w.start - 0.2), max(0.0, w.end - 0.2)))
    dur = len(y) / SR
    A = [norm_word(w) for w in disp]
    B = [w[0] for w in ww]
    t0 = [None] * len(A); t1 = [None] * len(A)
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1):
                t0[i1 + k] = ww[j1 + k][1]; t1[i1 + k] = ww[j1 + k][2]
        elif tag == 'replace' and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                t0[i1 + k] = ww[j1 + k][1]; t1[i1 + k] = ww[j1 + k][2]
        elif tag == 'replace' and j2 > j1:  # spread the matched span across the script words by length
            s0, s1 = ww[j1][1], ww[j2 - 1][2]
            L = [max(1, len(A[i])) for i in range(i1, i2)]; tot = sum(L); acc = 0
            for k, i in enumerate(range(i1, i2)):
                t0[i] = s0 + (s1 - s0) * acc / tot; acc += L[k]; t1[i] = s0 + (s1 - s0) * acc / tot
    # fill gaps by interpolation (by character length)
    n = len(A)
    i = 0
    while i < n:
        if t0[i] is None:
            j = i
            while j < n and t0[j] is None:
                j += 1
            a = t1[i - 1] if i > 0 else 0.0
            b = t0[j] if j < n else dur
            L = [max(1, len(A[k])) for k in range(i, j)]; tot = sum(L); acc = 0
            for k in range(i, j):
                t0[k] = a + (b - a) * acc / tot; acc += L[k - i]; t1[k] = a + (b - a) * acc / tot
            i = j
        else:
            i += 1
    for k in range(1, n):  # monotonic
        t0[k] = max(t0[k], t0[k - 1] + 0.02)
        t1[k] = max(t1[k], t0[k] + 0.08)
    heard = ' '.join(B)
    return [{'w': disp[k], 't0': round(t0[k], 3), 't1': round(min(t1[k], dur + 0.2), 3)} for k in range(n)], heard


def mouth_env(y):
    hop = SR // 30
    n = int(np.ceil(len(y) / hop))
    r = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    r = r / (np.percentile(r, 95) + 1e-9)
    r = np.convolve(r, [0.25, 0.5, 0.25], 'same')
    lv = np.digitize(r, [0.12, 0.38, 0.7])
    return ''.join(str(int(v)) for v in lv)


def main():
    lines = json.load(open(os.path.join(S2, 'lines.json')))
    arg = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if arg != 'all':
        lines = [l for l in lines if l['story'] == int(arg)]
    os.makedirs(os.path.join(S2, 'clips'), exist_ok=True)
    os.makedirs(os.path.join(S2, 'voice'), exist_ok=True)
    by_story = {}
    for l in lines:
        h = hashlib.md5(json.dumps([l['text'], l['voice'], l['speed'], l.get('pitch', 0), 'v3']).encode()).hexdigest()[:16]
        f = os.path.join(S2, 'clips', h + '.wav')
        meta_f = f.replace('.wav', '.json')
        if os.path.exists(f) and os.path.exists(meta_f):
            meta = json.load(open(meta_f))
        else:
            y = synth(l)
            with wave.open(f, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
                w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
            words, heard = align(y, l['text'])
            meta = {'dur': round(len(y) / SR, 3), 'words': words, 'env': mouth_env(y), 'heard': heard}
            json.dump(meta, open(meta_f, 'w'))
            print(f"  {l['key']:8} {l['who']:8} {meta['dur']:5.2f}s  {l['text'][:60]!r}  heard: {heard[:60]!r}")
        meta['file'] = os.path.relpath(f, ROOT)
        by_story.setdefault(l['story'], {})[l['key']] = meta
    for s, d in by_story.items():
        json.dump(d, open(os.path.join(S2, 'voice', f'{s}.json'), 'w'))
        print('story', s, 'lines', len(d), 'speech', round(sum(v['dur'] for v in d.values()), 1), 's')


if __name__ == '__main__':
    main()
