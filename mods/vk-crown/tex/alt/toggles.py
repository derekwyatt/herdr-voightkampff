# Draws the VoightKampff toggle switches and crown lamps: python3 toggles.py <out dir>
# Authored at 4x: the app rasterises an SVG at its stated size, then scales the bitmap.
import math,sys
out=sys.argv[1]
CX,CY=30,40
LX,LY=-0.5,-0.86            # toward the light: up and to the left
def mix(a,b,t):
    a=[int(a[i:i+2],16) for i in (1,3,5)]; b=[int(b[i:i+2],16) for i in (1,3,5)]
    return "#"+"".join(f"{round(a[i]+(b[i]-a[i])*t):02x}" for i in range(3))
def pt(r,a): return (CX+r*math.cos(math.radians(a)), CY+r*math.sin(math.radians(a)))
def poly(ps): return " ".join(f"{x:.2f},{y:.2f}" for x,y in ps)
def nut(ro=24,ri=19.5):
    s=f'<polygon points="{poly([pt(ro+0.8,a) for a in range(0,360,60)])}" fill="#08090a"/>'
    for i in range(6):                       # six bevels, each lit by where it faces
        a0,a1=60*i,60*i+60; n=math.radians(a0+30)
        b=max(0,min(1,0.5+0.55*(math.cos(n)*LX+math.sin(n)*LY)))
        s+=f'<polygon points="{poly([pt(ro,a0),pt(ro,a1),pt(ri,a1),pt(ri,a0)])}" fill="{mix("#1c1f22","#eef1f4",b)}"/>'
    s+=f'<polygon points="{poly([pt(ri,a) for a in range(0,360,60)])}" fill="url(#face)" stroke="#f2f4f6" stroke-opacity="0.35" stroke-width="0.5"/>'
    return s
def toggle(up):
    f=(lambda y:y) if up else (lambda y:80-y)
    ty=f(11.5); sw=1 if up else 0
    body=(f"M26.7 {f(40)} C26.4 {f(31)} 22.5 {f(24)} 22.5 {ty} A7.5 7.5 0 0 {sw} 37.5 {ty} "
          f"C37.5 {f(24)} 33.6 {f(31)} 33.3 {f(40)} Z")
    tipshade='' if up else f'<path d="{body}" fill="url(#away)"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80" width="240" height="320">
