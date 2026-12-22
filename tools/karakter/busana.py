# Perkakas pakaian: kulit luar tubuh, pakaian ketat, kerudung/helm lewat level-set, penyederhanaan.
import numpy as np, subprocess, os, struct, tempfile, mh, glob
from tubuh import *; from mesh import *
from scipy.ndimage import gaussian_filter as gf
from skimage.measure import marching_cubes
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ARM=['clavicle','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist']+JARI; LEG=['upperleg01','upperleg02','lowerleg01','lowerleg02','foot']
def wl(p,names): return p.W[:,[IX[n+s] for n in names for s in ('.L','.R')]].sum(1) if len(names) else np.zeros(len(p.P))
class Busana:
    def __init__(s,T):
        s.T=T; V,W,J=T.V,T.W,T.J; B=mh.BG=='body'; TI=mh.BG=='helper-tights'; SK=mh.BG=='helper-skirt'; s.badan=Part.dari(V,mh.BF[B],mh.BT,mh.BFT[B],W); s.hull=Part.dari(V,mh.BF[TI],mh.BT,mh.BFT[TI],W); s.rok=Part.dari(V,mh.BF[SK],mh.BT,mh.BFT[SK],W); s.sh,s.el,s.wr=(J[b+'.L'][0] for b in ('upperarm01','lowerarm01','wrist')); s.hip,s.kn,s.an=(J[b+'.L'][0] for b in ('upperleg01','lowerleg01','foot')); s.head=J['head'][0]; s.neck=J['neck01'][0]; s.k=T.sk/.1055
    def prox(s,cat,n): p=mh.Proxy(cat,n); return Part.dari(p.fit(s.T.V),p.F,p.T,p.FT,(s.T.W[p.R]*p.W[...,None]).sum(1))
    def tl(s,P): Q=np.c_[np.abs(P[:,0]),P[:,1:]]; u=s.el-s.sh; L=np.linalg.norm(u); a=(Q-s.sh)@u/L**2; v=s.wr-s.el; b=(Q-s.el)@v/(v@v); return np.where(b>0,1+b,np.minimum(a,1.))
    def tp(s,P): u=(s.kn-s.hip)/np.linalg.norm(s.kn-s.hip); Q=np.c_[np.abs(P[:,0]),P[:,1:]]; return (Q-s.hip)@u/np.linalg.norm(s.kn-s.hip)
    def ketat(s,o,smooth=3,p=None):
        p=(p or s.hull).cp(); k=np.round(p.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); n=w.max()+1; P=np.zeros((n,3)); P[w]=p.P; import scipy.sparse as sp; I=w[p.I]; e=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]
        for _ in range(smooth): P=P+.5*((A@P)/dg-P); P=P-.52*((A@P)/dg-P)
        p.P=P[w]; p.N=vnormal(P,I)[w]; p.P=p.P+p.N*o; return p
    def kaki(s,dari): p=s.badan.cp(); g=wl(p,LEG)>.5; p.potong(np.where(g,np.minimum(dari-p.P[:,1],p.P[:,1]-.172*s.k),-1)); return p
    def lengan(s,dari): p=s.badan.cp(); p.potong(np.where(wl(p,ARM[1:])>.5,s.tl(p.P)-dari,-1)); return p
    def kepala(s,leher=.128):
        p=s.badan.cp(); y0=s.neck[1]-.10*s.k; p.potong(np.where(wl(p,ARM[1:])>.2,-1,p.P[:,1]-y0)); r=np.hypot(p.P[:,0],(p.P[:,2]-.01*s.k)*1.1); p.potong(np.where(p.P[:,1]>s.neck[1]+.01,1,leher*s.k-r)); return p
    def levelset(s,srcs,off,lo,hi,res=.0065,sig=1.2,cut=None,wfrom=None):
        P=np.concatenate([p.P[p.I].mean(1) for p in srcs]+[p.P for p in srcs]); N=np.concatenate([np.cross(p.P[p.I[:,1]]-p.P[p.I[:,0]],p.P[p.I[:,2]]-p.P[p.I[:,0]]) for p in srcs]+[p.N for p in srcs]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); lo,hi=np.array(lo,float),np.array(hi,float); n=np.ceil((hi-lo)/res).astype(int)+1; g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*res for i in range(3)],indexing='ij'),-1); q=g.reshape(-1,3); t=cKDTree(P); d,i=t.query(q,k=4); sg=np.sign(((q[:,None]-P[i])*N[i]).sum(-1)).sum(1); f=np.where(sg<0,-d[:,0],d[:,0])-off; f=f.reshape(n); f=gf(f,sig)
        if cut is not None: f=np.maximum(f,cut(g))
        f[0]=f[-1]=1; f[:,0]=f[:,-1]=1; f[:,:,0]=f[:,:,-1]=1; v,F,nn,_=marching_cubes(f,0.); v=v*res+lo; w=wfrom or srcs[0]; _,k=cKDTree(w.P).query(v); W=w.W[k]; N=vnormal(v,F); c=((v[F].mean(1)-v.mean(0))*np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]])).sum()
        if c<0: F=F[:,::-1]; N=-N
        return Part(v,N,np.c_[v[:,0]*2.2+v[:,2]*1.1,v[:,1]*2.2],W,F.copy())
