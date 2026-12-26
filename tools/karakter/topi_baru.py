# Helm dan penutup kepala bervolume (karya sendiri): bentuknya dihitung sebagai jarak dari kulit kepala, dilubangi dengan tepi membulat, lalu dijadikan jala.
# Dibuat sekali pada kepala Bagas; di game dipindahkan ke kepala lain memakai tabel jari-jari kepala (src/bike/topi.js).  python3 topi_baru.py  -> public/char/topi.{json,bin}
import json, os, sys, numpy as np, trimesh, fast_simplification as fs
from scipy.ndimage import gaussian_filter, map_coordinates as mc
from skimage.measure import marching_cubes
from trimesh.ray.ray_pyembree import RayMeshIntersector
from mesh import Part, gabung, ao, Tulis
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); NT,NP,PH0=96,48,-.75; PI=np.pi
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
smax=lambda a,b,k:np.maximum(a,b)+np.maximum(k-np.abs(a-b),0)**2/(4*k); smin=lambda a,b,k:-smax(-a,-b,k)
def baca(n): J=json.load(open(CH+n+'.json')); return J,open(CH+n+'.bin','rb').read()
def titik(J,B,k): m=J['bagian'][k]; return np.frombuffer(B,'<u2',m['n']*4,m['p']).reshape(-1,4)[:,:3]/65535*m['sc']+m['lo']
def segi(J,B,k): m=J['bagian'][k]; return np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int)
def jari(P,I,c): # jarak kulit kepala (tanpa telinga) dari pusat, per arah
    ix=RayMeshIntersector(trimesh.Trimesh(P,I,process=False)); th=np.arange(NT)/NT*2*PI; ph=np.linspace(PH0,PI/2,NP); T,F=np.meshgrid(th,ph,indexing='ij'); d=np.stack([np.cos(F)*np.sin(T),np.sin(F),np.cos(F)*np.cos(T)],-1).reshape(-1,3); o=c+d*.4; loc,ir,_=ix.intersects_location(o,-d,multiple_hits=False); r=np.full(len(o),np.nan); r[ir]=np.linalg.norm(loc-c,axis=1); r=r.reshape(NT,NP); r[r>.2]=np.nan; kup=np.abs(np.abs(T-PI)-PI/2)<.42
    for j in range(NP):
        b=np.isnan(r[:,j])|(kup[:,j]&(ph[j]<.05)); g=np.where(~b)[0]; r[:,j]=np.interp(np.arange(NT),np.r_[g-NT,g,g+NT],np.tile(r[g,j],3)) if len(g) else np.nan
    for j in range(NP-1,-1,-1):
        if np.isnan(r[0,j]): r[:,j]=r[:,j+1]
    r=.5*(r+r[(-np.arange(NT))%NT]); return gaussian_filter(r,(2.,1.4),mode=('wrap','nearest'))
JP,BP=baca('pemain'); cP=np.array([0,1.688,.045]); eP=titik(JP,BP,'mata').mean(0); KP=(titik(JP,BP,'kepala'),segi(JP,BP,'kepala')); RP=jari(*KP,cP); TAB={}
for n in('pria','wanita','bapak'):
    J,B=(JP,BP) if n=='pria' else baca(n); c=cP+(titik(J,B,'mata').mean(0)-eP)*[0,1,1]; r=jari(titik(J,B,'kepala'),segi(J,B,'kepala'),c); TAB[n]={'c':c.round(5).tolist(),'r':np.round(r[::2,::2]*1e5).astype(int).ravel().tolist()}; print(n,'jari rata',r.mean().round(4),'pusat',c.round(4))
