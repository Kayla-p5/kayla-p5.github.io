# Makes the halftone dot drawing of the name used in index.html.
# Needs Python with Pillow (pip install pillow) and Outfit[wght].ttf from Google Fonts in this folder.
# Run: python3 make-halftone-name.py, then paste halftone-name.svg into the h1 in index.html.
# Tweak: step = dot spacing, GaussianBlur radius = how soft the edges fade.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
S=4  # supersample
size=144*S
f=ImageFont.truetype('Outfit[wght].ttf',size); f.set_variation_by_name('Bold')
words=[('Kayla','var(--text)'),('Purcell','var(--accent)')]
space=f.getlength(' ')
widths=[f.getlength(w) for w,_ in words]
asc,desc=f.getmetrics()
pad=12*S
W=int(sum(widths)+space+2*pad); H=int(asc+desc+2*pad)
masks=[]
x=pad
for (w,_),wd in zip(words,widths):
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).text((x,pad),w,font=f,fill=255)
    masks.append(m); x+=wd+space
step=7  # grid in final px
out=[]
Wf,Hf=W/S,H/S
for m,(w,col) in zip(masks,words):
    b=m.resize((int(Wf),int(Hf)),Image.LANCZOS).filter(ImageFilter.GaussianBlur(4.5))
    px=b.load(); circles=[]
    for gy in range(int(step/2),int(Hf),step):
        for gx in range(int(step/2),int(Wf),step):
            a=px[gx,gy]/255
            if a<0.08: continue
            r=min(step*0.5, step*0.62*math.sqrt(a))
            if r<0.6: continue
            circles.append(f'<circle cx="{gx}" cy="{gy}" r="{r:.1f}"/>')
    out.append(f'<g fill="{col}">'+''.join(circles)+'</g>')
svg=f'<svg class="halftone-name" viewBox="0 0 {int(Wf)} {int(Hf)}" aria-hidden="true" focusable="false">'+''.join(out)+'</svg>'
open('halftone-name.svg','w').write(svg)
print(len(svg), int(Wf), int(Hf), svg.count('<circle'))
