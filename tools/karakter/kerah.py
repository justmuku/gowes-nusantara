# Lapisan dalam kerah jersey kadang menembus lapisan luarnya (bercak gelap di kerah putih); di sini didorong ke arah leher. python3 kerah.py  (dijalankan sesudah pemain.py & lemari.py)
import json, os, numpy as np
from trimesh.ray.ray_pyembree import RayMeshIntersector
import trimesh
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/')
for n in('pemain','wanita','bapak'):
    J=json.load(open(CH+n+'.json')); B=bytearray(open(CH+n+'.bin','rb').read()); m=J['bagian']['jersey']; c=m['n']; q=np.frombuffer(B,'<u2',c*4,m['p']).reshape(-1,4).copy(); P=q[:,:3]/65535*m['sc']+m['lo']; N=np.frombuffer(B,'i1',c*4,m['no']).reshape(-1,4)[:,:3]/127; I=np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int)
    nk=np.array(J['sendi']['neck01']); y=P[:,1]; r=P-[0,0,nk[2]+.01]; r[:,1]=0; r/=np.linalg.norm(r,axis=1,keepdims=True); atas=y>nk[1]-.06; dl=atas&((N*r).sum(1)<-.2); D0=np.zeros(c)
    for k in range(6): # dorong hanya sejauh yang perlu: titik dalam harus lebih dekat ke leher daripada lapisan luar
        luar=~dl[I].any(1); tm=trimesh.Trimesh(P,I[luar],process=False); ix=RayMeshIntersector(tm); o=P[dl]-r[dl]*.03; loc,ir,_=ix.intersects_location(o,r[dl],multiple_hits=False); j=np.full(dl.sum(),9.); j[ir]=np.linalg.norm(loc-o[ir],axis=1); kur=np.where(j<.5,.03-(j-.0030),0); kur=np.clip(kur,0,.004); P[dl]-=r[dl]*kur[:,None]
        if kur.max()<2e-4: break
    q[:,:3]=np.clip(np.round((P-m['lo'])/m['sc']*65535),0,65535).astype('<u2'); B[m['p']:m['p']+c*8]=q.astype('<u2').tobytes(); open(CH+n+'.bin','wb').write(B); print(n,'titik dalam',int(dl.sum()),'sisa dorongan',(kur.max()*1000).round(2),'mm')
