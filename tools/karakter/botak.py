"""Topeng kepala botak: saluran G topeng_{k}.webp = daerah berambut yang dilebarkan dan tepinya dihaluskan, supaya bekas garis rambut di gambar kulit tidak terlihat.
(Saluran G dan B dulu dipakai cat kumis & jenggot; sekarang kumis & jenggot ditanam per helai di src/bike/janggut.js.)  pakai: python3 botak.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation as bd, gaussian_filter as gf
CH='../../public/char/'
for c in ('pria','wanita','bapak'):
    f=CH+f'topeng_{c}.webp'; a=np.asarray(Image.open(f).convert('RGB')).copy(); yy,xx=np.mgrid[-15:16,-15:16]; m=bd(a[...,0]>40,structure=xx**2+yy**2<=225); g=gf(m.astype(float),7.5); a[...,1]=np.clip(g*255,0,255); a[...,2]=0; Image.fromarray(a).save(f,lossless=True,quality=100,method=6,exact=True); print(c,a.shape,round(float((g>.5).mean()),3))
