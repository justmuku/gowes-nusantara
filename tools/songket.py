# Tekstur kain songket: public/tex/songket.webp (merah marun) dan songket2.webp (hitam keunguan), berulang mulus ke samping. Bagian bawahnya bermotif pucuak rabuang.
import cairocffi as C, math, os, sys
from PIL import Image
import numpy as np
S=1024; HERE=os.path.dirname(os.path.abspath(__file__)); TEX=HERE+'/../public/tex/'
hexc=lambda h:tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def buat(nm,DSR,DS2,EMS,EM2,AKS):
    s=C.ImageSurface(C.FORMAT_RGB24,S,S); c=C.Context(s); c.set_source_rgb(*DSR); c.paint()
    R=lambda x,y,w,h,k:(c.set_source_rgb(*k),c.rectangle(x,y,w,h),c.fill())
    def wajik(x,y,a,b,k): c.set_source_rgb(*k); c.move_to(x,y-b); c.line_to(x+a,y); c.line_to(x,y+b); c.line_to(x-a,y); c.close_path(); c.fill()
    # badan kain: balah katupek (wajik bersusun) dengan bintang kecil di antaranya
    n=8; w=S/n; bw=700
    for j in range(-1,13):
        for i in range(-1,n+1):
            x=(i+.5*(j%2))*w; y=j*w*.5
            if y>bw-20: continue
            wajik(x,y,w*.46,w*.46*.5*2*.5,EMS); wajik(x,y,w*.36,w*.18,DS2); wajik(x,y,w*.24,w*.12,EM2); wajik(x,y,w*.10,w*.05,AKS)
    # pita pembatas lalu pucuak rabuang (rebung) di kaki kain
    R(0,bw,S,S-bw,DS2); 
    for y,h,k in ((bw,10,EM2),(bw+18,26,EMS),(bw+52,10,EM2),(S-34,10,EM2),(S-16,16,EMS)): R(0,y,S,h,k)
    for i in range(32): wajik((i+.5)*S/32,bw+31,11,9,DSR)
    m=8; w=S/m; y0=bw+72; y1=S-42
    for i in range(-1,m+1):
        x=(i+.5)*w; c.set_source_rgb(*EMS); c.move_to(x-w*.47,y1); c.line_to(x,y0); c.line_to(x+w*.47,y1); c.close_path(); c.fill()
        c.set_source_rgb(*DSR); c.move_to(x-w*.33,y1); c.line_to(x,y0+58); c.line_to(x+w*.33,y1); c.close_path(); c.fill()
        c.set_source_rgb(*EM2); c.move_to(x-w*.2,y1); c.line_to(x,y0+108); c.line_to(x+w*.2,y1); c.close_path(); c.fill(); wajik(x,y1-26,9,14,AKS); wajik(x+w*.5,y0+24,15,18,EM2); wajik(x+w*.5,y0+24,7,9,AKS)
    a=np.ndarray((S,S,4),np.uint8,bytearray(s.get_data()))[...,:3][...,::-1].astype(float); yy,xx=np.mgrid[0:S,0:S]
    a*=(1+.05*np.sin(yy*math.pi/2.0)+.04*np.sin(xx*math.pi/2.0))[...,None] # anyaman benang
    a*=(1+.05*np.random.default_rng(4).normal(size=(S,1,1))) # benang pakan tidak sama rata
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(TEX+nm+'.webp',quality=84,method=6)
buat('songket',hexc('6e141c'),hexc('4c0c16'),hexc('c8913a'),hexc('ecc46c'),hexc('8e2024'))
buat('songket2',hexc('2a1a34'),hexc('1b1024'),hexc('b98a44'),hexc('e2c27c'),hexc('5a2a5c'))
# kain sarung kotak-kotak, abu-abu supaya warnanya bisa diundi per orang
yy,xx=np.mgrid[0:S,0:S]; L=np.full((S,S),196.)
for X in (xx,yy):
    q=X%256; L*=np.where(q<92,.66,1.)*np.where((q>120)&(q<132),1.28,1.)*np.where((q>206)&(q<216),1.28,1.)*np.where((q>30)&(q<38),1.5,1.)*np.where((q>54)&(q<62),1.5,1.)
L*=1+.05*np.sin(yy*math.pi/2)+.05*np.sin(xx*math.pi/2)+.03*np.random.default_rng(2).normal(size=(S,1))
Image.fromarray(np.repeat(np.clip(L,0,255)[...,None],3,-1).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(TEX+'sarung.webp',quality=84,method=6)
