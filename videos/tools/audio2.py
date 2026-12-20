"""Season-2 sound: dialogue + room ambience + sound effects + a quiet music bed.

usage: python3 tools/audio2.py <storyIndex|all>
Reads build/s2/<idx>.json (tools/compile2.mjs) and build/s2/voice/<idx>.json (tools/voice2.py),
writes build/s2/<idx>.wav (44.1 kHz stereo).

Crowd reactions (laughs, gasps, cheers, murmur) are layered from many real TTS voices so they
sound like people rather than filtered noise. Animal sounds and foley are synthesized.
"""
import json, os, sys, wave, hashlib
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audio as A  # season-1 helpers (band, noise, pad_note, pluck, kick, ...)

SR = A.SR
ROOT = A.ROOT
S2 = os.path.join(ROOT, 'build', 's2')
CACHE = os.path.join(S2, 'sfx')
os.makedirs(CACHE, exist_ok=True)
band, noise = A.band, A.noise

_K = None


def kokoro():
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro
        _K = Kokoro(os.path.join(ROOT, 'voices', 'kokoro', 'kokoro-v1.0.onnx'), os.path.join(ROOT, 'voices', 'kokoro', 'voices-v1.0.bin'))
    return _K


def rs(x, sr_in, semis=0.0):
    rate = 2 ** (semis / 12)
    n = int(len(x) * SR / sr_in / rate)
    return np.interp(np.arange(n) * rate * sr_in / SR, np.arange(len(x)), x)


def tts(text, voice, speed=1.0, semis=0.0):
    h = hashlib.md5(json.dumps([text, voice, speed, semis]).encode()).hexdigest()[:14]
    f = os.path.join(CACHE, 'tts_' + h + '.npy')
    if os.path.exists(f):
        return np.load(f)
    x, sr = kokoro().create(text, voice=voice, speed=speed, lang='en-us')
    x = x.astype(np.float64)
    a = np.abs(x); nz = np.where(a > 0.01 * a.max())[0]
    if len(nz):
        x = x[nz[0]: nz[-1] + int(0.05 * sr)]
    y = rs(x, sr, semis)
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * 0.1
    np.save(f, y)
    return y


def mix(*xs):
    m = max(len(x) for x in xs)
    return sum(np.pad(x, (0, m - len(x))) for x in xs)


def env(n, a=0.01, r=0.1):
    t = np.arange(n) / SR
    d = n / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def tone(fcurve, n, harm=8, roll=1.4):
    ph = 2 * np.pi * np.cumsum(fcurve) / SR
    return sum(np.sin(ph * k) / k ** roll for k in range(1, harm + 1))


def formant(x, lo, hi):
    return band(x, lo, hi)


# ---------------------------------------------------------------- crowd (layered TTS)
VOX_F = ['af_heart', 'af_bella', 'af_nicole', 'af_sarah', 'af_nova', 'af_jessica', 'af_river', 'af_kore', 'bf_emma', 'bf_isabella', 'af_alloy']
VOX_M = ['am_michael', 'am_adam', 'am_eric', 'am_liam', 'am_onyx', 'am_echo', 'bm_george', 'bm_lewis', 'bm_daniel', 'am_fenrir', 'am_puck']
CROWD_TXT = {
    'laugh': ['Ha ha ha ha!', 'Ha ha!', 'Hah ha ha ha.', 'Ha! Ha ha ha.', 'Ahaha!', 'Ha ha ha.'],
    'kids_laugh': ['Ha ha ha!', 'Ha ha ha ha ha!', 'Hah ha!', 'Ahahaha!'],
    'ooh': ['Ooooh!', 'Ooh!', 'Whoa!', 'Oooh.', 'Wow.'],
    'gasp': ['Hah!', 'Oh!', 'Oh no!', 'Ah!', 'Whoa!'],
    'aww': ['Awww!', 'Aww.', 'Awwww.', 'Aw!'],
    'cheer': ['Yeah!', 'Woo!', 'Yeah! Woo!', 'Whoo!', 'Yes!', 'Hey!'],
    'murmur': ['So, did you see the game last night?', 'I think it is going to rain later.', 'Honestly I have no idea.', 'Wait, where did you park?', 'She said the bakery is closed on Monday.', 'That is so funny, I told him that.', 'Can you believe this?', 'We should get lunch after this.'],
}


