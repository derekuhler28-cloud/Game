#!/usr/bin/env python3
"""Music, sound effects and the final mix. Everything is synthesized here, so it is all free to use.

Reads   videos/<slug>/out/voice.wav, out/cues.json (from render.js --report)
Writes  videos/<slug>/out/music.wav, out/sfx.wav, out/mix.wav

Music: each section of the video gets a mood (warm, party, sad, mystery, epic, spooky, magic,
bouncy, tense, heroic, dreamy, adventure, sweet, creepy, comedy). Moods are little procedural
arrangements (pads, plucks, bass, light drums) that cross-fade at section changes.
The music is ducked under the voice so every word stays clear.

Usage: python3 tools/audio.py videos/01-the-egg
"""
import json, os, sys, subprocess
import numpy as np
import soundfile as sf

SR = 48000
RNG = np.random.default_rng(7)


# ---------------- basic synthesis ----------------
def t_(d): return np.arange(int(d * SR)) / SR
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)


def env(n, a=.01, d=.1, s=.7, r=.2, total=None):
    total = total or n / SR
    t = np.arange(n) / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    rel = t > total - r
    e[rel] *= np.clip((total - t[rel]) / r, 0, 1)
    return e


def lowpass(x, fc):
    # one-pole lowpass, run twice for 12 dB/oct
    a = np.exp(-2 * np.pi * fc / SR)
    from scipy.signal import lfilter
    y = lfilter([1 - a], [1, -a], x)
    return lfilter([1 - a], [1, -a], y)


def highpass(x, fc): return x - lowpass(x, fc)


def bandpass(x, lo, hi):
    from scipy.signal import butter, sosfilt
    sos = butter(2, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)


def saw(f, d, detune=0):
    t = t_(d)
    ph = (f * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + .5))


def tri(f, d):
    t = t_(d); ph = f * t
    return 2 * np.abs(2 * (ph - np.floor(ph + .5))) - 1


def sine(f, d, ph=0): return np.sin(2 * np.pi * f * t_(d) + ph)


def noise(d): return RNG.standard_normal(int(d * SR))


# ---------------- instruments ----------------
def pad(notes, d, bright=1800, vol=.18):
    x = np.zeros(int(d * SR))
    for n in notes:
        f = midi(n)
        for dt in (-.004, 0, .005):
            x += saw(f, d, dt)
    x = lowpass(x, bright) / (len(notes) * 3)
    return x * env(len(x), a=min(.6, d * .3), d=.2, s=1, r=min(.6, d * .3)) * vol


def pluck(n, d=.6, vol=.25, bright=1.0):
    f = midi(n); t = t_(d)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + k * 2.5 / bright)) / k for k in range(1, 6))
    return x * vol * env(len(t), a=.003, d=.05, s=1, r=.05)


def bell(n, d=1.5, vol=.18):
    f = midi(n); t = t_(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 7)
    return x * vol * env(len(t), a=.002, d=.05, s=1, r=.1)


def marimba(n, d=.5, vol=.25):
    f = midi(n); t = t_(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + .3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 20)
    return x * vol


def bassnote(n, d, vol=.3):
    f = midi(n); t = t_(d)
    x = np.sin(2 * np.pi * f * t) + .3 * tri(f, d)
    return x * vol * env(len(t), a=.008, d=.1, s=.8, r=.06)


def strings(notes, d, vol=.16):
    x = np.zeros(int(d * SR)); t = t_(d)
    for n in notes:
        f = midi(n)
        vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t)
        ph = np.cumsum(f * vib) / SR
        for dt in (-.003, .003):
            p = ph * (1 + dt); x += 2 * (p - np.floor(p + .5))
    x = lowpass(x, 2600) / (len(notes) * 2)
    return x * env(len(x), a=min(.35, d * .3), d=.1, s=1, r=min(.4, d * .3)) * vol


def kick(vol=.6):
    t = t_(.35); f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vol


def snare(vol=.3):
    t = t_(.22)
    return (bandpass(noise(.22), 1200, 7000) * .8 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 18) * vol


