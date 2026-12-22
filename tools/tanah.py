# Permukaan tanah dari model: rumput & serasah dirender dari ribuan helai 3D (tampak atas, bisa diulang), tanah/aspal/kerikil dari peta tinggi berbayang.
import numpy as np, os, trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
from trimesh.ray.ray_pyembree import RayMeshIntersector
from daun import Sel, V3
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/tex/'); N=512
G=lambda x,s:gf(x,s,mode='wrap')
def fr(beta,seed,n=N,ax=1.,ay=1.): # derau fraktal yg bisa diulang, rata2 0 simpangan 1
    g=np.random.default_rng(seed); f=np.fft.fft2(g.normal(size=(n,n))); fy=np.fft.fftfreq(n)[:,None]*ay; fx=np.fft.fftfreq(n)[None,:]*ax; k=np.sqrt(fx*fx+fy*fy); k[0,0]=1; f=f/k**beta; f[0,0]=0; x=np.real(np.fft.ifft2(f)); return x/x.std()
def simpan(n,a): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+n+'.webp',quality=88,method=6); return a
def relief(h,k,L=(-.45,-.55,.70)): # h dlm piksel -> faktor cahaya
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k; n=np.stack([-gx,-gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); L=np.array(L); L/=np.linalg.norm(L); return np.clip(n@L,0,1)/L[2]
def sela(h,s,k): return np.clip(1-np.clip(G(h,s)-h,0,None)*k,.25,1) # cekungan gelap
class Tikar(Sel): # render tampak atas berulang di ubin 1x1
    def ubin(s,latar,S=N,SS=2,L=(-.40,.45,.80),Q=16,tebal=.10):
        V=np.concatenate(s.V);F=np.concatenate(s.F);ST=np.concatenate(s.ST); fn_=len(F); nv=len(V); VV=[];FF=[]
        for dx in (-1,0,1):
            for dy in (-1,0,1): VV.append(V+[dx,dy,0]); FF.append(F+nv*len(FF))
        A=np.concatenate(VV);B=np.concatenate(FF); c=A[B].mean(1); k=((c[:,:2]>-.12)&(c[:,:2]<1.12)).all(1); id_=np.tile(np.arange(fn_),9)[k]; B=B[k]; gnd=len(A); A=np.vstack([A,[[-1,-1,0],[2,-1,0],[2,2,0],[-1,2,0]]]); B=np.vstack([B,[[gnd,gnd+1,gnd+2],[gnd,gnd+2,gnd+3]]]); STA=np.concatenate([np.tile(ST,(9,1)),np.zeros((4,2))]); c0=np.array([q[0] for q in s.K],float); c1=np.array([q[1] for q in s.K],float); jn=np.array([q[2] for q in s.K]); m=trimesh.Trimesh(A,B,process=False); ix=RayMeshIntersector(m); fn=m.face_normals; M=S*SS; yy,xx=np.mgrid[0:M,0:M]; o=np.stack([(xx.ravel()+.5)/M,1-(yy.ravel()+.5)/M,np.full(M*M,3.)],1); loc,ir,it=ix.intersects_location(o,np.tile([0,0,-1.],(len(o),1)),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(A[B[it]],loc); st=(STA[B[it]]*b[...,None]).sum(1); g_=it>=len(id_); n=fn[it]*np.sign(fn[it][:,2:3]+1e-9); L=np.array(L);L/=np.linalg.norm(L); p=loc+n*3e-4; sh=ix.intersects_any(p,np.tile(L,(len(p),1))).astype(float); ao=np.zeros(len(p)); g=np.random.default_rng(3)
        for q in range(Q): u=g.random(len(p));ph=g.random(len(p))*6.2832;r=np.sqrt(u); d=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u)+.02],1); ao+=~ix.intersects_any(p,d)
        ao/=Q; idd=np.where(g_,0,id_[np.minimum(it,len(id_)-1)]); col=c0[idd]*(1-st[:,:1])+c1[idd]*st[:,:1]; bg=np.asarray(Image.fromarray(np.clip(latar,0,255).astype(np.uint8)).resize((M,M))).reshape(-1,3).astype(float)[ir]; col=np.where(g_[:,None],bg,col); nl=np.clip(n@L,0,1)[:,None]; T=np.abs(st[:,1:2]); col=np.where(g_[:,None],col,col*(1-.12*(T<.12))); I=col*(.30+.42*ao[:,None]+.62*nl*(1-.75*sh[:,None])); I+=np.where(g_[:,None]|(jn[idd][:,None]==1),0,col*np.array([.30,.34,.08])*(1-.6*sh[:,None])*.4*ao[:,None]); R=np.zeros((M*M,3)); R[ir]=I; return R.reshape(S,SS,S,SS,3).mean((1,3))