def crowd(kind, dur, seed=1, n=10, kids=False):
    r = np.random.default_rng(seed)
    N = int(dur * SR)
    L = np.zeros(N); R = np.zeros(N)
    txts = CROWD_TXT[kind]
    for i in range(n):
        v = (VOX_F if i % 2 else VOX_M)[r.integers(0, 11)]
        semis = r.uniform(2, 5) if kids else r.uniform(-1.5, 1.5)
        x = tts(txts[r.integers(0, len(txts))], v, r.uniform(0.95, 1.2), round(semis, 1))
        if kind == 'murmur':
            st = r.uniform(-0.5, dur * 0.6)
        else:
            st = r.uniform(0, 0.35) + (r.uniform(0, 0.5) if kind == 'laugh' else 0)
        s = int(st * SR)
        if s < 0:
            x = x[-s:]; s = 0
        x = x[: max(0, N - s)]
        g = r.uniform(0.4, 1.0) * (0.6 if kind == 'murmur' else 1)
        p = r.uniform(-0.8, 0.8)
        L[s:s + len(x)] += x * g * (1 - max(0, p))
        R[s:s + len(x)] += x * g * (1 + min(0, p))
    out = np.stack([L, R], 1)
    # distance: roll off highs and lows, add a little smear
    for c in range(2):
        out[:, c] = band(out[:, c], 150, 5500 if kind != 'murmur' else 3200)
    e = env(N, 0.03, 0.6)
    return out * e[:, None] / np.sqrt(n) * 1.6


def applause(dur, seed=3, dens=90):
    N = int(dur * SR)
    r = np.random.default_rng(seed)
    out = np.zeros((N, 2))
    clap = band(noise(int(0.03 * SR), 8), 700, 5000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 150)
    for _ in range(int(dens * dur)):
        s = int(r.uniform(0, dur - 0.04) * SR)
        p = r.uniform(-1, 1); g = r.uniform(0.2, 1)
        out[s:s + len(clap), 0] += clap * g * (1 - max(0, p))
        out[s:s + len(clap), 1] += clap * g * (1 + min(0, p))
    return out * env(N, 0.15, 0.8)[:, None] * 0.5


# ---------------------------------------------------------------- animals + foley (mono)
def quack(seed=0):
    n = int(0.18 * SR); t = np.arange(n) / SR
    f = 360 * (1 + 0.15 * np.exp(-t * 20)) * (1 - 0.18 * t / 0.18)
    x = tone(f, n, 14, 0.9)
    x = formant(x, 700, 2600) * 1.5 + formant(x, 2600, 4000) * 0.4
    return x * env(n, 0.008, 0.05)


def quacks(k=4, seed=1):
    r = np.random.default_rng(seed); out = np.zeros(int(1.4 * SR))
    for i in range(k):
        q = quack(i) * r.uniform(0.6, 1); s = int((i * 0.27 + r.uniform(0, 0.08)) * SR)
        out[s:s + len(q)] += q[: len(out) - s]
    return out


def bawk():
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = np.where(t < 0.08, 520, 700 - 260 * (t - 0.08) / 0.34)
    x = tone(f, n, 12, 1.0)
    x = formant(x, 600, 3200) + band(noise(n, 2), 1500, 5000) * 0.15
    e = np.where(t < 0.07, np.minimum(1, t / 0.005), 1.0) * env(n, 0.005, 0.12) * np.where((t > 0.07) & (t < 0.1), 0.2, 1)
    return x * e


