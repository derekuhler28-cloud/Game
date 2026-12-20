"""Narration + character voices for a Blockhaven story (offline Piper TTS).

usage: python3 tools/narrate.py <storyIndex|all>
Reads build/stories.json, voices from videos/voices/*.onnx.
Writes build/narr/<idx>.json  (per-scene time warp + clip list)
       build/narr/<idx>-voice.wav (mono 44.1 kHz voice track on the new timeline)

Every caption is spoken when it appears. If a line needs more time than its caption window,
the line is read a little faster (down to ~0.75 length scale) and the rest of the gap is made
by slowing that part of the scene (a piecewise-linear time warp the engine and audio both follow).
"""
import json, os, re, sys, wave, warnings
import numpy as np

warnings.filterwarnings('ignore')
from piper_tts import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = os.path.join(ROOT, 'voices')
SR = 44100
MAX_TOTAL = 59.4

# narrator per story: female first-person narrators for Mira, Nova, Ivy, Tess
NARRATOR = {0: 'ryan', 1: 'lessac', 2: 'ryan', 3: 'lessac', 4: 'ryan', 5: 'lessac', 6: 'ryan', 7: 'lessac', 8: 'ryan', 9: 'ryan'}
MODEL = {
    'ryan': 'en_US-ryan-high', 'lessac': 'en_US-lessac-high', 'joe': 'en_US-joe-medium', 'hfcm': 'en_US-hfc_male-medium',
    'alan': 'en_GB-alan-medium', 'hfcf': 'en_US-hfc_female-medium', 'kristin': 'en_US-kristin-medium', 'gran': 'en_GB-southern_english_female-low',
}
# speaker -> (voice, semitones, length-scale multiplier, gain)
SPEAKERS = {
    'VEX': ('joe', -1.0, 1.0, 1.0), 'DAX': ('hfcm', -1.0, 1.0, 1.0), 'ROOK': ('joe', -1.5, 1.0, 1.0),
    'BRAX': ('hfcm', -2.5, 1.05, 1.0), 'BRAKK': ('joe', -3.0, 1.05, 1.0), 'CROWE': ('hfcm', -2.0, 1.05, 1.0),
    'COLE': ('joe', -0.5, 1.0, 1.0), 'HALDEN': ('alan', -2.5, 1.08, 1.0), 'KIRA': ('hfcf', 0.8, 0.95, 1.0),
    'SABLE': ('kristin', -1.5, 1.05, 1.0), 'GRANDMA': ('gran', -1.0, 1.0, 1.0),
}
KIDS = [('joe', 1.0, 1.0), ('hfcf', 0.5, 0.45), ('kristin', 1.5, 0.35)]

OVERRIDES = {
    'RARITY: ???': 'Rarity: unknown!',
    '^1 PER CENTURY^': 'One. Per. Century.',
    'Rule #1: a drop belongs to the *first hand* that touches it.': 'Rule number one: a drop belongs to the first hand that touches it.',
    'ROOK|W-what *IS* that?!': 'Wait... what is that?!',
    'BRAKK|W-wait. What\'s your _damage?!_': 'Wait... what\'s your damage?!',
    '^A REAL DROP.^': 'A real, honest drop.',
}

_loaded = {}


def voice(name):
    if name not in _loaded:
        _loaded[name] = PiperVoice.load(os.path.join(VOICES, MODEL[name] + '.onnx'))
    return _loaded[name]


def clean(x):
    s = re.sub(r'[*_%~+^=]', '', x)
    s = re.sub(r'\b([A-Z][A-Z\'’]+)\b', lambda m: m.group(1).lower(), s)  # ALL-CAPS words read as normal words
    s = s.strip()
    if s.startswith('...'):
        s = s[3:].lstrip()
    s = re.sub(r'\.\.\.(?=\s*\S)', ',', s)  # mid-line ellipsis -> short pause
    s = s[:1].upper() + s[1:]
    s = re.sub(r'\bi\b', 'I', s)
    s = re.sub(r"\bi'", "I'", s)
    return s


def synth(vname, text, ls, semis=0.0):
    v = voice(vname)
    chunks = list(v.synthesize(text, SynthesisConfig(length_scale=ls, noise_scale=0.6, noise_w_scale=0.7)))
    sr = chunks[0].sample_rate
    parts = []
    for i, c in enumerate(chunks):
        parts.append(c.audio_float_array.astype(np.float64))
        if i < len(chunks) - 1:
            parts.append(np.zeros(int(0.12 * sr)))
    x = np.concatenate(parts)
    # trim silence
    a = np.abs(x)
    th = 0.006 * a.max()
    nz = np.where(a > th)[0]
    if len(nz):
        x = x[max(0, nz[0] - int(0.01 * sr)): nz[-1] + int(0.09 * sr)]
    # resample to SR with optional pitch shift (resampling: lower pitch = slightly slower)
    rate = 2 ** (semis / 12)
    n_out = int(len(x) * SR / sr / rate)
    src = np.arange(n_out) * rate * sr / SR
    y = np.interp(src, np.arange(len(x)), x)
    return y / (np.max(np.abs(y)) + 1e-9)


def lines_for(story, si):
    """Spoken items per scene: (t0, kind, text, speaker)."""
    out = []
    for sc in story['scenes']:
        items = []
        for x in sc.get('text', []):
            s = x.get('s', 'cap')
            if s == 'top':
                continue
            who = x.get('who') if s == 'say' else None
            raw = x['x']
            txt = OVERRIDES.get(f'{who}|{raw}') or OVERRIDES.get(raw) or clean(raw)
            items.append({'t0': x.get('t0', 0), 'style': s, 'text': txt, 'who': who})
        for f in sc.get('fx', []):
            if f.get('type') == 'endcard':
                sub = clean(f.get('sub', '').capitalize())
                items.append({'t0': f.get('t0', 0) + 0.35, 'style': 'end', 'text': 'Part two... ' + sub, 'who': None})
        items.sort(key=lambda i: i['t0'])
        out.append(items)
    return out


