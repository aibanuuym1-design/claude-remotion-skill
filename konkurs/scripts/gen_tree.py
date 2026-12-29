"""Draws a fir tree (branches + needles) to public/tree/fir.png and light positions to src/tree.json."""
import json, math, random
from PIL import Image, ImageDraw, ImageFilter
random.seed(11)
W, H, K = 900, 1300, 2
im = Image.new("RGBA", (W*K, H*K)); d = ImageDraw.Draw(im)
cx, top, bot = W/2, 95, 1205
def L(a, b, c, w): d.line([a[0]*K, a[1]*K, b[0]*K, b[1]*K], fill=c, width=max(1, round(w*K)))
def tone(k): # 0 deep .. 1 light
    a, b = (14, 42, 31), (74, 122, 88)
    return tuple(round(a[i]+(b[i]-a[i])*k) for i in range(3)) + (255,)
d.rectangle([(cx-17)*K, (bot-60)*K, (cx+17)*K, (H-12)*K], fill=(74, 50, 36, 255))
tips = []
def twig(x, y, ang, ln, light):
    n = max(4, int(ln/3.2)); px, py = x, y
    for i in range(n):
        t = i/n; a = ang + 0.28*t*(1 if math.cos(ang) > 0 else -1)
        nx, ny = px+math.cos(a)*ln/n, py+math.sin(a)*ln/n
        L((px, py), (nx, ny), (46, 46, 32, 255), 1.6)
        for s in (-1, 1):
            for _ in range(2):
                na = a + s*random.uniform(.45, .95); nl = random.uniform(10, 17)*(1-.45*t)
                L((nx, ny), (nx+math.cos(na)*nl, ny+math.sin(na)*nl), tone(min(1, max(0, light*(.35+.65*t)+random.uniform(-.12, .18)))), 1.25)
        px, py = nx, ny
    return px, py
rows = 27
for r in range(rows):                       # bottom rows first, upper rows overlap them
    k = 1-r/(rows-1); y = top+38+(bot-top-95)*k
    half = 26+375*k**.92*(1+.07*math.sin(r*2.3))
    m = 7+int(17*k)
    order = sorted(range(m), key=lambda j: -abs(j/(m-1)-.5))
    for j in order:
        u = j/(m-1)*2-1
        ln = half*(.42+.58*abs(u))*random.uniform(.86, 1.06)
        ang = math.pi/2 - u*1.16 + random.uniform(-.06, .06)
        if ln*math.sin(ang) > 60+62*k: ln = (60+62*k)/math.sin(ang)*random.uniform(.85, 1.1)
        light = .35+.5*random.random()+(.12 if u < 0 else -.05)
        e = twig(cx+u*half*.12, y-24, ang, ln, light)
        for q in (.45, .7):                 # side shoots
            bx, by = cx+u*half*.12+(e[0]-cx-u*half*.12)*q, y-24+(e[1]-y+24)*q
            for s in (-1, 1): twig(bx, by, ang+s*.55, ln*.3, light)
        tips.append((e[0], e[1], k))
def ball(x, y, r, c, hi):
    x, y, r = x*K, y*K, r*K
    for i in range(int(r), 0, -1):
        t = 1-i/r; ox, oy = -r*.3*t, -r*.32*t
        col = tuple(round(c[j]+(hi[j]-c[j])*t**1.6) for j in range(3))
        d.ellipse([x+ox-i, y+oy-i, x+ox+i, y+oy+i], fill=col+(255,))
    d.rectangle([x-r*.16, y-r*1.18, x+r*.16, y-r*.92], fill=(190, 150, 90, 255))
placed = []
def spot(gap, pad):
    for _ in range(4000):
        y = random.uniform(top+130, bot-45); half = (26+375*((y-top-38)/(bot-top-95))**.92)*pad
        x = cx+random.uniform(-half, half)
        if all(math.hypot(x-a, y-b) > gap for a, b in placed): placed.append((x, y)); return x, y
for i in range(24):
    p = spot(88, .84)
    if p: ball(*p, random.uniform(13, 19), *(((92, 20, 36), (214, 120, 132)) if i % 2 else ((158, 114, 52), (248, 224, 170))))
lights = []
for i in range(60):
    p = spot(38, .92)
    if p: lights.append([round(p[0]/W, 4), round(p[1]/H, 4)])
pts = []
for i in range(10):
    a = -math.pi/2+i*math.pi/5; r = 46 if i % 2 == 0 else 19
    pts.append(((cx+math.cos(a)*r)*K, (top-20+math.sin(a)*r)*K))
c0 = (cx*K, (top-20)*K)
for i in range(10): d.polygon([c0, pts[i], pts[(i+1) % 10]], fill=(222, 184, 112, 255) if i % 2 else (176, 134, 72, 255))
im.resize((W, H), Image.LANCZOS).save("public/tree/fir.png")
json.dump(lights, open("src/tree.json", "w"))