def meow():
    n = int(0.8 * SR); t = np.arange(n) / SR; k = t / 0.8
    f = 520 + 320 * np.sin(np.pi * k) ** 1.2 - 120 * k
    x = tone(f * (1 + 0.01 * np.sin(2 * np.pi * 6 * t)), n, 10, 1.1)
    lo = 900 + 1800 * np.sin(np.pi * k)
    y = formant(x, 400, 3500)
    return y * env(n, 0.05, 0.25) * (0.6 + 0.4 * np.sin(np.pi * k))


def honk():
    out = np.zeros(int(0.8 * SR))
    for st in (0, 0.33):
        n = int(0.26 * SR); t = np.arange(n) / SR
        x = tone(430 - 40 * t / 0.26, n, 18, 0.7)
        x = formant(x, 500, 3000) + band(noise(n, 4), 800, 3000) * 0.3
        s = int(st * SR); out[s:s + n] += np.tanh(x * 2) * env(n, 0.01, 0.06)
    return out


def hiss(dur=1.1):
    n = int(dur * SR)
    return band(noise(n, 5), 2500, 9000) * env(n, 0.08, 0.4) * 1.3


def whimper():
    n = int(1.1 * SR); t = np.arange(n) / SR; k = t / 1.1
    f = 850 + 450 * np.sin(np.pi * k) + 40 * np.sin(2 * np.pi * 7 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.1, 0.35) * (0.6 + 0.4 * np.sin(np.pi * k)) * 0.6


def squawk():
    n = int(0.45 * SR); t = np.arange(n) / SR
    x = tone(1300 - 500 * t / 0.45, n, 10, 0.8)
    return np.tanh(formant(x, 900, 5000) * 3 + band(noise(n, 6), 2000, 6000) * 0.5) * env(n, 0.01, 0.1) * 0.6


def purr(dur=1.3):
    n = int(dur * SR); t = np.arange(n) / SR
    am = (0.5 + 0.5 * np.sin(2 * np.pi * 24 * t)) ** 2
    return band(noise(n, 7), 60, 500) * am * env(n, 0.15, 0.35) * 2.0


def bark():
    n = int(0.2 * SR); t = np.arange(n) / SR
    x = tone(420 - 160 * t / 0.2, n, 14, 0.9)
    return np.tanh((formant(x, 400, 2500) + band(noise(n, 9), 500, 3000) * 0.6) * 2) * env(n, 0.005, 0.08) * 0.8


def bell(f0, dur, partials=(1, 2.0, 2.76, 4.07, 5.4), decay=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f0 * p * t) * np.exp(-t * decay * (0.6 + 0.4 * p)) / (1 + i * 0.6) for i, p in enumerate(partials))
    return x * np.minimum(1, t / 0.002)


def ding():
    return bell(740, 2.6, decay=1.1) * 0.7


def bong():
    return bell(196, 4.5, (1, 2.0, 2.4, 3.0, 4.2), 0.55) * 0.9


def clock():
    out = np.zeros(int(1.0 * SR))
    for s, f in ((0, 2600), (0.5, 2000)):
        n = int(0.04 * SR); t = np.arange(n) / SR
        out[int(s * SR):int(s * SR) + n] += np.sin(2 * np.pi * f * t) * np.exp(-t * 160) + band(noise(n, 3), 2000, 8000) * np.exp(-t * 200) * 0.3
    return out


def whistle():
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = np.where(t < 0.35, 2300, 2900) + 30 * np.sin(2 * np.pi * 9 * t)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + band(noise(n, 11), 2000, 6000) * 0.15) * env(n, 0.02, 0.1) * np.where((t > 0.33) & (t < 0.4), 0.2, 1) * 0.6


def swap():
    return mix(A.sfx_whoosh(0.8, True) * 0.6, A.sfx_sparkle(0.9) * 0.8)


