import sys,math,base64,pathlib,numpy as np
from contourpy import contour_generator
H=pathlib.Path(__file__).parent; b64=lambda p:base64.b64encode((H/p).read_bytes()).decode()
GROUP=sys.argv[1] if len(sys.argv)>1 else 'А'  # Cyrillic group letter
DARK='#2a1540'; INK='#241a33'
sc=lambda c,r,a:(c[0]+r*math.cos(a),c[1]+r*math.sin(a))
P=lambda pts:'M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)

# ---------- corner ornament (one half, mirrored over the diagonal)
def scroll(p,p1,c,r,a0,d,turns=1.35,w=6):
    a0=math.radians(a0); s=sc(c,r,a0); t=(-math.sin(a0)*d,math.cos(a0)*d)
    k=math.dist(p,s)*.4
    pts=[sc(c,r*(1-.72*i/40),a0+d*turns*2*math.pi*i/40) for i in range(41)]
    return (f'<path d="M{p[0]} {p[1]} C{p1[0]} {p1[1]} {s[0]-t[0]*k:.1f} {s[1]-t[1]*k:.1f} {s[0]:.1f} {s[1]:.1f} L'
      +' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+f'" stroke-width="{w}"/><circle class="f" cx="{c[0]}" cy="{c[1]}" r="{r*.36:.1f}"/>')
def leaf(x,y,l,w,rot):
    return f'<path class="f" transform="translate({x} {y}) rotate({rot})" d="M{-l} 0 C{-l*.4} {-w} {l*.4} {-w} {l} 0 C{l*.4} {w} {-l*.4} {w} {-l} 0Z"/>'
half=''.join([
 scroll((178,82),(150,130),(115,255),40,0,1), scroll((165,165),(178,215),(216,272),25,170,-1),
 scroll((160,190),(172,250),(196,335),22,180,-1), scroll((160,330),(100,350),(125,408),31,180,-1),
 scroll((85,440),(98,460),(110,518),20,180,-1), scroll((160,125),(155,150),(115,182),21,20,1),
 leaf(103,325,22,11,0),
 leaf(214,380,18,6,25),leaf(198,394,18,6,65),leaf(224,364,15,5,-12),leaf(181,386,13,5,100),
 '<path d="M75 575 L75 365 C40 350 40 300 75 298 L75 160 C95 150 150 160 162 128 M75 160 C70 95 110 80 150 92 C120 60 95 30 62 25" stroke-width="5"/>',
 '<circle class="f" cx="75" cy="556" r="5"/><circle class="f" cx="75" cy="577" r="10"/><circle class="f" cx="75" cy="598" r="5"/><path d="M75 598V690" stroke-width="3"/><path class="f" d="M59 672 Q75 682 91 672 L75 706Z"/>'])
corner=f'<g id="corner" transform="scale(.25)" fill="none" stroke="#b08a35" stroke-linecap="round">{half}<g transform="matrix(0 1 1 0 0 0)">{half}</g>{leaf(214,214,34,15,45)}{leaf(118,118,22,11,45)}<circle class="f" cx="132" cy="60" r="10"/><circle class="f" cx="60" cy="132" r="10"/>{leaf(72,72,34,16,45)}</g>'

# ---------- marbled background lines
rng=np.random.default_rng(7); y,x=np.mgrid[0:1190:5,0:842:5].astype(float); z=np.zeros_like(x)
for _ in range(46):
    cx,cy,s=rng.uniform(-40,880),rng.uniform(-40,1230),rng.uniform(35,80)
    z+=rng.choice([-1,1])*np.exp(-((x-cx)**2+(y-cy)**2)/(2*s*s))
g=contour_generator(x,y,z); marble=''.join(P(l) for v in np.linspace(-1.5,1.5,26) for l in g.lines(v))

# ---------- shield + laurel
def laurel():
    o=''
    for i in range(12):
        a=math.radians(76-i*12.2); c=(4,0); q=sc(c,52,a); tw=math.degrees(a)-90
        q=(q[0],q[1]*1.0)
        for off in(-32,32):
            o+=leaf(*[round(v,1) for v in sc(q,6,math.radians(tw+off))],8,3.6,round(tw+off,1))
    pts=[sc((4,0),52,math.radians(110-i*4)) for i in range(43)]
    return f'<path d="{P(pts)}" fill="none" stroke="url(#gold)" stroke-width="1.3"/>'+o
shield=f'''<g transform="translate(420 148)"><g class="g">{laurel()}<g transform="scale(-1 1)">{laurel()}</g></g>
<path d="M-15 70 Q-8 56 8 49 M15 70 Q8 56 -8 49" stroke="#b08a35" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M-40 -42 Q-20 -40 0 -47 Q20 -40 40 -42 Q30 -20 36 -2 Q42 22 26 33 Q10 40 0 48 Q-10 40 -26 33 Q-42 22 -36 -2 Q-30 -20 -40 -42Z" fill="url(#shine)" stroke="#8a6a22" stroke-width="1.2"/></g>'''
div=f'''<g transform="translate(420 372)" fill="none" stroke="{DARK}" stroke-width="1.5"><path d="M-160 0H-46M46 0H160"/><ellipse cx="-168" cy="0" rx="8" ry="3"/><ellipse cx="168" cy="0" rx="8" ry="3"/>
<circle cx="-41" cy="0" r="1.6" fill="{DARK}"/><circle cx="41" cy="0" r="1.6" fill="{DARK}"/>
<path d="M0 -9 L9 0 L0 9 L-9 0Z M0 -4.5L4.5 0L0 4.5L-4.5 0Z M-35 0 C-26 -10 -14 -8 0 6 C14 -8 26 -10 35 0 C26 10 14 8 0 -6 C-14 8 -26 10 -35 0Z M-26 0 C-20 -5 -14 -4 -9 0 C-14 4 -20 5 -26 0Z M26 0 C20 -5 14 -4 9 0 C14 4 20 5 26 0Z"/></g>'''

# ---------- ZHEZ SADAQ emblem, redrawn from the photo
C=(540,455)
def strand(ph,r=273,am=22,n=30): return P([sc(C,r+am*math.sin(n*t/2+ph),t) for t in np.linspace(0,2*math.pi,900)])
br=''.join(f'<path d="{strand(p)}" stroke="#33201f" stroke-width="13"/><path d="{strand(p)}" stroke="#d9cdc6" stroke-width="5"/>' for p in(0,2.094,4.189))
bow='M428 95 C432 235 556 235 562 372 L562 505 C562 625 425 640 474 830 C478 672 618 650 612 505 L608 372 C612 225 458 215 446 95Z'
zhez=f'''<g transform="translate(-540 -455)" fill="none">
<circle cx="540" cy="455" r="273" stroke="url(#br)" stroke-width="74"/>{br}
<circle cx="540" cy="455" r="308" stroke="#4a3230" stroke-width="7"/><circle cx="540" cy="455" r="240" stroke="#4a3230" stroke-width="7"/>
<circle cx="540" cy="455" r="212" stroke="url(#br)" stroke-width="34"/>
<path d="M130 285 C210 370 260 385 370 385 L370 510 C270 510 220 540 130 625Z" fill="#fff" stroke="#fff" stroke-width="26"/>
<path d="{bow}" fill="#fff" stroke="#fff" stroke-width="44"/><path d="{bow}" fill="url(#br)"/>
<path d="M446 150 C470 245 588 240 590 365 M592 515 C592 620 470 650 470 740" stroke="#b9aaa2" stroke-width="5"/>
<path d="M560 372H610V505H560Z" fill="#6b463e"/>{''.join(f'<path d="M556 {v}H614" stroke="#3a2422" stroke-width="5"/>' for v in range(374,510,12))}
<path d="M340 440H555M616 440H670" stroke="#4a3230" stroke-width="9"/><path d="M650 402 L732 440 L650 478 L668 440Z" fill="#4a3230"/>
<path d="M150 325 C185 395 240 412 300 412 L330 440 H215 L235 425 C200 410 170 375 150 325Z M150 570 C185 490 240 468 300 468 L330 440 H215 L235 455 C200 475 170 515 150 570Z" fill="#4a3230"/>
<path d="M305 408 H352 L376 440 L352 472 H305 L330 440Z" fill="#6b463e"/><path d="M250 418L275 440L250 462M280 414L304 440L280 466M328 412L350 440L328 468" stroke="#e6dcd6" stroke-width="5"/>
<path d="M176 288 C215 355 270 378 345 376 C275 392 205 365 176 288Z M180 608 C215 535 270 512 345 516 C275 500 205 528 180 608Z" fill="#4a3230"/>
<text x="525" y="992" text-anchor="middle" textLength="830" lengthAdjust="spacingAndGlyphs" font-size="140" font-weight="600" fill="#3b2826">ZHEZ SADAQ</text></g>'''

# ---------- purple / gold corner sweep (rotated 180° for the bottom-left)
sweep=f'''<g id="sweep"><path d="M385 0 C590 30 800 130 840 345 V0Z" fill="{DARK}"/>
<path d="M385 0 C590 30 800 130 840 345 V312 C795 115 640 25 450 0Z" fill="url(#gold)"/>
<path d="M545 0 C680 35 810 110 840 262 V236 C805 95 700 25 585 0Z" fill="url(#gold)"/>
<path d="M700 0 C770 25 825 65 840 122 V98 C820 50 780 18 728 0Z" fill="url(#gold)"/></g>'''
# panel with concave notched corners
x0,y0,x1,y1,n=37,49,803,1139,20
panel=f'M{x0+n} {y0}H{x1-n}V{y0+4}Q{x1-n} {y0+n} {x1} {y0+n}V{y1-n}Q{x1-n} {y1-n} {x1-n} {y1}H{x0+n}Q{x0+n} {y1-n} {x0} {y1-n}V{y0+n}Q{x0+n} {y0+n} {x0+n} {y0}Z'.replace(f'V{y0+4}Q',' Q')
T=lambda y,s,fs=23.5:f'<text x="420" y="{y}" text-anchor="middle" font-size="{fs}">{s}</text>'
cx,cy=44,56; W,Hh=840,1188
use=''.join(f'<use href="#corner" transform="translate({a} {b}) scale({c} {d})"/>' for a,b,c,d in((cx,cy,1,1),(W-cx,cy,-1,1),(cx,Hh-cy,1,-1),(W-cx,Hh-cy,-1,-1)))
fonts=''.join(f"@font-face{{font-family:NS;font-weight:{w};src:url(data:font/woff2;base64,{b64(f'fonts/noto-serif-{s}-{w}-normal.woff2')});unicode-range:{r}}}" for w in(400,600,700) for s,r in(('latin','U+0000-00FF,U+2000-206F'),('cyrillic','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('cyrillic-ext','U+0460-048F,U+0492-04AF,U+04B2-052F')))
html=f'''<!DOCTYPE html><html lang="kk"><meta charset="utf-8"><title>Мадақтама</title><style>{fonts}
@page{{size:210mm 297mm;margin:0}}html,body{{margin:0}}body{{width:210mm;height:296.9mm;overflow:hidden}}svg{{display:block;width:210.4mm;height:297.6mm}}text{{font-family:NS}}.f{{fill:#b08a35;stroke:none}}</style>
<svg viewBox="0 0 {W} {Hh}" preserveAspectRatio="none"><defs>
<linearGradient id="gold" x1="0" x2="1" y1="0" y2=".4"><stop offset="0" stop-color="#a87a24"/><stop offset=".35" stop-color="#e9cf7c"/><stop offset=".6" stop-color="#b98c33"/><stop offset="1" stop-color="#8f6720"/></linearGradient>
<linearGradient id="shine"><stop offset="0" stop-color="#a87c26"/><stop offset=".3" stop-color="#c79f43"/><stop offset=".55" stop-color="#f3e19a"/><stop offset=".75" stop-color="#c59a3c"/><stop offset="1" stop-color="#96702a"/></linearGradient>
<linearGradient id="br" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#7a6a63"/><stop offset=".5" stop-color="#553a36"/><stop offset="1" stop-color="#432524"/></linearGradient>{corner}{sweep}</defs>
<rect width="{W}" height="{Hh}" fill="#f0edf5"/><path d="{marble}" fill="none" stroke="#d5cfe0" stroke-width=".7"/>
<use href="#sweep"/><use href="#sweep" transform="rotate(180 {W/2} {Hh/2})"/>
<path d="{panel}" fill="#fff" stroke="#a87f2e" stroke-width="1.3"/><rect x="{cx}" y="{cy}" width="{W-2*cx}" height="{Hh-2*cy}" fill="none" stroke="#b08a35" stroke-width="3"/>{use}
{shield}<g fill="{DARK}"><text x="420" y="331" text-anchor="middle" font-size="74" font-weight="700" textLength="510">МАДАҚТАМА</text></g>{div}
<g fill="{INK}">{T(430,'Дәстүрлі садақ атудан Ұлытау облысы бойынша')}{T(465,'желтоқсан айының бір күндік лигасының')}{T(500,'қорытындысы бойынша')}{T(535,'“'+GROUP+'” тобының ерлер арасында')}
{T(578,'орын алған').replace('x="420"','x="448"')}<path d="M325 581H377M205 636H635" stroke="{INK}" stroke-width="1.2"/>{T(684,'марапатталады!')}
<text x="165" y="782" font-size="23.5">Басшы</text><text x="675" y="782" text-anchor="end" font-size="23.5">Ғ.Қалманбай</text>{T(1088,'«____» желтоқсан 2026 жыл',21)}</g>
<image href="data:image/png;base64,{b64('assets/uly_dala.png')}" x="148" y="868" width="144" height="144"/><circle cx="220" cy="940" r="72" fill="none" stroke="#1d4c9a" stroke-width="1.6"/>
<g transform="translate(420 926) scale(.172)">{zhez}</g>
<image href="data:image/png;base64,{b64('assets/archers.png')}" x="545" y="869" width="150" height="143.5"/>
</svg></html>'''
(H/'gramota.html').write_text(html)
