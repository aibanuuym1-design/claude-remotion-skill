# Original calm ambient bed (transposed to F via TR): 72 BPM, Dmaj7–Bm7–Gmaj7–A, soft pads + sparse piano, no drums. 30 s.
import numpy as np, wave, sys
SR, DUR = 44100, 30.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
TR = 3
hz = lambda m: 440 * 2 ** ((m + TR - 69) / 12)
BAR = 4 * 60 / 72

def add(t0, sig, pan=0.0):
    s0 = int(t0 * SR); n = min(len(sig), N - s0)
    if n <= 0: return
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[s0:s0 + n] += sig[:n] * gl; R[s0:s0 + n] += sig[:n] * gr

def pad(t0, notes, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    for k, m in enumerate(notes):
        f = hz(m)
        v = sum(np.sin(2 * np.pi * f * h * t * (1 + 0.002 * k) + k) / h ** 2 for h in (1, 2, 3))
        v *= 1 + 0.15 * np.sin(2 * np.pi * 0.2 * t + k)  # slow shimmer
        add(t0, v * env * amp, -0.4 if k % 2 else 0.4)

def piano(t0, m, amp, pan):
    dur = 2.5; t = np.arange(int(dur * SR)) / SR; f = hz(m)
    v = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t))
    v *= np.exp(-t * 2.2) * np.minimum(1, t * 200)
    add(t0, v * amp, pan)

CH = [[50, 57, 61, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 57, 61]]  # Dmaj7 Bm7 Gmaj7 A
MEL = [[74, 73, 69], [71, 69, 66], [71, 74, 78], [76, 73, 69]]
bars = int(np.ceil(DUR / BAR))
for b in range(bars):
    t0 = b * BAR; c = CH[b % 4]
    pad(t0, c, BAR + 1.2, 0.05)
    pad(t0, [c[0] - 12], BAR + 1.2, 0.05)
    if b >= 1:
        for i, m in enumerate(MEL[b % 4]):
            piano(t0 + i * BAR / 3 + 0.05, m, 0.06, [-0.3, 0.2, 0.4][i])
# gentle air
air = rng.standard_normal(N); air = np.convolve(air, np.ones(60) / 60, mode="same") * 0.004
L += air; R += air
# simple reverb-ish echo
for d, g in ((0.23, 0.25), (0.41, 0.18), (0.67, 0.12)):
    s = int(d * SR); L[s:] += L[:-s] * g; R[s:] += R[:-s] * g * 0.95
fade = np.ones(N); fi, fo = int(1.5 * SR), int(3 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max()); L, R = L / peak * 0.85, R / peak * 0.85
out = np.stack([L, R], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok")