def freeze():
    n = int(1.4 * SR); t = np.arange(n) / SR
    down = A.sfx_whoosh(1.4, False) * 0.5
    shimmer = sum(np.sin(2 * np.pi * f * t) for f in (1760, 2217, 2637)) * np.exp(-t * 1.5) * 0.12
    thoom = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 2) + 35) / SR) * np.exp(-t * 2.2) * 0.8
    return down + shimmer + thoom


def unfreeze():
    return mix(A.sfx_whoosh(0.7, True) * 0.6, np.pad(A.sfx_pop() * 2, (int(0.6 * SR), 0)))


def coin():
    n = int(0.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1975 * t) * np.exp(-t * 8) + np.where(t > 0.07, np.sin(2 * np.pi * 2637 * t) * np.exp(-(t - 0.07) * 8), 0)) * 0.35


def register():
    return np.concatenate([band(noise(int(0.05 * SR), 3), 1000, 6000) * 0.6, bell(2100, 0.9, (1, 2.4, 3.1), 3.0) * 0.5])


def thud():
    n = int(0.6 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-t * 25)) / SR) * np.exp(-t * 9) * 1.2 + band(noise(n, 2), 100, 2000) * np.exp(-t * 30) * 0.6


def splash():
    n = int(1.2 * SR); t = np.arange(n) / SR
    x = band(noise(n, 12), 300, 7000) * np.exp(-t * 4) * np.minimum(1, t / 0.01) * 1.2
    r = np.random.default_rng(4)
    for _ in range(18):
        s = int(r.uniform(0.05, 0.9) * SR); m = int(0.04 * SR); tt = np.arange(m) / SR
        x[s:s + m] += np.sin(2 * np.pi * np.cumsum(r.uniform(900, 2200) * (1 + tt * 12)) / SR) * np.exp(-tt * 80) * 0.25
    return x


def machine():
    n = int(1.8 * SR); t = np.arange(n) / SR
    wh = np.tanh(tone(110 + 25 * np.sin(2 * np.pi * 3 * t), n, 10, 1.0) * 1.5) * env(n, 0.1, 0.3) * 0.3 + band(noise(n, 13), 300, 2000) * 0.15 * env(n, 0.1, 0.3)
    return np.concatenate([wh, ding() * 0.8])


def stamp():
    return mix(thud() * 0.9, band(noise(int(0.12 * SR), 5), 1500, 6000) * 0.3)


def scratch():
    n = int(0.55 * SR); t = np.arange(n) / SR
    f = 600 + 500 * np.sin(2 * np.pi * 4 * t)
    return band(noise(n, 14), 500, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR / 60)) * env(n, 0.01, 0.1) * 1.2 + tone(f * 0.3, n, 6, 1) * 0.15 * env(n, 0.01, 0.1)


def rustle(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    m = np.interp(t, np.linspace(0, dur, 30), np.abs(np.random.default_rng(3).standard_normal(30)))
    return band(noise(n, 15), 1500, 7000) * m * env(n, 0.05, 0.2) * 0.8


def chirp(r):
    n = int(r.uniform(0.06, 0.14) * SR); t = np.arange(n) / SR
    f0 = r.uniform(2800, 4800); f = f0 + r.uniform(-1500, 1500) * t / (n / SR)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / (n / SR)) ** 2


def birds(dur=2.5, seed=5, rate=2.0):
    r = np.random.default_rng(seed); N = int(dur * SR); out = np.zeros(N)
    t = 0.0
    while t < dur - 0.4:
        # a short phrase of 2-5 chirps
        for k in range(r.integers(2, 6)):
            c = chirp(r) * r.uniform(0.3, 1)
            s = int((t + k * r.uniform(0.08, 0.16)) * SR)
            if s + len(c) < N:
                out[s:s + len(c)] += c
        t += r.exponential(1 / rate) + 0.3
    return out * 0.18


