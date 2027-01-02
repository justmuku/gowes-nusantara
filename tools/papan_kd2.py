# Papan tempat khas Kandangan: baris tertentu di papan3 dan papan7 diganti namanya, hasilnya papan3_kd dan papan7_kd (biasa dan HD). Jalankan: python3 tools/papan_kd2.py
import os, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/../public/'; F=glob.glob('/usr/share/fonts/**/Poppins-Bold.ttf',recursive=True)[0]
G={'papan7':{0:('LAPANGAN LAMBUNG MANGKURAT',(28,104,66),(240,238,230)),1:('SUNGAI AMANDIT',(24,104,128),(240,238,230)),2:('TAMAN PALIDANGAN SEHATI',(46,110,44),(240,238,230))},'papan3':{3:('TOKO SEPEDA AMANDIT',(250,200,20),(24,24,24))}}
for n,B in G.items():
    for sub in ('tex/','hd/tex/'):
        im=Image.open(D+sub+n+'.webp').convert('RGB'); K=im.width; h=K//8; k=K/512; d=ImageDraw.Draw(im)
        for i,(t,bg,fg) in B.items():
            y=i*h; d.rectangle((0,y,K,y+h-1),fill=bg); d.rectangle((4*k,y+4*k,K-4*k-1,y+h-4*k-1),outline=fg,width=int(2*k)); z=int(44*k); f=ImageFont.truetype(F,z)
            while d.textlength(t,font=f)>470*k: z-=1; f=ImageFont.truetype(F,z)
            if fg[0]>100: d.text((K/2+1.5*k,y+h/2+1.5*k),t,font=f,fill=tuple(c//3 for c in bg),anchor='mm')
            d.text((K/2,y+h/2),t,font=f,fill=fg,anchor='mm')
        o=D+sub+n+'_kd.webp'; im.save(o,quality=88,method=6); print(o[-24:],os.path.getsize(o))
