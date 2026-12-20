"""Procedural soundtrack + SFX for a Blockhaven story.

usage: python3 tools/audio.py <storyIndex> <out.wav>
Reads build/stories.json (written by tools/dump.mjs). Music mood follows each scene;
sound effects are placed from the scene fx / text / animation timeline.
"""
import json, sys, wave, os
import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(1)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_ad(n, a, d, sustain=0.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (sustain + (1 - sustain) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    return e


def band(x, lo, hi):
    n0 = len(x)
    size = 1 << (n0 - 1).bit_length()  # power-of-two FFT (odd lengths can be extremely slow)
    X = np.fft.rfft(x, size)
    f = np.fft.rfftfreq(size, 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    # soft edges
    m = np.convolve(m, np.ones(30) / 30, 'same')
    return np.fft.irfft(X * m, size)[:n0]


def noise(n, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rng
    return r.standard_normal(n)


def norm(x):
    p = np.max(np.abs(x)) + 1e-9
    return x / p


# ---------------- instruments ----------------
def saw(freq, n, harm=10, roll=1.3, detune=0.0, phase=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    f0 = freq * (1 + detune)
    for k in range(1, harm + 1):
        if f0 * k > 9000:
            break
        out += np.sin(2 * np.pi * f0 * k * t + phase * k) / (k ** roll)
    return out


def pad_note(freq, n, bright=1.0):
    h = int(6 + 6 * bright)
    x = sum(saw(freq, n, h, 1.5, d, p) for d, p in ((-0.004, 0.1), (0.0, 1.3), (0.005, 2.2)))
    return x / 3


def pluck(freq, dur=0.45, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.45 * bright * np.sin(4 * np.pi * freq * t) * np.exp(-t * 9) + 0.2 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 14)
    return x * np.exp(-t * 6.5) * np.minimum(1, t / 0.004)


def bassnote(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = saw(freq, n, 5, 1.6) + 0.6 * np.sin(2 * np.pi * freq / 2 * t)
    e = np.minimum(1, t / 0.01) * np.exp(-t * 2.2) * np.minimum(1, (dur - t) / 0.03).clip(0, 1)
    return x * e


def kick(g=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 45 + 85 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return g * (np.sin(ph) * np.exp(-t * 7) + 0.3 * noise(n, 3) * np.exp(-t * 120))


def snare(g=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    return g * (0.8 * band(noise(n, 4), 900, 8000) * np.exp(-t * 16) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22))


def hat(g=1.0):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return g * band(noise(n, 5), 6000, 15000) * np.exp(-t * 60)


# ---------------- sfx ----------------
def sfx_whoosh(dur=0.7, up=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    k = t / dur
    lo = band(noise(n), 150, 900)
    hi = band(noise(n), 900, 5000)
    e = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.5
    return (lo * (1 - k if up else k) + hi * (k if up else 1 - k)) * e * 2.5


def sfx_impact(big=1.0):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = 32 + 40 * np.exp(-t * 6)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    crack = band(noise(n), 120, 4000) * np.exp(-t * 9) * 1.4
    return (sub * 1.2 + crack) * big


def sfx_boom():
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(28 + 30 * np.exp(-t * 3)) / SR) * np.exp(-t * 1.3) * 1.3 + band(noise(n), 30, 300) * np.exp(-t * 1.6) * 2


def sfx_beam(dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 180 + 700 * (t / dur) ** 1.5
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    sh = band(noise(n), 2500, 9000) * 0.6
    e = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - dur * 0.7) * 6)
    return (tone * 0.35 + sh) * e


def sfx_sparkle(dur=1.2, seed=7):
    n = int(dur * SR)
    out = np.zeros(n)
    r = np.random.default_rng(seed)
    for _ in range(14):
        st = int(r.random() * n * 0.7)
        f = r.choice([2093, 2349, 2637, 3136, 3520, 4186])
        ln = n - st
        t = np.arange(ln) / SR
        out[st:] += np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * 0.25
    return out


def sfx_thunder():
    n = int(3.0 * SR)
    t = np.arange(n) / SR
    mod = np.interp(t, np.linspace(0, 3, 40), np.abs(np.random.default_rng(9).standard_normal(40)))
    return band(noise(n), 30, 500) * np.exp(-t * 1.3) * mod * 2.5 + band(noise(n), 500, 4000) * np.exp(-t * 18) * 1.5


def sfx_glitch(dur=0.45):
    n = int(dur * SR)
    out = np.zeros(n)
    r = np.random.default_rng(11)
    seg = int(0.03 * SR)
    for s in range(0, n, seg):
        if r.random() < 0.7:
            f = r.choice([220, 440, 880, 1760, 120])
            t = np.arange(min(seg, n - s)) / SR
            out[s:s + len(t)] = np.sign(np.sin(2 * np.pi * f * t)) * 0.35
    return out


def sfx_hit():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 7) * 1.3 + band(noise(n), 200, 6000) * np.exp(-t * 35)


def sfx_pop():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(500 + 700 * t / 0.08) / SR) * np.exp(-t * 45) * 0.5


def sfx_tick():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200) * 0.6


def sfx_riser(dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    k = t / dur
    f = 150 + 1200 * k ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + band(noise(n), 1000, 8000) * 0.6) * k ** 2


def sfx_punch():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return band(noise(n), 100, 3000) * np.exp(-t * 30) * 1.4 + np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 12)


def sfx_roar():
    n = int(2.0 * SR)
    t = np.arange(n) / SR
    f = 75 + 15 * np.sin(2 * np.pi * 7 * t)
    x = saw(1, n, 1)  # placeholder shape
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(ph * k) / k for k in range(1, 14))
    e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 1.2) * 3)
    return (tone * 0.6 + band(noise(n), 200, 1500) * 1.2) * e


