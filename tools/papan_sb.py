# papan1 untuk Sumatera Barat: dua nama warung diganti nama lapau setempat, baris lainnya sama. Jalankan: python3 tools/papan_sb.py
import numpy as np, glob
from PIL import Image, ImageDraw, ImageFont
import os, sys
KD=sys.argv[1:2]==['kandangan']; AK='_kd' if KD else '_sb' # python3 tools/papan_sb.py kandangan -> papan1_kd
A=os.path.dirname(os.path.abspath(__file__))+'/../public/'
def font(s): return ImageFont.truetype(glob.glob('/usr/share/fonts/**/Poppins-Bold.ttf',recursive=True)[0],s)
for f in ('tex/papan1','hd/tex/papan1'):
    im=Image.open(A+f+'.webp').convert('RGB'); N=im.width; k=N/512; h=int(64*k); d=ImageDraw.Draw(im)
    for i,t in (((0,'WARUNG ACIL IMAH'),(5,'WARUNG KOPI JULAK')) if KD else ((0,'LAPAU UNI ROS'),(5,'LAPAU KOPI AJO'))):
        a=np.asarray(im)[i*h:(i+1)*h].astype(float); bg=tuple(int(v) for v in np.median(np.r_[a[int(8*k):int(12*k),int(12*k):int(500*k)].reshape(-1,3),a[int(52*k):int(56*k),int(12*k):int(500*k)].reshape(-1,3)],0)); fg=tuple(int(v) for v in a[int(4*k)+1,int(60*k):int(440*k)].mean(0))
        d.rectangle((0,i*h,N,i*h+h-1),fill=bg); d.rectangle((int(4*k),i*h+int(4*k),N-int(4*k)-1,i*h+h-int(4*k)-1),outline=fg,width=int(2*k)); s=int(44*k); q=font(s)
        while d.textlength(t,font=q)>470*k: s-=2; q=font(s)
        d.text((N/2,i*h+h/2),t,font=q,fill=fg,anchor='mm')
    im.save(A+f+AK+'.webp',quality=88,method=6); print(f,os.path.getsize(A+f+AK+'.webp'))
