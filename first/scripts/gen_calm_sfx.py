# Calm UI sounds (original, synthesized): soft tap, gentle chime, airy swell.
import numpy as np, wave, sys, os
SR = 48000
def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    st = np.stack([x, x], 1)
    with wave.open(os.path.join(sys.argv[1], name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
def tone(f, dur, decay, attack=0.008, harm=((1, 1),)):
    t = np.arange(int(dur * SR)) / SR
    v = sum(a * np.sin(2 * np.pi * f * h * t) for h, a in harm)
    return v * np.exp(-t * decay) * np.minimum(1, t / attack)
# soft tap: warm muted marimba-like note
save("calm_tap.wav", tone(587, 0.5, 14, 0.004, ((1, 1), (4, 0.08))))
# gentle chime: two soft bell partials, long tail
c = tone(1046, 1.6, 3.2, 0.01, ((1, 1), (2.76, 0.18), (5.4, 0.05))) + 0.6 * np.pad(tone(1568, 1.54, 3.6, 0.01), (int(0.06 * SR), 0))[: int(1.6 * SR)]
save("calm_chime.wav", c)
# airy swell: low-passed noise that breathes in and out
n = int(0.9 * SR); rng = np.random.default_rng(5); x = rng.standard_normal(n)
for k in (80, 40, 20): x = np.convolve(x, np.ones(k) / k, mode="same")
t = np.arange(n) / n; env = np.sin(np.pi * t) ** 2
save("calm_air.wav", x * env)
print("ok")
