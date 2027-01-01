import glob,os,math,numpy as np
from PIL import Image
F=sorted([f for f in glob.glob('/tmp/claude-tool-results/*/*.png')],key=os.path.getmtime)
F=[f for f in F if Image.open(f).size==(760,992)][-16:]
assert len(F)==16
W=256*65536
px=lambda lo:(lo+180)/360*W
def py(la): s=math.radians(la); return (1-math.log(math.tan(s)+1/math.cos(s))/math.pi)/2*W
lons=[115.244,115.259,115.274,115.289]; lats=[-2.764,-2.7825,-2.801,-2.8195]
# urutan berkas dalam satu batch bisa bercap waktu sama: cocokkan lewat irisan
ims=[np.asarray(Image.open(f).convert('RGB')).astype(np.int16) for f in F]
V=np.ones((992,760),bool); V[:58]=0; V[58:420,712:]=0; V[945:,:95]=0; V[970:,315:]=0
X0=int(px(lons[0])-380); Y0=int(py(lats[0])-(523.5-55)); X1=int(px(lons[3])+380); Y1=int(py(lats[3])+470)
C=np.zeros((Y1-Y0+4,X1-X0+4,3),np.int16)-1
import itertools
def taruh(im,i,j): return round(px(lons[i])-380-X0), round(py(lats[j])-523.5-Y0)
def skor(a,ia,b,ib):
    (ax,ay),(bx,by)=ia,ib; x0=max(ax,bx);y0=max(ay,by);x1=min(ax,bx)+760;y1=min(ay,by)+992
    v=V[y0-ay:y1-ay,x0-ax:x1-ax]&V[y0-by:y1-by,x0-bx:x1-bx]
    return (np.abs(a[y0-ay:y1-ay,x0-ax:x1-ax]-b[y0-by:y1-by,x0-bx:x1-bx]).sum(2)[v]>40).mean()
for j in range(4):
    g=ims[j*4:j*4+4]; best=min(itertools.permutations(range(4)),key=lambda p:sum(skor(g[p[k]],taruh(0,k,j),g[p[k+1]],taruh(0,k+1,j)) for k in range(3)))
    s=[round(float(skor(g[best[k]],taruh(0,k,j),g[best[k+1]],taruh(0,k+1,j))),3) for k in range(3)]; print(j,best,s)
    for i in range(4):
        x,y=taruh(0,i,j); im=g[best[i]]; 
        for v in [V]:
            sl=C[y+0 if y>=0 else 0:y+992,x:x+760]; off=max(0,-y); vv=v[off:off+sl.shape[0],:sl.shape[1]]&(sl[:,:,0]<0); sl[vv]=im[off:off+sl.shape[0],:sl.shape[1]][vv]
print(C.shape,(C[:,:,0]<0).mean()); C[C[:,:,0]<0]=(242,239,233)
Image.fromarray(C.astype(np.uint8)).save('peta.png'); open('asal.txt','w').write(f'{X0} {Y0}')
