# Kacamata olahraga yang pas di tiap wajah: lensa mengikuti lengkung muka, bertumpu di hidung, gagang rebah di atas telinga.
# Dijalankan sesudah pemain.py, lemari.py, dan warga.py; membaca kepala yang sudah jadi di public/char lalu mengganti bagian kacamatanya saja.
import os, json, numpy as np, trimesh
from scipy.interpolate import PchipInterpolator as Pch
from scipy.ndimage import gaussian_filter1d as g1
from scipy.optimize import linprog
from trimesh.ray.ray_pyembree import RayMeshIntersector
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/')
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
UK=dict(p='<u2',no='i1',uv='<u2',ao='u1',zn='u1',ix='<u2',si='u1',sw='u1'); L4=dict(p=4,no=4,uv=2,ao=1,zn=1,si=4,sw=4)
def kisi_I(n,m,balik=0): # n baris x m kolom
    I=[]
    for i in range(n-1):
        for j in range(m-1): c=i*m+j; I+=[[c,c+m,c+1],[c+1,c+m,c+m+1]]
    I=np.array(I); return I[:,::-1] if balik else I
def normal(P,I):
    t=P[I]; f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); N=np.zeros_like(P); [np.add.at(N,I[:,k],f) for k in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
class Wajah:
    def __init__(s,P,I,bola): # P,I: kulit + mata + bulu mata; bola: titik bola mata
        s.rx=RayMeshIntersector(trimesh.Trimesh(P,I,process=False)); k=bola[bola[:,0]>0]; s.ex,s.ey=(k.min(0)+k.max(0))[:2]/2; s.ez=k[:,2].max(); s.k=s.ex/.031
    def depan(s,x,y): # z permukaan muka dilihat dari depan
        G=np.stack([x.ravel(),y.ravel(),np.full(x.size,.5)],1); loc,ir,_=s.rx.intersects_location(G,np.tile([0,0,-1.],(len(G),1)),multiple_hits=False); z=np.full(len(G),-1.); z[ir]=loc[:,2]; return z.reshape(x.shape)
    def sisi(s,y,z): # x terluar (daun telinga ikut) dan x kulit kepala (di balik telinga)
        G=np.stack([np.full(y.size,.3),y.ravel(),z.ravel()],1); loc,ir,_=s.rx.intersects_location(G,np.tile([-1.,0,0],(len(G),1)),multiple_hits=True); a=np.full(len(G),-1.); b=np.full(len(G),9.); m=loc[:,0]>.03; np.maximum.at(a,ir[m],loc[m,0]); np.minimum.at(b,ir[m],loc[m,0]); b[b>1]=-1; return a.reshape(y.shape),b.reshape(y.shape)
class Kacamata:
    def __init__(s,w):
        s.w=w; k=w.k; e=w.ey; s.xm=.0655*k
        s.at=Pch(np.array([0,.012,.030,.050,.0655])*k,e+np.array([.0128,.0142,.0160,.0140,.0095])*k); s.bw=Pch(np.array([0,.0055,.0095,.0145,.022,.032,.045,.056,.0655])*k,e+np.array([.0050,.0036,-.0035,-.0105,-.0158,-.0180,-.0156,-.0088,-.0010])*k)
        xs=np.linspace(0,s.xm,45); v=np.linspace(0,1,15); X=np.repeat(xs[:,None],15,1); Y=s.bw(xs)[:,None]+(s.at(xs)-s.bw(xs))[:,None]*v; Z=np.maximum(w.depan(X,Y),w.depan(-X,Y)); s.tl=.13; r=X/s.xm; ok=Z>0
        # lengkung lensa terdekat ke muka yang tetap berjarak 2,4 mm: k - A r2 - B r4 - C r8
        D=np.stack([np.ones_like(r),-r**2,-r**4,-r**8],-1)[ok]; rhs=(Z+.0024*k-s.tl*(Y-e))[ok]; lr=2*1+0; sl=2.6*s.xm
        q=linprog(D.mean(0),A_ub=np.r_[-D,[[0,2,4,8]]],b_ub=np.r_[-rhs,sl],bounds=[(None,None),(.006,None),(0,None),(0,None)]); s.c=q.x; g=(D@s.c-rhs+.0024*k); print('   celah lensa mm: rata',(g.mean()*1e3).round(1),'maks',(g.max()*1e3).round(1),'dari kornea',((s.z(np.array([w.ex]),e)[0]-w.ez)*1e3).round(1))
        s.telinga()
    def z(s,x,y): r=np.abs(x)/s.xm; return s.c[0]-s.c[1]*r**2-s.c[2]*r**4-s.c[3]*r**8+s.tl*(y-s.w.ey)
    def telinga(s):
        w=s.w; k=w.k; e=w.ey; ys=np.linspace(e-.05*k,e+.035*k,86); zs=np.linspace(-.03,.09,121); Y,Z=np.meshgrid(ys,zs,indexing='ij'); a,b=w.sisi(Y,Z); m=(a-b>.0035)&(b>0) # daun telinga: ada kulit kepala di baliknya
        lb=[(y,zs[r].min(),zs[r].max()) for y,r in zip(ys,m) if r.sum()>3]; yt=max(q[0] for q in lb); at=[q for q in lb if q[0]>yt-.006*k]; s.yt=yt; s.zt=np.mean([(q[1]+q[2])/2 for q in at]); s.zd=max(q[2] for q in lb if q[0]>yt-.016*k); s.zb=min(q[1] for q in lb if q[0]>yt-.030*k); print('   telinga: puncak',round((yt-e)*1e3,1),'mm dari mata, z',round(s.zt,3),'depan',round(s.zd,3),'belakang',round(s.zb,3))
    def gagang(s,n=26): # garis tengah gagang kanan pemain (x>0)
        w=s.w; k=w.k; e=w.ey; x0=s.xm+.0004; y0=(s.at(s.xm)+s.bw(s.xm))/2+.0012*k; z0=s.z(np.array([s.xm]),y0)[0]-.0006
        yt=s.yt-.0015*k; K=np.array([[y0,z0],[y0+.0003,z0-.010*k],[y0*.5+yt*.5+.0006,z0*.5+s.zd*.5],[yt+.0012,s.zd+.004*k],[yt,s.zt+.002*k],[yt-.0045*k,s.zt-.010*k],[yt-.016*k,s.zb-.0015*k],[yt-.029*k,s.zb-.0045*k]]); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; t=np.linspace(0,d[-1],121); y=Pch(d,K[:,0])(t); z=Pch(d,K[:,1])(t); y=g1(y,3,mode='nearest'); z=g1(z,3,mode='nearest')
        _,b=w.sisi(y,z); b=np.where(b>0,b,x0); ut=np.argmin(np.abs(z-s.zt)); xl=np.interp(t,[0,t[ut],t[-1]],[x0,b[ut]+.0022,b[-1]+.0016]); aman=b+.0021; aman[:6]=0; x=np.maximum(xl,aman)
        for _ in range(6): x=np.maximum(g1(x,4,mode='nearest'),aman); x[0]=x0
        x=g1(x,2,mode='nearest'); s.lg=t[-1]; q=np.linspace(0,1,n)**.92*t[-1]; return np.stack([np.interp(q,t,v) for v in (x,y,z)],1),q/t[-1]
    # ---- potongan ----
    def lensa(s,nx,ny,tebal=0):
        u=np.linspace(-1,1,nx); x=s.xm*np.sin(u*np.pi/2*.86)/np.sin(np.pi/2*.86); v=np.linspace(0,1,ny); X=np.repeat(x[:,None],ny,1); ax=np.abs(x); Y=s.bw(ax)[:,None]+(s.at(ax)-s.bw(ax))[:,None]*v; Z=s.z(X,Y); P=np.stack([X,Y,Z],-1).reshape(-1,3); I=kisi_I(nx,ny); N=normal(P,I)
        if N[len(N)//2,2]<0: I=I[:,::-1]; N=-N
        o=[(P,N,I)]
        if tebal: # sisi dalam dan tepi yang tipis
            Q=P-N*tebal; o.append((Q,-N,I[:,::-1])); g=np.arange(nx*ny).reshape(nx,ny); tp=np.concatenate([g[:,0],g[-1,1:],g[::-1,-1][1:],g[0,::-1][1:]]); A=P[tp]; B=Q[tp]; R=np.concatenate([A,B]); m=len(tp); J=kisi_I(2,m); n=normal(R,J); c=P.mean(0); 
            if ((R-c)*n).sum()<0: J=J[:,::-1]; n=-n
            o.append((R,n,J))
        return o
    def selongsong(s,C,rx,ry,m=8,tutup=1,atas=(0,1.,0)): # batang berpenampang kotak tumpul; rx: tebal, ry: tinggi
        T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); A=np.tile(np.array(atas,float),(len(C),1)); A-=T*(A*T).sum(1,keepdims=True); A/=np.linalg.norm(A,axis=1,keepdims=True); S=np.cross(A,T); a=np.arange(m)/m*2*np.pi+np.pi/m; f=lambda v:np.sign(v)*np.abs(v)**.62; ca,sa=f(np.cos(a)),f(np.sin(a)); rx=np.broadcast_to(rx,len(C)); ry=np.broadcast_to(ry,len(C))
        P=(C[:,None]+S[:,None]*(ca[None,:,None]*rx[:,None,None])+A[:,None]*(sa[None,:,None]*ry[:,None,None])).reshape(-1,3); I=[]
        for i in range(len(C)-1):
            for j in range(m): p,q=i*m+j,i*m+(j+1)%m; I+=[[p,q,p+m],[q,q+m,p+m]]
        if tutup:
            for b in (0,(len(C)-1)*m): I+=[[b,b+j,b+j+1] if b else [b,b+j+1,b+j] for j in range(1,m-1)]
        I=np.array(I); N=normal(P,I); c=np.repeat(C,m,0)
        if ((P-c)*N).sum()<0: I=I[:,::-1]; N=-N
        return P,N,I
    def bantalan(s):
        w=s.w; k=w.k; o=[]
        for g in (1,-1):
            x=g*.0088*k; y=w.ey-.0045*k; h=.0015; z=w.depan(np.array([x,x+h,x]),np.array([y,y,y+h])); n=np.array([-(z[1]-z[0])/h,-(z[2]-z[0])/h,1.]); n/=np.linalg.norm(n); u=np.array([0,1,0.]); u-=n*(u@n); u/=np.linalg.norm(u); v=np.cross(u,n); c=np.array([x,y,z[0]])+n*.0011; m=trimesh.creation.icosphere(1,1.); Q=m.vertices; P=c+Q[:,[0]]*v*.0026*k+Q[:,[1]]*u*.0056*k+Q[:,[2]]*n*.0013; N=Q[:,[0]]*v/.0026+Q[:,[1]]*u/.0056+Q[:,[2]]*n/.0013; N/=np.linalg.norm(N,axis=1,keepdims=True); o.append((P,N,np.array(m.faces)))
        return o
    def rapat(s): # untuk pemain; zona: 1 aksen, 2 busa, 3 karet, 4 lensa, 5 bingkai
        o=[(q,4) for q in s.lensa(47,9,.0015)]; x=s.xm*np.sin(np.linspace(-1,1,49)*np.pi/2*.86)/np.sin(np.pi/2*.86); y=s.at(np.abs(x)); r=np.abs(x)/s.xm; C=np.stack([x,y+.0002,s.z(x,y)-.0006],1); o.append((s.selongsong(C,.0017,.0014+.0007*r**4),5))
        C,t=s.gagang(34); q=sm(.62,.74,t); ry=.0030-.0009*sm(.04,.45,t)+.0009*q; rx=.0012+.0004*q; M=lambda P:P*[-1,1,1]
        for a,b,z in ((0,13,1),(12,23,5),(22,34,3)):
            P,N,I=s.selongsong(C[a:b],rx[a:b]+(.0002 if z!=5 else 0),ry[a:b]); o+=[((P,N,I),z),((M(P),M(N),I[:,::-1]),z)]
        # engsel: menutup ujung lensa
        a=C[0]+[-.0010,0,.0012]; H=np.stack([a+(C[3]-a)*u for u in np.linspace(0,1,6)]); P,N,I=s.selongsong(H,.0021,np.interp(np.linspace(0,1,6),[0,.3,1],[.0040,.0052,.0032])); o+=[((P,N,I),5),((M(P),M(N),I[:,::-1]),5)]
        return o+[(q,2) for q in s.bantalan()]
    def hemat(s,lod): # untuk warga; nilai kedua = kekasaran
        M=lambda P:P*[-1,1,1]
        if lod: o=[(q,.06) for q in s.lensa(9,2)]; C,t=s.gagang(4); C=C[:3]
        else:
            o=[(q,.06) for q in s.lensa(15,3)]; x=s.xm*np.sin(np.linspace(-1,1,13)*np.pi/2*.86)/np.sin(np.pi/2*.86); y=s.at(np.abs(x)); o.append((s.selongsong(np.stack([x,y,s.z(x,y)-.0004],1),.0019,.0018,3,0),.45)); C,t=s.gagang(9); C[0]+=[-.0034,.0004,.0042]
        P,N,I=s.selongsong(C,.0015,np.interp(t[:len(C)],[0,.2,1],[.0042,.0030,.0026]),3 if lod else 4,0); return o+[((P,N,I),.45),((M(P),M(N),I[:,::-1]),.45)]
def gabung(L): # [((P,N,I),z)] -> larik
    o=0; Ps,Ns,Is,Zs=[],[],[],[]
    for (P,N,I),z in L: Ps.append(P); Ns.append(N); Is.append(I+o); Zs.append(np.full(len(P),float(z))); o+=len(P)
    return np.concatenate(Ps),np.concatenate(Ns),np.concatenate(Is),np.concatenate(Zs)
def baca(b,m,k): return np.frombuffer(b,UK[k],(m['ni'] if k=='ix' else m['n']*L4[k]),m[k])
def titik(b,m): return baca(b,m,'p').reshape(-1,4)[:,:3]/65535*np.array(m['sc'])+m['lo']
class Buf:
    def __init__(s): s.b=bytearray()
    def put(s,x):
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); s.b.extend(x.tobytes()); return o
def pemain(n):
    J=json.load(open(CH+n+'.json')); b=open(CH+n+'.bin','rb').read(); G=J['bagian']; P=[];I=[];o=0
    for g in ('kepala','mata','bulu'): p=titik(b,G[g]); P.append(p); I.append(baca(b,G[g],'ix').reshape(-1,3).astype(int)+o); o+=len(p)
    print(n); k=Kacamata(Wajah(np.concatenate(P),np.concatenate(I),P[1])); P,N,I,Z=gabung(k.rapat()); out=Buf(); H={}
    for g,m in G.items():
        if g=='kacamata':
            lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); q=np.c_[np.round((P-lo)/sc*65535),np.zeros(len(P))].astype('<u2'); H[g]=dict(n=len(P),ni=int(I.size),lo=lo.round(6).tolist(),sc=sc.round(6).tolist(),tl=[0,0],ts=[1e-6,1e-6]); H[g].update(p=out.put(q),no=out.put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=out.put(np.zeros((len(P),2),'<u2')),ao=out.put(np.full(len(P),255,'u1')),zn=out.put(Z.round().astype('u1')),ix=out.put(I.astype('<u2'))); print('   titik',len(P),'segitiga',I.size//3); continue
        H[g]={**m,**{q:out.put(baca(b,m,q)) for q in UK if q in m}}
    J['bagian']=H; open(CH+n+'.bin','wb').write(out.b); json.dump(J,open(CH+n+'.json','w'),separators=(',',':'))
def warga(n='gowes'):
    J=json.load(open(CH+'warga.json')); b=open(CH+'warga.bin','rb').read(); B=J['v'][n]['g']['badan'][0]; U=dict(p=('<u2',3),no=('i1',4),uv=('<u2',2),a=('u1',4),si=('u1',4),sw=('u1',4)); bc=lambda m,k:np.frombuffer(b,U[k][0],m['n']*U[k][1],m[k]).reshape(m['n'],-1)
    P=bc(B,'p')/65535*np.array(B['sc'])+B['lo']; A=bc(B,'a'); I=np.frombuffer(b,'<u2',B['ni'],B['ix']).reshape(-1,3).astype(int); kp=J['tulang'].index('head'); mt=A[:,2]==J['slot']['mata']; kl=mt|(A[:,2]==J['slot']['kulit'])
    kl&=P[:,1]>J['v'][n]['sendi']['head'][1]-.06; I=I[kl[I].all(1)]; print(n); k=Kacamata(Wajah(P,I,P[mt])); out=Buf(); ak=J['slot']['aksen']; pu=J['lapis'].index('white')
    for v,q in J['v'].items():
        for g,L in q['g'].items():
            for i,m in enumerate(L):
                if v==n and g=='kaca':
                    P,N,I,Z=gabung(k.hemat(i)); lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); a=np.zeros((len(P),4)); a[:,0]=255; a[:,1]=pu; a[:,2]=ak; a[:,3]=Z*255; S=np.zeros((len(P),4)); S[:,0]=kp; W=np.zeros((len(P),4)); W[:,0]=255; L[i]=dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=out.put(np.round((P-lo)/sc*65535).astype('<u2')),no=out.put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=out.put(np.zeros((len(P),2),'<f2')),a=out.put(a.round().astype('u1')),si=out.put(S.astype('u1')),sw=out.put(W.astype('u1')),ix=out.put(I.astype('<u2'))); print('   lod',i,'titik',len(P),'segitiga',I.size//3)
                else: L[i]={**m,**{q2:out.put(bc(m,q2)) for q2 in U},'ix':out.put(np.frombuffer(b,'<u2',m['ni'],m['ix']))}
    open(CH+'warga.bin','wb').write(out.b); json.dump(J,open(CH+'warga.json','w'),separators=(',',':'))
if __name__=='__main__':
    for n in ('pemain','wanita','bapak'): pemain(n)
    warga()