def R(th,ph): return mc(RP,[(th/(2*PI)*NT)%NT,np.clip((ph-PH0)/(PI/2-PH0),0,1)*(NP-1)],order=1,mode='grid-wrap')
def polar(P): d=P-cP; r=np.linalg.norm(d,axis=-1)+1e-9; return np.arctan2(d[...,0],d[...,2]),np.arcsin(np.clip(d[...,1]/r,-1,1)),r
def di(th,ph,off): r=R(np.atleast_1d(th),np.atleast_1d(ph))+off; return cP+r[:,None]*np.stack([np.cos(ph)*np.sin(th),np.sin(ph)*np.ones_like(th),np.cos(ph)*np.cos(th)],-1)
def atas(x,z,off=.02): # titik di atas kepala pada x,z tertentu
    q=np.hypot(x,z-cP[2]); th=np.arctan2(x,z-cP[2]); lo,hi=-.3,PI/2
    for _ in range(34): m=(lo+hi)/2; p=di(np.array([th]),np.array([m]),off)[0]-cP; lo,hi=(m,hi) if np.hypot(p[0],p[2])>q else (lo,m)
    return di(np.array([th]),np.array([lo]),off)[0]
LO,HI,LK=np.array([-.135,1.60,-.150]),np.array([.135,1.872,.235]),.00135
G=None
def kisi():
    global G
    if G is None: ax=[np.arange(LO[k],HI[k],LK) for k in range(3)]; X=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32); th,ph,r=polar(X); th,ph,r=th.astype(np.float32),ph.astype(np.float32),r.astype(np.float32); r0=R(th,ph).astype(np.float32); G=(X,th,ph,r,r-r0,(cP+(X-cP)*((r0+.02)/r)[...,None]).astype(np.float32))
    return G
def lubang(jalur,w,dekat=.03): # jarak ke jalur (n x 3) pada permukaan acuan, dikurangi lebar yang berubah sepanjang jalur
    S=kisi()[5]; A=np.array(jalur,np.float32); w=np.broadcast_to(np.asarray(w,np.float32),len(A)); o=np.full(S.shape[:3],.05,np.float32); lo,hi=A.min(0)-dekat,A.max(0)+dekat; m=((S>lo)&(S<hi)).all(-1); Q=S[m]; b=np.full(len(Q),9.,np.float32)
    for a,e,u,v in zip(A[:-1],A[1:],w[:-1],w[1:]): t=np.clip(((Q-a)@(e-a))/((e-a)@(e-a)+1e-12),0,1); b=np.minimum(b,np.linalg.norm(Q-a-t[:,None]*(e-a),axis=1)-(u+(v-u)*t))
    o[m]=b; return o
def jala(d,n): # medan -> jala halus dengan n segitiga; arah permukaan dari gradien medan
    V,F,_,_=marching_cubes(d,0.); V,F=V.astype(np.float32),F.astype(np.int32)
    for t in(n*4,n*2,n): V,F=fs.simplify(V,F,target_count=t,agg=7 if t>n else 6,lossless=False)
    for _ in range(4):
        if len(F)>n*1.12: V,F=fs.simplify(V,F,target_count=n,agg=9)
    F=F.astype(int); g=np.stack([mc(gaussian_filter(q,.8),V.T,order=1) for q in np.gradient(d)],1); N=g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9); P=LO+V*LK; t=P[F]; f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); F=F if (f*N[F].mean(1)).sum()>0 else F[:,::-1]; k=np.linalg.norm(f,axis=1)>1e-12; return P,N,F[k]
def bagian(P,N,I,z): return Part(P,N,np.zeros((len(P),2)),np.ones((len(P),1)),I,np.c_[np.ones(len(P)),np.full(len(P),float(z))])
def warnai(P,N,I,luar,pita=None): # luar(P)>0 = kulit luar (zona 0, atau 1 bila pita(P)>0), sisanya busa (2). Dibelah tepat di garis batas
    a=bagian(P,N,I,0); b=bagian(P,N,I,2); a.potong(luar(a.P)); b.potong(-luar(b.P)); o=[b]
    if pita is None: o.append(a)
    else: p=a.cp(); p.potong(pita(p.P)); p.A[:,1]=1; a.potong(-pita(a.P)); o+=[a,p]
    return gabung(*o)
