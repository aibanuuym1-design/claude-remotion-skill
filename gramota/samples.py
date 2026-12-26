import math,numpy as np
import build as B
b64=B.b64
def fonts(f): return ''.join(f"@font-face{{font-family:F;font-weight:{w};src:url(data:font/woff2;base64,{b64(f'fonts/{f}-{s}-{w}-normal.woff2')});unicode-range:{r}}}" for w in(400,600,700) for s,r in(('latin','U+0000-00FF,U+2000-206F'),('cyrillic','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('cyrillic-ext','U+0460-048F,U+0492-04AF,U+04B2-052F')))
def page(name,font,bg,body):
    d=B.html[B.html.index('<defs>'):B.html.index('</defs>')+7]
    (B.H/f'samples/{name}.html').write_text(f'''<!DOCTYPE html><html lang="kk"><meta charset="utf-8"><style>{B.fonts}{fonts(font)}@page{{size:210mm 297mm;margin:0}}html,body{{margin:0}}body{{width:210mm;height:296.9mm;overflow:hidden}}svg{{display:block;width:210.4mm;height:297.6mm}}text{{font-family:F;font-variant-numeric:lining-nums}}.z text{{font-family:NS}}</style><svg viewBox="0 0 840 1188" preserveAspectRatio="none">{d}<rect width="840" height="1188" fill="{bg}"/>{body}</svg></html>''')
def logos(xs,y,k=1,bg='#fff'):
    a,b,c=xs
    return f'''<g transform="translate({a} {y}) scale({k})"><image href="data:image/png;base64,{b64('assets/uly_dala.png')}" x="-72" y="-72" width="144" height="144"/><circle r="72" fill="none" stroke="#1d4c9a" stroke-width="1.5"/></g>
<g class="z" transform="translate({b} {y-14*k}) scale({.172*k})">{B.zhez.replace('#fff',bg)}</g><g transform="translate({c} {y}) scale({k})"><image href="data:image/png;base64,{b64('assets/archers_alpha.png')}" x="-75" y="-72" width="150" height="143.5"/></g>'''
L=['Дәстүрлі садақ атудан Ұлытау облысы бойынша','желтоқсан айының бір күндік лигасының','қорытындысы бойынша','“В” тобының ерлер арасында']
def text(x,y,fs,lh,ink,anchor='middle'):
    o=''.join(f'<text x="{x}" y="{y+i*lh}" text-anchor="{anchor}" font-size="{fs}">{l}</text>' for i,l in enumerate(L)); y+=4*lh+10
    if anchor=='middle': a,l0,l1=x-95,x-235,x+235
    else: a,l0,l1=x,x,x+500
    o+=f'<path d="M{a} {y+3}h60M{l0} {y+66}H{l1}" stroke="{ink}" stroke-width="1.2"/><text x="{a+68}" y="{y}" font-size="{fs}">орын алған</text><text x="{x}" y="{y+66+lh*1.25}" text-anchor="{anchor}" font-size="{fs}">марапатталады!</text>'
    return f'<g fill="{ink}">{o}</g>'
def sign(x0,x1,y,fs,ink): return f'<g fill="{ink}" font-size="{fs}"><text x="{x0}" y="{y}">Басшы</text><text x="{x1}" y="{y}" text-anchor="end">Ғ.Қалманбай</text></g>'
DATE='«<tspan text-decoration="underline">'+'\u00a0'*8+'</tspan>» желтоқсан 2026 жыл'

# 1 ---- navy + gold, ram-horn (қошқар мүйіз) border
N='#16305f';G='#c8a24c'
horn='<path d="M0 17 V0 C0 -17 21 -18 22 -4 C22 6 9 6 10 -2 M0 17 V0 C0 -17 -21 -18 -22 -4 C-22 6 -9 6 -10 -2" fill="none" stroke-width="4.6" stroke-linecap="round"/>'
def band(n,length):
    p=length/n; o=''
    for i in range(n):
        o+=f'<g transform="translate({(i+.5)*p:.2f} 0) scale(1 {1 if i%2==0 else -1}) translate(0 1)">{horn}</g>'
    return o
c0=36; inn=76
bandh=band(15,840-2*inn); bandv=band(23,1188-2*inn)
cr=''.join(f'<g transform="rotate({r}) translate(0 -13) scale(.72)">{horn}</g>' for r in(0,90,180,270))
fr=f'<rect width="840" height="1188" fill="{N}"/><g stroke="{G}">'
fr+=f'<g transform="translate({inn} {c0+4})">{bandh}</g><g transform="translate({inn} {1188-c0-4})">{bandh}</g><g transform="translate({c0+4} {inn}) rotate(90)">{bandv}</g><g transform="translate({840-c0-4} {inn}) rotate(90)">{bandv}</g>'
for x in(c0+4,840-c0-4):
    for y in(c0+4,1188-c0-4): fr+=f'<g transform="translate({x} {y})">{cr}</g>'
fr+=f'</g><g fill="none" stroke="{G}"><rect x="9" y="9" width="822" height="1170" stroke-width="2"/></g><rect x="70" y="70" width="700" height="1048" fill="#fffdf8" stroke="{G}" stroke-width="3"/><rect x="80" y="80" width="680" height="1028" fill="none" stroke="{G}" stroke-width="1"/>'
rays=''.join(f'<path transform="rotate({i*15})" d="M0 -48 L4 -58 L0 -72 L-4 -58Z" fill="{G}"/>' for i in range(24))
sh=f'<g transform="translate(420 180)">{rays}<circle r="42" fill="{N}" stroke="{G}" stroke-width="3"/><g fill="none" stroke="{G}" stroke-width="2.4"><circle r="34"/>'+''.join(f'<path transform="rotate({r})" d="M{o} {-math.sqrt(34**2-o*o):.1f} Q{o*.35} 0 {o} {math.sqrt(34**2-o*o):.1f}"/>' for r in(0,90) for o in(-11,0,11))+'</g></g>'
dv=f'<path d="M210 372H385M455 372H630" stroke="{G}" stroke-width="1.6"/><g transform="translate(420 372) scale(.8)" stroke="{G}">{horn}</g>'
page('1','cormorant','#fff',fr+sh+f'<text x="420" y="338" text-anchor="middle" font-size="84" font-weight="700" fill="{N}" textLength="530">МАДАҚТАМА</text>'+dv+f'<g font-weight="600">{text(420,436,27.5,37,"#1b2438")}{sign(150,690,790,27,"#1b2438")}</g>'+logos((205,420,635),928,.93,'#fffdf8')+f'<text x="420" y="1074" text-anchor="middle" font-size="23" font-weight="600" fill="#1b2438">{DATE}</text>')

# 2 ---- modern minimal, target rings + arrow
R='#a8232b';K='#1f2124'
rg=''.join(f'<circle cx="800" cy="60" r="{r}" fill="none" stroke="{R}" stroke-width="{w}" opacity="{o}"/>' for r,w,o in((330,1,.35),(275,1,.5),(220,1.4,.7),(165,22,1),(100,1.4,1)))+f'<circle cx="800" cy="60" r="52" fill="{R}"/>'
fl=''.join(f'<path d="M{90+i*13} 382l-11 -11h11l11 11l-11 11h-11z" fill="{R}"/>' for i in range(4))
ar=f'<path d="M100 382H735" stroke="{K}" stroke-width="2"/>{fl}<path d="M765 382L728 370L737 382L728 394Z" fill="{K}"/>'
page('2','montserrat','#fff',rg+f'<rect x="0" y="0" width="14" height="1188" fill="{R}"/><text x="78" y="336" font-size="78" font-weight="700" fill="{K}" textLength="590">МАДАҚТАМА</text>'+ar+text(80,450,22.5,36,K,'start')+sign(80,760,814,22.5,K)+f'<path d="M80 868H760" stroke="#c9c9cc" stroke-width="1"/>'+logos((152,420,685),968,.95)+f'<text x="80" y="1118" font-size="19" fill="{K}">{DATE}</text>')

# 3 ---- Ulytau mountains, calm sand / sage
def ridge(seed,base,amp,rough,sharp):
    r=np.random.default_rng(seed); x=np.linspace(0,840,337); y=np.zeros_like(x)
    for k in range(1,8):
        f=rough*2**(k-1); ph=r.uniform(0,6.28); w=np.sin(x/840*2*math.pi*f+ph)
        y+=((1-2*np.abs(w)) if sharp else w)*amp/1.95**(k-1)
        if not sharp and k==3: break
    return B.P(list(zip(x,base+y)))+' V600 H0Z'
hd='<defs><linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#c9d3d3"/><stop offset=".6" stop-color="#efdfc4"/><stop offset="1" stop-color="#f3e6cf"/></linearGradient><clipPath id="hc"><rect width="840" height="480"/></clipPath></defs><g clip-path="url(#hc)"><rect width="840" height="330" fill="url(#sky)"/><circle cx="420" cy="138" r="58" fill="#fbf3df"/><circle cx="420" cy="138" r="70" fill="none" stroke="#fbf3df" stroke-width="1.5"/>'
for s,b,a,ro,sp,c in((3,185,34,1.1,1,'#aab9b8'),(11,222,30,1.4,1,'#84999a'),(5,262,24,1.2,1,'#5b7577'),(8,292,14,.9,0,'#c2a26a'),(2,318,11,.8,0,'#dcc698'),(4,342,9,.7,0,'#fdfaf3')): hd+=f'<path d="{ridge(s,b,a,ro,sp)}" fill="{c}"/>'
bird=lambda x,y,k:f'<path transform="translate({x} {y}) scale({k})" d="M-26 -7C-16 -13 -6 -8 0 0C6 -8 16 -13 26 -7C16 -8 7 -3 1 7L-1 7C-7 -3 -16 -8 -26 -7Z" fill="#3f5557"/>'
hd+=bird(560,92,.9)+bird(612,120,.55)+'</g>'
D='#2f4648'
page('3','lora','#fdfaf3',hd+f'<text x="420" y="428" text-anchor="middle" font-size="72" font-weight="700" fill="{D}" textLength="500">МАДАҚТАМА</text><path d="M330 458H510" stroke="#b98f4a" stroke-width="2.5"/>'+text(420,510,23.5,34,'#2b3233')+sign(150,690,832,23.5,'#2b3233')+logos((190,420,650),950,.93,'#fdfaf3')+f'<text x="420" y="1096" text-anchor="middle" font-size="20" fill="#2b3233">{DATE}</text><rect y="1150" width="840" height="38" fill="{D}"/><rect y="1144" width="840" height="3" fill="#b98f4a"/>')
