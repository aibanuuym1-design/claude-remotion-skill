"""Design 2 (target + arrow) with Kazakh ram-horn ornaments. Usage: design2.py <group letter | women>"""
import sys,math
import samples as s
R,K,h=s.R,s.K,s.horn
if sys.argv[1]=='women': s.L[1:]=['желтоқсан айында өткен бір күндік лиганың','қорытындысы бойынша','әйелдер арасында']
else: s.L[3]=s.L[3].replace('В',sys.argv[1],1)
cx,cy=772,80
ros=lambda k:''.join(f'<g transform="rotate({r}) translate(0 {-17*k}) scale({k})">{h}</g>' for r in(0,90,180,270))
n=24; ring=''.join(f'<g transform="rotate({i*360/n}) translate(0 -174) scale(.92 {.92 if i%2 else -.92}) translate(0 1)">{h}</g>' for i in range(n))
tg=f'<g transform="translate({cx} {cy})" fill="none" stroke="{R}">'+''.join(f'<circle r="{r}" stroke-width="{w}" opacity="{o}"/>' for r,w,o in((338,1,.3),(290,1,.45),(244,1.3,.65),(174,52,1),(110,1.4,1)))+f'<circle r="60" fill="{R}"/><circle r="206" stroke-width="1.6"/><circle r="142" stroke-width="1.6"/><g stroke="#fff">{ring}{ros(1.0)}</g></g>'
bn=22; p=1188/bn
bd=f'<rect width="54" height="1188" fill="{R}"/><path d="M60 0V1188" stroke="{R}" stroke-width="1.6"/><g stroke="#fff">'+''.join(f'<g transform="translate(27 {(i+.5)*p:.1f}) rotate(90) scale(1.06 {1.06 if i%2 else -1.06}) translate(0 1)">{h}</g>' for i in range(bn))+'</g>'
hr=f'<path d="M114 868H411M489 868H786" stroke="#c9c9cc"/><g stroke="{R}"><g transform="translate(450 868) rotate(90) translate(0 -13) scale(.62)">{h}</g><g transform="translate(450 868) rotate(-90) translate(0 -13) scale(.62)">{h}</g></g>'
s.page('d2','montserrat','#fff',tg+bd+f'<text x="450" y="352" text-anchor="middle" font-size="76" font-weight="700" fill="{K}" textLength="575">МАДАҚТАМА</text><g transform="translate(28 14)">{s.ar}</g>'+'<g font-weight="600">'+(s.text(450,462,22.5,35.5,K)+s.sign(114,786,822,22.5,K)).replace('stroke-width="1.2"','stroke-width="1.8"')+'</g>'+hr+s.logos((186,450,711),986,.95)+f'<text x="450" y="1126" text-anchor="middle" font-weight="600" font-size="19" fill="{K}">{s.DATE}</text>')