tepi0=lambda th:.20+.10*np.cos(th)-.30*sm(.55,1.,-np.cos(th))-.10*np.exp(-((np.abs(np.sin(th))-1)/.25)**2)
def helm(tebal,L,tepi=tepi0,n=5200,k=.0045,dalam=.0052,pita=.085,bulat=.0065):
    X,th,ph,r,h,_=kisi(); e=tepi(th); v=(ph-e)/(PI/2-e); T=tebal(th,v); d=smax(smax(h-T,dalam-h,.0015),(e-ph)*r,bulat)
    for q in L: d=smax(d,-q,k)
    P,N,I=jala(d.astype(np.float32),n)
    def luar(p): a,b,c=polar(p); e=tepi(a); return c-R(a,b)-(tebal(a,(b-e)/(PI/2-e))-.0034)
    return warnai(P,N,I,luar,(lambda p:(lambda q:tepi(q[0])+pita-q[1])(polar(p))) if pita else None)
def jalurxz(x,zs): return [atas(x,z) for z in zs]
def lidah(ph0,off,L,turun,lebar=1.02,tb=.0034,z=0,cek=.22,n=29,k=10): # pelindung depan yang melengkung
    a=np.linspace(-lebar,lebar,n); A=[]
    for w in(0,1):
        for j in range(k):
            t=j/(k-1); q=di(a,tepi0(a)+ph0,off); l=L*np.sqrt(np.maximum(0,1-(np.abs(a)/(lebar*1.04))**2.6)); dr=np.stack([np.sin(a)*cek,np.full(n,turun[0]-turun[1]*t),np.ones(n)],1); dr/=np.linalg.norm(dr,axis=1,keepdims=True); p=q+dr*(l*t)[:,None]; p[:,1]-=.20*p[:,0]**2/.07*.5*t+w*tb*(1-.35*t); A.append(p)
    A=np.concatenate(A); I=[]; H=n*k
    for j in range(k-1):
        for i in range(n-1): c=j*n+i; I+=[[c,c+n,c+1],[c+1,c+n,c+n+1],[H+c,H+c+1,H+c+n],[H+c+1,H+c+n+1,H+c+n]]
    for i in range(n-1): c=(k-1)*n+i; I+=[[c,H+c,c+1],[c+1,H+c,H+c+1]]
    for j in range(k-1):
        for i,s in((0,1),(n-1,-1)): c=j*n+i; f=[[c,H+c,c+n],[c+n,H+c,H+c+n]]; I+=[q[::s] for q in f]
    from aksesori import halus
    P,N,I=halus(A,np.array(I),42); return bagian(P,N,I,z)
