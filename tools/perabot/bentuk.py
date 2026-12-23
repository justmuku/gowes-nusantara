# Perkakas bentuk khusus perabot: papan berserat, bantal, kain yang jatuh, tanaman, dan barang kecil. Semua menghadap +z, alas di y=0.
import sys, os, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../kendaraan'))
from rupa import *
RG=np.random.default_rng(7)
PX=2048.
def px(x,y,w,h): return (x/PX,1-(y+h)/PX,(x+w)/PX,1-y/PX) # kotak piksel (dari atas) -> uv
KUNING,EMAS,HITAM,PUTIH,BESI=0xd8b45a,0xc9a040,0x1a1b1d,0xf2f0ea,0x8e9499
JT,JTM,JTT,MHG=0xffffff,0xd9b48c,0x9a6a48,0x7a4630 # jati terang, sedang, tua, mahoni
class Barang(Rupa):
    def kayu(s,col=JT,r=.42): return s.c('jati',col,r)
    def urat(s,g=None,k=1.,geser=True): # serat kayu (sumbu v) mengikuti sumbu g pada bagian terakhir
        p=s.L[-1][0]; e=np.ptp(p.P,axis=0); g=int(np.argmax(e)) if g is None else g; a=np.abs(p.N).argmax(1); T=np.zeros((len(p.P),2)); o=RG.uniform(0,1,2) if geser else (0,0)
        for ax in range(3):
            q=a==ax; sisa=[i for i in range(3) if i!=ax]
            if g!=ax: u=[i for i in sisa if i!=g][0]; v=g
            else: u,v=sisa
            T[q]=np.c_[p.P[q,u],p.P[q,v]]
        p.T=T*k+o; return s
    def papan(s,c,sz,bev=.005,R=None,g=None,seg=1,k=1.): s.kotak(c,sz,bev,R,seg); return s.urat(g,k)
    def tiang(s,a,b,prof,seg=16): s.lathe(a,b,prof,seg,30); return s.urat(None,1.)
    def superq(s,c,h,e1=.3,e2=.3,nu=28,nv=14,R=None,k=1.,usik=0.,sudut=70): # kotak empuk (superkuadrik)
        f=lambda v,e:np.sign(v)*np.abs(v)**e; th=np.arange(nu)/nu*2*np.pi; ph=np.linspace(-np.pi/2,np.pi/2,nv+1); P=[]
        for p in ph: P.append(np.stack([h[0]*f(np.cos(p),e1)*f(np.cos(th),e2),np.full(nu,h[1]*f(np.sin(p),e1)),h[2]*f(np.cos(p),e1)*f(np.sin(th),e2)],1))
        P=np.concatenate(P)
        if usik: P+=usik*np.stack([np.sin(P[:,2]*17+P[:,1]*9),np.sin(P[:,0]*15+P[:,2]*13+1.3),np.sin(P[:,0]*14+P[:,1]*11+.6)],1)
        if R is not None: P=P@np.array(R).T
        return s.add(P+A(*c),grid(nu,nv+1,True),sudut,k=k,keluar=c)
    def bantal(s,c,w,h,d,R=None,n=15,k=1.,usik=.004): # bantal: tepi menipis, sudut lancip lembut; w lebar, d panjang, h tebal
        u=np.linspace(-1,1,n); U,Vv=np.meshgrid(u,u); b=(np.clip(1-np.abs(U)**2.6,0,1)*np.clip(1-np.abs(Vv)**2.6,0,1))**.42; ku=1-.055*np.abs(Vv)**2*0-.05*(1-np.abs(Vv)**3)*np.abs(U)**6; kv=1-.05*(1-np.abs(U)**3)*np.abs(Vv)**6; X=U*w/2*ku; Z=Vv*d/2*kv; w0=usik*np.sin(U*6+Vv*4)*b+usik*.8*np.sin(U*3-Vv*9+1)*b
        F=np.c_[X.ravel(),(b*h/2+w0).ravel(),Z.ravel()]; G=np.c_[X.ravel(),(-b*h/2).ravel(),Z.ravel()]; m=len(F); I=grid(n,n); P=np.vstack([F,G]); 
        if R is not None: P=P@np.array(R).T
        s.add(np.vstack([P+A(*c)]),np.vstack([I,I[:,::-1]+m]),85,k=k,keluar=c); return s
    def kelim(s,c,w,d,r,R=None,n=26): # pipa kelim di sekeliling bantal
        t=np.linspace(0,2*np.pi,n+1)[:-1]; f=lambda v:np.sign(v)*np.abs(v)**.28; P=np.stack([w/2*.985*f(np.cos(t)),0*t,d/2*.985*f(np.sin(t))],1); P=P if R is None else P@np.array(R).T; P=P+A(*c); return s.pipa(np.vstack([P,P[:1]]),r,5,n*2)
    def selimut(s,x0,x1,z0,z1,y,jatuh,r=.035,nx=33,nz=22,k=1.,depan=0.,gel=.012,uv=None): # kain di atas kasur, sisinya menjuntai berlipat. depan = juntaian di ujung kaki
        W=(x1-x0)/2; cx=(x0+x1)/2; S=np.linspace(-(W+jatuh),W+jatuh,nx); S=np.unique(np.r_[S,-W,W,-W+.03,W-.03,-W-.04,W+.04]); nx=len(S); L=z1-z0; Zt=np.linspace(0,L+depan,nz); Zt=np.unique(np.r_[Zt,L,L-.03,L+.04]) if depan else Zt; nz=len(Zt); P=[];T=[]
        for z in Zt:
            for q in S:
                a=abs(q)-W; dz=z-L; X=cx+np.clip(q,-W,W); Y=y; ZZ=z0+min(z,L); 
                if a>0: t=min(1,a/.05); X+=np.sign(q)*(.018*t+gel*np.sin(z*15+np.sign(q))*min(1,a/max(jatuh,1e-3))); Y-=a-.012*(1-t)
                if dz>0: t=min(1,dz/.05); ZZ+=.018*t+gel*np.sin(q*15)*min(1,dz/max(depan,1e-3)); Y=min(Y,y-dz)
                if a<=0 and dz<=0: Y+=.004*np.sin(q*7+z*5)+.003*np.sin(q*13-z*11)
                P.append((X,Y,ZZ)); T.append((q,z))
        P=np.array(P); T=np.array(T)*k; I=grid(nx,nz); s.add(P,I,80,T=T,keluar=False); p=s.L[-1][0]
        if p.N[:,1].sum()<0: p.I=p.I[:,::-1]; p.N=-p.N
        return s
    def dua(s,e=.002): s.L.append([s.L[-1][0].cp(),*s.L[-1][1:]]); p=s.L[-1][0]; p.I=p.I[:,::-1]; p.N=-p.N; p.P=p.P+p.N*e; return s
    def pelat(s,pts,z0,z1,bev=0.,k=1.,sudut=30): # poligon (x,y) diekstrusi ke z, tepi miring kecil
        import mapbox_earcut as ec; from shapely.geometry import Polygon; Q=np.array(pts,float); Q=Q if Polygon(Q).exterior.is_ccw else Q[::-1]; n=len(Q); T=ec.triangulate_float64(Q,np.array([n],dtype=np.uint32)).reshape(-1,3); q=np.array(Polygon(Q).buffer(-bev).exterior.coords)[:-1] if bev else Q
        if bev and len(q)!=n: d=np.roll(Q,-1,0)-np.roll(Q,1,0); nr=np.c_[d[:,1],-d[:,0]]; nr/=np.linalg.norm(nr,axis=1,keepdims=True); q=Q-nr*bev
        elif bev: from scipy.spatial import cKDTree; q=q[cKDTree(q).query(Q)[1]]
        R=[(q,z1),(Q,z1-bev),(Q,z0+bev),(q,z0)] if bev else [(Q,z1),(Q,z0)]; P=np.concatenate([np.c_[r,np.full(n,z)] for r,z in R]); I=[T,T[:,::-1]+n*(len(R)-1)]
        for j in range(len(R)-1): a=np.arange(n)+j*n; b=(np.arange(n)+1)%n+j*n; I+=[np.c_[a,a+n,b],np.c_[b,a+n,b+n]]
        I=np.concatenate(I); s.add(P,I,sudut,k=k,keluar=False); return s
    def putarkan(s,n0,R,c=(0,0,0),g=(0,0,0)): # putar lalu geser semua bagian sejak indeks n0
        R=np.array(R)
        for e in s.L[n0:]: e[0].P=(e[0].P-A(*c))@R.T+A(*c)+A(*g); e[0].N=e[0].N@R.T
        return s
    def daun(s,a,arah,L,w,lengkung,uv,bentuk,tilt=0.,nl=9,nw=5,lipat=.18,st=('daunrumah',0xffffff,.5)): # helai daun: a pangkal, arah (x,z) satuan, L panjang, w setengah lebar; bentuk(t)-> lebar relatif
        d=A(arah[0],0,arah[1]); d/=np.linalg.norm(d); sm=np.cross(A(0,1,0),d); P=[];T=[]; y=0; x=0; an=tilt; dt=L/(nl-1)
        for i in range(nl):
            t=i/(nl-1); c=A(*a)+d*x+A(0,y,0); up=A(0,np.cos(an),0)-d*np.sin(an)
            for j in range(nw): u=j/(nw-1)*2-1; b=bentuk(t); P.append(c+sm*u*w*b+up*(lipat*w*abs(u)*b)); T.append((uv[0]+(uv[2]-uv[0])*(.5+.5*u*(b if len(uv)>4 else 1)),uv[1]+(uv[3]-uv[1])*t))
            x+=np.cos(an)*dt; y+=np.sin(an)*dt; an+=lengkung/(nl-1)
        s.c(*st).add(P,grid(nw,nl),80,T=T,keluar=False); p=s.L[-1][0]
        if p.N[:,1].sum()<0: p.I=p.I[:,::-1]; p.N=-p.N
        return s.dua(.0008)
    def gagang(s,c,L,ax=1,col=EMAS): # gagang laci/pintu kuningan
        c=A(*c); d=A(0,0,0); d[ax]=L/2; s.c('white',col,.22,.95).pipa([c-d,c-d*.92+A(0,0,.022),c+d*.92+A(0,0,.022),c+d],.0048,8,16); return s.cyl(c-d-A(0,0,.002),c-d+A(0,0,.003),.010,seg=10).cyl(c+d-A(0,0,.002),c+d+A(0,0,.003),.010,seg=10)
    def kenop(s,c,r=.013,col=EMAS): c=A(*c); return s.c('white',col,.22,.95).lathe(c,c+A(0,0,.026),[(0,r*.9),(.12,r*.9),(.2,r*.42),(.5,r*.42),(.62,r*.95),(.8,r),(.95,r*.7),(1,.0001)],14)
    def pintu(s,c,w,h,col=JT,t=.018,panel=True,r=.42): # daun pintu berbingkai, panel menjorok
        x,y,z=c; b=.055; s.kayu(col,r); s.papan((x-w/2+b/2,y,z),(b,h,t),.003,g=1).papan((x+w/2-b/2,y,z),(b,h,t),.003,g=1).papan((x,y+h/2-b/2,z),(w-b*2,b,t),.003,g=0).papan((x,y-h/2+b/2,z),(w-b*2,b,t),.003,g=0)
        if panel: s.papan((x,y,z-.006),(w-b*2+.004,h-b*2+.004,t*.6),.001,g=1); s.papan((x,y,z-.003),(w-b*2-.05,h-b*2-.05,t*.8),.009,g=1)
        return s
    def cangkir(s,c,r=.034,h=.062,col=PUTIH,isi=0x5a2c14,telinga=0.):
        c=A(*c); s.c('white',col,.16).lathe(c,c+A(0,h,0),[(0,r*.5),(.04,r*.62),(.4,r*.92),(1,r),(1,r*.93),(.4,r*.84),(.12,.0001)],18,28,tutup=False); s.c('white',isi,.08).lathe(c+A(0,h*.80,0),c+A(0,h*.81,0),[(0,r*.90),(1,.0001)],16,tutup=False); d=A(np.cos(telinga),0,np.sin(telinga)); s.c('white',col,.16).pipa([c+d*r*.93+A(0,h*.78,0),c+d*r*1.55+A(0,h*.72,0),c+d*r*1.5+A(0,h*.36,0),c+d*r*.84+A(0,h*.28,0)],.0038,7,14); return s
    def piring(s,c,r=.115,col=PUTIH,garis=0x2f5f9a): c=A(*c); s.c('white',col,.14).lathe(c,c+A(0,.02,0),[(0,r*.55),(.1,r*.6),(.75,r*.95),(1,r),(1,r*.985),(.62,r*.80),(.22,r*.58),(.2,.0001)],26,28,tutup=False); s.c('white',garis,.2).lathe(c+A(0,.0192,0),c+A(0,.0202,0),[(0,r*.93),(1,r*.97)],26,tutup=False); return s
    def buku(s,c,w,h,t,i,R=None): # buku tidur: sampul + kertas
        col=[0x8a2a22,0x1f4f7a,0x2f6a48,0xc08a2a,0x5a3560][i%5]; R=np.eye(3) if R is None else np.array(R); c=A(*c); s.c('white',col,.55).kotak(c+R@A(0,t*.5-.0015,0),(w,.003,h),.001,R).kotak(c+R@A(0,-t*.5+.0015,0),(w,.003,h),.001,R).kotak(c+R@A(-w/2+.002,0,0),(.004,t,h),.0015,R); s.c('white',0xece4d0,.9).kotak(c+R@A(.003,0,0),(w-.010,t-.006,h-.008),.0008,R); return s
    def pot(s,c,r,h,col,kaki=True,tex='white',rough=.35): # pot bibir tebal + tanah
        c=A(*c); s.c(tex,col,rough).lathe(c,c+A(0,h,0),[(0,r*.62),(.03,r*.68),(.45,r*.90),(.86,r),(.88,r*1.07),(1,r*1.07),(1,r*.95),(.86,r*.92),(.84,.0001)],26,28,tutup=False); s.c('tanah',0x6a5040,.95).lathe(c+A(0,h*.88,0),c+A(0,h*.90,0),[(0,r*.93),(1,.0001)],18,tutup=False); return s