def tanah():
    h=fr(1.7,11)*2.2+fr(1.1,12)*.9+fr(.4,13)*.35; g=np.random.default_rng(5); yy,xx=np.mgrid[0:N,0:N]; c=np.array([150,112,74.])*(1+.10*fr(1.6,14)[...,None])+fr(1.2,15)[...,None]*[7,5,2]; st=np.zeros((N,N)); cs=np.zeros((N,N,3)); ms=np.zeros((N,N))
    for i in range(420): # kerikil kecil tertanam
        r=g.gamma(2.,1.1)+1.1; x,y=g.uniform(0,N,2); q=int(r*2)+3; X=(np.arange(int(x)-q,int(x)+q+1)); Y=np.arange(int(y)-q,int(y)+q+1); u=(X[None]-x)/r; v=(Y[:,None]-y)/(r*g.uniform(.65,1.)); d=u*u+v*v+.25*np.sin(np.arctan2(v,u)*3+i); k=np.clip(1-d,0,1); I=np.ix_(Y%N,X%N); z=np.sqrt(k)*r*.7; m=z>st[I]; st[I]=np.where(m,z,st[I]); t=g.uniform(110,186); cc=np.array([t,t*g.uniform(.90,.97),t*g.uniform(.78,.90)]); cs[I]=np.where(m[...,None]&(k[...,None]>0),cc,cs[I]); ms[I]=np.maximum(ms[I],(k>.04))
    H=h+st*1.0; a=np.where(ms[...,None]>0,cs,c)*relief(H,.34)[...,None]*sela(H,2.2,.16)[...,None]*sela(H,7,.04)[...,None]; return simpan('tanah',a*1.02)
def rumput():
    s=Tikar(21); g=s.g; bg=np.asarray(Image.open(OUT+'tanah.webp').convert('RGB')).astype(float)*.62; W=[((44,66,24),(98,128,48)),((52,78,26),(116,142,56)),((38,58,22),(84,112,42)),((66,88,32),(134,152,68)),((132,120,66),(178,162,98))]; dens=fr(1.7,31)
    for i in range(15500):
        x,y=g.random(2); d=dens[int((1-y)*N)%N,int(x*N)%N]; 
        if g.random()>.62+.30*d: continue
        a=g.uniform(0,6.283); L=g.uniform(.030,.075)*(1+.25*d); dr=g.random()<.10-.05*d; s.daun(V3(x,y,0),V3(np.cos(a)*.75,np.sin(a)*.75,g.uniform(.5,1.5)),L,g.uniform(.0030,.0058),W[4] if dr else W[g.choice(4,p=[.32,.30,.22,.16])],0,.45,g.uniform(.5,1.6),g.uniform(-1.4,1.4),5,lambda t:np.clip(1-t**2.3,0,1)*.9+.1)
    for i in range(26): # semanggi & gulma kecil
        x,y=g.random(2); 
        for k in range(g.integers(3,7)): a=g.uniform(0,6.28); s.daun(V3(x,y,.012),V3(np.cos(a),np.sin(a),.35),g.uniform(.018,.032),g.uniform(.012,.018),((58,92,34),(96,134,54)),0,.2,.7,0,5)
    return simpan('rumput',s.ubin(bg)*1.12)
def hutan():
    s=Tikar(22); g=s.g; bg=np.asarray(Image.open(OUT+'tanah.webp').convert('RGB')).astype(float)*[.50,.46,.44]; W=[((96,58,28),(142,92,46)),((122,78,38),(168,118,62)),((74,46,26),(112,74,40)),((148,104,54),(186,142,82)),((70,84,34),(108,122,50)),((60,40,26),(88,60,38))]
    for i in range(1500): x,y=g.random(2); a=g.uniform(0,6.283); L=g.uniform(.030,.058); s.daun(V3(x,y,g.uniform(.001,.022)),V3(np.cos(a),np.sin(a),g.uniform(-.12,.22)),L,L*g.uniform(.32,.5),W[g.choice(6,p=[.24,.22,.2,.12,.10,.12])],0,g.uniform(-.2,.5),g.uniform(-.5,.8),g.uniform(-.5,.5),6,normal=(g.uniform(-.3,.3),g.uniform(-.3,.3),1))
    for i in range(1500): x,y=g.random(2); a=g.uniform(0,6.283); s.daun(V3(x,y,.012),V3(np.cos(a),np.sin(a),g.uniform(-.1,.2)),g.uniform(.03,.055),.0016,((124,84,48),(160,112,66)),4,0,0,0,2,lambda t:np.ones_like(t))
    for i in range(34): x,y=g.random(2); a=g.uniform(0,6.283); L=g.uniform(.06,.16); d=V3(np.cos(a),np.sin(a),0)*L; s.batang([V3(x,y,.02),V3(x,y,.026)+d*.5+V3(g.uniform(-.01,.01),g.uniform(-.01,.01),0),V3(x,y,.02)+d],[.0034,.003,.0018],(104,80,58))
    return simpan('hutan',s.ubin(bg)*1.10)