<defs>
<radialGradient id="drop"><stop offset="0.5" stop-color="#000" stop-opacity="0.75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="face" x1="0.1" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#aeb4bb"/><stop offset="0.5" stop-color="#7c838b"/><stop offset="1" stop-color="#4b5157"/></linearGradient>
<linearGradient id="bush" x1="0.15" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="0.35" stop-color="#9aa1a8"/><stop offset="0.7" stop-color="#4a4f55"/><stop offset="1" stop-color="#22262a"/></linearGradient>
<linearGradient id="rim" x1="0.15" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#3a3f44"/><stop offset="0.6" stop-color="#8f969d"/><stop offset="1" stop-color="#e6e9ec"/></linearGradient>
<radialGradient id="throat" cx="50%" cy="{'60%' if up else '40%'}" r="65%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#15181a"/></radialGradient>
<radialGradient id="ball" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="0.3" stop-color="#b9bec4"/><stop offset="1" stop-color="#25282c"/></radialGradient>
<linearGradient id="bat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#34322e"/><stop offset="0.1" stop-color="#9c978c"/><stop offset="0.27" stop-color="#fdfbf5"/><stop offset="0.4" stop-color="#d2cdc1"/><stop offset="0.55" stop-color="#6e6a61"/><stop offset="0.7" stop-color="#a39e93"/><stop offset="0.86" stop-color="#e3dfd4"/><stop offset="1" stop-color="#3f3c37"/></linearGradient>
<linearGradient id="root" gradientUnits="userSpaceOnUse" x1="0" y1="{f(40)}" x2="0" y2="{f(22)}"><stop offset="0" stop-color="#000" stop-opacity="0.8"/><stop offset="0.5" stop-color="#000" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="away" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="78"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.38"/></linearGradient>
<radialGradient id="dome" gradientUnits="userSpaceOnUse" cx="27.4" cy="{ty-2.6}" r="6.5"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="under" gradientUnits="userSpaceOnUse" cx="27.5" cy="{ty-3}" r="12"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>
</defs>
<ellipse cx="32.5" cy="43.5" rx="27" ry="25.5" fill="url(#drop)"/>
{nut()}
<circle cx="30.8" cy="41" r="15" fill="#000" fill-opacity="0.45"/>
<circle cx="30" cy="40" r="14" fill="#0b0c0d"/>
<circle cx="30" cy="40" r="13.2" fill="url(#bush)"/>
<circle cx="30" cy="40" r="12" fill="none" stroke="#0b0c0d" stroke-opacity="0.55" stroke-width="0.6"/>
<circle cx="30" cy="40" r="10.9" fill="none" stroke="#0b0c0d" stroke-opacity="0.45" stroke-width="0.6"/>
<circle cx="30" cy="40" r="9.8" fill="url(#rim)"/>
<circle cx="30" cy="40" r="8.3" fill="url(#throat)"/>
<circle cx="30" cy="{f(38.6)}" r="5.6" fill="url(#ball)"/>
<path d="{body}" transform="translate(3.5 3)" fill="#000" fill-opacity="0.22"/>
<path d="{body}" transform="translate(6 5)" fill="#000" fill-opacity="0.16"/>
<path d="{body}" fill="url(#bat)" stroke="#1d1b18" stroke-width="0.5"/>
<path d="{body}" fill="url(#root)"/>
{tipshade}
<circle cx="30" cy="{ty}" r="7.3" fill="url(#under)"/>
<circle cx="30" cy="{ty}" r="7.3" fill="url(#dome)"/>
</svg>'''
def lamp(col,dark,on,square):
    glow='<circle cx="20" cy="20" r="20" fill="url(#g)"/>' if on else ''
    a=0.7 if on else 0.14
    if square:
        bez=('<rect x="9.8" y="9.8" width="20.4" height="20.4" rx="2.8" fill="#08090a"/>'
             '<rect x="10.5" y="10.5" width="19" height="19" rx="2.4" fill="url(#b)"/>'
             '<rect x="12.4" y="12.4" width="15.2" height="15.2" rx="1.5" fill="url(#bi)"/>')
        lens='<rect x="13.4" y="13.4" width="13.2" height="13.2" rx="1" fill="url(#l)"/>'
        ring='<rect x="15.6" y="15.6" width="8.8" height="8.8" rx="0.6" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="0.5"/>'
        hi=f'<rect x="14.6" y="14.4" width="6.4" height="2.4" rx="1.2" fill="#fff" fill-opacity="{a}"/>'
    else:
        bez=('<circle cx="20" cy="20" r="10.3" fill="#08090a"/><circle cx="20" cy="20" r="9.6" fill="url(#b)"/>'
             '<circle cx="20" cy="20" r="7.7" fill="url(#bi)"/>')
        lens='<circle cx="20" cy="20" r="6.7" fill="url(#l)"/>'
        ring='<circle cx="20" cy="20" r="4.3" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="0.5"/>'
        hi=f'<ellipse cx="17.5" cy="16.9" rx="2.7" ry="1.5" fill="#fff" fill-opacity="{a}" transform="rotate(-32 17.5 16.9)"/>'
    l=(f'<stop offset="0" stop-color="#fff"/><stop offset="0.25" stop-color="{mix(col,"#ffffff",0.35)}"/><stop offset="0.6" stop-color="{col}"/><stop offset="1" stop-color="{dark}"/>' if on
       else f'<stop offset="0" stop-color="{mix(dark,"#555555",0.3)}"/><stop offset="1" stop-color="#0b0c0d"/>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="160" height="160">
<defs>
<radialGradient id="g"><stop offset="0.3" stop-color="{col}" stop-opacity="0.55"/><stop offset="0.6" stop-color="{col}" stop-opacity="0.16"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>
<linearGradient id="b" x1="0.15" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="0.45" stop-color="#7c838b"/><stop offset="1" stop-color="#1d2024"/></linearGradient>
<linearGradient id="bi" x1="0.15" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#1d2024"/><stop offset="1" stop-color="#9aa1a8"/></linearGradient>
<radialGradient id="l" cx="44%" cy="40%" r="68%">{l}</radialGradient>
</defs>
{glow}{bez}{lens}{ring}{hi}
</svg>'''
w=lambda n,s: open(f"{out}/{n}.svg","w").write(s)
w("toggle-up",toggle(True)); w("toggle-down",toggle(False))
for n,c,d in [("green","#8a9a44","#3d4a14"),("red","#ff3b2f","#6a120c"),("amber","#ffa63d","#7a4a10")]:
    w(f"lamp-{n}",lamp(c,d,True,False))
w("lamp-off",lamp("#ffa63d","#3a2c14",False,False))
w("lamp-sq-amber",lamp("#ffa63d","#7a4a10",True,True)); w("lamp-sq-off",lamp("#ffa63d","#3a2c14",False,True))
