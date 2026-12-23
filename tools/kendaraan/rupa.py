# Rupa: perkakas bentuk kendaraan. Semua primitif menghasilkan titik+muka, normal dihitung dgn sudut lipat.
import sys, os, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../karakter'))
from mesh import Part, vnormal, gabung
from aksesori import halus
lin=lambda h:tuple((lambda v:v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4)(((h>>s)&255)/255) for s in (16,8,0))
def A(*p): return np.array(p,float)
def cr(K,n): # spline Catmull-Rom sentripetal-ish lewat baris-baris K -> n contoh
    K=np.array(K,float); m=len(K)
    if m==2: t=np.linspace(0,1,n)[:,None]; return K[0]*(1-t)+K[1]*t
    d=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(K[:,:3] if K.shape[1]>3 else K,axis=0),axis=1),1e-4)**.75)]; from scipy.interpolate import PchipInterpolator as PC; return PC(d,K)(np.linspace(0,d[-1],n))
def grid(nu,nv,tutup_u=False): # nu keliling, nv sepanjang
    I=[]; m=nu if tutup_u else nu-1
    for j in range(nv-1):
        for i in range(m): a=j*nu+i; b=j*nu+(i+1)%nu; I+=[[a,b,b+nu],[a,b+nu,a+nu]]
    return np.array(I)
