# Topeng kulit kepala untuk bahanKulit (src/bike/karakter.js): R = daerah yang dicat rambut (ikut warna rambut pemain), G = kumis, B = jenggot.
# Sekalian membersihkan cat rambut yang menjulur sampai ke leher belakang.  python3 topeng.py  -> public/char/topeng_{pria,wanita,bapak}.webp, kepala*.webp
import json, os, sys, numpy as np, trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
from mesh import Part, rasterUV
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def baca(n): J=json.load(open(CH+n+'.json')); return J,open(CH+n+'.bin','rb').read()
def bagian(J,B,k):
    m=J['bagian'][k]; n=m['n']; P=np.frombuffer(B,'<u2',n*4,m['p']).reshape(-1,4)[:,:3]/65535*m['sc']+m['lo']; T=np.frombuffer(B,'<u2',n*2,m['uv']).reshape(-1,2)/65535*m['ts']+m['tl']; N=np.frombuffer(B,'i1',n*4,m['no']).reshape(-1,4)[:,:3]/127; return Part(P,N,T,np.zeros((n,1)),np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int))
def peta(n): # letak titik kulit kepala untuk tiap piksel tekstur (1408 x 768)
    J,B=baca('pemain' if n=='pria' else n); k=bagian(J,B,'kepala'); X,m=rasterUV(k,k.P,1024); f=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((768,1408),Image.BILINEAR)); return np.stack([f(X[...,i]) for i in range(3)],-1),f(m*1.)>.5,bagian(J,B,'mata').P.mean(0),J
def buat(n):
    f=CH+('kepala' if n=='pria' else 'kepala_'+n)+'.webp'; im=np.asarray(Image.open(f).convert('RGB')).astype(float); X,ada,mt,J=peta(n); x,y,z=X[...,0],X[...,1]-mt[1],X[...,2]-mt[2]; L=im.mean(-1); cat=np.clip((82-gf(L,1.2))/34,0,1)*sm(-.035,-.055,z+.9*np.maximum(0,.055-y)*0)*1.
    atas=sm(.040,.052,y)*(np.abs(x)<.09); cat=np.maximum(cat,np.clip((82-gf(L,1.2))/34,0,1)*atas); batas=-.052+.010*np.cos(np.clip(x/.05,-1,1)*np.pi) # garis rambut di tengkuk
    turun=sm(batas+.006,batas-.006,y)*sm(-.05,-.075,z); hapus=np.clip(np.clip((112-gf(L,1.5))/40,0,1)*turun*1.6,0,1); hapus=gf(hapus,1.2)
    w=(1-np.clip(np.clip((125-gf(L,2))/30,0,1)*3,0,1))*ada+1e-4; isi=np.stack([gf(im[...,k]*w,26)/gf(w,26) for k in range(3)],-1); rng=np.random.default_rng(3); isi=isi*(1+.03*gf(rng.normal(size=L.shape),1.2)[...,None]/.6); im=im*(1-hapus[...,None])+isi*hapus[...,None]; cat=np.clip(cat*(1-hapus),0,1)
    if '--tulis' in sys.argv: Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f,quality=90,method=6)
    o=np.stack([cat,np.zeros_like(cat),np.zeros_like(cat)],-1); Image.fromarray(np.clip(o*255,0,255).astype(np.uint8)).resize((384,704),Image.LANCZOS).save(CH+f'topeng_{n}.webp',quality=82,method=6); return im,cat
if __name__=='__main__':
    V=[buat(n) for n in('pria','wanita','bapak')]; c=np.hstack([np.vstack([a,np.repeat(b[...,None]*255,3,-1)]) for a,b in V]); Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((1152,1408)).save('/tmp/vid/topeng.jpg')