def render_line(it, si, speed):
    """Return mono audio for one item at the given speed factor (1 = normal)."""
    nar = NARRATOR[si]
    who = it['who']
    base = 0.86 / speed
    if who in (None, 'NOVA', 'JAX'):
        ls = base * (1.1 if it['style'] in ('big', 'mid') else 1.0)
        return synth(nar, it['text'], ls), 1.0
    if who == 'KIDS':
        layers = [synth(v, it['text'], base * (1 + 0.03 * k), st) * g for k, (v, st, g) in enumerate(KIDS)]
        n = max(len(l) for l in layers) + int(0.12 * SR)
        mix = np.zeros(n)
        for k, l in enumerate(layers):
            o = int(k * 0.02 * SR)
            mix[o:o + len(l)] += l[: n - o]
        return mix / np.max(np.abs(mix)), 0.95
    v, st, lm, g = SPEAKERS[who]
    return synth(v, it['text'], base * lm, st), g


def plan_story(story, si, global_speed=1.0):
    scenes = story['scenes']
    per = lines_for(story, si)
    plan_scenes, clips = [], []
    tstart = 0.0
    for sc, items in zip(scenes, per):
        dur = sc['dur']
        knots = [(0.0, 0.0)]
        tn = 0.0
        prev_old = 0.0
        if items and items[0]['t0'] > 0:
            tn = items[0]['t0']; prev_old = items[0]['t0']; knots.append((tn, prev_old))
        endc = [it for it in items if it['style'] == 'end']
        items = [it for it in items if it['style'] != 'end']
        prev_end = 0.0
        for k, it in enumerate(items):
            a = it['t0']
            b = items[k + 1]['t0'] if k + 1 < len(items) else dur
            win = max(0.05, b - a)
            last = k + 1 == len(items)
            delay, gap = 0.08, (0.3 if last else 0.2)
            speed = global_speed
            audio, g = render_line(it, si, speed)
            need = delay + len(audio) / SR + gap
            if need > win:  # read faster first, up to 1.15x
                f = min(1.15, need / win)
                if f > 1.02:
                    speed = global_speed * f
                    audio, g = render_line(it, si, speed)
                    need = delay + len(audio) / SR + gap
            seg = max(win, need)
            clips.append({'t': round(tstart + tn + delay, 3), 'text': it['text'], 'who': it['who'] or 'NARRATOR', 'gain': g,
                          'style': it['style'], 'len': round(len(audio) / SR, 3), 'speed': round(speed, 3), 'stretch': round(seg / win, 2), '_a': audio})
            prev_end = tn + delay + len(audio) / SR
            tn += seg
            knots.append((round(tn, 4), round(b, 4)))
        if not items:
            tn = dur
            knots.append((dur, dur))
        for it in endc:  # endcard voice: queued after the last line, the scene's tail is slowed if needed
            ko = np.array([q[1] for q in knots]); kn = np.array([q[0] for q in knots])
            st = max(float(np.interp(it['t0'], ko, kn)), prev_end + 0.25)
            audio, g = render_line(it, si, global_speed)
            end = st + len(audio) / SR + 0.45
            if end > tn:
                tn = end
                knots[-1] = (round(tn, 4), knots[-1][1])
            clips.append({'t': round(tstart + st, 3), 'text': it['text'], 'who': 'NARRATOR', 'gain': g, 'style': 'end',
                          'len': round(len(audio) / SR, 3), 'speed': global_speed, 'stretch': 1.0, '_a': audio})
        # dedupe knots
        kk = [knots[0]]
        for p in knots[1:]:
            if p[0] > kk[-1][0] + 1e-6:
                kk.append(p)
        plan_scenes.append({'dur': round(kk[-1][0], 4), 'odur': dur, 'warp': kk})
        tstart += kk[-1][0]
    return plan_scenes, clips, tstart


def main():
    stories = json.load(open(os.path.join(ROOT, 'build', 'stories.json')))
    arg = sys.argv[1]
    idxs = range(len(stories)) if arg == 'all' else [int(arg)]
    os.makedirs(os.path.join(ROOT, 'build', 'narr'), exist_ok=True)
    for si in idxs:
        story = stories[si]
        gs = 1.0
        while True:
            ps, clips, total = plan_story(story, si, gs)
            if total <= MAX_TOTAL or gs > 1.3:
                break
            gs += 0.05
        n = int((total + 1) * SR)
        track = np.zeros(n)
        for c in clips:
            a = c.pop('_a') * 0.9 * c['gain']
            s = int(c['t'] * SR)
            track[s:s + len(a)] += a[: n - s]
        track = track[: int(total * SR)]
        base = os.path.join(ROOT, 'build', 'narr', str(si))
        with wave.open(base + '-voice.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
        json.dump({'scenes': ps, 'clips': clips, 'total': total, 'globalSpeed': gs}, open(base + '.json', 'w'), indent=1)
        old = sum(s['dur'] for s in story['scenes'])
        worst = max(c['stretch'] for c in clips)
        print(f"[{si}] {story['title']}: {old:.1f}s -> {total:.1f}s  lines={len(clips)} globalSpeed={gs:.2f} maxStretch={worst}")


if __name__ == '__main__':
    main()