class Rupa:
    def __init__(s): s.L=[]; s.c('white',0xffffff); s.sw0=(0,0,0,0); s.sw=s.sw0; s.ao=True
    def c(s,tex='white',col=0xffffff,r=.5,m=0.,tint=0): s.st=(tex,col,r,m,tint); return s
    def putar(s,r,z): s.sw=(r,z,1/r,2); return s
    def diam(s): s.sw=s.sw0; return s
    def add(s,P,I,sudut=38,T=None,k=1.,keluar=None): # keluar: titik pusat utk membalik arah muka
        P=np.asarray(P,float); I=np.asarray(I,int)
        t=P[I]; ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1); I=I[ar>1e-12]
        if keluar is not False:
            t=P[I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); c=(P.mean(0) if keluar is None else np.asarray(keluar)); 
            if ((t.mean(1)-c)*n).sum()<0: I=I[:,::-1]
        if T is None: P2,N,I2=halus(P,I,sudut); ax=np.abs(N).argmax(1); T2=np.where((ax==0)[:,None],P2[:,[2,1]],np.where((ax==1)[:,None],P2[:,[0,2]],P2[:,[0,1]]))*k
        else:
            N=vnormal(P,I); P2,I2,T2=P,I,np.asarray(T,float)
            if sudut<180:
                # pecah titik di lipatan sambil membawa uv
                P2,N,I2=halus(P,I,sudut); from scipy.spatial import cKDTree; _,q=cKDTree(P).query(P2); T2=np.asarray(T,float)[q]
        p=Part(P2,N,T2,np.zeros((len(P2),1)),I2); s.L.append([p,s.st,s.sw,s.ao]); return s
    def cermin(s,f): # jalankan f(q) utk q=+1 (kiri) & -1 (kanan)
        for q in (1,-1): f(q)
        return s
    def lathe(s,a,b,prof,seg=20,sudut=35,uv=None,tutup=True): # prof: [(t 0..1 atau meter di sepanjang a->b, r)]
        a,b=A(*a),A(*b); d=b-a; L=np.linalg.norm(d); d/=L; p=A(0,1,0) if abs(d[1])<.9 else A(1,0,0); u=np.cross(p,d); u/=np.linalg.norm(u); w=np.cross(d,u); th=np.arange(seg)/seg*2*np.pi; P=[]
        for t,r in prof: P.append(a+d*t*L+(np.cos(th)[:,None]*u+np.sin(th)[:,None]*w)*r)
        n=len(prof); P=np.concatenate(P); I=grid(seg,n,True); k=len(P); caps=[]
        for j,(t,r) in ((0,prof[0]),(n-1,prof[-1])):
            if r>1e-5 and tutup: caps+= [[k,j*seg+i,j*seg+(i+1)%seg] if j==0 else [k,j*seg+(i+1)%seg,j*seg+i] for i in range(seg)]; P=np.vstack([P,a+d*t*L]); k+=1
        I=np.concatenate([I,np.array(caps,int).reshape(-1,3)]); t=P[I]; nrm=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); c=t.mean(1); ax=a+np.outer((c-a)@d,d); side=np.arange(len(I))<len(I)-len(caps); sg=((c-ax)*nrm).sum(1)[side]; 
        if sg.sum()<0: I[side]=I[side][:,::-1]
        for q in np.where(~side)[0]:
            tt=P[I[q]]; nn=np.cross(tt[1]-tt[0],tt[2]-tt[0]); out=-d if I[q][0]==(n*seg) and prof[0][1]>1e-5 else d
            if nn@out<0: I[q]=I[q][::-1]
        return s.add(P,I,sudut,keluar=False,k=3.)
    def cyl(s,a,b,r0,r1=None,seg=14,bev=0.,sudut=35):
        r1=r0 if r1 is None else r1; L=np.linalg.norm(A(*b)-A(*a)); e=min(bev/L,.45) if bev else 0; prof=[(0,r0),(1,r1)] if not bev else [(0,max(r0-bev,1e-4)),(e*.35,r0-bev*.3),(e,r0),(1-e,r1),(1-e*.35,r1-bev*.3),(1,max(r1-bev,1e-4))]; return s.lathe(a,b,prof,seg,sudut)
    def pipa(s,pts,r,seg=10,n=None,tutup=True,gepeng=1.): # tabung mulus; r angka atau daftar
        K=np.array(pts,float); R=np.full(len(K),r) if np.isscalar(r) else np.array(r,float); n=n or max(2,(len(K)-1)*6+1) if len(K)>2 else 2; Q=cr(np.c_[K,R],n); C,R=Q[:,:3],Q[:,3]; T=np.gradient(C,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9); u=np.cross(T[0],A(0,1,0) if abs(T[0][1])<.9 else A(1,0,0)); u/=np.linalg.norm(u); P=[]; th=np.arange(seg)/seg*2*np.pi
        for i in range(n): u=u-T[i]*(u@T[i]); u=u if np.linalg.norm(u)>1e-5 else np.cross(T[i],A(.31,.2,.93)); u/=np.linalg.norm(u); w=np.cross(T[i],u); P.append(C[i]+(np.cos(th)[:,None]*u+np.sin(th)[:,None]*w*gepeng)*R[i])
        P=np.concatenate(P); I=grid(seg,n,True)
        if tutup: k=len(P); P=np.vstack([P,C[0],C[-1]]); I=np.concatenate([I,[[k,(i+1)%seg,i] for i in range(seg)],[[k+1,(n-1)*seg+i,(n-1)*seg+(i+1)%seg] for i in range(seg)]])
        t=P[I]; nr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); m=len(grid(seg,n,True)); cc=np.repeat((C[:-1]+C[1:])/2,2*seg,axis=0); 
        if ((t[:m].mean(1)-cc)*nr[:m]).sum()<0: I=I[:,::-1]
        return s.add(P,I,40,keluar=False,k=3.)
    def kotak(s,c,sz,bev=.004,R=None,seg=1,k=1.,sudut=32): # kotak tepi tumpul; c pusat
        h=A(*sz)/2; b=min(bev,h.min()*.98); 
        if b<=0:
            P=np.array([[x,y,z] for x in (-1,1) for y in (-1,1) for z in (-1,1)])*h; I=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]])
        else:
            from scipy.spatial import ConvexHull; V=[]; g=np.linspace(0,np.pi/2,seg+1)
            for sx in (-1,1):
                for sy in (-1,1):
                    for sz_ in (-1,1):
                        q=A(sx,sy,sz_); ctr=(h-b)*q
                        for i in range(seg+1):
                            for j in range(seg+1): V.append(ctr+b*q*A(np.cos(g[i])*np.cos(g[j]),np.sin(g[i])*np.cos(g[j]),np.sin(g[j])))
            V=np.unique(np.round(V,7),axis=0); hl=ConvexHull(V); P=V; I=hl.simplices; t=P[I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); f=(n*t.mean(1)).sum(1)<0; I[f]=I[f][:,::-1]
        if R is not None: P=P@np.array(R).T
        return s.add(P+A(*c),I,sudut,k=k)
    def bola(s,c,r,seg=16,rg=10,k=2.):
        r=A(r,r,r) if np.isscalar(r) else A(*r); th=np.arange(seg)/seg*2*np.pi; ph=np.linspace(0,np.pi,rg+1); P=np.concatenate([np.stack([np.sin(p)*np.cos(th),np.full(seg,np.cos(p)),np.sin(p)*np.sin(th)],1) for p in ph])*r+A(*c); return s.add(P,grid(seg,rg+1,True),80,k=k)
    # selongsong: penampang super-elips menyusuri jalur di bidang yz (simetris kiri-kanan)
    # kunci: (y,z, a setengah lebar, atas, bawah, n pangkat [, geser_x])
    def selongsong(s,K,nt=24,nv=None,miring=None,tutup=True,sudut=40,x=0.):
        K=np.array([list(k)+[2.4]*(6-len(k)) if len(k)<6 else list(k) for k in K],float); nv=nv or (len(K)-1)*6+1; Q=cr(K,nv); C=np.c_[np.full(nv,x),Q[:,0],Q[:,1]]; T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
        if miring is not None: T=np.tile(A(0,np.sin(miring),np.cos(miring)),(nv,1))
        U=np.cross(T,A(1,0,0)); sg=np.sign(U[:,1]+1e-3*U[:,2]); U*=np.where(sg==0,1,sg)[:,None]; th=(np.arange(nt)+.5)/nt*2*np.pi; P=[]
        for i in range(nv):
            a,up,dn,n=Q[i,2:6]; cs,sn=np.cos(th),np.sin(th); X=np.sign(cs)*np.abs(cs)**(2/n)*a; Y=np.sign(sn)*np.abs(sn)**(2/n)*np.where(sn>0,up,dn); P.append(C[i]+X[:,None]*A(1,0,0)+Y[:,None]*U[i])
        P=np.concatenate(P); I=grid(nt,nv,True); 
        t=P[I]; nr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); cc=np.repeat((C[:-1]+C[1:])/2,2*nt,axis=0)
        if ((t.mean(1)-cc)*nr).sum()<0: I=I[:,::-1]
        if tutup:
            k=len(P); P=np.vstack([P,P[:nt].mean(0),P[-nt:].mean(0)]); fl=1 if np.cross(P[1]-P[0],P[k]-P[0])@T[0]>0 else 0; c0=[[k,(i+1)%nt,i] if fl==0 else [k,i,(i+1)%nt] for i in range(nt)]; o=(nv-1)*nt; c1=[[k+1,o+i,o+(i+1)%nt] if fl==0 else [k+1,o+(i+1)%nt,o+i] for i in range(nt)]
            for cc_,out in ((c0,-T[0]),(c1,T[-1])):
                q=P[cc_[0]]
                if np.cross(q[1]-q[0],q[2]-q[0])@out<0:
                    for z in cc_: z.reverse()
            I=np.concatenate([I,c0,c1])
        return s.add(P,I,sudut,keluar=False,k=1.5)
    # lembar: panel tipis. kunci (y,z,setengah lebar,cembung ke +n, lengkung tepi). n = arah luar panel (di bidang yz)
    def lembar(s,K,tebal=.008,nu=17,nv=None,p=2.2,balik=False,x=0.,sudut=40):
        K=np.array(K,float); nv=nv or (len(K)-1)*5+1; Q=cr(K,nv); C=np.c_[np.full(nv,x),Q[:,0],Q[:,1]]; T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.cross(A(1,0,0),T)*(1 if balik else -1); u=np.linspace(-1,1,nu); F=[]; G=[]
        for i in range(nv): w,cb,tp=Q[i,2],Q[i,3],Q[i,4] if Q.shape[1]>4 else 0; b=cb*(1-np.abs(u)**p)-tp*np.abs(u)**6; F.append(C[i]+(u*w)[:,None]*A(1,0,0)+b[:,None]*N[i]); G.append(F[-1]-N[i]*tebal*(1-.6*np.abs(u)**8)[:,None])
        F=np.concatenate(F); G=np.concatenate(G); I=grid(nu,nv); k=len(F); t=F[I]; nr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]).sum(0); nn=N.mean(0)
        if nr@nn<0: I=I[:,::-1]
        J=I[:,::-1]+k; e=[]; ring=[j*nu for j in range(nv)]+[(nv-1)*nu+i for i in range(1,nu)]+[j*nu+nu-1 for j in range(nv-2,-1,-1)]+[i for i in range(nu-2,0,-1)]
        for a,b in zip(ring,ring[1:]+ring[:1]): e+=[[a,b,b+k],[a,b+k,a+k]]
        P=np.vstack([F,G]); e=np.array(e); t=P[e]; nr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); mid=(F.mean(0)); 
        if ((t.mean(1)-mid)*nr).sum()<0: e=e[:,::-1]
        return s.add(P,np.concatenate([I,J,e]),sudut,keluar=False,k=1.5)
    def bidang(s,a,b,c,d,uv=(0,0,1,1)): # segi empat bertekstur, urut kiri-bawah, kanan-bawah, kanan-atas, kiri-atas dilihat dari luar
        P=A(a,b,c,d); T=A((uv[0],uv[1]),(uv[2],uv[1]),(uv[2],uv[3]),(uv[0],uv[3])); return s.add(P,[[0,1,2],[0,2,3]],180,T=T,keluar=False)
    def bagi(s,i,f,st): # cat sebagian bagian ke-i: titik dgn f(P)>0 pindah ke gaya st, batas tepat
        p,s0,sw,ao=s.L[i]; q=p.cp(); d=f(p.P); q.potong(d); p.potong(-d); s.L.append([q,st,sw,ao]); return s
    def lubangi(s,i,f): s.L[i][0].potong(-f(s.L[i][0].P)); return s
    # ---- roda ----
    def ban(s,x,z,r,w,rr,tapak=.35,seg=40,bibir=True): # rr = jari pelek; bibir: tepi ban masuk ke pelek
        s.putar(r,z); h=r-rr; K=[(-.42,rr),(-.47,rr+.10*h),(-.50,rr+.42*h),(-.46,rr+.74*h),(-.36,rr+.92*h),(-.20,rr+.985*h),(0,r),(.20,rr+.985*h),(.36,rr+.92*h),(.46,rr+.74*h),(.50,rr+.42*h),(.47,rr+.10*h),(.42,rr)]; K=[(-.24,rr*1.05)]+K+[(.24,rr*1.05)] if bibir else K; th=np.arange(seg+1)/seg*2*np.pi; P=[];T=[]
        for j,(u,R) in enumerate(K): P.append(np.stack([np.full(seg+1,x+u*w),r+R*np.cos(th),z+R*np.sin(th)],1)); T.append(np.stack([np.full(seg+1,.5+u),th/(2*np.pi)*round(2*np.pi*r/(w*1.15))],1))
        P=np.concatenate(P);T=np.concatenate(T); s.c('ban',0x6a6a6c,.92); I=grid(seg+1,len(K)); t=P[I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); c=t.mean(1)-A(x,r,z); 
        if (c*n).sum()<0: I=I[:,::-1]
        s.add(P,I,180,T=T,keluar=False); return s
    def pelek(s,x,z,r,rr,w,n=5,col=0x9a9ea4,gaya='palang',cakram=0,kasar=.32,logam=.85,seg=36): # pelek palang alumunium
        s.putar(r,z); s.c('white',col,kasar,logam); a,b=(x-w/2,r,z),(x+w/2,r,z); s.lathe(a,b,[(0,rr*1.0),(.0,rr*1.06),(.06,rr*1.07),(.10,rr*.985),(.30,rr*.90),(.5,rr*.88),(.70,rr*.90),(.90,rr*.985),(.94,rr*1.07),(1,rr*1.06),(1,rr*1.0),(.86,rr*.93),(.66,rr*.845),(.34,rr*.845),(.14,rr*.93),(0,rr*1.0)][1:-1]+[(0,rr*1.06)],seg,50,tutup=False)
        hub=.033 if r<.4 else .07; s.lathe((x-w*.62,r,z),(x+w*.62,r,z),[(0,hub*.7),(.08,hub),(.25,hub*1.15),(.75,hub*1.15),(.92,hub),(1,hub*.7)],18)
        for i in range(n):
            t=i/n*2*np.pi; d=A(0,np.cos(t),np.sin(t)); e=A(0,-np.sin(t),np.cos(t)); c=A(x,r,z)
            if gaya=='palang':
                for off in ((-.10,.0,.10) if 0 else (0,)):
                    P=[]; 
                    for R,wd,th in ((hub*.9,.030,.026),(rr*.42,.017,.020),(rr*.72,.018,.018),(rr*.88,.030,.022)):
                        for sx,se in ((-1,-1),(1,-1),(1,1),(-1,1)): P.append(c+d*R+e*se*wd*.5*(r/.28)+A(sx*th*.5*(w/.05),0,0))
                    P=np.array(P); s.add(P,grid(4,4,True),25,keluar=None)
        s.diam(); return s
    def cakram(s,x,z,r,R,q=1,kaliper=(.3,)): # rotor berlubang + kaliper diam
        s.putar(r,z).c('white',0xb8bcc0,.28,.95); s.lathe((x-.002,r,z),(x+.002,r,z),[(0,R*.62),(0,R),(1,R),(1,R*.62),(0,R*.62)],36,30,tutup=False); s.c('white',0x1c1d20,.5,.4); s.lathe((x-.004,r,z),(x+.004,r,z),[(0,.02),(0,R*.66),(1,R*.66),(1,.02)],18); s.diam().c('white',0x3a3c40,.45,.5)
        for t in kaliper: s.kotak((x+q*.004,r+np.cos(t)*R*.86,z+np.sin(t)*R*.86),(.046,.07,.05),.010,R=rx(t+1.57))
        return s