def sfx_crack():
    n = int(0.5 * SR)
    out = np.zeros(n)
    for i, s in enumerate([0, 0.07, 0.16, 0.22]):
        st = int(s * SR)
        t = np.arange(n - st) / SR
        out[st:] += band(noise(n - st, 20 + i), 1500, 9000) * np.exp(-t * 70)
    return out


def sfx_rumble(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return band(noise(n), 25, 140) * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.5).clip(0, 1) * 3


def sfx_crowd(dur, kind='laugh', seed=13):
    n = int(dur * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    out = np.zeros(n)
    for v in range(6):
        rate = r.uniform(5, 9) if kind == 'laugh' else r.uniform(2, 4)
        mod = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t + r.random() * 6)) ** 2
        out += band(noise(n, seed + v), r.uniform(300, 600), r.uniform(1500, 3000)) * mod
    return out * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.4).clip(0, 1) * 0.6


# ---------------- arrangement ----------------
def scene_mood(sc, i, n):
    types = {f.get('type') for f in sc.get('fx', [])}
    styles = {x.get('s') for x in sc.get('text', [])}
    if 'endcard' in types:
        return 'end'
    if i == 0:
        return 'hook'
    if types & {'drop', 'shockwave', 'aura', 'burst', 'speedlines'} or 'big' in styles:
        return 'epic'
    if sc['env'].get('time') in ('night', 'storm', 'blood', 'void'):
        return 'dark'
    return 'calm'


LEVELS = {  # pad, pluck, bass, kick, snare, hat, pluck_rate(per beat)
    'calm': (0.55, 0.32, 0.28, 0.0, 0.0, 0.0, 2),
    'dark': (0.5, 0.22, 0.3, 0.35, 0.0, 0.0, 1),
    'hook': (0.45, 0.34, 0.38, 0.5, 0.0, 0.18, 2),
    'epic': (0.62, 0.3, 0.45, 0.75, 0.5, 0.22, 4),
    'end': (0.6, 0.28, 0.25, 0.0, 0.0, 0.0, 2),
}