def hat(vol=.12, d=.06):
    t = t_(d)
    return highpass(noise(d), 7000) * np.exp(-t * 60) * vol


def tom(n=45, vol=.5):
    t = t_(.6); f = midi(n) * (1 + .5 * np.exp(-t * 20))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * vol


def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[:j - i]


# ---------------- moods ----------------
# chords as scale degrees in semitones relative to key root
MOODS = {
    'warm':      dict(bpm=96, key=60, prog=[[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], lead='pluck', drums='soft', bass=True, pad=1),
    'party':     dict(bpm=118, key=62, prog=[[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], lead='marimba', drums='pop', bass=True, pad=.7),
    'sad':       dict(bpm=70, key=57, prog=[[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -2, 2]], lead='bell', drums=None, bass=True, pad=1.1, sparse=True),
    'mystery':   dict(bpm=72, key=57, prog=[[0, 3, 7], [1, 5, 8], [0, 3, 7], [-1, 3, 6]], lead='bell', drums=None, bass=True, pad=1, sparse=True),
    'epic':      dict(bpm=100, key=50, prog=[[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], lead='strings', drums='epic', bass=True, pad=1.2),
    'spooky':    dict(bpm=76, key=52, prog=[[0, 3, 6], [1, 4, 7], [0, 3, 6], [-1, 2, 6]], lead='bell', drums='tick', bass=True, pad=1, sparse=True),
    'magic':     dict(bpm=84, key=64, prog=[[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], lead='bell', drums=None, bass=True, pad=1.1),
    'bouncy':    dict(bpm=124, key=60, prog=[[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], lead='marimba', drums='bouncy', bass=True, pad=.5),
    'tense':     dict(bpm=110, key=55, prog=[[0, 3, 7], [0, 3, 7], [1, 4, 8], [-1, 2, 7]], lead='strings', drums='tense', bass=True, pad=1),
    'heroic':    dict(bpm=104, key=55, prog=[[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [5, 9, 12]], lead='strings', drums='epic', bass=True, pad=1.2),
    'dreamy':    dict(bpm=78, key=65, prog=[[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]], lead='bell', drums=None, bass=False, pad=1.1),
    'adventure': dict(bpm=108, key=57, prog=[[0, 4, 7], [-2, 2, 5], [5, 9, 12], [-5, -1, 2]], lead='pluck', drums='march', bass=True, pad=.9),
    'sweet':     dict(bpm=88, key=64, prog=[[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]], lead='bell', drums='soft', bass=True, pad=.9),
    'creepy':    dict(bpm=64, key=49, prog=[[0, 3, 6], [0, 3, 6], [-1, 3, 6], [1, 4, 7]], lead='bell', drums=None, bass=True, pad=1.1, sparse=True),
    'comedy':    dict(bpm=120, key=62, prog=[[0, 4, 7], [2, 5, 9], [5, 9, 12], [7, 11, 14]], lead='pluck', drums='bouncy', bass=True, pad=.5),
}


def arrangement(mood, dur, seed=0):
    M = MOODS[mood]
    rng = np.random.default_rng(seed + hash(mood) % 1000)
    beat = 60 / M['bpm']; bar = beat * 4
    n = int(dur * SR) + SR
    buf = np.zeros(n)
    nb = int(np.ceil(dur / bar)) + 1
    for b in range(nb):
        t0 = b * bar
        ch = [c + M['key'] for c in M['prog'][b % len(M['prog'])]]
        if M['pad']:
            add(buf, pad([c - 12 for c in ch] + [ch[0]], bar + .3, vol=.13 * M['pad'], bright=1400 if M.get('sparse') else 2000), t0)
        if M['bass']:
            pat = [0, 2] if M.get('sparse') else [0, 1.5, 2, 3]
            for k in pat:
                add(buf, bassnote(ch[0] - 24, beat * (.9 if not M.get('sparse') else 1.8)), t0 + k * beat)
        lead = M['lead']
        steps = 8 if not M.get('sparse') else 4
        for s in range(steps):
            if M.get('sparse') and rng.random() < .35: continue
            if not M.get('sparse') and rng.random() < .2: continue
            note = ch[(s + b) % len(ch)] + (12 if s % 4 == 2 else 0)
            tt = t0 + s * bar / steps
            if lead == 'pluck': add(buf, pluck(note + 12, .5, .14), tt)
            elif lead == 'marimba': add(buf, marimba(note + 12, .4, .16), tt)
            elif lead == 'bell': add(buf, bell(note + 12, 1.4, .09), tt)
            elif lead == 'strings' and s % 4 == 0: add(buf, strings([ch[0] + 12, ch[1] + 12, ch[2] + 12], bar / 2 + .2, .09), tt)
        d = M['drums']
        for k in range(4):
            tt = t0 + k * beat
            if d == 'soft':
                if k in (0, 2): add(buf, kick(.25), tt)
                add(buf, hat(.04), tt + beat / 2)
            elif d == 'pop':
                add(buf, kick(.4), tt)
                if k in (1, 3): add(buf, snare(.18), tt)
                add(buf, hat(.06), tt + beat / 2); add(buf, hat(.035), tt)
            elif d == 'bouncy':
                if k in (0, 2): add(buf, kick(.35), tt)
                if k in (1, 3): add(buf, snare(.12), tt)
                add(buf, hat(.05), tt + beat / 2)
            elif d == 'epic':
                if k == 0: add(buf, tom(38, .55), tt)
                if k == 2: add(buf, tom(41, .4), tt)
                if k == 3: add(buf, tom(43, .3), tt + beat / 2)
                add(buf, hat(.03), tt + beat / 2)
            elif d == 'tense':
                add(buf, kick(.3), tt)
                for q in range(2): add(buf, hat(.05), tt + q * beat / 2)
            elif d == 'march':
                add(buf, kick(.3), tt)
                if k in (1, 3): add(buf, snare(.1), tt)
                add(buf, snare(.04), tt + beat * .75)
            elif d == 'tick':
                add(buf, hat(.05, .03), tt)
    return buf[:int(dur * SR)]


def music(sections, total):
    """sections: [{t, mood}] -> one track with 0.6 s cross-fades"""
    out = np.zeros(int(total * SR) + SR)
    secs = sorted(sections, key=lambda s: s['t'])
    if not secs or secs[0]['t'] > 0: secs = [{'t': 0, 'mood': 'warm'}] + secs
    xf = .6
    for i, s in enumerate(secs):
        a = max(0, s['t'] - xf / 2); b = (secs[i + 1]['t'] + xf / 2) if i + 1 < len(secs) else total + .5
        seg = arrangement(s['mood'], b - a, seed=i)
        e = np.ones(len(seg))
        f = int(xf * SR)
        if i > 0: e[:f] = np.linspace(0, 1, f)
        if i + 1 < len(secs): e[-f:] = np.linspace(1, 0, f)
        add(out, seg * e * s.get('gain', 1), a)
    # final fade out
    n = int(total * SR); out = out[:n]
    fo = int(1.2 * SR); out[-fo:] *= np.linspace(1, 0, fo)
    return out


# ---------------- sound effects ----------------
def sfx(name, rng):
    t = lambda d: t_(d)
    if name == 'pop':
        tt = t(.15); f = 300 + 900 * np.exp(-tt * 40)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25) * .5
    if name in ('sparkle', 'magic'):
        out = np.zeros(int(1.4 * SR))
        for i, n in enumerate([84, 88, 91, 96, 100, 103]):
            add(out, bell(n, .9, .12), i * .07 + rng.random() * .02)
        return out
    if name == 'chime':
        out = np.zeros(int(1.6 * SR))
        for i, n in enumerate([76, 80, 83, 88]): add(out, bell(n, 1.2, .16), i * .09)
        return out
    if name == 'chime2':
        out = np.zeros(int(2 * SR))
        for i, n in enumerate([74, 78, 81, 86, 90]): add(out, bell(n, 1.4, .16), i * .08)
        add(out, pad([62, 66, 69], 1.6, vol=.12), 0)
        return out
    if name in ('crack', 'ice'):
        out = np.zeros(int(.6 * SR))
        for i in range(7 if name == 'crack' else 10):
            d = .02 + rng.random() * .03
            add(out, highpass(noise(d), 1500 if name == 'crack' else 3000) * np.exp(-t(d) * 120) * (.6 + .4 * rng.random()), rng.random() * .35)
        if name == 'ice': add(out, bell(96, .6, .08), .05)
        return out * .8
    if name == 'whoosh':
        d = .7; n = noise(d); tt = t(d)
        x = bandpass(n, 400, 2500) * np.sin(np.pi * tt / d) ** 2
        return x * .35
    if name == 'cluck':
        out = np.zeros(int(.6 * SR))
        for i in range(3):
            tt = t(.08); f = 900 - 400 * tt / .08
            add(out, np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 30) * .12, i * .13)
        return bandpass(out, 500, 3000)
    if name == 'honk':
        out = np.zeros(int(.9 * SR))
        for i in range(2):
            tt = t(.3); f = 420 - 120 * tt / .3
            x = 2 * ((np.cumsum(f) / SR) % 1) - 1
            add(out, bandpass(x, 600, 2200) * env(len(tt), .01, .05, .8, .08) * .5, i * .38)
        return out
    if name == 'choir':
        d = 2.2; out = np.zeros(int(d * SR)); tt = t(d)
        for n in (62, 66, 69, 74):
            f = midi(n)
            x = saw(f, d, .002) + saw(f, d, -.003)
            x = bandpass(x, 600, 900) * .7 + bandpass(x, 1000, 1300) * .4
            out += x
        return out / 4 * env(len(out), .4, .2, 1, .8) * .55
    if name == 'waves':
        d = 1.6; tt = t(d)
        x = sum(np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 6 * tt)) for f in (880, 1320, 1760)) / 3
        return x * np.sin(np.pi * tt / d) ** 2 * .1
    if name == 'bell':
        out = np.zeros(int(3 * SR))
        for i in range(3):
            tt = t(2.2); f = 220
            x = sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (1.2 + k * .6)) / k for k in (1, 2.4, 3, 4.2, 5.4))
            add(out, x * .25, i * .7)
        return out
    if name == 'whisper':
        d = 1.0; tt = t(d)
        return bandpass(noise(d), 2000, 6000) * np.sin(np.pi * tt / d) ** 2 * .12
    if name == 'rumble':
        d = 2.4; tt = t(d)
        x = lowpass(noise(d), 90) * 6 + np.sin(2 * np.pi * 38 * tt) * .3
        return x * env(len(tt), .2, .3, .9, .8) * .6
    if name in ('boom', 'thud', 'thump'):
        big = name == 'boom'
        d = 2.0 if big else .6; tt = t(d)
        f = (40 if big else 55) + 80 * np.exp(-tt * 12)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (2.2 if big else 9))
        x += lowpass(noise(d), 300) * np.exp(-tt * (3 if big else 14)) * (2 if big else 1)
        return x * (.8 if big else .7)
    if name == 'flap':
        out = np.zeros(int(1.4 * SR))
        for i in range(3): add(out, bandpass(noise(.3), 150, 900) * np.sin(np.pi * t(.3) / .3) ** 2 * .7, i * .42)
        return out
    if name == 'aww':
        d = 1.4; tt = t(d); out = np.zeros(len(tt))
        for k, base in enumerate((300, 380, 450, 520)):
            f = base * (1.15 - .25 * tt / d)
            x = 2 * ((np.cumsum(f) / SR) % 1) - 1
            out += bandpass(x, 500, 1200)
        return out / 4 * env(len(tt), .1, .2, .9, .5) * .4
    if name == 'snore':
        d = 2.0; tt = t(d)
        x = lowpass(noise(d), 400) * 3 * (np.sin(np.pi * tt / 1.1).clip(0) ** 2) * (tt < 1.1)
        x += np.sin(2 * np.pi * (70 + 10 * np.sin(2 * np.pi * 30 * tt)) * tt) * .2 * (np.sin(np.pi * tt / 1.1).clip(0) ** 2) * (tt < 1.1)
        return x * .45
    if name in ('crash', 'smash'):
        out = np.zeros(int(1.2 * SR))
        add(out, sfx('thud', rng) * .7, 0)
        for i in range(12):
            d = .05 + rng.random() * .1
            add(out, bandpass(noise(d), 500, 5000) * np.exp(-t(d) * 40) * .5, rng.random() * .5)
        return out
    if name == 'knock':
        out = np.zeros(int(1.4 * SR))
        for i in range(3):
            tt = t(.15)
            x = bandpass(noise(.15), 150, 900) * np.exp(-tt * 45) * 2 + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) * .6
            add(out, x * .7, i * .38)
        return out
    if name == 'thunder':
        d = 3.0; tt = t(d)
        x = highpass(noise(.15), 800) * np.exp(-t(.15) * 25) * 1.2
        out = np.zeros(len(tt)); add(out, x, 0)
        out += lowpass(noise(d), 160) * 7 * np.exp(-tt * 1.2) * (1 + .5 * np.sin(2 * np.pi * 3 * tt))
        return out * .5
    if name == 'zap':
        d = .5; tt = t(d)
        x = np.sign(np.sin(2 * np.pi * (2000 * np.exp(-tt * 6)) * tt)) * np.exp(-tt * 8) + highpass(noise(d), 4000) * np.exp(-tt * 10)
        return x * .25
    if name == 'splat':
        d = .5; tt = t(d)
        return (lowpass(noise(d), 900) * 3 * np.exp(-tt * 14) + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 20)) * .6
    if name == 'ding':
        return bell(91, 1.0, .25)
    if name == 'schoolbell':
        d = 1.8; tt = t(d)
        x = np.sin(2 * np.pi * 1100 * tt) * (np.sin(2 * np.pi * 22 * tt) > 0) + .5 * np.sin(2 * np.pi * 2600 * tt) * (np.sin(2 * np.pi * 22 * tt) > 0)
        return x * env(len(tt), .01, .1, .9, .3) * .18
    if name == 'coin':
        out = np.zeros(int(.6 * SR)); add(out, bell(95, .4, .2), 0); add(out, bell(100, .5, .2), .07); return out
    if name == 'machine':
        d = 1.6; tt = t(d)
        x = lowpass(noise(d), 200) * 4 * (1 + np.sin(2 * np.pi * 14 * tt)) + np.sin(2 * np.pi * 60 * tt) * .3
        return x * env(len(tt), .1, .2, .8, .3) * .35
    if name == 'clunk':
        return sfx('thud', rng) * .6 + np.pad(bell(55, .3, .3), (0, max(0, int(.6 * SR) - int(.3 * SR))))[:int(.6 * SR)]
    if name == 'freeze':
        out = np.zeros(int(1.5 * SR))
        for i in range(14): add(out, highpass(noise(.03), 4000) * .4, i * .08 + rng.random() * .03)
        add(out, pad([84, 88, 91], 1.4, vol=.1, bright=5000), 0)
        return out
    if name == 'sizzle':
        d = 1.5; tt = t(d)
        return highpass(noise(d), 3000) * (.5 + .5 * np.sin(2 * np.pi * 9 * tt)) * env(len(tt), .1, .2, .8, .4) * .2
    if name == 'splash':
        d = 1.0; tt = t(d)
        return bandpass(noise(d), 300, 4000) * np.exp(-tt * 5) * .5
    if name == 'step':
        tt = t(.12); return lowpass(noise(.12), 600) * np.exp(-tt * 40) * .6
    if name == 'swoosh':
        d = .45; tt = t(d)
        return bandpass(noise(d), 800, 5000) * np.sin(np.pi * tt / d) ** 3 * .3
    if name == 'gasp':
        d = .7; tt = t(d)
        return bandpass(noise(d), 700, 3500) * env(len(tt), .05, .1, .7, .4) * .3
    if name == 'drumroll':
        out = np.zeros(int(1.5 * SR))
        for i in range(40): add(out, snare(.06 + .002 * i), i * .035)
        return out
    if name == 'tada':
        out = np.zeros(int(1.5 * SR))
        for i, n in enumerate([72, 76, 79, 84]): add(out, pluck(n, 1.0, .22), i * .06)
        return out
    if name == 'slide':
        d = .6; tt = t(d); f = 300 + 600 * tt / d
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), .02, .1, .8, .2) * .2
    if name == 'slidedown':
        d = .7; tt = t(d); f = 900 - 650 * tt / d
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), .02, .1, .8, .2) * .2
    if name == 'paper':
        d = .5; tt = t(d)
        return bandpass(noise(d), 2000, 8000) * (np.abs(np.sin(2 * np.pi * 7 * tt))) * np.sin(np.pi * tt / d) * .2
    if name == 'door':
        d = 1.2; tt = t(d); f = 160 + 40 * np.sin(2 * np.pi * 1.3 * tt)
        x = 2 * ((np.cumsum(f) / SR) % 1) - 1
        return bandpass(x, 300, 2000) * env(len(tt), .1, .2, .6, .3) * .18
    if name == 'heartbeat':
        out = np.zeros(int(1.0 * SR)); add(out, kick(.5), 0); add(out, kick(.35), .22); return out
    if name == 'wind':
        d = 2.5; tt = t(d)
        return bandpass(noise(d), 300, 1200) * (0.6 + .4 * np.sin(2 * np.pi * .5 * tt)) * env(len(tt), .5, .2, .8, .8) * .3
    raise ValueError('unknown sfx ' + name)


