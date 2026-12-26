"""Merapikan titik gelap nyasar (ao mendekati nol) di permukaan luar pakaian: titik yang jauh lebih gelap dari tetangganya disamakan dengan nilai tengah tetangga.
pakai: python3 ao_rapi.py   (dijalankan sesudah lemari.py)"""
import json,numpy as np,os
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/')
for c in ('pria','wanita','bapak'):
    j=json.load(open(CH+c+'.json')); b=bytearray(open(CH+c+'.bin','rb').read())
    for nm in ('jaket','kemeja'):
        m=j['bagian'].get(nm)
        if not m: continue
        n=m['n']; q=np.frombuffer(b,np.uint16,n*4,m['p']).reshape(n,4)[:,:3]/65535*np.array(m['sc'])+np.array(m['lo']); N=np.frombuffer(b,np.int8,n*4,m['no']).reshape(n,4)[:,:3]/127.; a=np.frombuffer(b,np.uint8,n,m['ao']).astype(float); ix=np.frombuffer(b,np.uint16,m['ni'],m['ix']).reshape(-1,3)
        # titik yang sama (jahitan gambar) disatukan kalau arah permukaannya searah
        kk=np.round(np.c_[q*2000,N*2]).astype(int); _,r=np.unique(kk,axis=0,return_inverse=True); r=r.ravel(); M=r.max()+1; A=np.full(M,255.); np.minimum.at(A,r,a); tt=[set() for _ in range(M)]
        for t in r[ix]:
            for x,y in ((0,1),(1,2),(2,0)): tt[t[x]].add(t[y]); tt[t[y]].add(t[x])
        n0=0
        for _ in range(4):
            B=A.copy()
            for i in range(M):
                if A[i]<150 and len(tt[i])>2:
                    v=np.array([A[k] for k in tt[i] if k!=i]); md=np.median(v)
                    if md-A[i]>70: B[i]=md; n0+=1
            A=B
        a2=np.maximum(a,A[r]); b[m['ao']:m['ao']+n]=a2.round().astype(np.uint8).tobytes(); print(c,nm,n,'dirapikan',n0)
    open(CH+c+'.bin','wb').write(b)
