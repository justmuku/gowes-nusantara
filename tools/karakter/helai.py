# Lapisan tekstur helai rambut untuk warga (menyambung di keempat sisi; helai searah sumbu tegak).  python3 helai.py -> public/tex/helai.webp
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
S=512; r=np.random.default_rng(11); W=lambda sx,sy:(lambda a:a/a.std())(gf(r.normal(size=(S,S)),(sy,sx),mode='wrap')); yy,xx=np.mgrid[0:S,0:S].astype(float)
geser=9*W(40,70)+4*W(18,40); m=lambda a:mc(a,[yy,xx+geser],order=1,mode='grid-wrap'); q=m(.52*W(.65,60)+.60*W(1.5,46)+.62*W(4.2,70)+.42*W(12,80)); q=(q-q.mean())/q.std(); L=np.clip(.60+.150*q+.022*np.clip(q,0,3)**2,.16,1.); L=np.where(q<-1.1,L*(1+.30*(q+1.1)),L); L=np.clip(L,.1,1)
Image.fromarray(np.repeat((L*255).astype(np.uint8)[...,None],3,-1)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/tex/helai.webp'),quality=82,method=6)
