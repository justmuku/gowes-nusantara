# Lapisan dalam kerudung kadang menembus keluar di bawah dagu; di sini didorong masuk lagi. Dijalankan sesudah lemari.py.
import json, numpy as np, trimesh
from kacamata import CH, baca, titik
J=json.load(open(CH+'wanita.json')); b=bytearray(open(CH+'wanita.bin','rb').read())
for g in ('kerudung','kerudung2'):
    m=J['bagian'][g]; P=titik(b,m).copy(); N=baca(b,m,'no').reshape(-1,4)[:,:3]/127.; I=baca(b,m,'ix').reshape(-1,3).astype(int); F=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); c=P[I].mean(1); at=c[:,1]>1.50; hd=lambda q:np.c_[q[:,0],np.where(q[:,1]<1.56,(q[:,1]-1.60)*.5,(q[:,1]-1.62)*.6),q[:,2]-.02]; luar=((F*hd(c)).sum(1)>0)&at; dl=np.zeros(len(P),bool); dl[I[~luar&at].ravel()]=1; ot=np.zeros(len(P),bool); ot[I[luar].ravel()]=1; dl&=~ot|((N*hd(P)).sum(1)<0); dl&=P[:,1]>1.505
    T=trimesh.Trimesh(P,I[luar],process=False); n=0
    for _ in range(4):
        q,d,t=trimesh.proximity.closest_point(T,P[dl]); s=((P[dl]-q)*T.face_normals[t]).sum(1); f=(d<.02)&(s>-.0035)&((N[dl]*T.face_normals[t]).sum(1)<.2); ix=np.where(dl)[0][f]; n=max(n,len(ix)); P[ix]=q[f]-T.face_normals[t][f]*.0045
    # segitiga lapisan dalam yang masih menyembul dilipat jadi titik
    k=np.where(~luar&at)[0]; t3=P[I[k]]; S=np.stack([t3.mean(1),t3.mean(1)*.4+t3[:,0]*.6,t3.mean(1)*.4+t3[:,1]*.6,t3.mean(1)*.4+t3[:,2]*.6,(t3[:,0]+t3[:,1])/2,(t3[:,1]+t3[:,2])/2,(t3[:,0]+t3[:,2])/2],1); q,d,t=trimesh.proximity.closest_point(T,S.reshape(-1,3)); s=((S.reshape(-1,3)-q)*T.face_normals[t]).sum(1).reshape(len(k),-1); ao=baca(b,m,'ao').astype(int); c=P[I].mean(1); buang=np.union1d(k[(s>.0002).any(1)&((s>-.0006).sum(1)>1)],np.where((c[:,1]>1.505)&(c[:,1]<1.545)&(c[:,2]>.12)&(ao[I].min(1)<7))[0]); I[buang]=I[buang][:,[0]]; u=I.astype('<u2'); b[m['ix']:m['ix']+u.nbytes]=u.tobytes(); print('  dilipat',len(buang),'dari',len(k))
    lo=np.array(m['lo']); sc=np.array(m['sc']); u=np.clip(np.round((P-lo)/sc*65535),0,65535).astype('<u2'); u=np.c_[u,np.zeros(len(P),'<u2')]; b[m['p']:m['p']+u.nbytes]=u.tobytes(); print(g,'titik dalam',dl.sum(),'didorong',n)
open(CH+'wanita.bin','wb').write(b)