_F={}
def huruf(s,teks,c,u,v,t,font='ofl/anton/Anton-Regular.ttf',lebar=None,rapat=.04,dua=True): # tulisan cat: poligon tipis. c pusat, u arah baca, v atas, t tinggi huruf besar
    from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen; from shapely.geometry import Polygon; from shapely.ops import unary_union; import mapbox_earcut as ec
    f=_F.setdefault(font,TTFont('/usr/share/fonts/truetype/google-fonts/'+font)); gs=f.getGlyphSet(); cm=f.getBestCmap(); cap=getattr(f['OS/2'],'sCapHeight',0) or 1400; x=0; Q=[]
    for h in teks:
        n=cm.get(ord(h),'space'); pen=DecomposingRecordingPen(gs); gs[n].draw(pen); kon=[]; cur=[]
        for op,a in pen.value:
            if op=='moveTo': cur=[a[0]]
            elif op=='lineTo': cur.append(a[0])
            elif op=='qCurveTo':
                pts=list(a); p0=cur[-1]
                for i,p in enumerate(pts[:-1]):
                    e=pts[i+1] if i==len(pts)-2 else ((p[0]+pts[i+1][0])/2,(p[1]+pts[i+1][1])/2)
                    for k in (1/3,2/3,1): cur.append(tuple((1-k)**2*p0[j]+2*k*(1-k)*p[j]+k*k*e[j] for j in (0,1)))
                    p0=e
            elif op=='curveTo':
                p0=cur[-1]
                for k in (.25,.5,.75,1): cur.append(tuple((1-k)**3*p0[j]+3*k*(1-k)**2*a[0][j]+3*k*k*(1-k)*a[1][j]+k**3*a[2][j] for j in (0,1)))
            elif op in ('closePath','endPath') and len(cur)>2: kon.append(cur); cur=[]
        P=[Polygon(k).buffer(0) for k in kon]; P.sort(key=lambda p:-p.area); G=None
        for p in P: G=p if G is None else (G.difference(p) if G.contains(p.representative_point()) else G.union(p))
        if G is not None: G=G.simplify(cap*.012); Q+= [(g,x) for g in (G.geoms if hasattr(G,'geoms') else [G])]
        x+=gs[n].width+cap*rapat
    k=t/cap; w=x*k; kx=k*(lebar/w if lebar and w>lebar else 1); c,u,v=A(*c),A(*u),A(*v); nn=np.cross(u,v)
    for g,ox in Q:
        rg=[np.array(g.exterior.coords)[:-1]]+[np.array(r.coords)[:-1] for r in g.interiors]; X=np.concatenate(rg); I=ec.triangulate_float64(X,np.cumsum([len(r) for r in rg]).astype(np.uint32)).reshape(-1,3).astype(int); P=c+((X[:,:1]+ox-x/2)*kx)*u+((X[:,1:]-cap/2)*k)*v; t3=P[I]
        if (np.cross(t3[:,1]-t3[:,0],t3[:,2]-t3[:,0])@nn).sum()<0: I=I[:,::-1]
        s.add(P+nn*.0012,I,180,keluar=False); s.L[-1][0].huruf=1
        if dua: s.add(P-nn*.0012,I[:,::-1],180,keluar=False); s.L[-1][0].huruf=1
    return s
Rupa.huruf=huruf
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
