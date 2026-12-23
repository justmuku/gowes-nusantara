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
def roda_seg(p): q=(p.W[:,3]==2)&(np.abs(p.W[:,1])>.3); return q[p.I].all(1)
def roda_ringan(p): # roda mobil utk jarak menengah & jauh: silinder rapi, bukan hasil penyederhanaan yang jadi bersegi -> (Part + titik baru, segitiga bodi, [segitiga roda LOD1, LOD2])
    LY=lapis(); W=p.W; q=(W[:,3]==2)&(np.abs(W[:,1])>.3); tr=q[p.I].all(1); out=[[],[]]; V=[]; n=len(p.P); key=np.c_[np.round(W[:,:2],2),np.where(p.P[:,0]>0,1,-1)]
    for u in np.unique(key[q],axis=0):
        i=q&(key==u).all(1); y,z,sd=u; R=np.hypot(p.P[i,1]-W[i,0],p.P[i,2]-W[i,1]); ban=p.A[i,4]==LY.index('ban')
        if ban.sum()<20: continue
        r=R.max(); X=p.P[i,0]; xb=X[ban]; x0,x1=xb.min(),xb.max(); lu,dl=(x1,x0) if sd>0 else (x0,x1); rr=np.percentile(R[ban],3); vel=~ban&(np.abs(X-lu)<.12)&(R>rr*.35)&(R<rr*1.02)&(p.A[i,5]<.5); wb=p.A[i][ban].mean(0); wv=p.A[i][vel].mean(0) if vel.sum()>8 else p.A[i][~ban].mean(0); wb[4]=LY.index('white'); wb[1:4]*=.42; wb[5]=0; wv[4]=LY.index('white'); wv[5]=0; wt=W[np.where(i)[0][0]]
        for lod,ns in ((0,22),(1,12)):
            th=np.arange(ns+1)/ns*2*np.pi; k=0; c=lambda x,rad:np.stack([np.full(ns+1,x),y+rad*np.cos(th),z+rad*np.sin(th)],1); rad=np.stack([0*th,np.cos(th),np.sin(th)],1); sis=np.tile(A(sd,0,0),(ns+1,1)); gel=wv.copy(); gel[1:4]*=.35
            cincin=[(c(dl,r),rad,wb),(c(lu,r),rad,wb),None,(c(lu,r),sis,wb),(c(lu+sd*.004,rr),sis,wb),None,(c(lu+sd*.002,rr),sis,wv),(c(lu-sd*.035,rr*.86),sis,wv),(c(lu-sd*.045,rr*.80),sis,gel),(c(lu-sd*.03,rr*.34),sis,wv),(c(lu-sd*.0,.0001),sis,wv)] if lod==0 else [(c(dl,r),rad,wb),(c(lu,r),rad,wb),None,(c(lu,r),sis,wb),(c(lu,rr),sis,wb),None,(c(lu,rr),sis,wv),(c(lu-sd*.02,.0001),sis,wv)]
            pr=None
            for g in cincin:
                if g is None: pr=None; continue
                P,N,At=g; b=n+sum(len(v[0]) for v in V); V.append((P,N,np.tile(At,(ns+1,1)),np.tile(wt,(ns+1,1))))
                if pr is not None:
                    a=pr+np.arange(ns); d=b+np.arange(ns); T=np.r_[np.c_[a,a+1,d],np.c_[a+1,d+1,d]]; allP=np.concatenate([p.P]+[v[0] for v in V]); t=allP[T]; nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); allN=np.concatenate([v[1] for v in V]); 
                    if (nn*allN[T[:,0]-n]).sum()<0: T=T[:,::-1]
                    out[lod].append(T)
                pr=b
    if not V: return p,p.I,None
    m=sum(len(v[0]) for v in V); p.P=np.concatenate([p.P]+[v[0] for v in V]); p.N=np.concatenate([p.N]+[v[1] for v in V]); p.A=np.concatenate([p.A]+[v[2] for v in V]); p.W=np.concatenate([p.W]+[v[3] for v in V]); p.T=np.concatenate([p.T,np.zeros((m,p.T.shape[1]))]); return p,p.I[~tr],[np.concatenate(o) for o in out]
def ringkas(p,q,I): # hanya titik yang dipakai: penyederhana mengunci titik yang letaknya kembar, termasuk milik model jauh
    from copy import copy; u,inv=np.unique(I,return_inverse=True); c=copy(p); c.P=p.P[u]; c.I=inv.reshape(-1,3); c.K=p.K[u]; return c,q[u],u
