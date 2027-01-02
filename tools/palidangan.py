# Lantai Taman Palidangan Sehati di Kandangan: plaza bermotif anyaman lengkung (plazakd), paving jingga (pvjingga), dan lingkaran mozaik (mozkd).
# Jalankan: python3 tools/palidangan.py   -> public/tex dan public/hd/tex
import os, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G
D=os.path.dirname(os.path.abspath(__file__))+'/../public/'; R=np.random.default_rng(11)
def simpan(a,n,hd):
    o=D+f'{"hd/" if hd else ""}tex/{n}.webp'; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(o,quality=90,method=6); print(o[-24:],os.path.getsize(o))
def bising(K,s,p=1): n=G(R.standard_normal((K,K)),s*K/512,mode='wrap'); return n/n.std()*p
warna=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def campur(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def halus(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def plaza(K):
    S=2; N=K*S; L,W,h,A,w=12.,4.8,2.4,1.2,.56; u=(np.arange(N)+.5)/N; U,V=np.meshgrid(u*L,u*W); pk=L/N*1.2
    im=np.zeros((N,N,3))+warna('#e6e3da'); jar=[]
    for k in range(2):
        t=2*np.pi*U/L+k*np.pi; y=k*h+A*np.sin(t); d=(V-y+W/2)%W-W/2; jar.append(d/np.sqrt(1+(A*2*np.pi/L*np.cos(t))**2))
    d0,d1=jar; M=[np.abs(d)<w for d in jar]; gar=np.zeros((N,N))
    for d,m in zip(jar,M):
        for j,(a,b) in enumerate([(-w,-w/2),(-w/2,0),(0,w/2),(w/2,w)]): im[m&(d>=a)&(d<b)]=warna(['#b4664a','#c4795a','#bd7052','#b4664a'][j])
    im[M[0]&M[1]]=warna('#d9d3b4')
    for d in jar:
        for c in (-w,-w/2,0,w/2,w): gar=np.maximum(gar,1-halus(.02,.02+pk,np.abs(d-c)))
    im=campur(im,warna('#3c4a44'),gar*.92); im=np.asarray(Image.fromarray(im.astype('uint8')).resize((K,K),Image.LANCZOS)).astype(float)
    return im*(1+.035*bising(K,22)+.03*bising(K,4)+.03*bising(K,.7))[...,None]
def paving(K):
    nx,ny=8,16; u=(np.arange(K)+.5)/K; U,V=np.meshgrid(u*nx,u*ny); r=np.floor(V).astype(int); X=(U+.5*(r%2))%nx; c=np.floor(X).astype(int); fx=X-c; fy=V-r
    t=R.random((ny,nx)); s=R.random((ny,nx)); a=warna('#c65f38'); b=warna('#dc7c4e'); im=campur(np.zeros((K,K,3))+a,b,t[r,c]); im*=(.9+.16*s[r,c])[...,None]
    e=np.minimum(np.minimum(fx,1-fx)*2,np.minimum(fy,1-fy)); im=campur(warna('#6e4434')+np.zeros((K,K,3)),im,halus(.035,.10,e)); return im*(1+.05*bising(K,1.2)+.05*bising(K,20))[...,None]
def mozaik(K):
    S=3; N=K*S; im=Image.new('RGB',(N,N),'#dfe1dd'); d=ImageDraw.Draw(im); c=N/2; Rr=N/2
    P=lambda r,a: (c+np.sin(a)*r*Rr,c-np.cos(a)*r*Rr); lk=lambda r,f: d.ellipse((c-r*Rr,c-r*Rr,c+r*Rr,c+r*Rr),fill=f); H='#23262b'; J='#dd7434'; Pu='#eceeea'
    lk(1,Pu); lk(.985,H); lk(.955,Pu)
    # meander: satu unit pada kisi 7 x 5, digambar sebagai garis tebal mengikuti lingkaran
    n=30; r0,r1=.795,.94; st=(r1-r0)/5
    def garis(x0,y0,x1,y1,i):
        q=[]; m=8
        for a,b in ((x0,y0),(x1,y0)): pass
        for k in range(m+1): q.append(P(r0+y0*st,2*np.pi*(i+(x0+(x1-x0)*k/m)/8)/n))
        for k in range(m+1): q.append(P(r0+y1*st,2*np.pi*(i+(x1-(x1-x0)*k/m)/8)/n))
        d.polygon(q,fill=H)
    for i in range(n):
        for s in ((0,0,8,.9),(.6,.9,1.7,5),(.6,4.1,7.0,5),(5.9,1.9,7.0,5),(3.0,1.9,7.0,2.8),(3.0,1.9,4.1,3.5)): garis(*s,i)
    lk(.79,H); lk(.77,Pu)
    d.polygon([P(.765 if k%2==0 else .47,k*np.pi/8) for k in range(16)],fill=J) # bintang jingga: ujungnya di ujung kelopak hitam
    for k in range(8):
        a=k*np.pi/4+np.pi/8; d.polygon([P(.47,a),P(.2,a+.24),P(.2,a-.24)],fill=H)
    for k in range(8):
        a=k*np.pi/4; q=[]
        for s in (1,-1):
            for t in (np.linspace(0,1,24) if s>0 else np.linspace(1,0,24)): q.append(P(.2+.56*t,a+s*.21*np.sin(np.pi*t**.8)*(.42/(.2+.56*t))))
        d.polygon(q,fill=H)
    lk(.235,H); lk(.222,Pu); lk(.12,H); lk(.11,J)
    im=np.asarray(im.resize((K,K),Image.LANCZOS)).astype(float); return im*(1+.03*bising(K,16)+.045*bising(K,1))[...,None]
if __name__=='__main__':
    for hd in (0,1):
        K=1024 if hd else 512
        for n,f in (('plazakd',plaza),('pvjingga',paving),('mozkd',mozaik)): simpan(f(K),n,hd)
