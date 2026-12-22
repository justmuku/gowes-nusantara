# Helm berlubang angin, topi, kacamata, jam: dibentuk mengikuti kepala asli (karya sendiri).
import numpy as np, trimesh, manifold3d as m3
from mesh import *
from scipy.ndimage import gaussian_filter
from trimesh.proximity import ProximityQuery
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def halus(P,I,sudut=38): # normal per titik dgn lipatan tajam
    m=trimesh.Trimesh(P,I,process=False); fn=m.face_normals; ar=m.area_faces; c=np.cos(np.radians(sudut)); inc=[[] for _ in P]
    for f,t in enumerate(I):
        for v in t: inc[v].append(f)
    NP,NN,NI,key=[],[],np.zeros_like(I),{}
    for v,fs in enumerate(inc):
        grp=[]
        for f in fs:
            for g in grp:
                if fn[g[0]]@fn[f]>c: g.append(f); break
            else: grp.append([f])
        for g in grp:
            n=(fn[g]*ar[g][:,None]).sum(0); n/=np.linalg.norm(n)+1e-12; k=len(NP); NP.append(P[v]); NN.append(n)
            for f in g: NI[f][I[f]==v]=k
    return np.array(NP),np.array(NN),NI
def part(P,N,I,nb,b,zona,T=None): W=np.zeros((len(P),nb)); W[:,b]=1; return Part(P,N,np.zeros((len(P),2)) if T is None else T,W,I,np.c_[np.ones(len(P)),zona])
class Kepala:
    def __init__(s,kepala,nb,b,c=None): # kepala: Part kulit
        s.p=kepala; s.nb=nb; s.b=b; s.tm=trimesh.Trimesh(kepala.P,kepala.I,process=False); s.c=np.array([0,1.688,.045]) if c is None else c; s.nt,s.np_=96,40
        from trimesh.ray.ray_pyembree import RayMeshIntersector; ix=RayMeshIntersector(s.tm); th=np.arange(s.nt)/s.nt*2*np.pi; ph=np.linspace(-.6,np.pi/2,s.np_); TH,PH=np.meshgrid(th,ph,indexing='ij'); d=np.stack([np.cos(PH)*np.sin(TH),np.sin(PH),np.cos(PH)*np.cos(TH)],-1); o=s.c+d.reshape(-1,3)*.4; loc,ir,_=ix.intersects_location(o,-d.reshape(-1,3),multiple_hits=False); r=np.full(len(o),np.nan); r[ir]=np.linalg.norm(loc-s.c,axis=1); r=r.reshape(s.nt,s.np_)
        ear=np.abs(np.abs(TH-np.pi)-np.pi/2)<.42 # telinga jangan ikut
        for j in range(s.np_):
            bad=ear[:,j]&(ph[j]<.05)|np.isnan(r[:,j]); g=np.where(~bad)[0]; r[:,j]=np.interp(np.arange(s.nt),np.r_[g-s.nt,g,g+s.nt],np.r_[r[g,j]]*0+0 if 0 else np.tile(r[g,j],3))
        r=.5*(r+r[(-np.arange(s.nt))%s.nt]); s.r=gaussian_filter(r,(2.5,1.6),mode=('wrap','nearest')); s.th,s.ph=th,ph
    def R(s,th,ph):
        from scipy.ndimage import map_coordinates as mc; return mc(s.r,[(th/(2*np.pi)*s.nt)%s.nt,(ph+.6)/(np.pi/2+.6)*(s.np_-1)],order=1,mode='grid-wrap')
    def cangkang(s,tebal,tepi,dalam,nt=112,nv=22): # selimut tertutup luar+dalam; tebal(th,v)->m, tepi(th)->sudut bawah
        th=np.arange(nt)/nt*2*np.pi; P=[]
        for sd in (0,1):
            for j in range(nv):
                v=j/nv; e=tepi(th); ph=e+(np.pi/2-e)*v; rr=s.R(th,ph)+(tebal(th,v) if sd==0 else dalam); P.append(s.c+rr[:,None]*np.stack([np.cos(ph)*np.sin(th),np.sin(ph),np.cos(ph)*np.cos(th)],1))
            P.append((s.c+np.array([0,1,0])*(s.R(np.zeros(1),np.full(1,np.pi/2))+(tebal(np.zeros(1),1.) if sd==0 else dalam)))[None] if 0 else (s.c+np.array([0,float(s.R(np.zeros(1),np.array([np.pi/2-1e-3]))[0]+(tebal(np.zeros(1),1.)[0] if sd==0 else dalam)),0]))[None])
        P=np.concatenate(P); I=[]; b2=nv*nt+1
        for j in range(nv-1):
            for i in range(nt): a,b=j*nt+i,j*nt+(i+1)%nt; c,d=a+nt,b+nt; I+=[[a,b,d],[a,d,c],[b2+a,b2+d,b2+b],[b2+a,b2+c,b2+d]]
        t0=(nv-1)*nt
        for i in range(nt): j=(i+1)%nt; I+=[[t0+i,t0+j,nv*nt],[b2+t0+j,b2+t0+i,b2+nv*nt],[i,b2+j,j],[i,b2+i,b2+j]]
        return P,np.array(I)
    def titik(s,th,ph,off): r=s.R(np.array([th]),np.array([ph]))[0]+off; return s.c+r*np.array([np.cos(ph)*np.sin(th),np.sin(ph),np.cos(ph)*np.cos(th)])
    def lubang(s,pts,w,h): # kapsul gepeng mengikuti lengkung tempurung
        o=m3.Manifold(); hull=[]
        for (th,ph,k) in pts: # arah radial dari koordinat x tetap
            hull.append(m3.Manifold.sphere(1,20).scale((w*k,h,w*k*1.5)).translate(s.titik(th,ph,.022)))
        for a,b in zip(hull[:-1],hull[1:]): o+=m3.Manifold.batch_hull([a,b])
        return o
    def helm(s,aero=False):
        tepi=lambda th: .20+.10*np.cos(th)-.30*sm(.55,1.,-np.cos(th))-.0*np.abs(np.sin(th))-.10*np.exp(-((np.abs(np.sin(th))-1)/.25)**2)
        def tebal(th,v):
            c=np.cos(th); t=.021+.006*np.maximum(c,0)+.004*v; t=t+(.052 if aero else .022)*np.maximum(-c,0)**2.2*(1-sm(.25,.95,v))*sm(-.08,.22,v); return t*(.55+.45*sm(-.12,.16,v))
        P,I=s.cangkang(tebal,tepi,.0045); M=m3.Manifold(m3.Mesh(P.astype(np.float32),I.astype(np.uint32)))
        def xz(x,zs,k=1): # jalur lubang sejajar depan-belakang pada x tertentu
            o=[]
            for i,z in enumerate(zs):
                d=np.array([x,0,z-s.c[2]]); q=np.hypot(d[0],d[2]); th=np.arctan2(d[0],d[2]); f=lambda ph:s.titik(th,ph,.02); lo,hi=0.,np.pi/2
                for _ in range(30): m=(lo+hi)/2; (lo,hi)=(m,hi) if np.hypot(*(f(m)-s.c)[[0,2]])>q else (lo,m)
                t=i/(len(zs)-1); o.append((th,lo,k*(.72+.28*np.sin(np.pi*min(1,.12+t*.86)))))
            return o
        L=[]
        if aero:
            for x in (-.031,.031): L.append(s.lubang(xz(x,np.linspace(.142,.100,3)),.0095,.03))
            L.append(s.lubang(xz(0,np.linspace(.150,.085,4)),.0085,.03))
            for x in (-.026,.026): L.append(s.lubang(xz(x,np.linspace(-.035,-.075,3)),.011,.032))
            for x in (-.058,.058): L.append(s.lubang(xz(x,np.linspace(.105,.075,3)),.0065,.024))
        else:
            for x,z0,z1,w in ((0,.150,.052,.0098),(0,.026,-.060,.0098),(.032,.146,.062,.0092),(.032,.034,-.058,.0092),(.0605,.120,.052,.0082),(.0605,.026,-.038,.0082)):
                for q in ((1,-1) if x else (1,)): L.append(s.lubang(xz(x*q,np.linspace(z0,z1,7)),w,.032))
            for q in (1,-1):
                L.append(s.lubang([(q*(1.02+.15*k),.30+.02*k,.8) for k in range(4)],.0078,.026)); L.append(s.lubang([(q*(1.72+.16*k),.26,.85) for k in range(4)],.0078,.026))
        for q in L: M=M-q
        g=M.to_mesh(); P=np.asarray(g.vert_properties)[:,:3].astype(float); I=np.asarray(g.tri_verts).astype(int); m=trimesh.Trimesh(P,I,process=True); m.update_faces(m.nondegenerate_faces()); P,I=m.vertices.copy(),m.faces.copy(); P,N,I=halus(P,I,34)
        d=P-s.c; rr=np.linalg.norm(d,axis=1); th=np.arctan2(d[:,0],d[:,2]); ph=np.arcsin(d[:,1]/rr); e=tepi(th); v=(ph-e)/(np.pi/2-e); out=s.R(th%(2*np.pi),ph)+tebal(th,v); luar=(np.abs(rr-out)<.0016)&((N*(d/rr[:,None])).sum(1)>.35)
        zona=np.where(luar,0,2.); band=(v<.10)&luar; zona[band]=1; h=part(P,N,I,s.nb,s.b,zona); return h
    def tali(s): # tali dagu
        q=ProximityQuery(s.tm); o=[]
        def pita(A,w=.0062):
            A=np.array(A,float); t=np.linspace(0,1,26); k=np.linspace(0,1,len(A)); C=np.stack([np.interp(t,k,A[:,i]) for i in range(3)],1); C=np.stack([gaussian_filter(C[:,i],1.6,mode='nearest') for i in range(3)],1); C[0]=A[0]; C[-1]=A[-1]
            cp,ds,tr=q.on_surface(C); n=s.tm.face_normals[tr]; sd=((C-cp)*n).sum(1); C=np.where((sd<.0022)[:,None],cp+n*.0022,C); n=C-s.c; n[:,1]*=.2; n/=np.linalg.norm(n,axis=1,keepdims=True); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); n-=T*(n*T).sum(1,keepdims=True); n/=np.linalg.norm(n,axis=1,keepdims=True); b=np.cross(T,n); L=C-b*w; R=C+b*w; P=np.concatenate([L,R]); m=len(C); I=[]
            for i in range(m-1): I+=[[i,i+1,m+i],[m+i,i+1,m+i+1]]
            o.append(part(P,np.concatenate([n,n]),np.array(I),s.nb,s.b,np.full(2*m,3.)))
        for g in (1,-1):
            Y=[g*.074,1.600,.052]; pita([[g*.079,1.700,.085],[g*.0785,1.655,.072],Y]); pita([[g*.082,1.690,-.002],[g*.081,1.640,.022],Y]); pita([Y,[g*.060,1.562,.075],[g*.030,1.542,.095],[0,1.537,.100]])
        return gabung(*o)
    def topi(s,ks=1.):
        tepi=lambda th:.16+.07*np.cos(th)-.10*sm(.4,1.,-np.cos(th)); P,I=s.cangkang(lambda th,v:.0125+.004*np.sin(np.pi*np.clip(v,0,1))-.0016*np.exp(-(((th/(np.pi/3)+.5)%1-.5)/.03)**2)*(v>.06)+.006*np.maximum(np.cos(th),0)*sm(0,.4,v)*(1-v),tepi,.0065,nt=144,nv=24); P,N,I=halus(P,I,40); d=P-s.c; th=np.arctan2(d[:,0],d[:,2]); ph=np.arcsin(d[:,1]/np.linalg.norm(d,axis=1)); zona=np.zeros(len(P)); o=[part(P,N,I,s.nb,s.b,zona)]
        # lidah topi melengkung
        n,k=25,9; a=np.linspace(-1.02,1.02,n); A=[]; 
        for w in (0,1):
            for j in range(k):
                t=j/(k-1); 
                for x in a: q=s.titik(x,tepi(x)+.02,.0125-.001); L=.072*ks*np.sqrt(max(0,1-(abs(x)/1.06)**2.6)); dr=np.array([np.sin(x)*.22,-.20-.10*t,1.]); dr/=np.linalg.norm(dr); p=q+dr*L*t; p[1]-=.20*(p[0]**2)/.07*.5*t; p[1]-=w*.003; A.append(p)
        A=np.array(A); I=[]; h=n*k
        for j in range(k-1):
            for i in range(n-1): c=j*n+i; I+=[[c,c+n,c+1],[c+1,c+n,c+n+1],[h+c,h+c+1,h+c+n],[h+c+1,h+c+n+1,h+c+n]]
        for i in range(n-1): c=(k-1)*n+i; I+=[[c,h+c,c+1],[c+1,h+c,h+c+1]]
        P,N,I=halus(A,np.array(I),50); o.append(part(P,N,I,s.nb,s.b,np.zeros(len(P))+0.))
        b=trimesh.creation.icosphere(2,.006); b.apply_scale([1,.5,1]); b.apply_translation(s.titik(0.,np.pi/2-1e-3,.014)); o.append(part(b.vertices,b.vertex_normals,b.faces,s.nb,s.b,np.zeros(len(b.vertices)))); return gabung(*o)
    def kacamata(s):
        from trimesh.ray.ray_pyembree import RayMeshIntersector; ix=RayMeshIntersector(s.tm); xs=np.linspace(-.066,.066,33); ys=np.linspace(1.632,1.682,9); G=np.array([[x,y,.4] for x in xs for y in ys]); loc,ir,_=ix.intersects_location(G,np.tile([0,0,-1.],(len(G),1)),multiple_hits=False); z=np.full(len(G),-1.); z[ir]=loc[:,2]; z=z.reshape(33,9); w=np.maximum.accumulate; k=.172; cur=lambda x:k-13.5*x**2-900*x**4 # lengkung lensa
        lift=max(0,(np.where(np.abs(xs[:,None])>.012,z,-1).max(1)-cur(xs)).max()+.004); c2=lambda x:cur(x)+lift; o=[]; nx,ny=33,9; P=[]
        for q in (0,1):
            for x in xs:
                top=1.679-.35*x*x*4; bot=1.634+.012*np.exp(-(x/.011)**2)+.35*(abs(x)/.066)**4*.03
                for j in range(ny): y=bot+(top-bot)*j/(ny-1); P.append([x,y,c2(x)+.10*(y-1.655)*1.0-q*.0016])
        P=np.array(P); I=[]; h=nx*ny
        for i in range(nx-1):
            for j in range(ny-1): c=i*ny+j; I+=[[c,c+ny,c+1],[c+1,c+ny,c+ny+1],[h+c,h+c+1,h+c+ny],[h+c+1,h+c+ny+1,h+c+ny]]
        P2,N,I=halus(P,np.array(I),60); o.append(part(P2,N,I,s.nb,s.b,np.full(len(P2),4.)))
        def pipa(C,r,z): # tabung gepeng
            C=np.array(C); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); U=np.cross(T,[0,1,0.]); U/=np.linalg.norm(U,axis=1,keepdims=True); B=np.cross(U,T); a=np.arange(8)/8*2*np.pi; P=np.concatenate([c+np.cos(a)[:,None]*u*r[0]+np.sin(a)[:,None]*b*r[1] for c,u,b in zip(C,U,B)]); N=np.concatenate([np.cos(a)[:,None]*u+np.sin(a)[:,None]*b for u,b in zip(U,B)]); I=[]
            for i in range(len(C)-1):
                for j in range(8): p,q=i*8+j,i*8+(j+1)%8; I+=[[p,q,p+8],[q,q+8,p+8]]
            o.append(part(P,N,np.array(I),s.nb,s.b,np.full(len(P),float(z))))
        pipa([[x,1.6795-1.4*x*x,c2(x)+.0028] for x in np.linspace(-.066,.066,25)],(.0022,.0026),5)
        for g in (1,-1): A=np.array([[g*.066,1.673,c2(.066)+.001],[g*.0745,1.672,.115],[g*.080,1.670,.075],[g*.083,1.669,.045],[g*.084,1.655,.026]]); t=np.linspace(0,1,14); pipa(np.stack([np.interp(t,np.linspace(0,1,5),A[:,i]) for i in range(3)],1),(.0014,.0028),5)
        return gabung(*o)
