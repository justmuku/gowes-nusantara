# Panggang AO, buat LOD, tulis biner kendaraan utk game.
import numpy as np, json, os, sys
from rupa import *
from busana import sederhana
from mesh import ao, gabung
TEXN=None
def lapis():
    import re; s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/gfx/material.js')).read(); return re.findall(r"'([a-z0-9]+)'",re.search(r'TEX = \[(.*?)\]',s).group(1))
def rakit(R,tanah=True): # Rupa -> Part gabungan; A = ao, rgb, lapis, tint, kasar, logam ; sw terpisah di W
    LY=lapis(); ps=[p for p,*_ in R.L]; occ=ps[:]
    if tanah: g=6.; occ=ps+[Part(A((-g,0,-9),(g,0,-9),(g,0,9),(-g,0,9)),np.tile(A(0,1,0),(4,1)),np.zeros((4,2)),np.zeros((4,1)),np.array([[0,2,1],[0,3,2]]))]
    ao(ps,occ,ray=40,jarak=.55,eps=.002); out=[]; kunci=[]
    for p,(tex,col,r,m,tint),sw,pk in R.L:
        n=len(p.P); a=p.A[:,0] if pk else np.ones(n)
        if m>1.5: a=np.ones(n)
        p.A=np.c_[a,np.tile(lin(col),(n,1)),np.full(n,LY.index(tex)),np.full(n,tint),np.full(n,r),np.full(n,m)]; kunci.append(np.full(n,1. if (tex=='white' and col==0x0b0b0c) else 0.)); p.W=np.tile(np.array(sw,float),(n,1)); out.append(p)
    q=gabung(*out); q.A=np.c_[q.A,np.concatenate(kunci)]; hr=np.concatenate([np.full(len(p.I),hasattr(p,'huruf')) for p in out]); q.hr=hr if hr.any() else None; return q
class Berkas:
    def __init__(s): s.b=bytearray(); s.m={}; s.t=[]
    def tambah(s,nama,R,target,**o): # target: daftar jumlah segitiga LOD setelah LOD0
        p=rakit(R); s.t.append((nama,p,target,o)); print(f'{nama:10s} segitiga {len(p.I)}')
    def mentah(s,nama,D,target,**o): # sepeda dari game: larik per titik; tambah barang (Rupa) bila ada
        P,N,T,C,M,S,I,m=D; p=Part(P,N,T,S,I); ao([p],[p],ray=24,jarak=.12); p.A=np.c_[.45+.55*p.A[:,0],C,M,np.zeros(len(P))]; ex=o.pop('tambah',None)
        if ex is not None: p=gabung(p,rakit(ex))
        o['spd']={k:m[k] for k in ('R','ra','fa','bb','sad','hb','cl','grips')}; s.t.append((nama,p,target,o)); print(f'{nama:10s} segitiga {len(p.I)}')
    def put(s,x):
        while len(s.b)%4: s.b.append(0)
        k=len(s.b); s.b.extend(x.tobytes()); return k
    def tulis(s,path):
        tg=[]; from copy import copy
        for n,p,t,o in s.t:
            hr=getattr(p,'hr',None)
            q=np.c_[p.N,p.A[:,1:4]*1.0,p.A[:,4:5]*3,p.A[:,5:6]*2,p.A[:,7:8]*.8,p.A[:,0:1]*.5,(p.W[:,3:4]>0)*4.,p.W[:,1:2]*2]; p.K=(p.A[:,8]>.5); bb=[.45]*3+[.8]*3+[1,1,.6,.35,2,1]; tl=-.06 if 'spd' in o else .06
            if hr is None: tg.append((p,q,bb,list(t),tl))
            else: p1=copy(p); p1.I=p.I[~hr]; tg+=[(p1,q,bb,[t[0]],tl),(p,q,bb,list(t[1:]),tl)] # tulisan tidak ikut disederhanakan di LOD terdekat
        H=iter(sederhana(tg,'kasar'))
        for n,p,t,o in s.t:
            L=next(H); hr=getattr(p,'hr',None)
            if hr is not None: L=[np.concatenate([np.asarray(L[0]).reshape(-1,3),p.I[hr]])]+list(next(H))
            M=s.m[n]={**o,'l':[]}
            uw,iw=np.unique(np.round(p.W,4),axis=0,return_inverse=True); iw=iw.reshape(-1); M['sw']=uw.round(4).tolist()
            for I in L:
                u,inv=np.unique(I.reshape(-1),return_inverse=True); f=np.sort(np.unique(inv,return_index=True)[1]); I=inv.reshape(-1,3); P,N,T,Aa,W=p.P[u],p.N[u],p.T[u],p.A[u],iw[u]; lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); C=np.sqrt(np.clip(Aa[:,1:4]*(.30+.70*Aa[:,:1]),0,1)); mt=np.c_[Aa[:,4],Aa[:,5]*255,Aa[:,6]*255,Aa[:,7]*80]
                M['l'].append(dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=s.put(np.round((P-lo)/sc*65535).astype('<u2')),no=s.put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=s.put(T.astype('<f2')),c=s.put(np.c_[np.round(C*255),np.zeros(len(P))].astype('u1')),m=s.put(np.round(mt).astype('u1')),w=s.put(W.astype('u1')),ix=s.put(I.astype('<u2' if len(P)<65536 else '<u4'))))
            print(n,[(x['ni']//3,x['n']) for x in M['l']])
        os.makedirs(os.path.dirname(path),exist_ok=True); open(path+'.bin','wb').write(s.b); json.dump(s.m,open(path+'.json','w'),separators=(',',':')); print(path,len(s.b))
