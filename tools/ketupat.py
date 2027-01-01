# Anyaman kulit ketupat: 4 x 4 petak bilah janur yang saling menimpa, berserat memanjang, tepi daunnya lebih hijau, dan berbayang di tempat bilahnya masuk ke bawah. Ubinnya menyambung. Jalankan: python3 tools/ketupat.py
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter as G
D=os.path.dirname(os.path.abspath(__file__))+'/../public/'; N=1024; C=N//4; R=np.random.default_rng(11)
def bilah(k): # satu bilah penuh sepanjang ubin, seratnya sejajar sumbu x; k = nomor bilah
    y=(np.arange(C)+.5)/C; x=np.arange(N)/N
    s=G(R.standard_normal((C,N)),(1.1,90),mode=('nearest','wrap')); s/=s.std(); s2=G(R.standard_normal((C,N)),(5,160),mode=('nearest','wrap')); s2/=s2.std()
    lb=G(R.standard_normal((C,N)),(30,120),mode=('nearest','wrap')); lb/=lb.std()
    d=np.minimum(y,1-y)[:,None]; m=np.array([.80,.80,.27])*np.array([1,1,1]); h=np.array([.42,.64,.12]); p=np.array([.95,.92,.50])
    a=(np.exp(-(d/.045)**2)*.85+.12*(lb>.9))[...,None]; im=m*(1-a)+h*a; q=(np.exp(-((y-.5)/.30)**2)*.45)[:,None,None]; im=im*(1-q)+p*q
    im*=(1+.03*s+.045*s2+.05*lb)[...,None]; im*=(1-.3*np.exp(-(d/.010)**2))[...,None]; return im*np.array([1,1,1])*(.96+.08*R.random())
H=[bilah(k) for k in range(4)]; T=[bilah(k).transpose(1,0,2) for k in range(4)]; im=np.zeros((N,N,3))
u=(np.arange(C)+.5)/C
for j in range(4):
    for i in range(4):
        y0,x0=j*C,i*C; dtr=(i+j)%2==0; t=H[j][:,x0:x0+C] if dtr else T[i][y0:y0+C,:]
        e=np.minimum(u,1-u); ao=1-.6*np.exp(-(e/.022)**2)-.14*np.exp(-(e/.17)**2); cb=.86+.17*np.sin(np.pi*u)**.6 # gelap tepat di tempat bilah menyelip, menggembung di tengah
        L=(ao*cb)[None,:,None] if dtr else (ao*cb)[:,None,None]; f=1.07 if dtr else .90; im[y0:y0+C,x0:x0+C]=t*L*f
n=G(R.standard_normal((N,N)),26,mode='wrap'); n/=n.std(); b=np.clip((n-1.9)/1.4,0,1)[...,None]*.35; im=im*(1-b)+np.array([.55,.42,.20])*b # bercak cokelat daun tua
f=Image.fromarray((np.clip(im,0,1)*255).astype('uint8'))
for s,o in ((512,'tex/ketupat.webp'),(1024,'hd/tex/ketupat.webp')): f.resize((s,s),Image.LANCZOS).save(D+o,quality=90,method=6); print(o,os.path.getsize(D+o))
