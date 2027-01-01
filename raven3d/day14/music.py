# Synthesizes the Day 14 score + SFX into build/day14_music.wav (run from raven3d/).
import numpy as np, random, wave
SR = 44100; D = 108.2; N = int(SR * D)
out = np.zeros(N)
T = np.arange(N) / SR
random.seed(14)
def add(t0, sig, amp=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig)); out[i:j] += amp * sig[:j - i]
def pluck(f, dur=1.6, dec=2.0):
    t = np.arange(int(SR * dur)) / SR
    return np.exp(-dec * t) * (np.sin(2*np.pi*f*t) + 0.5*np.sin(4*np.pi*f*t) + 0.25*np.sin(6*np.pi*f*t)) * np.minimum(1, t * 400)
def kick(dur=0.35):
    t = np.arange(int(SR * dur)) / SR
    return np.exp(-18 * t) * np.sin(2*np.pi*(50*t + 60*(1-np.exp(-30*t))/30))
def snare(dur=0.25):
    t = np.arange(int(SR * dur)) / SR
    return np.exp(-22 * t) * (0.6*np.random.randn(len(t)) + 0.4*np.sin(2*np.pi*190*t))
def hat(dur=0.06):
    t = np.arange(int(SR * dur)) / SR
    n = np.random.randn(len(t)); n = n - np.convolve(n, np.ones(4)/4, 'same')
    return np.exp(-60 * t) * n
def beep(f, dur=0.3, dec=9):
    t = np.arange(int(SR * dur)) / SR
    return np.exp(-dec * t) * np.sin(2*np.pi*f*t)
def strum(ch, t0, amp=0.05, spread=0.015, detune=0.0, dec=2.0):
    for j, f in enumerate(ch): add(t0 + j * spread, pluck(f * (1 + random.uniform(-detune, detune)), dec=dec), amp)
def seg(a, b, fade=0.5):
    return np.clip((T - a) / fade, 0, 1) * np.clip((b - T) / fade, 0, 1)
np.random.seed(14)
CH = {'Em': [82.41, 123.47, 164.81, 196.0, 246.94, 329.63], 'C': [130.81, 164.81, 196.0, 261.63, 329.63], 'G': [98.0, 123.47, 146.83, 196.0, 246.94, 392.0], 'D': [146.83, 220.0, 293.66, 369.99]}

# soft room pad (intro, between takes, names)
pad = 0.02 * (np.sin(2*np.pi*130.81*T) + 0.7*np.sin(2*np.pi*196*T) + 0.5*np.sin(2*np.pi*246.94*T)) * (0.7 + 0.3*np.sin(2*np.pi*0.2*T))
out += pad * (seg(0.2, 18.7) + seg(38.9, 49.3) + seg(62.2, 92.3) * 0.9)
for i, tt in enumerate(np.arange(0.4, 18.6, 0.5)): add(tt, beep([261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23][i % 8], 0.5, 5), 0.035)
# count-in stick clicks
for tt in (18.9, 19.45, 20.0, 20.55): add(tt, beep(1900, 0.08, 60), 0.3)
# DISASTER 21.4-38.8
t = 21.5
while t < 38.5:
    strum(random.choice(list(CH.values())), t, 0.05, 0.02, 0.06, 2.2); t += random.uniform(0.55, 1.4)
t = 21.4
while t < 38.7:
    add(t, kick(), 0.55); add(t + random.uniform(0.05, 0.2), snare(), 0.25 if random.random() < 0.5 else 0); t += random.uniform(0.18, 0.5)
t, k = 21.45, 0
while t < 38.6:  # bossa-nova preset keytar
    add(t, beep([523.25, 587.33, 659.25, 783.99, 698.46, 587.33][k % 6], 0.3, 9), 0.05); t += [0.375, 0.25, 0.375][k % 3]; k += 1
for tt in np.arange(21.5, 38.6, 0.19): add(tt + random.uniform(0, 0.08), hat(), 0.08)  # crashy hats
# buzz of the flickering lights 28-31.4
out += 0.02 * np.sign(np.sin(2*np.pi*120*T)) * seg(28.0, 31.4, 0.1) * (np.sin(T * 37) > 0.3)
# tries 49.4-53.6, getting tighter
for s0, tight in [(49.5, 1.0), (50.9, 0.5), (52.3, 0.15)]:
    for b in range(3):
        tb = s0 + b * 0.45
        strum(CH['Em'], tb + random.uniform(-0.12, 0.12) * tight, 0.04, 0.02, 0.03 * tight, 2.5); add(tb, kick(), 0.4)
# IT CLICKED 53.8-62.1 (120 bpm, Em C G D)
prog = ['Em', 'C', 'G', 'D']
for bar in range(4):
    tb = 53.8 + bar * 2.0
    for beat in range(4):
        tt = tb + beat * 0.5
        add(tt, kick(), 0.55 if beat in (0, 2) else 0.0)
        if beat in (1, 3): add(tt, snare(), 0.32)
        strum(CH[prog[bar]], tt, 0.05 if beat == 0 else 0.032, 0.012, 0, 2.0)
    for e in range(8): add(tb + e * 0.25, hat(), 0.07)
mel = [659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25, 493.88]
for i in range(32): add(53.8 + i * 0.25, beep(mel[i % 8], 0.3, 7), 0.04)
add(61.8, pluck(82.41, 2.5, 1.0), 0.06)
# suspense while the flies choose, then the reveal sting
out += 0.03 * np.sin(2*np.pi*(196 + 8*np.sin(2*np.pi*0.5*T))*T) * seg(78.8, 86.3, 0.5)
strum(CH['Em'], 86.45, 0.07, 0.03, 0, 0.9)
for i, f in enumerate([329.63, 392.0, 493.88, 659.25]): add(86.6 + i * 0.12, beep(f, 1.2, 2.5), 0.05)
# the REC reveal: low tense notes
for tt in np.arange(92.5, 96.4, 0.5): add(tt, beep(110, 0.5, 4), 0.06)
# poll music 96.6-107.6
for i, tt in enumerate(np.arange(96.6, 107.4, 0.3)): add(tt, beep([523.25, 659.25, 783.99, 659.25, 698.46, 880, 783.99, 659.25][i % 8], 0.3, 7), 0.06)
for tt in (98.1, 100.7): add(tt, beep(880, 0.4, 20), 0.18)
# fly buzz
bz = 0.05 * np.sin(2*np.pi*(205 + 18*np.sin(2*np.pi*7*T))*T) * (0.5 + 0.5*np.sin(2*np.pi*0.7*T))
out += bz * (seg(15.2, 18.6, 0.3) + seg(35.0, 36.8, 0.2) + seg(53.9, 55.2, 0.2) + seg(78.8, 84.8, 0.3) + 0.6 * seg(86.4, 92, 0.3))
# whooshes
for tt in (4.5, 67.7, 96.5): 
    n = np.random.randn(int(SR * 0.4)); n = np.convolve(n, np.ones(12)/12, 'same') * np.hanning(len(n)); add(tt, n, 0.4)
out = out / max(1e-6, np.max(np.abs(out))) * 0.8
with wave.open('build/day14_music.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('built build/day14_music.wav')