def aspal():
    g=np.random.default_rng(7); M=1024; f=lambda x:x.reshape(N,2,N,2,-1).mean((1,3)); n=30000; P=g.random((n,2))*M; from scipy.spatial import cKDTree; t=cKDTree(P,boxsize=M); yy,xx=np.mgrid[0:M,0:M]; d,i=t.query(np.stack([xx.ravel(),yy.ravel()],1)%M,k=2); r=((d[:,1]-d[:,0])/(d[:,1]+d[:,0]+1e-6)).reshape(M,M); i=i[:,0].reshape(M,M); tone=g.normal(86,13,n); lt=g.random(n)<.045; tone[lt]=g.uniform(118,150,lt.sum()); dk=g.random(n)<.35; tone[dk]*=.80; hue=g.normal(0,.018,(n,3)); dalam=g.random(n)<.42; s=np.clip(r/.30,0,1); h=np.sqrt(s)*np.where(dalam[i],.35,1.)*2.0; c=np.where((s>.18)&~dalam[i],tone[i],tone[i]*.72)[...,None]*(1+hue[i])*[1.,.995,.985]; c=c*(.55+.45*s[...,None]); H=h+fr(1.6,41,M)*.5; a=c*relief(H,.50)[...,None]*sela(H,3,.10)[...,None]*(1+.055*fr(1.7,42,M)[...,None]); rt=np.abs(fr(1.55,43,M)); w=np.clip(1-rt/.018,0,1)*(G(fr(1.8,44,M),6)>.55); a*=(1-.55*G(w,.8))[...,None]; a=f(a)*1.36; lb=gf(a,(22,22,0),mode='wrap'); m=a.mean((0,1)); return simpan('aspal',m+(a-lb)*.52+(lb-m)*.45) # rata & halus: butir terasa, tanpa bercak besar
def kerikil():
    g=np.random.default_rng(8); M=1024; H=np.zeros((M,M)); base=np.asarray(Image.open(OUT+'tanah.webp').convert('RGB').resize((M,M))).astype(float)*.70; C=base.copy(); 
    for lap,(n,r0,r1) in enumerate(((5200,4,9),(2300,8,17),(420,15,27))):
        for i in range(n):
            r=g.uniform(r0,r1); x,y=g.uniform(0,M,2); q=int(r*1.35)+2; X=np.arange(int(x)-q,int(x)+q+1); Y=np.arange(int(y)-q,int(y)+q+1); a=g.uniform(0,3.14); u=(X[None]-x)*np.cos(a)+(Y[:,None]-y)*np.sin(a); v=-(X[None]-x)*np.sin(a)+(Y[:,None]-y)*np.cos(a); v=v/g.uniform(.6,.95); th=np.arctan2(v,u); rr=r*(1+.10*np.sin(th*3+i)+.07*np.sin(th*5+i*2.3)); d=np.hypot(u,v)/rr; k=np.clip(1-d**2.6,0,1); z=lap*3.0+g.uniform(0,3)+np.clip(k*1.7,0,1)*r*.55+(u*g.uniform(-.10,.10)+v*g.uniform(-.10,.10)); I=np.ix_(Y%M,X%M); m=(d<1)&(z>H[I]); t=g.uniform(104,172); cc=np.array([t,t*g.uniform(.94,.99),t*g.uniform(.84,.96)])*(1+.05*np.sin(u*.5+i))[...,None]; H[I]=np.where(m,z,H[I]); C[I]=np.where(m[...,None],cc,C[I])
    a=C*(.35+.65*relief(H,.42))[...,None]*sela(H,4,.055)[...,None]*sela(H,10,.03)[...,None]*(1+.05*fr(.6,51,M)[...,None]); return simpan('kerikil',a.reshape(N,2,N,2,3).mean((1,3))*1.12)
if __name__=='__main__':
    import sys
    for f in (tanah,rumput,hutan,aspal,kerikil):
        if len(sys.argv)<2 or f.__name__ in sys.argv: f(); print(f.__name__)
    ims=[Image.open(OUT+n+'.webp').convert('RGB') for n in ('tanah','rumput','hutan','aspal','kerikil')]; S=Image.new('RGB',(512*5,512)); [S.paste(x,(i*512,0)) for i,x in enumerate(ims)]; S.save('/tmp/tanah.jpg')