def jam(kulit,el,wr,W_ix,nb): # jam di pergelangan kiri
    ax=(wr-el)/np.linalg.norm(wr-el); c=el+(wr-el)*.90; q=kulit.P-c; h=q@ax; m=(np.abs(h)<.012)&(kulit.P[:,0]>0); r=q[m]-np.outer(h[m],ax); ctr=r.mean(0); c=c+ctr; up=np.array([.35,.85,-.2]); up-=ax*(up@ax); up/=np.linalg.norm(up); sd=np.cross(ax,up); r=r-ctr; an=np.arctan2(r@sd,r@up); rr=np.linalg.norm(r,axis=1); n=40; a=np.arange(n)/n*2*np.pi; R=np.array([np.max(rr[np.abs(np.angle(np.exp(1j*(an-t))))<.35]) for t in a]); R=gaussian_filter(R,1.5,mode='wrap')+.0012; o=[]; P=[]; prof=[(-.0095,0),(-.0095,.0022),(-.006,.003),(.006,.003),(.0095,.0022),(.0095,0)]
    for (z,d) in prof: P.append(c+ax*z+(R+d)[:,None]*(np.cos(a)[:,None]*up+np.sin(a)[:,None]*sd))
    P=np.concatenate(P); I=[]
    for j in range(len(prof)-1):
        for i in range(n): p,q=j*n+i,j*n+(i+1)%n; I+=[[p,p+n,q],[q,p+n,q+n]]
    I=np.array(I); t=P[I]; nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); 
    if ((t.mean(1)-c)*nn).sum()<0: I=I[:,::-1]
    P,N,I=halus(P,I,50); o.append(part(P,N,I,nb,W_ix,np.full(len(P),6.)))
    for rad,h0,h1,z in ((.0195,0.,.0095,7),(.0172,.0095,.0101,8)):
        m=trimesh.creation.cylinder(rad,h1-h0+.004*(z==7),sections=32); M=np.eye(4); M[:3,0]=sd; M[:3,1]=np.cross(up,sd); M[:3,2]=up; M[:3,3]=c+up*(R[0]-.001+(h0+h1)/2); m.apply_transform(M); P,N,I=halus(m.vertices,m.faces,40); o.append(part(P,N,I,nb,W_ix,np.full(len(P),float(z))))
    return gabung(*o)