def main():
    vdir = os.path.abspath(sys.argv[1]); out = os.path.join(vdir, 'out')
    cues = json.load(open(os.path.join(out, 'cues.json')))
    voice, sr = sf.read(os.path.join(out, 'voice.wav'), dtype='float64')
    assert sr == SR
    total = cues['duration']
    n = int(total * SR)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]

    mus = music(cues['music'], total)[:n]
    mus = np.pad(mus, (0, n - len(mus)))
    fx = np.zeros(n)
    rng = np.random.default_rng(3)
    for c in cues['sfx']:
        x = sfx(c['name'], rng)
        add(fx, x * c.get('gain', 1), max(0, c['t']))

    # duck the music under the voice (smooth envelope)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    v_env = uniform_filter1d(maximum_filter1d(np.abs(voice), int(.08 * SR)), int(.2 * SR))
    v_env = np.clip(v_env / (np.percentile(v_env, 95) + 1e-9), 0, 1)
    duck = 1 - .55 * v_env

    # levels: voice on top, music well under, effects in between
    def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2) + 1e-12)
    voice_n = voice / rms(voice) * .1
    mus_n = mus / (rms(mus) + 1e-9) * .1 * 10 ** (-14 / 20) * duck
    fx_n = fx / (np.max(np.abs(fx)) + 1e-9) * .1 * 10 ** (-4 / 20) * 3.2
    mix = voice_n + mus_n + fx_n
    mix = mix / max(1.0, np.max(np.abs(mix)) / .95)
    sf.write(os.path.join(out, 'music.wav'), mus_n.astype(np.float32), SR)
    sf.write(os.path.join(out, 'sfx.wav'), fx_n.astype(np.float32), SR)
    raw = os.path.join(out, 'mix_raw.wav')
    sf.write(raw, mix.astype(np.float32), SR)
    # loudness for phones: -14 LUFS, peaks under -1 dB
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11', '-ar', str(SR), '-ac', '2', os.path.join(out, 'mix.wav')], check=True)
    os.remove(raw)
    print('mix written', total, 's')


if __name__ == '__main__':
    main()