def wind(dur, seed=6):
    n = int(dur * SR); t = np.arange(n) / SR
    m = 0.6 + 0.4 * np.interp(t, np.linspace(0, dur, max(4, int(dur / 2))), np.random.default_rng(seed).random(max(4, int(dur / 2))))
    return band(noise(n, seed), 80, 900) * m * 0.5


def scream():
    return tts('Aaaaaaah!', 'am_adam', 1.0, 3.0) * 1.1


def giggle():
    return tts('Hee hee hee hee!', 'af_sky', 1.05, 4.0)


SFX = {
    'crack': lambda: A.sfx_crack() * 0.7, 'hatch': lambda: mix(A.sfx_pop() * 2, A.sfx_sparkle(1.0) * 0.8),
    'bawk': bawk, 'quack': quack, 'quacks': quacks, 'meow': meow, 'honk': honk, 'hiss': hiss, 'whimper': whimper, 'squawk': squawk, 'purr': purr, 'bark': bark,
    'ding': ding, 'bong': bong, 'clock': clock, 'whistle': whistle, 'swap': swap, 'freeze': freeze, 'unfreeze': unfreeze,
    'tick': lambda: np.concatenate([np.pad(A.sfx_tick(), (0, int(0.47 * SR))) for _ in range(4)]), 'pop': lambda: A.sfx_pop() * 2,
    'coin': coin, 'register': register, 'thud': thud, 'splash': splash, 'machine': machine, 'stamp': stamp, 'record_scratch': scratch,
    'rustle': rustle, 'birds': lambda: birds(3.0, 9, 3.0), 'wind': lambda: wind(3.0, 8) * np.pad(env(int(3 * SR), 0.8, 1.2), (0, 0)), 'thunder': lambda: A.sfx_thunder() * 0.9,
    'scream': scream, 'kid_giggle': giggle,
}
CROWD_SFX = {'crowd_laugh': ('laugh', 2.6, 12), 'crowd_ooh': ('ooh', 1.8, 12), 'crowd_gasp': ('gasp', 1.3, 10), 'crowd_aww': ('aww', 2.0, 12), 'crowd_cheer': ('cheer', 2.6, 14), 'kids_laugh': ('kids_laugh', 2.2, 8), 'crowd_murmur': ('murmur', 3.5, 8)}

# ---------------------------------------------------------------- ambience beds (stereo)


def bed(envd, dur, seed):
    """Background bed for an environment over `dur` seconds."""
    typ = envd.get('type'); time = envd.get('time', 'day'); part = envd.get('particles')
    n = int(dur * SR); out = np.zeros((n, 2))
    indoor = typ in ('hall', 'classroom', 'shop', 'bedroom')

    def add(x, g, p=0.0):
        x = x[:n]
        out[:len(x), 0] += x * g * (1 - max(0, p)); out[:len(x), 1] += x * g * (1 + min(0, p))
    if indoor:
        add(band(noise(n, seed), 50, 260), 0.05, -0.2); add(band(noise(n, seed + 1), 50, 260), 0.05, 0.2)  # room tone
        if typ == 'hall':
            m = crowd('murmur', min(dur, 14), seed, 14)
            reps = int(np.ceil(dur / (len(m) / SR)))
            mm = np.concatenate([m] * reps)[:n]
            out += mm * 0.22
        if typ == 'classroom':
            add(np.tile(np.pad(A.sfx_tick() * 0.6, (0, SR - len(A.sfx_tick()))), int(dur) + 1), 0.05, 0.5)
            add(birds(dur, seed, 0.6), 0.25, -0.7)
        if typ == 'shop':
            add(np.tile(np.pad(A.sfx_tick() * 0.6, (0, SR - len(A.sfx_tick()))), int(dur) + 1), 0.07, -0.4)
        if typ == 'bedroom' and time == 'night':
            add(crickets(dur, seed), 0.12, 0.6)
    else:
        add(wind(dur, seed), 0.22 if time != 'storm' else 0.5, -0.3); add(wind(dur, seed + 3), 0.22 if time != 'storm' else 0.5, 0.3)
        if time in ('day',) and part != 'rain':
            add(birds(dur, seed, 1.2), 0.5, -0.5); add(birds(dur, seed + 7, 0.9), 0.45, 0.6)
        if time in ('sunset',):
            add(birds(dur, seed, 0.5), 0.35, -0.5); add(crickets(dur, seed), 0.05, 0.5)
        if time == 'night':
            add(crickets(dur, seed), 0.16, -0.4); add(crickets(dur, seed + 5), 0.14, 0.5)
        if typ == 'street2':
            add(band(noise(n, seed + 9), 30, 180) * 0.6, 0.25)  # distant traffic rumble
        if typ == 'park':
            add(band(noise(n, seed + 11), 400, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * np.arange(n) / SR)), 0.03, -0.6)  # water
        if typ == 'square' and time != 'night':
            m = crowd('murmur', min(dur, 14), seed, 10)
            reps = int(np.ceil(dur / (len(m) / SR)))
            out += np.concatenate([m] * reps)[:n] * 0.12
        if part == 'rain':
            add(band(noise(n, seed + 20), 800, 9000), 0.22, -0.3); add(band(noise(n, seed + 21), 800, 9000), 0.22, 0.3)
            add(band(noise(n, seed + 22), 150, 800), 0.12)
    return out


