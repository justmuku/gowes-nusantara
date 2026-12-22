# Batu tebing, pasir pantai, dan paving: retakan, riak angin, butiran. Menimpa hasil gen_textures.py untuk tiga tekstur ini.
import numpy as np, cv2
from PIL import Image
N=512; OUT='public/tex'
def noise(beta,seed,ax=1.,ay=1.,lo=0):
    r=np.random.default_rng(seed); w=np.fft.fft2(r.standard_normal((N,N))); fy=np.fft.fftfreq(N)[:,None]*N*ax; fx=np.fft.fftfreq(N)[None,:]*N*ay
    f=np.sqrt(fx*fx+fy*fy); f[0,0]=1e9; g=1/np.maximum(f,1)**beta; g[f<lo]=0; x=np.real(np.fft.ifft2(w*g)); return x/x.std()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lerp=lambda a,b,t:np.array(a,float)*(1-np.clip(t,0,1)[...,None])+np.array(b,float)*np.clip(t,0,1)[...,None]
def voronoi(n,seed,wx,wy):
    r=np.random.default_rng(seed); p=r.random((n,2))*N; Y,X=np.mgrid[0:N,0:N].astype(float); X=X+wx; Y=Y+wy; d1=np.full((N,N),1e9); d2=d1.copy(); idx=np.zeros((N,N),int)
    for i,(a,b) in enumerate(p):
        dx=np.abs(X-a)%N; dx=np.minimum(dx,N-dx); dy=np.abs(Y-b)%N; dy=np.minimum(dy,N-dy); d=np.hypot(dx,dy*1.35); m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); d1=np.where(m,d,d1); idx=np.where(m,i,idx)
    return d2-d1,idx,r.random(n)
def simpan(n,a): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{OUT}/{n}.webp',quality=88,method=6)
# batu: bongkah besar retak-retak, tiap muka beda terang, bercak lumut kerak
wx,wy=noise(1.9,1)*13,noise(1.9,2)*13; e,i,t=voronoi(26,3,wx,wy); e2,i2,t2=voronoi(130,4,wx*.6,wy*.6)
g=noise(1.5,5); f=noise(.7,6); st=noise(1.2,7,ax=1.,ay=.18); v=.5+.17*(t[i]-.5)*2+.08*(t2[i2]-.5)*2+.07*g+.055*f+.05*st
c=lerp((82,78,72),(172,164,150),v); c*=(.46+.54*sm(0,5,e))[...,None]; c*=(.70+.30*sm(0,3.2,e2))[...,None]; c=lerp(c,(118,122,84),sm(.9,1.9,noise(1.7,8))*.3*sm(0,8,e)); c=lerp(c,(196,192,180),sm(1.5,2.1,noise(1.1,9))*.4)
simpan('batu',c)
# pasir: riak angin melengkung + butir + serpih kerang
Y,X=np.mgrid[0:N,0:N].astype(float); w=noise(2.1,11)*15+noise(1.8,12)*5; ph=(Y*9/N+w/38+np.sin(X/N*2*np.pi)*.3)*2*np.pi; r=np.sin(ph)+.28*np.sin(2*ph+.8); am=.45+.55*sm(-.8,1.1,noise(1.8,13)); h=r*am
c=lerp((196,170,126),(232,212,172),.52+.17*h+.05*noise(1.6,14)); grain=np.random.default_rng(15).standard_normal((N,N)); c*=(1+.040*grain+.03*noise(.4,16))[...,None]; rs=np.random.default_rng(17)
im=np.clip(c,0,255).astype(np.uint8).copy()
for _ in range(150):
    x,y=rs.integers(0,N,2); s=rs.uniform(.8,2.3); k=[(246,240,226),(150,128,96),(210,182,150),(120,104,84)][rs.integers(0,4)]
    for ox in (-N,0,N):
        for oy in (-N,0,N): cv2.ellipse(im,(int(x+ox),int(y+oy)),(max(1,int(s*1.5)),max(1,int(s))),float(rs.uniform(0,180)),0,360,k,-1,cv2.LINE_AA)
simpan('pasir',im.astype(float))
