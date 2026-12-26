"""Peta helai untuk rambut, kumis, dan jenggot yang ditanam langsung di game (src/bike/helai.js).
public/char/rambut_kartu.webp 1024x512, delapan kolom, akar di bawah: 0-1 lebat, 2-3 mengumpul, 4 jarang, 5 pendek, 6 pendek jarang, 7 berombak.
R terang helai, GB arah helai (cos 2a, sin 2a), A tepi. Sama susunannya dengan peta dari rambut.py
pakai: python3 kartu.py"""
import numpy as np, cairocffi as cairo
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
W,H,K=128,512,2; rg=np.random.default_rng(7)
def helai(kol,n,x0,sebar,lb,ujung,ombak=0,kumpul=0,titik=3,gl=0.):
    # tiap helai: pangkal di x acak, melengkung halus, menipis ke ujung
    S=[]; tt=np.linspace(0,1,40)
    for i in range(n):
        a=x0[0]+(x0[1]-x0[0])*((i+rg.uniform(-.4,.4)+.5)/n); T=rg.uniform(*ujung); g=rg.integers(titik); cx=.5+(g-(titik-1)/2)*.24
        x=a+rg.normal(0,sebar)*tt**1.4+(cx-a)*kumpul*tt**1.6+gl*np.sin(tt*rg.uniform(5,7)+rg.uniform(-.5,.5))*tt**.6+ombak*np.sin(tt*rg.uniform(10,13)+rg.uniform(0,1.2)); S.append((x,T,lb*rg.uniform(.7,1.25),rg.uniform(.22,.95)))
    rg.shuffle(S); return S
KOL=[helai(0,46,(.05,.95),.05,3.4,(.72,.97),kumpul=.12),helai(1,46,(.05,.95),.07,3.2,(.62,.97),kumpul=.2),
     helai(2,26,(.10,.90),.07,3.2,(.70,.97),kumpul=.62,titik=3),helai(3,24,(.12,.88),.09,3.2,(.66,.97),kumpul=.8,titik=2),
     helai(4,8,(.10,.90),.16,2.7,(.55,.97)),helai(5,15,(.08,.92),.12,4.6,(.55,.97),kumpul=.18),helai(6,7,(.12,.88),.17,4.3,(.55,.97)),
     helai(7,34,(.12,.88),.05,3.2,(.72,.97),kumpul=.2,gl=.10)]
out=np.zeros((H,W*8,4),np.float32)
for k,S in enumerate(KOL):
    def lukis(warna):
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W*K,H*K); c=cairo.Context(s); c.scale(K,K); c.set_line_cap(cairo.LINE_CAP_ROUND)
        for j,(x,T,lb,sh) in enumerate(S):
            t=np.linspace(0,1,len(x)); X=np.clip(x,.05,.95)*W; Y=H-1-t*T*(H-3); d=np.gradient(X),np.gradient(Y); L=np.hypot(*d); nx,ny=-d[1]/L,d[0]/L; w=lb*.5*np.clip((1-t)/.30,0.05,1)**.75*(.85+.15*np.clip(t/.1,0,1)); r=np.r_[np.c_[X+nx*w,Y+ny*w],np.c_[X-nx*w,Y-ny*w][::-1]]
            c.move_to(*r[0]); [c.line_to(*q) for q in r[1:]]; c.close_path(); warna(c,j,sh,np.c_[X,Y],d)
        return np.ndarray((H*K,W*K,4),np.uint8,s.get_data()).copy().astype(np.float32)
    def isi(c,j,sh,P,d): c.set_source_rgb(sh,sh,sh); c.fill()
    A=lukis(isi); a=A[...,3]/255; v=A[...,0]/255
    # garis tepi tiap helai sedikit gelap supaya helainya terpisah
    def tepi(c,j,sh,P,d): c.set_source_rgb(sh,sh,sh); c.fill_preserve(); c.set_source_rgba(sh*.35,sh*.35,sh*.35,.8); c.set_line_width(.55); c.stroke()
    B=lukis(tepi); v=np.where(B[...,3]>8,B[...,0]/np.maximum(B[...,3],1),0)
    # arah: dilukis sebagai warna sudut, dipotong per ruas
    def arah(c,j,sh,P,d): 
        c.save(); c.clip()
        for q in range(0,len(P)-1,3):
            e=min(q+3,len(P)-1); dx,dy=P[e]-P[q]; an=np.arctan2(-dy,dx); c.set_source_rgb(.5+.5*np.cos(2*an),.5+.5*np.sin(2*an),0); y1,y0=P[q][1]+.6,P[e][1]-.6; c.rectangle(0,y0,W,y1-y0); c.fill()
        c.restore()
    D=lukis(arah); f=lambda m: m.reshape(H,K,W,K).mean((1,3)); al=f(B[...,3]/255); isi_=edt(B[...,3]<120,return_indices=True)[1]; v=v[tuple(isi_)]; G=(D[...,2]/255)[tuple(isi_)]; Bb=(D[...,1]/255)[tuple(isi_)]
    ty=np.linspace(1,0,H)[:,None]; r=f(v)*(.62+.38*np.clip(ty/.22,0,1)); o=out[:,k*W:(k+1)*W]; o[...,0]=r; o[...,1]=f(G); o[...,2]=f(Bb); o[...,3]=np.clip(al*1.05,0,1); o[:,:3,3]=0; o[:,-3:,3]=0
im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)); im.save('../../public/char/rambut_kartu.webp',quality=84,alpha_quality=90,method=6,exact=True)
import os; print('KB',os.path.getsize('../../public/char/rambut_kartu.webp')//1024,[round(float((out[:,k*W:(k+1)*W,3]).mean()),2) for k in range(8)])
bg=Image.new('RGB',im.size,(150,170,175)); m=np.asarray(im); bg.paste(Image.fromarray(np.repeat(m[...,:1],3,2)),mask=Image.fromarray(m[...,3])); c=Image.new('RGB',(1024,1024)); c.paste(bg,(0,0)); c.paste(im.convert('RGB'),(0,512)); c.save('/tmp/vid/kartu.jpg')