def crickets(dur, seed):
    n = int(dur * SR); t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    f = r.uniform(4200, 4800)
    chirps = (np.sin(2 * np.pi * 30 * t) > 0.2) * (np.sin(2 * np.pi * r.uniform(0.9, 1.3) * t + r.random() * 6) > 0.5)
    return np.sin(2 * np.pi * f * t) * chirps * 0.3


def party_loop(dur, seed=1):
    bpm = 118; beat = 60 / bpm; n = int(dur * SR); out = np.zeros(n)
    root = 45; prog = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [-3, 0, 4]]

    def put(t, x, g):
        s = int(t * SR)
        if s < n:
            x = x[: n - s]; out[s:s + len(x)] += x * g
    k = 0; t = 0.0
    while t < dur:
        put(t, A.kick(1.0), 0.8)
        if k % 2 == 1:
            put(t, A.snare(1.0), 0.45)
        put(t + beat / 2, A.hat(1.0), 0.35)
        if k % 4 == 0:
            ch = prog[(k // 4) % 4]
            put(t, A.bassnote(A.mtof(root + ch[0] - 12), beat * 3.8), 0.35)
            for c in ch:
                put(t, A.pad_note(A.mtof(root + 12 + c), int(beat * 4 * SR)) * env(int(beat * 4 * SR), 0.02, 0.3), 0.1)
        put(t + beat * 0.5, A.pluck(A.mtof(root + 24 + prog[(k // 4) % 4][k % 3]), 0.3), 0.12)
        t += beat; k += 1
    # heard from a distance: soften the highs
    return band(out, 40, 3500)


# ---------------------------------------------------------------- music bed

def music_bed(total, seed, mood_spans):
    """Quiet lofi-ish bed: soft chords + sparse plucks. mood_spans: [(t0,t1,level)]"""
    n = int((total + 2) * SR); out = np.zeros((n, 2))
    r = np.random.default_rng(seed)
    root = [50, 48, 52, 47, 45, 53][seed % 6]
    progs = [[[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]]]
    prog = progs[seed % 2]
    bpm = [78, 84, 90, 72][seed % 4]; bar = 240 / bpm
    for b in range(int(total / bar) + 2):
        t0 = b * bar; ch = prog[b % 4]
        ln = int((bar + 0.8) * SR)
        e = env(ln, 0.4, 0.8)
        x = sum(A.pad_note(A.mtof(root + c), ln, 0.35) for c in ch) * e / 4
        s = int(t0 * SR)
        if s >= n:
            break
        x = x[: n - s]
        out[s:s + len(x), 0] += x * 0.9; out[s:s + len(x), 1] += x * 0.9
        for k in range(8):
            if r.random() < 0.45:
                nt = A.pluck(A.mtof(root + 12 + ch[r.integers(0, 4)] + (12 if r.random() < 0.3 else 0)), 0.9, 0.5)
                ss = int((t0 + k * bar / 8) * SR)
                if ss < n:
                    nt = nt[: n - ss]; p = r.uniform(-0.5, 0.5)
                    out[ss:ss + len(nt), 0] += nt * 0.25 * (1 - max(0, p)); out[ss:ss + len(nt), 1] += nt * 0.25 * (1 + min(0, p))
        # soft brushed beat
        for k in range(4):
            ss = int((t0 + k * bar / 4) * SR)
            if ss < n:
                kk = A.kick(0.5)[: n - ss] * (1 if k % 2 == 0 else 0); hh = A.hat(0.6)[: n - ss]
                out[ss:ss + len(kk), :] += kk[:, None] * 0.18; out[ss:ss + len(hh), :] += hh[:, None] * 0.06
    gain = np.zeros(n)
    tt = np.arange(n) / SR
    for t0, t1, lv in mood_spans:
        gain = np.maximum(gain, lv * np.clip((tt - t0) / 1.0, 0, 1) * np.clip((t1 - tt) / 1.0, 0, 1))
    out *= gain[:, None]
    for c in range(2):
        out[:, c] = band(out[:, c], 40, 6000)
    return out


# ---------------------------------------------------------------- mixing

def reverb_ir(dur, decay, seed=2, pre=0.012):
    n = int(dur * SR); t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    ir = r.standard_normal((n, 2)) * np.exp(-t * decay)[:, None]
    ir[: int(pre * SR)] = 0
    ir[0] = 1.0
    return ir


def conv(x, ir):
    m = len(x) + len(ir) - 1; size = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]


def readwav(f):
    with wave.open(f) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32767
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
        return x


def build(idx):
    D = json.load(open(os.path.join(S2, f'{idx}.json')))
    V = json.load(open(os.path.join(S2, 'voice', f'{idx}.json')))
    total = D['total']; seed = D.get('seed', 1)
    N = int((total + 1.0) * SR)
    voice = np.zeros((N, 2)); amb = np.zeros((N, 2)); fx = np.zeros((N, 2))
    au = D['audio']

    def put(buf, t, x, g=1.0, pan=0.0):
        s = int(t * SR)
        if x.ndim == 1:
            x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
        if s < 0:
            x = x[-s:]; s = 0
        x = x[: max(0, N - s)]
        buf[s:s + len(x)] += x * g

    # which env each moment is in
    spans = au['amb']

    def env_at(t):
        for a in spans:
            if a['t0'] <= t < a['t1']:
                return a['env']
        return spans[-1]['env']

    # ---- dialogue, each line with the room it was spoken in
    for c in au['clips']:
        v = V[c['key']]
        x = readwav(v['file'])
        e = env_at(c['t'] + 0.01)
        indoor = e.get('type') in ('hall', 'classroom', 'shop', 'bedroom')
        if c.get('nar'):
            y = np.stack([x, x], 1)
        else:
            ir = reverb_ir(0.9 if e.get('type') == 'hall' else 0.45 if indoor else 0.3, 4.5 if e.get('type') == 'hall' else 9 if indoor else 14, hash(c['key']) % 100)
            wet = np.stack([conv(x, ir[:, 0]), conv(x, ir[:, 1])], 1)
            wet = wet / (np.max(np.abs(wet)) + 1e-9) * np.max(np.abs(x))
            mix = 0.13 if e.get('type') == 'hall' else 0.09 if indoor else 0.05
            y = np.stack([x, x], 1) * (1 - mix) + wet * mix
        put(voice, c['t'], y, c.get('g', 1) * (0.92 if c.get('nar') else 1.0))

    # ---- ambience beds per scene, crossfaded
    for i, a in enumerate(spans):
        d = a['t1'] - a['t0'] + 1.0
        b = bed(a['env'], d, seed + i * 17)
        b *= env(len(b), 0.6, 0.9)[:, None]
        put(amb, a['t0'] - 0.3, b, a.get('amb', {}).get('g', 1.0) if isinstance(a.get('amb'), dict) else 1.0)

    # ---- sound effects
    for s in au['sfx']:
        nm = s['n']; g = s.get('g', 1)
        if nm in CROWD_SFX:
            k, d, cnt = CROWD_SFX[nm]
            x = crowd(k, d, int(s['t'] * 100) + seed, cnt, kids=(k == 'kids_laugh'))
            if nm == 'crowd_cheer':
                x = x + applause(d + 0.5, int(s['t']))[: len(x)]
            put(fx, s['t'], x, 0.9 * g)
        elif nm == 'applause':
            put(fx, s['t'], applause(3.0, int(s['t'])), 0.8 * g)
        elif nm == 'party':
            end = next((a['t1'] for a in spans if a['t0'] <= s['t'] + 0.01 < a['t1']), total)
            lp = party_loop(end - s['t'] + 0.5, seed)
            lp *= env(len(lp), 1.2, 0.8)
            put(amb, s['t'], lp, 0.55 * g)
        elif nm in SFX:
            x = SFX[nm]()
            x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
            put(fx, s['t'], x, 0.55 * g)
        else:
            print('  (no sound for', nm, ')')

    # ---- sounds that critters make in 'sound' beats are already in sfx? add them from captions
    # (compile2 writes animal 'sound' beats into sfx with their name)

    # ---- music: quiet, louder on scene transitions / when nobody is talking
    mspans = [(a['t0'], a['t1'], 1.0) for a in spans]
    if D['audio'].get('music', {}).get('off'):
        mus = np.zeros((N, 2))
    else:
        mus = music_bed(total, seed, mspans)[:N]
        if len(mus) < N:
            mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
    # if a party is playing, drop the music bed there
    for s in au['sfx']:
        if s['n'] == 'party':
            end = next((a['t1'] for a in spans if a['t0'] <= s['t'] + 0.01 < a['t1']), total)
            a0, a1 = int(s['t'] * SR), int(end * SR)
            mus[a0:a1] = 0

    # ---- side-chain: voice envelope ducks the bed
    ve = np.abs(voice).mean(1)
    k = int(0.12 * SR)
    ve = np.convolve(ve, np.ones(k) / k, 'same')
    ve = np.clip(ve / (np.percentile(ve[ve > 1e-4], 70) + 1e-9) if np.any(ve > 1e-4) else ve, 0, 1)
    duck_m = 1 - 0.62 * ve
    duck_a = 1 - 0.35 * ve

    vpk = np.max(np.abs(voice)) + 1e-9
    voice = np.tanh(voice / vpk * 1.4) / np.tanh(1.4) * 0.82
    out = voice + amb * duck_a[:, None] * 0.55 + fx * (1 - 0.25 * ve)[:, None] * 0.9 + mus * duck_m[:, None] * 0.07
    pk = np.max(np.abs(out))
    if pk > 0.98:
        out *= 0.98 / pk
    f = os.path.join(S2, f'{idx}.wav')
    with wave.open(f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(f'story {idx}: {total:.1f}s -> {f}')


if __name__ == '__main__':
    a = sys.argv[1]
    ids = range(len([f for f in os.listdir(os.path.join(S2, 'voice')) if f.endswith('.json')])) if a == 'all' else [int(a)]
    for i in ids:
        build(i)
