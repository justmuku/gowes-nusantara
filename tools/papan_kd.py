# Papan nama toko khas Kandangan: 24 baris di tiga tekstur papankd1..3, dibaca dari src/world/papan_kd.js. Jalankan: python3 tools/papan_kd.py
import re, os, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter as G
D=os.path.dirname(os.path.abspath(__file__))+'/../'; N=[m.group(2) for m in re.finditer(r"\['(warung\d|tenda|ruko\d)', '([^']+)'",open(D+'src/world/papan_kd.js').read())]; assert len(N)==24,len(N)
F=glob.glob('/usr/share/fonts/**/Poppins-Bold.ttf',recursive=True)[0]
W=[('#1f6a34','#ffe27a'),('#8c1a18','#ffd97a'),('#f6ecd0','#8a2c4a'),('#2f5a2a','#f4ecc0'),('#33200f','#efd9a8'),('#f2b71c','#5a1c10'),('#5a1d3c','#ffd76a'),('#1b4496','#ffffff'),('#0f6a66','#fff0b0'),('#f4f0e4','#1a6a3c'),('#c8441a','#fff2c8'),('#196236','#ffffff'),('#f4ecd8','#a02418'),('#15573a','#ffe27a'),('#7a1414','#ffd060'),('#23211f','#f5a626'),('#1f6a34','#fff6d0'),('#5b1f78','#ffd84a'),('#4a1a10','#ffd98c'),('#16406e','#ffe08a'),('#f4f8f4','#13874e'),('#0f6e5c','#ffe070'),('#b3201c','#ffe27a'),('#4db0dc','#ffffff')]
R=np.random.default_rng(3)
for hd in (0,1):
    K=2048 if 0 else (1024 if hd else 512); h=K//8; k=K/512
    for t in range(3):
        im=Image.new('RGB',(K,K)); d=ImageDraw.Draw(im)
        for i in range(8):
            b,f=W[t*8+i]; s=N[t*8+i].upper(); y=i*h; d.rectangle((0,y,K,y+h-1),fill=b); d.rectangle((4*k,y+4*k,K-4*k-1,y+h-4*k-1),outline=f,width=int(2*k)); z=int(44*k); q=ImageFont.truetype(F,z)
            while d.textlength(s,font=q)>474*k: z-=1; q=ImageFont.truetype(F,z)
            d.text((K/2,y+h/2),s,font=q,fill=f,anchor='mm')
        a=np.asarray(im).astype(float); n=G(R.standard_normal((K,K)),(18*k,3*k),mode='wrap'); a*=(1+.05*n/n.std())[...,None]; o=D+f'public/{"hd/" if hd else ""}tex/papankd{t+1}.webp'; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(o,quality=88,method=6); print(o[-22:],os.path.getsize(o))