def sederhana(tugas,mode=''): # tugas: [(Part, atribut nx, bobot, [target segitiga...], err)] -> [[I...]]
    b=bytearray(struct.pack('<I',len(tugas)))
    for p,A,w,tg,err in tugas:
        n=len(p.P); b+=struct.pack('<IIIfI',n,p.I.size,A.shape[1],err,len(tg))+np.array([t*3 for t in tg],'<u4').tobytes()+np.array(w,'<f4').tobytes()+p.P.astype('<f4').tobytes()+A.astype('<f4').tobytes()+(p.K.astype('u1').tobytes() if getattr(p,'K',None) is not None else bytes(n))
        while len(b)%4: b.append(0)
        b+=p.I.astype('<u4').tobytes()
    a=tempfile.mktemp(); c=tempfile.mktemp(); open(a,'wb').write(b); subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lib/sederhana.mjs'),a,c,mode],check=True); R=np.fromfile(c,'<u4'); o=0; out=[]
    for *_,tg,err in tugas:
        L=[]
        for _ in tg: k=R[o]; L.append(R[o+1:o+1+k].reshape(-1,3).astype(int)); o+=1+k
        out.append(L)
    os.remove(a); os.remove(c); return out
# ---- dipakai pemain & warga ----
def kerudung(b,dalam,pj=.255):
    hx=b.head; k=b.k; yc=hx[1]+.034*k
    def cut(g):
        x,y,z=g[...,0],g[...,1],g[...,2]; e=np.sqrt((x/(.070*k))**2+((y-yc)/(.103*k))**2); face=np.where(z>hx[2]+.012,(1.-e)*.07,-1); low=(hx[1]-pj*k-.09*k*np.exp(-(x/(.10*k))**2)*(z>0))-y; return np.maximum(low,np.abs(x)-.168*k)
    h=b.levelset([b.badan,dalam],.0135*k,(-.2,hx[1]-(pj+.13)*k,-.2),(.2,hx[1]+.25*k,.25),cut=cut,res=.0062); 
    e=np.sqrt((h.P[:,0]/(.073*k))**2+((h.P[:,1]-yc)/(.104*k))**2); h.potong(np.where(h.P[:,2]>hx[2]-.0,e-1,.5)); h.tebal(.003,.010)
    y=h.P[:,1]; w=sm(hx[1]-.10*k,hx[1]-.02*k,y)[:,None]; H1=np.zeros_like(h.W); H1[:,IX['head']]=1; h.W=h.W*(1-w)+H1*w; fold=np.sin(np.arctan2(h.P[:,0],h.P[:,2]-hx[2]+.02)*17+y*30)*.0028*(1-sm(hx[1]-.09*k,hx[1]-.03*k,y)); h.P+=h.N*fold[:,None]; return h
def polaXY(p,s=2.4): p.T=np.c_[p.P[:,0]*s+p.P[:,2]*s*.6,p.P[:,1]*s]; return p
def suit06(b,lengan=None): su=b.prox('clothes','male_casualsuit06'); up=su.T[:,1]>.57; k=su.cp(); k.buang(~up); j=su.cp(); j.buang(up); return k,j
def longgar(b,p,q,it): # haluskan kuat di bagian bawah supaya kain jatuh lurus, tidak mencetak tubuh
    k=np.round(p.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); n=w.max()+1; P=np.zeros((n,3)); P[w]=p.P; Q=np.zeros(n); Q[w]=q; import scipy.sparse as sp; I=w[p.I]; e=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]; y=P[:,1].copy(); N0=vnormal(P,I)
    for _ in range(it): P=P+(.5*Q)[:,None]*((A@P)/dg-P); P[:,1]=y
    P=P+N0*(.010*Q)[:,None]; p.P=P[w]; p.N=vnormal(P,I)[w]; return p