class Berkas:
    def __init__(s): s.b=bytearray(); s.m={}; s.t=[]
    def tambah(s,nama,R,target,**o): # target: daftar jumlah segitiga LOD setelah LOD0
        if isinstance(R,tuple): # (model dekat, model jauh): digabung, segitiganya ditandai
            a,b=map(rakit,R); p=gabung(a,b); h=[np.zeros(len(x.I),bool) if x.hr is None else x.hr for x in (a,b)]; p.hr=np.concatenate(h) if any(x.any() for x in h) else None; p.kd=np.arange(len(p.I))<len(a.I)
        else: p=rakit(R)
        s.t.append((nama,p,target,o)); print(f'{nama:10s} segitiga {len(p.I)}')
    def mentah(s,nama,D,target,**o): # sepeda dari game: larik per titik; tambah barang (Rupa) bila ada
        P,N,T,C,M,S,I,m=D; p=Part(P,N,T,S,I); ao([p],[p],ray=24,jarak=.12); p.A=np.c_[.45+.55*p.A[:,0],C,M,np.zeros(len(P))]; ex=o.pop('tambah',None)
        if ex is not None: p=gabung(p,rakit(ex))
        o['spd']={k:m[k] for k in ('R','ra','fa','bb','sad','hb','cl','grips')}; s.t.append((nama,p,target,o)); print(f'{nama:10s} segitiga {len(p.I)}')
    def put(s,x):
        while len(s.b)%4: s.b.append(0)
        k=len(s.b); s.b.extend(x.tobytes()); return k
    def tulis_hd(s,path,T): # model paling halus untuk mutu Ultra (PC): satu tingkat saja, normal 16 bit supaya pantulan di cat tidak bergelombang. T: nama -> jumlah segitiga
        tg=[]
        for n,p,t,o in s.t:
            hr=getattr(p,'hr',None); q=np.c_[p.N*1.6,p.A[:,1:4]*1.0,p.A[:,4:5]*3,p.A[:,5:6]*2,p.A[:,7:8]*.8,p.A[:,0:1]*.5,(p.W[:,3:4]>0)*4.,p.W[:,1:2]*2]; p.K=(p.A[:,8]>.5); bb=[.45]*3+[.8]*3+[1,1,.6,.35,2,1]
            kd=getattr(p,'kd',None)
            if kd is not None: p.I=p.I[kd]; hr=p.hr=None if hr is None else hr[kd]
            p1,q1,p.uA=ringkas(p,q,p.I if hr is None else p.I[~hr]); tg.append((p1,q1,bb,[min(T.get(n,24000),len(p1.I))],s.galat))
        for (n,p,t,o),L in zip(s.t,sederhana(tg,getattr(s,'kasar','kasar'))):
            hr=getattr(p,'hr',None); I=p.uA[np.asarray(L[0]).reshape(-1,3)]; I=I if hr is None else np.concatenate([I,p.I[hr]]); uw,iw=np.unique(np.round(p.W,4),axis=0,return_inverse=True); iw=iw.reshape(-1)
            u,inv=np.unique(I.reshape(-1),return_inverse=True); I=inv.reshape(-1,3); P,N,TT,Aa,W=p.P[u],p.N[u],p.T[u],p.A[u],iw[u]; lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); C=np.sqrt(np.clip(Aa[:,1:4]*(.30+.70*Aa[:,:1]),0,1)); mt=np.c_[Aa[:,4],Aa[:,5]*255,Aa[:,6]*255,Aa[:,7]*80]
            s.m[n]=dict(sw=uw.round(4).tolist(),l=[dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=s.put(np.round((P-lo)/sc*65535).astype('<u2')),n2=s.put(np.round(N*32767).astype('<i2')),uv=s.put(TT.astype('<f2')),c=s.put(np.c_[np.round(C*255),np.zeros(len(P))].astype('u1')),m=s.put(np.round(mt).astype('u1')),w=s.put(W.astype('u1')),ix=s.put(I.astype('<u2' if len(P)<65536 else '<u4')))]); print(n,len(I),len(P),flush=True)
        os.makedirs(os.path.dirname(path),exist_ok=True); open(path+'.bin','wb').write(s.b); json.dump(s.m,open(path+'.json','w'),separators=(',',':')); print(path,len(s.b))
    def tulis(s,path,sebagian=False):
        tg=[]; from copy import copy
        for n,p,t,o in s.t:
            hr=getattr(p,'hr',None); p.rd=None
            if o.pop('ring',0): p,p.badan,p.rd=roda_ringan(p); p.hb=None if hr is None else hr[~roda_seg(p)]
            q=np.c_[p.N,p.A[:,1:4]*1.0,p.A[:,4:5]*3,p.A[:,5:6]*2,p.A[:,7:8]*.8,p.A[:,0:1]*.5,(p.W[:,3:4]>0)*4.,p.W[:,1:2]*2]; p.K=(p.A[:,8]>.5); bb=[.45]*3+[.8]*3+[1,1,.6,.35,2,1]; tl=-.06 if 'spd' in o else .06
            if hr is None and p.rd is None and getattr(p,'kd',None) is None: tg.append((p,q,bb,list(t),tl))
            else:
                kd=getattr(p,'kd',None); kd=np.ones(len(p.I),bool) if kd is None else kd; jh=~kd if (~kd).any() else kd; h0=np.zeros(len(p.I),bool) if hr is None else hr; bd=np.ones(len(p.I),bool) if p.rd is None else ~roda_seg(p)
                p1,q1,p.uA=ringkas(p,q,p.I[kd&~h0]); p2,q2,p.uB=ringkas(p,q,p.I[jh&bd&~h0]); p.hA=p.I[kd&h0]; p.hB=p.I[jh&h0]; tg+=[(p1,q1,bb,[t[0]],tl),(p2,q2,bb,list(t[1:]),-abs(tl))] # tulisan tidak ikut disederhanakan di LOD terdekat
        H=iter(sederhana(tg,getattr(s,'kasar','kasar')))
        for n,p,t,o in s.t:
            L=next(H); hr=getattr(p,'hr',None)
            if hr is not None or p.rd is not None or getattr(p,'kd',None) is not None:
                L=[p.uA[np.asarray(L[0]).reshape(-1,3)]]+[p.uB[np.asarray(x).reshape(-1,3)] for x in next(H)]
                if hr is not None: L[0]=np.concatenate([L[0],p.hA]); L[1]=np.concatenate([L[1],p.hB]) if len(p.hB)<2600 else L[1]; print('   tulisan',n,len(p.hA))
                if p.rd is not None: L[1:]=[np.concatenate([a,b]) for a,b in zip(L[1:],p.rd)]
            M=s.m[n]={**o,'l':[]}
            uw,iw=np.unique(np.round(p.W,4),axis=0,return_inverse=True); iw=iw.reshape(-1); M['sw']=uw.round(4).tolist()
            for I in L:
                u,inv=np.unique(I.reshape(-1),return_inverse=True); f=np.sort(np.unique(inv,return_index=True)[1]); I=inv.reshape(-1,3); P,N,T,Aa,W=p.P[u],p.N[u],p.T[u],p.A[u],iw[u]; lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); C=np.sqrt(np.clip(Aa[:,1:4]*(.30+.70*Aa[:,:1]),0,1)); mt=np.c_[Aa[:,4],Aa[:,5]*255,Aa[:,6]*255,Aa[:,7]*80]
                M['l'].append(dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=s.put(np.round((P-lo)/sc*65535).astype('<u2')),no=s.put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=s.put(T.astype('<f2')),c=s.put(np.c_[np.round(C*255),np.zeros(len(P))].astype('u1')),m=s.put(np.round(mt).astype('u1')),w=s.put(W.astype('u1')),ix=s.put(I.astype('<u2' if len(P)<65536 else '<u4'))))
            print(n,[(x['ni']//3,x['n']) for x in M['l']])
        if sebagian: # hanya sebagian model dibangun ulang: salin sisanya dari berkas lama
            lama=json.load(open(path+'.json')); b=open(path+'.bin','rb').read(); baru=s.m; s.m={}
            for n in list(lama)+[n for n in baru if n not in lama]:
                if n in baru: s.m[n]=baru[n]; continue
                s.m[n]=lama[n]
                for x in lama[n]['l']:
                    k=x['n']; u=dict(p=k*6,no=k*4,uv=k*4,c=k*4,m=k*4,w=k,ix=x['ni']*(2 if k<65536 else 4))
                    for q,z in u.items(): x[q]=s.put(np.frombuffer(b[x[q]:x[q]+z],'u1'))
        os.makedirs(os.path.dirname(path),exist_ok=True); open(path+'.bin','wb').write(s.b); json.dump(s.m,open(path+'.json','w'),separators=(',',':')); print(path,len(s.b))
