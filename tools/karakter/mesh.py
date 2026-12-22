# Alat mesh: bagian (posisi, normal, uv, bobot), potong bidang, cat di ruang UV, ekspor biner.
import numpy as np, struct, json
from scipy.spatial import cKDTree
def quad2tri(F): 
    a=F[:,[0,1,2]]; b=F[:,[0,2,3]]; t=np.concatenate([a,b]); return t
def ok(t): return (t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])
def vnormal(P,tri):
    n=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]); N=np.zeros_like(P)
    for k in range(3): np.add.at(N,tri[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
class Part:
    # P posisi, N normal, T uv, W bobot (n x tulang), A atribut tambahan (n x k), I segitiga
    def __init__(s,P,N,T,W,I,A=None): s.P=P; s.N=N; s.T=T; s.W=W; s.I=I; s.A=np.ones((len(P),1)) if A is None else A
    @staticmethod
    def dari(P,F,T,FT,W,keep=None):
        t=quad2tri(F); tt=quad2tri(FT); g=ok(t); t=t[g]; tt=tt[g]; N=vnormal(P,t)
        if keep is not None: k=np.concatenate([keep,keep])[g]; t=t[k]; tt=tt[k]
        key=np.stack([t.reshape(-1),tt.reshape(-1)],1); u,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
        return Part(P[u[:,0]],N[u[:,0]],T[u[:,1]].copy(),W[u[:,0]],inv.reshape(-1,3))
    def cp(s): return Part(s.P.copy(),s.N.copy(),s.T.copy(),s.W.copy(),s.I.copy(),s.A.copy())
    def rapikan(s):
        u,inv=np.unique(s.I.reshape(-1),return_inverse=True); s.I=inv.reshape(-1,3); s.P=s.P[u]; s.N=s.N[u]; s.T=s.T[u]; s.W=s.W[u]; s.A=s.A[u]; return s
    def potong(s,d): # simpan sisi d>=0 (d per titik), segitiga dibelah tepat di garis potong
        d=np.where(np.abs(d)<1e-7,1e-7,d); I=s.I; pos=d[I]>0; c=pos.sum(1); out=[I[c==3]]; ex=[]; cache={}; base=len(s.P)
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in cache: cache[k]=base+len(ex); a,b=k; t=d[a]/(d[a]-d[b]); ex.append((a,b,t))
            return cache[k]
        for f,p in zip(I[(c==1)|(c==2)],pos[(c==1)|(c==2)]):
            if p.sum()==1: r=int(np.argmax(p)); a,b,e=f[r],f[(r+1)%3],f[(r+2)%3]; out.append([[a,mid(a,b),mid(a,e)]])
            else: r=int(np.argmin(p)); a,b,e=f[r],f[(r+1)%3],f[(r+2)%3]; m,n=mid(a,b),mid(a,e); out.append([[m,b,e],[m,e,n]])
        if ex:
            a=np.array([e[0] for e in ex]); b=np.array([e[1] for e in ex]); t=np.array([e[2] for e in ex])[:,None]; L=lambda X:np.concatenate([X,X[a]*(1-t)+X[b]*t]); s.P=L(s.P); s.T=L(s.T); s.W=L(s.W); s.A=L(s.A); s.N=L(s.N); s.N/=np.maximum(np.linalg.norm(s.N,axis=1,keepdims=True),1e-9)
        s.I=np.concatenate([np.array(o,int).reshape(-1,3) for o in out]); return s.rapikan()
    def buang(s,mask): # buang segitiga yg semua titiknya mask
        s.I=s.I[~mask[s.I].all(1)]; return s.rapikan()
    def tebal(s,dp=0.002,dl=0.012,arah=None): # lipatan kelim: tepi terbuka dilipat ke dalam
        k=np.round(s.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); E=np.concatenate([s.I[:,[0,1]],s.I[:,[1,2]],s.I[:,[2,0]]]); we=w[E]; key=np.sort(we,1); _,inv,cnt=np.unique(key,axis=0,return_inverse=True,return_counts=True); inv=inv.reshape(-1); B=E[cnt[inv]==1]
        if len(B)==0: return s
        vs=np.unique(B); m={v:i for i,v in enumerate(vs)}; n0=len(s.P); acc=np.zeros((len(vs),3)); 
        fc=np.concatenate([s.I,s.I,s.I]); opp=np.concatenate([s.I[:,2],s.I[:,0],s.I[:,1]]); Bi=np.where(cnt[inv]==1)[0]
        for e in Bi:
            a,b=E[e]; t=s.P[b]-s.P[a]; t/=np.linalg.norm(t)+1e-12; o=s.P[opp[e]]-s.P[a]; o-=t*o.dot(t); o/=np.linalg.norm(o)+1e-12; acc[m[a]]+=o; acc[m[b]]+=o
        acc/=np.maximum(np.linalg.norm(acc,axis=1,keepdims=True),1e-9); R1=s.P[vs]-s.N[vs]*dp; R2=R1+acc*dl; nv=len(vs); s.P=np.concatenate([s.P,s.P[vs],R1,R2]); s.N=np.concatenate([s.N,-acc,-acc,-s.N[vs]]); s.T=np.concatenate([s.T]+[s.T[vs]]*3); s.W=np.concatenate([s.W]+[s.W[vs]]*3); A=s.A[vs]; s.A=np.concatenate([s.A,A,A*.7,A*.35]); T=[]
        for a,b in B: i,j=m[a],m[b]; p,q=n0+i,n0+j; T+= [[q,p,p+nv],[q,p+nv,q+nv],[q+nv,p+nv,p+2*nv],[q+nv,p+2*nv,q+2*nv]]
        s.I=np.concatenate([s.I,np.array(T)]); return s
def gabung(*ps):
    o=0; I=[]
    for p in ps: I.append(p.I+o); o+=len(p.P)
    c=lambda k:np.concatenate([getattr(p,k) for p in ps]); return Part(c('P'),c('N'),c('T'),c('W'),np.concatenate(I),c('A'))
def ao(parts,occ,ray=48,jarak=.35,eps=.0015,seed=1):
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
    P=np.concatenate([o.P for o in occ]); I=[]; k=0
    for o in occ: I.append(o.I+k); k+=len(o.P)
    ix=RayMeshIntersector(trimesh.Trimesh(P,np.concatenate(I),process=False)); r=np.random.default_rng(seed); u=(np.arange(ray)+.5)/ray; ph=np.arange(ray)*2.39996; z=np.sqrt(1-u); d0=np.stack([np.sqrt(u)*np.cos(ph),np.sqrt(u)*np.sin(ph),z],1)
    for p in parts:
        n=p.N; t=np.cross(n,np.where(np.abs(n[:,[1]])<.9,[[0,1,0]],[[1,0,0]])); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9); b=np.cross(n,t); hit=np.zeros(len(n)); o=p.P+n*eps
        for d in d0:
            D=t*d[0]+b*d[1]+n*d[2]; loc,ir,_=ix.intersects_location(o,D,multiple_hits=False); h=np.linalg.norm(loc-o[ir],axis=1); hit[ir]+=np.clip(1-h/jarak,0,1)
        p.A=np.concatenate([(1-hit/ray)[:,None],p.A[:,1:]],1)
def rasterUV(p,attr,S,pad=6): # kembalikan peta SxS atribut (interpolasi) + mask
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
    uv=np.c_[p.T*S,np.zeros(len(p.T))]; ix=RayMeshIntersector(trimesh.Trimesh(uv,p.I,process=False)); y,x=np.mgrid[0:S,0:S]; o=np.c_[x.ravel()+.5,y.ravel()+.5,np.full(S*S,5.)]
    out=np.zeros((S*S,attr.shape[1])); m=np.zeros(S*S,bool); d=np.tile([0,0,-1.],(S*S,1)); loc,ir,it=ix.intersects_location(o,d,multiple_hits=False); tv=uv[p.I[it]]; b=trimesh.triangles.points_to_barycentric(tv,loc); out[ir]=(attr[p.I[it]]*b[...,None]).sum(1); m[ir]=1
    out=out.reshape(S,S,-1)[::-1]; m=m.reshape(S,S)[::-1]
    from scipy.ndimage import distance_transform_edt as edt
    i=edt(~m,return_distances=False,return_indices=True); return out[i[0],i[1]],m
class Tulis:
    def __init__(s): s.b=bytearray(); s.meta={}
    def tambah(s,nama,p,skin=True):
        p=p.rapikan(); 
        # urutkan titik mengikuti pemakaian (cache)
        o=p.I.reshape(-1); _,f=np.unique(o,return_index=True); od=o[np.sort(f)]; r=np.empty(len(p.P),int); r[od]=np.arange(len(od)); I=r[p.I]; P,N,T,W,A=p.P[od],p.N[od],p.T[od],p.W[od],p.A[od]; n=len(P); lo=P.min(0); hi=P.max(0); sc=np.maximum(hi-lo,1e-6); q=np.round((P-lo)/sc*65535).astype('<u2'); q=np.c_[q,np.zeros(n,'<u2')]; nn=np.c_[np.round(N*127).astype('i1'),np.zeros(n,'i1')]; tl=T.min(0); ts=np.maximum(T.max(0)-tl,1e-6); t=np.round((T-tl)/ts*65535).astype('<u2'); a=np.round(np.clip(A[:,0],0,1)*255).astype('u1')
        m={'n':n,'ni':int(I.size),'lo':lo.round(6).tolist(),'sc':sc.round(6).tolist(),'tl':tl.round(6).tolist(),'ts':ts.round(6).tolist()}
        def put(k,x):
            while len(s.b)%4: s.b.append(0)
            m[k]=len(s.b); s.b.extend(x.tobytes())
        put('p',q); put('no',nn); put('uv',t); put('ao',a); A.shape[1]>1 and put('zn',np.round(A[:,1]).astype('u1')); put('ix',I.astype('<u2' if n<65536 else '<u4'))
        if skin:
            i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4=w4/w4.sum(1,keepdims=True); w=np.floor(w4*255+.5).astype(int); w[:,0]+=255-w.sum(1); put('si',i4.astype('u1')); put('sw',w.astype('u1'))
        s.meta[nama]=m; print(f'  {nama:12s} titik {n:6d} segitiga {I.size//3:6d}')
    def simpan(s,path,extra): open(path+'.bin','wb').write(s.b); json.dump({'bagian':s.meta,**extra},open(path+'.json','w'),separators=(',',':')); print(path,len(s.b))