def build(story, out, plan=None, voice=None):
    scenes = story['scenes']
    durs = [p['dur'] for p in plan['scenes']] if plan else [s['dur'] for s in scenes]
    starts = np.cumsum([0] + durs)
    total = starts[-1]
    N = int((total + 1.5) * SR)
    music = np.zeros((N, 2))
    sfx = np.zeros((N, 2))
    moods = [scene_mood(s, i, len(scenes)) for i, s in enumerate(scenes)]

    def mood_at(t):
        i = max(0, np.searchsorted(starts, t, 'right') - 1)
        return moods[min(i, len(moods) - 1)], min(i, len(moods) - 1)

    def put(buf, t, x, g=1.0, pan=0.0):
        s = int(t * SR)
        if s >= N or s + len(x) <= 0:
            return
        if s < 0:
            x = x[-s:]; s = 0
        x = x[: N - s]
        buf[s:s + len(x), 0] += x * g * (1 - max(0, pan))
        buf[s:s + len(x), 1] += x * g * (1 + min(0, pan))

    seed = story.get('seed', 1)
    root = [45, 43, 41, 40, 38, 44, 42][seed % 7]  # bass root (minor key)
    bpm = [92, 96, 100, 88, 104][seed % 5]
    beat = 60 / bpm
    bar = beat * 4
    prog = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]  # i  VI  III  VII
    nbars = int(total / bar) + 2

    for b in range(nbars):
        t0 = b * bar
        chord = prog[b % 4]
        m, si = mood_at(t0 + 0.01)
        P = LEVELS[m]
        # pad (with overlap fades)
        ln = int((bar + 0.6) * SR)
        tt = np.arange(ln) / SR
        e = np.minimum(1, tt / 0.35) * np.minimum(1, (bar + 0.6 - tt) / 0.6).clip(0, 1)
        oct_ = 12 if m != 'dark' else 0
        padx = sum(pad_note(mtof(root + oct_ + 12 + c), ln, 1.2 if m == 'epic' else 0.7) for c in chord) * e / 3
        put(music, t0 - 0.3, padx, P[0] * 0.55, -0.2)
        put(music, t0 - 0.3, padx, P[0] * 0.55, 0.2)
        if m == 'dark':
            put(music, t0, np.sin(2 * np.pi * mtof(root - 12) * tt[: int(bar * SR)]) * 0.6, P[2])
        # per-beat parts
        for k in range(4):
            tb = t0 + k * beat
            mb, _ = mood_at(tb + 0.01)
            Q = LEVELS[mb]
            rate = Q[6]
            for j in range(rate):
                tn = tb + j * beat / rate
                notes = [chord[0], chord[1], chord[2], chord[1] + 12]
                nn = notes[(k * rate + j) % 4]
                put(music, tn, pluck(mtof(root + 24 + nn), 0.5, 1.0), Q[1] * (0.9 if j == 0 else 0.6), 0.35 if j % 2 else -0.35)
            if Q[2] > 0:
                if mb in ('hook', 'epic'):
                    for j in range(2):
                        put(music, tb + j * beat / 2, bassnote(mtof(root + chord[0]), beat / 2 * 0.95), Q[2])
                elif k == 0:
                    put(music, tb, bassnote(mtof(root + chord[0]), bar * 0.95), Q[2])
            if Q[3] > 0:
                if mb == 'dark':
                    if k in (0, 2):
                        put(music, tb, kick(0.7), Q[3]); put(music, tb + 0.22, kick(0.45), Q[3])
                else:
                    put(music, tb, kick(), Q[3])
            if Q[4] > 0 and k in (1, 3):
                put(music, tb, snare(), Q[4])
            if Q[5] > 0:
                put(music, tb + beat / 2, hat(), Q[5], 0.3)
                if mb == 'epic':
                    put(music, tb, hat(0.7), Q[5], -0.3)

    # ---- sfx from timeline (scene-local times, mapped through the narration time warp) ----
    def T(i, tl):
        if tl <= 0 or not plan:
            return starts[i] + tl
        k = plan['scenes'][i]['warp']
        return starts[i] + float(np.interp(tl, [q[1] for q in k], [q[0] for q in k]))

    for i, sc in enumerate(scenes):
        S0 = 0.0

        def putl(buf, tl, x, g=1.0, pan=0.0, i=i):
            put(buf, T(i, tl), x, g, pan)
        if i > 0:
            putl(sfx, S0 - 0.25, sfx_whoosh(0.5), 0.10)
        for f in sc.get('fx', []):
            ty = f.get('type'); t0 = S0 + f.get('t0', 0)
            if ty == 'drop':
                land = t0 + f.get('fall', 1.2)
                putl(sfx, t0 - 0.3, sfx_beam(1.2), 0.25)
                putl(sfx, land - 0.9, sfx_whoosh(0.9), 0.5)
                putl(sfx, land, sfx_impact(1.0), 0.75)
                putl(sfx, land + 0.05, sfx_sparkle(1.4, i), 0.35)
            elif ty == 'beam':
                putl(sfx, t0, sfx_beam(1.8), 0.45); putl(sfx, t0, sfx_impact(0.6), 0.4)
            elif ty == 'shockwave':
                putl(sfx, t0, sfx_boom(), 0.6)
            elif ty == 'flash':
                putl(sfx, t0, sfx_hit(), 0.35)
            elif ty == 'shake':
                d = f.get('t1', f.get('t0', 0) + 0.6) - f.get('t0', 0)
                putl(sfx, t0, sfx_rumble(max(0.5, d + 0.4)), 0.35 * f.get('amt', 1))
            elif ty == 'lightning':
                for lt in f.get('ts', []):
                    putl(sfx, S0 + lt, sfx_thunder(), 0.55)
            elif ty == 'glitch':
                putl(sfx, t0, sfx_glitch((f.get('t1', f.get('t0', 0) + 0.4)) - f.get('t0', 0)), 0.22)
            elif ty == 'burst':
                putl(sfx, t0, sfx_sparkle(1.2, int(t0 * 10)), 0.35)
            elif ty == 'aura':
                putl(sfx, t0, sfx_beam(1.4), 0.25); putl(sfx, t0 + 0.2, sfx_sparkle(1.5, 3), 0.25)
            elif ty == 'darken':
                putl(sfx, t0, sfx_rumble(3.0), 0.4)
            elif ty == 'door':
                if f.get('fin', 1) > 0.1:
                    putl(sfx, t0, sfx_sparkle(2.0, 5), 0.35); putl(sfx, t0, sfx_beam(2.0), 0.2)
            elif ty == 'tiers':
                for r in range(len(f.get('rows', []))):
                    putl(sfx, t0 + 0.35 + r * f.get('step', 0.42), sfx_tick(), 0.5)
                    putl(sfx, t0 + 0.35 + r * f.get('step', 0.42), sfx_pop(), 0.3)
            elif ty == 'counter':
                c0 = S0 + f.get('c0', f.get('t0', 0)); c1 = S0 + f.get('c1', f.get('t1', sc['dur']))
                if f['to'] != f['from']:
                    tt = c0
                    while tt < c1:
                        putl(sfx, tt, sfx_tick(), 0.35); tt += 0.07
                    putl(sfx, c1, sfx_hit(), 0.3)
            elif ty == 'label' and f.get('glitchAt') is not None:
                putl(sfx, S0 + f['glitchAt'], sfx_glitch(0.8), 0.25)
            elif ty == 'egg':
                if f.get('crack', 99) < sc['dur']:
                    putl(sfx, S0 + f['crack'], sfx_crack(), 0.6)
                if f.get('hatch', 99) < sc['dur']:
                    putl(sfx, S0 + f['hatch'], sfx_impact(1.2), 0.7)
            elif ty == 'speedlines':
                putl(sfx, t0, sfx_whoosh(1.0), 0.25)
            elif ty == 'item' and f.get('move'):
                mv = f['move']
                putl(sfx, S0 + mv['t0'], sfx_whoosh(max(0.4, mv['t1'] - mv['t0'])), 0.3)
            elif ty == 'recoil':
                putl(sfx, t0, sfx_impact(1.0), 0.6); putl(sfx, t0, sfx_beam(1.2), 0.3)
            elif ty == 'endcard':
                putl(sfx, t0 - 1.2, sfx_riser(1.2), 0.35); putl(sfx, t0 + 0.15, sfx_hit(), 0.55); putl(sfx, t0 + 0.15, sfx_boom(), 0.35)
        for x in sc.get('text', []):
            t0 = S0 + x.get('t0', 0)
            s = x.get('s', 'cap')
            if s == 'big':
                putl(sfx, t0, sfx_hit(), 0.6)
            elif s == 'mid':
                putl(sfx, t0, sfx_hit(), 0.35); putl(sfx, t0 - 0.2, sfx_whoosh(0.35), 0.15)
            elif s in ('cap', 'hook', 'say'):
                putl(sfx, t0, sfx_pop(), 0.18)
        for a in sc.get('actors', []):
            an = a.get('anim')
            if isinstance(an, list):
                for e in an:
                    nm = e.get('a') or e.get('v')
                    te = S0 + e.get('t', 0)
                    if nm in ('punch', 'swing', 'throw'):
                        putl(sfx, te, sfx_whoosh(0.25), 0.3); putl(sfx, te + 0.15, sfx_punch(), 0.55)
                    elif nm == 'flyback':
                        putl(sfx, te, sfx_punch(), 0.6); putl(sfx, te, sfx_whoosh(0.8), 0.3)
                    elif nm == 'fall':
                        putl(sfx, te + 0.4, sfx_punch(), 0.3)
                    elif nm == 'roar':
                        putl(sfx, S0 + a.get('roarT', e.get('t', 0)), sfx_roar(), 0.7)
                    elif nm == 'dive':
                        putl(sfx, te + 0.45, band(noise(int(1.2 * SR)), 300, 6000) * np.exp(-np.arange(int(1.2 * SR)) / SR * 4), 0.5)
        cr = sc.get('crowd')
        if cr and cr.get('anim') in ('mix', 'laugh', 'laughpoint'):
            putl(sfx, S0 + 0.1, sfx_crowd(sc['dur'] - 0.2, 'laugh', i), 0.22)
        lc = sc.get('lowcrowd')
        if lc and lc.get('cheer', 1) == 1:
            putl(sfx, S0, sfx_crowd(sc['dur'], 'cheer', i + 50), 0.25)

    # ---- mix ----
    def reverb(x, secs=1.8, seed=0):
        n = int(secs * SR)
        t = np.arange(n) / SR
        ir = np.random.default_rng(seed).standard_normal(n) * np.exp(-t / 0.45)
        ir[: int(0.012 * SR)] = 0
        L = len(x) + n
        size = 1 << (L - 1).bit_length()
        y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
        return y / (np.sqrt(np.sum(ir ** 2)) + 1e-9)

    if voice is None:
        mix = music * 0.42 + sfx * 0.9
        wet = np.stack([reverb(mix[:, 0], seed=1), reverb(mix[:, 1], seed=2)], 1)
        mix = mix + wet * 0.22
    else:
        v = np.zeros(N)
        v[: min(N, len(voice))] = voice[:N]
        v = band(v, 90, 11000)
        # duck music (and a little sfx) under the voice, with smooth attack / release
        win = int(0.05 * SR)
        act = np.convolve(np.abs(v), np.ones(win) / win, 'same') > 0.02
        d = act.astype(float)
        k = int(0.25 * SR)
        d = np.convolve(d, np.ones(k) / k, 'same')
        d = np.clip(d * 3, 0, 1)
        mduck = (1 - 0.55 * d)[:, None]
        sduck = (1 - 0.3 * d)[:, None]
        bed = music * 0.2 * mduck + sfx * 0.62 * sduck
        wet = np.stack([reverb(bed[:, 0], seed=1), reverb(bed[:, 1], seed=2)], 1)
        bed = bed + wet * 0.2
        vw = reverb(v, 0.9, seed=3)
        vv = v + vw * 0.05
        vv = np.tanh(vv * 1.6) / np.tanh(1.6)  # gentle voice compression
        vlev = np.percentile(np.abs(vv[act]), 99) if act.any() else 1
        blev = np.percentile(np.abs(bed), 99.5) + 1e-9
        tt0 = np.arange(N) / SR
        bed *= np.minimum(1, tt0 / 0.3)[:, None]  # fade the bed in, never the voice
        mix = bed / blev * 0.38 + (vv / (vlev + 1e-9) * 0.8)[:, None]
    # fade in/out
    tt = np.arange(N) / SR
    fade = (np.minimum(1, tt / 0.3) if voice is None else 1) * np.clip((total - tt) / 0.8, 0, 1)
    mix *= fade[:, None]
    mix = mix[: int(total * SR)]
    mix = mix / (np.percentile(np.abs(mix), 99.9) + 1e-9) * 0.75
    mix = np.tanh(mix * 1.15) / np.tanh(1.15) * 0.95
    data = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data.tobytes())
    print('wrote', out, round(total, 2), 's', 'moods:', moods)


if __name__ == '__main__':
    idx = int(sys.argv[1])
    stories = json.load(open(os.path.join(ROOT, 'build', 'stories.json')))
    base = os.path.join(ROOT, 'build', 'narr', str(idx))
    plan = voice = None
    if os.path.exists(base + '.json') and '--no-voice' not in sys.argv:
        plan = json.load(open(base + '.json'))
        with wave.open(base + '-voice.wav') as w:
            voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32767
    build(stories[idx], sys.argv[2], plan, voice)
