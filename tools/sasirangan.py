# Dua kain sasirangan (jumputan jahit khas Banjar): lajur tegak berisi gelombang, gigi haruan, dan belah ketupat, tepinya merembes. -> public/tex/sasirangan*.webp. Jalankan: python3 tools/sasirangan.py
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter as G
O=os.path.dirname(os.path.abspath(__file__))+'/../public/tex/'; N=1024; y,x=np.mgrid[0:N,0:N]/N; R=np.random.default_rng(4)
def bising(s): return G(R.random((N,N)),s,mode='wrap')
def norm(a): return (a-a.min())/(a.max()-a.min())
def garis(d,w): return np.clip(1-np.abs(d)/w,0,1)
def kain(dasar,lajur,putih,nama):
    im=np.ones((N,N,3))*np.array(dasar); rb=norm(bising(26))-.5; n=len(lajur); b=norm(bising(2.2))-.5
    for i,(warna,motif) in enumerate(lajur):
        u=(x*n-i)%n; w=.06*np.sin(y*2*np.pi*3+i)*(motif!='polos'); dlm=1/(1+np.exp(-(np.minimum(u-w*.3,1-u+w*.3)+.02*b+.05*rb)*n*18)); dlm=np.where(u<=1,dlm,0); im=im*(1-dlm[...,None])+np.array(warna)*dlm[...,None]
        c=u-.5; t=np.zeros((N,N)); v=(y*8)%1
        if motif=='gigi': t=np.maximum(garis(c-.26*(np.abs(v-.5)*4-1)*.8,.045),garis(c-.26*(np.abs(v-.5)*4-1)*.8-.17,.03))
        if motif=='gelombang': s=.2*np.sin(y*2*np.pi*4); t=np.maximum(garis(c-s,.05),np.maximum(garis(c-s-.19,.028),garis(c-s+.19,.028)))
        if motif=='ketupat': d=np.abs(c)/.34+np.abs(v-.5)/.42; t=np.maximum(garis(d-1,.16),np.clip(1-d/.38,0,1))
        if motif=='bintik': d=np.hypot((c*2)%1-.5,(y*16)%1-.5); t=np.clip(1-np.abs(d-.24)/.09,0,1)
        t=np.where((u>=0)&(u<=1),t,0)*(.72+.5*norm(bising(3)))*(.8+.35*(np.sin(y*2*np.pi*64)>-.3)); t=np.clip(G(t,1.5,mode='wrap')*1.5,0,1); im=im*(1-t[...,None])+np.array(putih)*t[...,None]
    for k in range(n): d=np.abs(((x-k/n+.5)%1)-.5)*n; t=np.clip(1-d/.035,0,1)*(.5+.5*(np.sin(y*2*np.pi*90)>0)); im=im*(1-.75*t[...,None])+np.array(putih)*.75*t[...,None]
    im*=(1+.16*(norm(bising(1.2))-.5)+.10*rb)[...,None]; f=Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).resize((512,512),Image.LANCZOS); f.save(O+nama+'.webp',quality=90,method=6); print(nama,os.path.getsize(O+nama+'.webp'))
kain((.36,.10,.42),[((.43,.12,.50),'gigi'),((.86,.62,.10),'ketupat'),((.30,.09,.40),'gelombang'),((.72,.16,.38),'bintik')],(.97,.93,.80),'sasirangan')
kain((.06,.36,.33),[((.06,.42,.38),'gelombang'),((.88,.70,.20),'gigi'),((.05,.28,.42),'ketupat'),((.20,.52,.28),'bintik')],(.96,.95,.84),'sasirangan2')