def isi():
    O={}; ln=lambda a,b,n=9:np.linspace(a,b,n); lebar=lambda w,n=9:w*(.45+.55*np.sin(PI*(np.arange(n)+.6)/(n+.2))**.6)
    # helm XC: tujuh lubang panjang di atas, dua lubang miring di tiap sisi, dua di belakang, dan pelindung depan
    L=[lubang(jalurxz(0,ln(.128,.040)),lebar(.0100)),lubang(jalurxz(0,ln(.008,-.052)),lebar(.0092))]
    for s in(1,-1):
        L+=[lubang([atas(s*(.0345+.004*t),.128-.088*t) for t in ln(0,1)],lebar(.0098)),lubang([atas(s*(.0350-.004*t),.006-.058*t) for t in ln(0,1)],lebar(.0088)),lubang([atas(s*(.0600+.006*t),.108-.066*t) for t in ln(0,1)],lebar(.0076)),lubang([atas(s*(.0610-.008*t),.004-.046*t) for t in ln(0,1)],lebar(.0072)),lubang([di(np.array([s*(1.02+.42*t)]),np.array([.40+.05*t]),.02)[0] for t in ln(0,1)],lebar(.0078)),lubang([di(np.array([s*(1.78+.44*t)]),np.array([.44-.07*t]),.02)[0] for t in ln(0,1)],lebar(.0080)),lubang([di(np.array([s*(2.62+.26*t)]),np.array([.30]),.02)[0] for t in ln(0,1)],lebar(.0066))]
    def tb(th,v): b=np.maximum(-np.cos(th),0); t=.0225+.004*np.maximum(np.cos(th),0)+.003*v+.020*b**2.2*(1-sm(.25,.95,v))*sm(-.08,.22,v); return t*(.62+.38*sm(-.10,.16,v))
    O['helm']=gabung(helm(tb,L),lidah(.115,.0235,.060,(.10,.34)))
    # helm balap: ramping, lubang memanjang mengikuti arah angin
    L=[lubang(jalurxz(0,ln(.132,.052)),lebar(.0070)),lubang(jalurxz(0,ln(.022,-.050)),lebar(.0066))]
    for s in(1,-1): L+=[lubang([atas(s*(.021+.005*t),.133-.092*t) for t in ln(0,1)],lebar(.0066)),lubang([atas(s*(.027-.002*t),.016-.072*t) for t in ln(0,1)],lebar(.0064)),lubang([atas(s*(.044+.007*t),.126-.090*t) for t in ln(0,1)],lebar(.0066)),lubang([atas(s*(.052-.006*t),.010-.062*t) for t in ln(0,1)],lebar(.0062)),lubang([atas(s*(.0660+.005*t),.098-.062*t) for t in ln(0,1)],lebar(.0054)),lubang([di(np.array([s*(1.62+.62*t)]),np.array([.46-.05*t]),.02)[0] for t in ln(0,1)],lebar(.0058)),lubang([di(np.array([s*(2.60+.26*t)]),np.array([.34]),.02)[0] for t in ln(0,1)],lebar(.0050))]
    def tj(th,v): b=np.maximum(-np.cos(th),0); t=.0195+.003*np.maximum(np.cos(th),0)+.002*v+.013*b**2*(1-sm(.3,.95,v))*sm(-.08,.22,v); return t*(.58+.42*sm(-.10,.18,v))
    O['jalan']=helm(tj,L,pita=.07,n=5600)
    # helm aero: hampir tertutup, buritan panjang
    L=[lubang(jalurxz(0,ln(.142,.092)),lebar(.0075))]
    for s in(1,-1): L+=[lubang([atas(s*(.030+.003*t),.138-.046*t) for t in ln(0,1)],lebar(.0072)),lubang([atas(s*(.057+.003*t),.112-.034*t) for t in ln(0,1)],lebar(.0056)),lubang([atas(s*.022,-.034-.036*t) for t in ln(0,1)],lebar(.0070))]
    def ta(th,v): b=np.maximum(-np.cos(th),0); t=.0205+.004*np.maximum(np.cos(th),0)+.003*v+.046*b**2.2*(1-sm(.25,.95,v))*sm(-.08,.22,v); return t*(.58+.42*sm(-.10,.18,v))
    O['aero']=helm(ta,L,pita=.085,n=4800)
    # helm kota: bulat dan dalam, lubang kecil berderet
    tk=lambda th:.17+.09*np.cos(th)-.36*sm(.35,1.,-np.cos(th))-.10*np.exp(-((np.abs(np.sin(th))-1)/.25)**2); L=[]
    for z in(.104,.052,-.004,-.050):
        for x in((-.026,.026) if z in(.104,-.050) else (-.050,0,.050)): p=atas(x,z); L.append(lubang([p,p+[0,0,1e-4]],.0068))
    for s in(1,-1):
        for a in(1.12,1.62,2.12): p=di(np.array([s*a]),np.array([.52]),.02)[0]; L.append(lubang([p,p+[0,0,1e-4]],.0060))
    O['kota']=helm(lambda th,v:(.0215+.003*v)*(.72+.28*sm(-.06,.14,v)),L,tepi=tk,pita=.0,n=5000,k=.003,bulat=.009)
    return O
if __name__=='__main__':
    O=isi(); kp=bagian(KP[0],trimesh.Trimesh(*KP,process=False).vertex_normals,KP[1],0); w=Tulis()
    for k,p in O.items(): ao([p],[p,kp],jarak=.045,ray=48); w.tambah(k,p,False)
    w.simpan(CH+'topi',{'kepala':TAB,'nt':NT//2,'np':NP//2,'ph':PH0})
