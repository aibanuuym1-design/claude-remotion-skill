"""Calm music-box arrangement of Jingle Bells (J. Pierpont, 1857, public domain). Usage: gen_jingle.py out.wav"""
import sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR, DUR = 48000, 99.8
BAR = 97.6/42; B = BAR/4
rng = np.random.default_rng(3)
out = np.zeros((int(SR*(DUR+6)), 2)); send = np.zeros_like(out)
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
hz = lambda n: 440*2**((N[n[0]]+('#' in n)+12*(int(n[-1])+1)-69)/12)
def add(x, t, g, pan=0., rev=.35):
    i = int(t*SR); x = x[:len(out)-i]*g; st = np.stack([x*np.cos((pan+1)*np.pi/4), x*np.sin((pan+1)*np.pi/4)], 1)
    out[i:i+len(x)] += st; send[i:i+len(x)] += st*rev
def bell(f, d=2.6):
    t = np.arange(int(SR*d))/SR
    y = np.sin(2*np.pi*f*t)*np.exp(-t*2.3)+.28*np.sin(2*np.pi*2*f*t)*np.exp(-t*4)+.13*np.sin(2*np.pi*4.02*f*t)*np.exp(-t*9)+.05*np.sin(2*np.pi*6.8*f*t)*np.exp(-t*18)
    return y*np.minimum(1, t/.004)*np.minimum(1, (d-t)/.2)
def pad(f, d):
    t = np.arange(int(SR*(d+.8)))/SR
    y = sum(np.sin(2*np.pi*f*(1+c)*t+p)+.2*np.sin(4*np.pi*f*(1+c)*t+p) for c, p in ((-.0013, 0), (.0012, 1.3)))
    return y*np.minimum(1, t/.6)*np.clip((d+.8-t)/.9, 0, 1)
def pluck(f, d=1.4):
    t = np.arange(int(SR*d))/SR
    return (np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*np.exp(-t*2.8)*np.minimum(1, t/.012)
hp = butter(4, [5200, 11500], 'bandpass', fs=SR, output='sos')
def sleigh():
    t = np.arange(int(SR*.32))/SR
    return sosfilt(hp, rng.standard_normal(len(t)))*np.minimum(1, t/.012)*np.exp(-t*15)
CH = {'G': ['G2', 'G3', 'B3', 'D4'], 'C': ['C3', 'G3', 'C4', 'E4'], 'D': ['D3', 'F#3', 'A3', 'D4'], 'A': ['A2', 'G3', 'A3', 'C#4'], 'Am': ['A2', 'A3', 'C4', 'E4']}
c1 = "B4 1 B4 1 B4 2|B4 1 B4 1 B4 2|B4 1 D5 1 G4 1.5 A4 .5|B4 4|C5 1 C5 1 C5 1.5 C5 .5|C5 1 B4 1 B4 1 B4 .5 B4 .5|"
chorus = c1+"B4 1 A4 1 A4 1 B4 1|A4 2 D5 2|"+c1+"D5 1 D5 1 C5 1 A4 1|G4 4"
chc = "G G G G C G A D G G G G C G D G".split()
verse = "D4 1 B4 1 A4 1 G4 1|D4 4|D4 1 B4 1 A4 1 G4 1|E4 4|E4 1 C5 1 B4 1 A4 1|F#4 4|D5 1 D5 1 C5 1 A4 1|B4 4|D4 1 B4 1 A4 1 G4 1|D4 4|D4 1 B4 1 A4 1 G4 1|E4 4|E4 1 C5 1 B4 1 A4 1|D5 1 D5 1 D5 1 D5 1|E5 1 D5 1 C5 1 A4 1|G4 2 D5 2"
vc = "G G G C Am D D G G G G C Am D D G".split()
bars = [("", "G"), ("", "D")]+list(zip(chorus.split("|"), chc))+list(zip(verse.split("|"), vc))+list(zip(chorus.split("|")[8:], chc[8:]))
assert len(bars) == 42
for b, (mel, ch) in enumerate(bars):
    t = b*BAR; q = CH[ch]
    add(pluck(hz(q[0])), t, .17); add(pluck(hz(q[0])), t+2*B, .1)
    for i, n in enumerate(q[1:]): add(pad(hz(n), BAR), t, .022, (-.5, .5, 0)[i], .5)
    for i, j in enumerate((1, 2, 3, 2)):          # light arpeggio between the melody notes
        add(bell(hz(q[j])*2, 1.6), t+(i+.5)*B, .028, .45 if i % 2 else -.45, .5)
    for i in range(4): add(sleigh(), t+i*B, .05 if i % 2 else .028, .25, .25)
    m = mel.split(); p = 0
    for n, l in zip(m[::2], m[1::2]):
        add(bell(hz(n)*2), t+p*B+rng.uniform(0, .008), .13*(1.08 if p == 0 else 1), -.08, .45); p += float(l)
for i, n in enumerate(['G3', 'B4', 'D5', 'G5', 'B5']): add(bell(hz(n), 4), 42*BAR+i*.07, .1, (i-2)*.2, .6)
ir = rng.standard_normal((int(SR*2.2), 2))*np.exp(-np.arange(int(SR*2.2))/SR*3.2)[:, None]
ir = sosfilt(butter(2, [300, 5500], 'bandpass', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir**2).sum(0))
mix = out+np.stack([fftconvolve(send[:, c], ir[:, c])[:len(out)] for c in (0, 1)], 1)*.55
mix = mix[:int(SR*DUR)]; t = np.arange(len(mix))/SR
mix *= (np.minimum(1, t/.8)*np.clip((DUR-t)/1.2, 0, 1))[:, None]
mix *= .7/np.abs(mix).max()
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
