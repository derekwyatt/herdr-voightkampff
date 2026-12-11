import math,sys
out=sys.argv[1]
def hexpts(r,cx=30,cy=40): return " ".join(f"{cx+r*math.cos(math.radians(a)):.2f},{cy+r*math.sin(math.radians(a)):.2f}" for a in range(0,360,60))
def toggle(up):
    ty=11 if up else 69          # tip centre
    sweep=1 if up else 0
    body=f"M25.6 40 L22 {ty} A8 8 0 0 {sweep} 38 {ty} L34.4 40 Z"
    # base shade runs from the collar toward the tip
    y1,y2=(40,ty) 
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80" width="240" height="320">
<defs>
<radialGradient id="drop" cx="50%" cy="50%" r="50%"><stop offset="0.55" stop-color="#000" stop-opacity="0.7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="nut" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#cfd4da"/><stop offset="0.45" stop-color="#7a8189"/><stop offset="1" stop-color="#2b2f34"/></linearGradient>
<linearGradient id="face" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#959ca4"/><stop offset="1" stop-color="#4a5057"/></linearGradient>
<linearGradient id="collar" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#d9dde2"/><stop offset="0.5" stop-color="#7b828a"/><stop offset="1" stop-color="#2b2f34"/></linearGradient>
<radialGradient id="throat" cx="50%" cy="{'62%' if up else '38%'}" r="60%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#1a1d20"/></radialGradient>
<linearGradient id="bat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5f5a50"/><stop offset="0.22" stop-color="#d8d2c4"/><stop offset="0.36" stop-color="#fbf8f0"/><stop offset="0.6" stop-color="#bdb6a7"/><stop offset="1" stop-color="#4f4a42"/></linearGradient>
<linearGradient id="root" gradientUnits="userSpaceOnUse" x1="0" y1="{y1}" x2="0" y2="{y2}"><stop offset="0" stop-color="#000" stop-opacity="0.75"/><stop offset="0.45" stop-color="#000" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<radialGradient id="cap" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#e8e2d4"/><stop offset="1" stop-color="#7d776b"/></radialGradient>
</defs>
<ellipse cx="32" cy="43" rx="27" ry="25" fill="url(#drop)"/>
<polygon points="{hexpts(24)}" fill="url(#nut)" stroke="#0b0c0d" stroke-width="0.8"/>
<polygon points="{hexpts(20.5)}" fill="url(#face)"/>
<polygon points="{hexpts(20.5)}" fill="none" stroke="#aab1b9" stroke-opacity="0.35" stroke-width="0.6"/>
<circle cx="30" cy="40" r="14.5" fill="#0b0c0d"/>
<circle cx="30" cy="40" r="13.5" fill="url(#collar)"/>
<circle cx="30" cy="40" r="11.6" fill="none" stroke="#0b0c0d" stroke-opacity="0.5" stroke-width="0.7"/>
<circle cx="30" cy="40" r="9.5" fill="url(#throat)"/>
<path d="{body}" transform="translate(4 3.5)" fill="#000" fill-opacity="0.38"/>
<path d="{body}" fill="url(#bat)" stroke="#2a2722" stroke-width="0.6"/>
<path d="{body}" fill="url(#root)"/>
<circle cx="30" cy="{ty}" r="7" fill="url(#cap)" stroke="#4f4a42" stroke-opacity="0.6" stroke-width="0.5"/>
</svg>'''
def lamp(col,dark,on,square):
    glow=f'<circle cx="20" cy="20" r="20" fill="url(#g)"/>' if on else ''
    if square:
        bez='<rect x="10.5" y="10.5" width="19" height="19" rx="2.5" fill="url(#b)" stroke="#0b0c0d" stroke-width="0.7"/>'
        lens='<rect x="13" y="13" width="14" height="14" rx="1.2" fill="url(#l)" stroke="#000" stroke-opacity="0.6" stroke-width="0.6"/>'
        hi='<rect x="14.5" y="14.5" width="6" height="3" rx="1" fill="#fff" fill-opacity="%s"/>'%(0.55 if on else 0.12)
    else:
        bez='<circle cx="20" cy="20" r="9.5" fill="url(#b)" stroke="#0b0c0d" stroke-width="0.7"/>'
        lens='<circle cx="20" cy="20" r="6.8" fill="url(#l)" stroke="#000" stroke-opacity="0.6" stroke-width="0.6"/>'
        hi='<ellipse cx="17.6" cy="17" rx="2.6" ry="1.7" fill="#fff" fill-opacity="%s" transform="rotate(-30 17.6 17)"/>'%(0.6 if on else 0.12)
    l=(f'<stop offset="0" stop-color="#fff"/><stop offset="0.3" stop-color="{col}"/><stop offset="1" stop-color="{dark}"/>' if on
       else f'<stop offset="0" stop-color="{dark}"/><stop offset="1" stop-color="#0d0e0f"/>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="160" height="160">
<defs>
<radialGradient id="g"><stop offset="0.3" stop-color="{col}" stop-opacity="0.5"/><stop offset="0.6" stop-color="{col}" stop-opacity="0.16"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>
<linearGradient id="b" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#b9bfc6"/><stop offset="0.5" stop-color="#5b6168"/><stop offset="1" stop-color="#1d2024"/></linearGradient>
<radialGradient id="l" cx="42%" cy="38%" r="70%">{l}</radialGradient>
</defs>
{glow}{bez}{lens}{hi}
</svg>'''
w=lambda n,s: open(f"{out}/{n}.svg","w").write(s)
w("toggle-up",toggle(True)); w("toggle-down",toggle(False))
for n,c,d in [("green","#8a9a44","#3d4a14"),("red","#ff3b2f","#6a120c"),("amber","#ffa63d","#7a4a10")]:
    w(f"lamp-{n}",lamp(c,d,True,False))
w("lamp-off",lamp("#ffa63d","#3a2c14",False,False))
w("lamp-sq-amber",lamp("#ffa63d","#7a4a10",True,True)); w("lamp-sq-off",lamp("#ffa63d","#3a2c14",False,True))
