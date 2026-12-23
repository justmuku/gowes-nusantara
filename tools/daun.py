# Dedaunan: tiap sel atlas dirender dari model 3D daun (embree: matahari, bayangan sela, tembus cahaya) -> public/tex/daun.png
# Susunan 4x2 @512: 0 rimbun, 1 bugenvil, 2 pelepah kelapa, 3 daun pisang / 4 pinus, 5 bambu, 6 rumput, 7 padi. Pangkal di kiri (0-5) atau bawah (6,7).
import numpy as np, trimesh, os
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/tex/'); C=512; SS=2
def R(ax,a): ax=np.array(ax,float); ax/=np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
class Sel:
    def __init__(s,seed): s.V=[];s.F=[];s.ST=[];s.K=[];s.n=0;s.g=np.random.default_rng(seed)
    def add(s,V,F,ST,warna,jenis): # warna: (pangkal, ujung) ; jenis 0 daun, 1 batang, 2 kelopak, 3 pisang, 4 bulir
        s.V.append(V);s.F.append(np.array(F)+s.n);s.ST.append(ST);s.K+=[(warna[0],warna[1],jenis)]*len(F);s.n+=len(V)
    def daun(s,p,arah,L,W,warna,jenis=0,lipat=.35,lengkung=.25,puntir=0.,n=7,prof=None,normal=(0,0,1)): # bilah: dari p sepanjang arah
        g=s.g; t=np.linspace(0,1,n); w=W*(np.sin(np.pi*np.clip(t,0,1)**.75)**.8 if prof is None else prof(t))+1e-4; x=np.array(arah,float); x/=np.linalg.norm(x); z=np.array(normal,float); z-=x*(z@x); z/=np.linalg.norm(z); y=np.cross(z,x); z=R(x,puntir)@z; y=R(x,puntir)@y; V=[];ST=[]
        c=np.array(p,float); d=x.copy(); P=[c.copy()]
        for i in range(1,n): d=R(y,lengkung/(n-1))@d; c=c+d*L/(n-1); P.append(c.copy())
        for i in range(n):
            for k in (-1,0,1): V.append(P[i]+y*k*w[i]*.5+z*(abs(k)*w[i]*lipat*.5)); ST.append((t[i],k))
        F=[]
        for i in range(n-1):
            for k in (0,1): a=i*3+k; F+=[[a,a+3,a+1],[a+1,a+3,a+4]]
        s.add(np.array(V),F,np.array(ST,float),warna,jenis)
    def batang(s,P,r,warna): 
        P=np.array(P,float); n=len(P); r=np.full(n,r) if np.isscalar(r) else np.array(r); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); V=[];F=[];m=5
        for i in range(n): u=np.cross(T[i],[.13,.2,.97]); u/=np.linalg.norm(u); v=np.cross(T[i],u); V+= [P[i]+r[i]*(np.cos(a)*u+np.sin(a)*v) for a in np.arange(m)/m*6.2832]
        for i in range(n-1):
            for j in range(m): a=i*m+j;b=i*m+(j+1)%m; F+=[[a,b,b+m],[a,b+m,a+m]]
        s.add(np.array(V),F,np.zeros((len(V),2)),(warna,warna),1)
    def render(s):
        V=np.concatenate(s.V);F=np.concatenate(s.F);ST=np.concatenate(s.ST); m=trimesh.Trimesh(V,F,process=False); ix=RayMeshIntersector(m); N=C*SS; c0=np.array([k[0] for k in s.K],float); c1=np.array([k[1] for k in s.K],float); jn=np.array([k[2] for k in s.K]); fn=m.face_normals; vn=np.zeros_like(V); 
        for k in range(3): np.add.at(vn,F[:,k],fn*m.area_faces[:,None])
        vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9); yy,xx=np.mgrid[0:N,0:N]; o=np.stack([(xx.ravel()+.5)/N,1-(yy.ravel()+.5)/N,np.full(N*N,5.)],1); loc,ir,it=ix.intersects_location(o,np.tile([0,0,-1.],(len(o),1)),multiple_hits=False)
        b=trimesh.triangles.points_to_barycentric(V[F[it]],loc); st=(ST[F[it]]*b[...,None]).sum(1); n=(vn[F[it]]*b[...,None]).sum(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); n*=np.sign(n[:,2:3]+1e-6); L=np.array([-.38,.72,.58]); L/=np.linalg.norm(L); eps=1e-4; p=loc+n*eps*4
        sh=np.zeros(len(p)); sh[ix.intersects_any(p,np.tile(L,(len(p),1)))]=1
        ao=np.zeros(len(p)); g=np.random.default_rng(1); Q=14
        for q in range(Q): u=g.random(len(p)); ph=g.random(len(p))*6.2832; r=np.sqrt(u); d=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u)],1); t=np.cross(n,np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]])); t/=np.linalg.norm(t,axis=1,keepdims=True); bt=np.cross(n,t); D=t*d[:,:1]+bt*d[:,1:2]+n*d[:,2:3]; ao+=~ix.intersects_any(p,D)
        ao/=Q; S,T=st[:,0:1],np.abs(st[:,1:2]); col=c0[it]*(1-S)+c1[it]*S; j=jn[it][:,None]; ser=st[:,0:1]*1.; 
        vein=np.where(j==0,.5+.5*np.sin((S*26-T*4.2)*2*np.pi*.5),0.); col=np.where(j==0,col*(1-.10*vein)*(1-.10*(T>.92)),col); rib=np.exp(-(T/.085)**2); col=np.where(j==0,col*(1-rib*.42)+np.array([168,182,96.])*rib*.42,col); col=np.where(j==2,col*(1-.16*(.5+.5*np.sin(T*16+S*9)))+rib*18,col)
        pv=.5+.5*np.sin((S*46-T*2.6)*2*np.pi*.5); col=np.where(j==3,col*(1-.13*pv)*(1-.12*(T>.94)),col); rp=np.exp(-(T/.05)**2); col=np.where(j==3,col*(1-rp)+np.array([196,204,128.])*rp,col)
        nl=np.clip(n@L,0,1)[:,None]; back=np.clip(-(fn[it]*np.sign(fn[it][:,2:3]))@L*0+.35,0,1); dif=.50+.34*ao[:,None]**1.1+.62*nl*(1-.72*sh[:,None])*.75; I=col*dif*(.58+.42*ao[:,None])*1.18; thin=np.isin(j,(0,2,3)); I=I+np.where(thin,col*np.array([.34,.40,.10])*(1-sh[:,None]*.55)*.42*ao[:,None],0); hl=np.clip(n@((L+[0,0,1])/np.linalg.norm(L+[0,0,1])),0,1)[:,None]**24; I+=np.where(j==2,0,26)*hl*(1-sh[:,None])
        A=np.zeros((N*N,3)); M=np.zeros(N*N); A[ir]=I; M[ir]=1; A=A.reshape(N,N,3); M=M.reshape(N,N); f=lambda x:x.reshape(C,SS,C,SS,-1).mean((1,3)); w=f(M[...,None]); rgb=f(A*M[...,None])/np.maximum(w,1e-6); i=edt(w[...,0]<.25,return_distances=False,return_indices=True); rgb=rgb[i[0],i[1]]; return np.concatenate([np.clip(rgb,0,255),w*255],-1)
def V3(*a): return np.array(a,float)
def rimbun():
    s=Sel(1); g=s.g; H=[((44,74,24),(70,106,36)),((52,86,28),(84,122,42)),((38,64,24),(58,94,34)),((74,104,38),(112,140,56)),((60,92,34),(96,128,50))]
    for k in range(9): a=k/9*6.28+g.uniform(-.2,.2); e=V3(.5+.40*np.cos(a),.5+.42*np.sin(a),g.uniform(-.1,.05)); s.batang([V3(.5,.5,-.16),V3(.5+.2*np.cos(a+.15),.5+.21*np.sin(a+.15),-.12),e],[.008,.006,.003],(84,68,46))
    for i in range(360):
        r=np.sqrt(g.uniform(.0,1.))*.405; a=g.uniform(0,6.283); p=V3(.5+r*np.cos(a)*.98,.5+r*np.sin(a)*1.02,g.uniform(-.15,.12)-r*.18); d=V3(np.cos(a+g.uniform(-.7,.7)),np.sin(a+g.uniform(-.7,.7))-.25,g.uniform(-.35,.35)); L=g.uniform(.085,.13); s.daun(p,d,L,L*g.uniform(.34,.44),H[g.integers(5)],0,g.uniform(.2,.5),g.uniform(.2,.9),g.uniform(-.7,.7),normal=(g.uniform(-.5,.5),g.uniform(-.1,.7),1))
    return s.render()
def bugenvil():
    s=Sel(2); g=s.g; H=[((46,78,26),(72,108,40)),((58,90,32),(90,124,48))]; B=[((196,32,106),(224,70,140)),((180,26,98),(214,54,128)),((214,60,132),(236,110,164))]
    for i in range(190): r=np.sqrt(g.uniform(0,1))*.41; a=g.uniform(0,6.283); L=g.uniform(.07,.11); s.daun(V3(.5+r*np.cos(a),.5+r*np.sin(a),g.uniform(-.2,-.02)),V3(np.cos(a+g.uniform(-1,1)),np.sin(a+g.uniform(-1,1)),g.uniform(-.3,.3)),L,L*.55,H[g.integers(2)],0,.35,g.uniform(.1,.7),g.uniform(-.7,.7),normal=(g.uniform(-.4,.4),g.uniform(-.1,.6),1))
    for i in range(330):
        r=np.sqrt(g.uniform(0,1))*.42; a=g.uniform(0,6.283); p=V3(.5+r*np.cos(a),.5+r*np.sin(a),g.uniform(-.03,.14)-r*.12); c=B[g.integers(3)]; a0=g.uniform(0,6.28); up=V3(g.uniform(-.6,.6),g.uniform(-.2,.7),1.)
        for k in range(3): b=a0+k*2.094; L=g.uniform(.036,.048); s.daun(p,V3(np.cos(b),np.sin(b),.55),L,L*.82,c,2,.30,-.5,0,6,normal=up)
        s.daun(p+V3(0,0,.012),V3(.3,.4,1.),.014,.008,((240,236,214),(250,248,236)),4,n=3)
    return s.render()
def kelapa():
    s=Sel(3); g=s.g; s.batang([V3(0,.5,0),V3(.3,.505,.02),V3(.7,.5,.0),V3(.95,.495,-.04)],[.012,.010,.006,.002],(142,136,74)) # anak daun memendek ke ujung supaya pelepahnya meruncing
    for i in range(70):
        t=.03+.91*i/69; 
        for q in (1,-1):
            L=(.46*np.sin(np.pi*min(1,(.16+t*.86)))**.7+.03)*g.uniform(.9,1.03); a=(1.12-.72*t)+g.uniform(-.05,.05); c=[((58,86,26),(104,128,44)),((70,98,32),(126,144,56)),((48,74,24),(88,112,40)),((96,112,42),(158,152,74))][g.choice(4,p=[.34,.3,.26,.10])]; L=min(L,.485/max(np.sin(a),.3),(.80+.185*t*t-t+.012)/np.cos(a)*g.uniform(.88,1.06)); s.daun(V3(t,.5+q*.006,.02),V3(np.cos(a),q*np.sin(a),g.uniform(.02,.22)),L,g.uniform(.0155,.0225),c,0,.55,g.uniform(.25,.75),g.uniform(-.5,.5)*q,8,lambda u:np.clip(np.sin(np.pi*np.clip(.10+u*.90,0,1))**.6,0,1))
    return s.render()
def pisang():
    s=Sel(4); g=s.g; prof=lambda t:.47*np.clip(np.sin(np.pi*np.clip(.05+t*.93,0,1))**.42,0,1); s.batang([V3(0,.5,.012),V3(.5,.5,.02),V3(.97,.5,.0)],[.013,.009,.003],(188,196,118)); sob=np.sort(np.r_[0,g.uniform(.06,.97,15),1.])
    for q in (1,-1):
        for a,b in zip(sob[:-1],sob[1:]):
            n=max(3,int((b-a)*26)); t=np.linspace(a,b,n); gp=g.uniform(.001,.010); dz=g.uniform(-.05,.07); sl=.10; V=[];ST=[];F=[]; k=7
            for i,x in enumerate(t):
                w=prof(x)
                for j in range(k): u=j/(k-1); e=(x-(a+b)/2)*(-2*gp/(b-a))*u; V.append((x+sl*u*(1-x)*.7+e,.5+q*(w*u+.004),.02+.10*np.sin(u*2.2)+dz*u*u+.010*np.sin(x*40+u*3))); ST.append((x,u))
            for i in range(n-1):
                for j in range(k-1): c=i*k+j; F+=[[c,c+k,c+1],[c+1,c+k,c+k+1]]
            V=np.array(V); V[:,0]=np.clip(V[:,0],0,.998); br=g.random()<.16; s.add(V,F,np.array(ST,float),((92,134,44),(120,156,58)) if not br else ((116,140,52),(168,150,78)),3)
    return s.render()
def pinus():
    s=Sel(5); g=s.g; s.batang([V3(0,.5,0),V3(.5,.51,.02),V3(.92,.5,.0)],[.013,.009,.004],(92,66,44)); br=[(V3(0,.5,0),V3(.93,.5,.0),1.)]
    for i in range(13): t=.10+i*.062; q=1 if i%2 else -1; L=.36*(1-t*.62); a=.95-.25*t; e=V3(t+L*np.cos(a),.5+q*L*np.sin(a),g.uniform(-.08,.08)); s.batang([V3(t,.5,0),e],[.006,.002],(98,72,48)); br.append((V3(t,.5,0),e,.8))
    for p,e,k in br:
        n=int(np.linalg.norm(e-p)*560*k); d=(e-p)/np.linalg.norm(e-p)
        for i in range(n): u=g.uniform(.12,1.02); o=R(d,g.uniform(0,6.28))@np.cross(d,[.1,.2,1.]); v=d*g.uniform(.55,1.)+o*g.uniform(.5,.95); s.daun(p+(e-p)*u,v,g.uniform(.055,.095),.0042,[((26,54,30),(54,86,46)),((34,64,34),(70,102,54)),((22,46,28),(44,74,42))][g.integers(3)],4,.0,g.uniform(-.2,.4),0,3,lambda t:1-.6*t)
    return s.render()
def bambu():
    s=Sel(6); g=s.g
    for i in range(15):
        a=g.uniform(-.8,.8); p=V3(.02,.5+a*.10,g.uniform(-.1,.1)); e=V3(g.uniform(.45,.92),.5+a*.46,g.uniform(-.12,.12)); m=(p+e)/2+V3(0,.05,.0); s.batang([p,m,e],[.004,.003,.0015],(128,132,66))
        for k in range(17): t=g.uniform(.2,1.02); q=p*(1-t)**2+m*2*t*(1-t)+e*t*t; b=g.uniform(-1.9,.6); L=g.uniform(.12,.19); s.daun(q,V3(np.cos(b)*.8+.35,np.sin(b)-.35,g.uniform(-.4,.4)),L,L*.15,[((84,112,38),(128,150,60)),((98,126,46),(148,164,74)),((70,98,34),(108,132,52)),((140,142,66),(182,168,92))][g.choice(4,p=[.34,.32,.26,.08])],0,.3,g.uniform(.2,.8),g.uniform(-.8,.8),7,normal=(g.uniform(-.4,.4),g.uniform(0,.6),1))
    return s.render()
def rumput():
    s=Sel(7); g=s.g
    for i in range(120): x=.5+g.normal()*.17; x=np.clip(x,.08,.92); L=g.uniform(.38,.93)*(1-abs(x-.5)*.9); ln=(x-.5)*1.1+g.normal()*.20; dry=g.random()<.15; c=((150,136,78),(186,168,104)) if dry else [((52,78,28),(104,130,52)),((62,90,30),(122,146,60)),((44,68,26),(88,114,46))][g.integers(3)]; s.daun(V3(x,.0,g.uniform(-.12,.12)),V3(ln*.55,1,g.uniform(-.2,.2)),L,g.uniform(.010,.019),c,0,.5,g.uniform(-.5,.5) if abs(ln)<.1 else 0.,g.uniform(-1.2,1.2),9,lambda t:np.clip(1-t**2.2,0,1)*.85+.15*(t<.95),normal=(np.sign(ln)*.9 if abs(ln)>.05 else 0,.0,1))
    return s.render()
def padi():
    s=Sel(8); g=s.g
    for i in range(105): x=np.clip(.5+g.normal()*.19,.06,.94); L=g.uniform(.45,.82); ln=(x-.5)*.8+g.normal()*.13; s.daun(V3(x,0,g.uniform(-.14,.10)),V3(ln*.6,1,g.uniform(-.15,.15)),L,g.uniform(.011,.018),[((96,120,38),(158,166,66)),((82,108,34),(140,152,58)),((120,132,48),(184,176,84))][g.integers(3)],0,.5,g.uniform(-.3,.3),g.uniform(-1.,1.),8,lambda t:np.clip(1-t**2.4,0,1)*.9+.1)
    for i in range(24):
        x=np.clip(.5+g.normal()*.21,.08,.92); h=g.uniform(.62,.82); q=g.choice([-1,1]); K=[V3(x,.1,.05),V3(x+q*.01,h,.08),V3(x+q*.05,h+.10,.10),V3(x+q*.115,h+.06,.12),V3(x+q*.145,h-.06,.13)]; K=[np.clip(k,[.02,0,-1],[.98,.985,1]) for k in K]; s.batang(K,[.004,.003,.003,.002,.002],(168,162,72))
        for j in range(46): t=g.uniform(.0,1.); a=2+t*1.98; i0=min(int(a),3); f=a-i0; p=K[i0]*(1-f)+K[i0+1]*f; s.daun(p+V3(*(g.uniform(-1,1,3)*[.013,.010,.012])),V3(q*.35+g.uniform(-.3,.3),-.8,g.uniform(-.3,.3)),.021,.0095,[((196,158,64),(222,190,96)),((180,142,54),(208,174,82)),((206,176,88),(230,204,120))][g.integers(3)],4,.6,.2,g.uniform(-1,1),4)
    return s.render()
if __name__=='__main__':
    A=np.zeros((2*C,4*C,4)); 
    for k,f in enumerate((rimbun,bugenvil,kelapa,pisang,pinus,bambu,rumput,padi)): A[(k//4)*C:(k//4+1)*C,(k%4)*C:(k%4+1)*C]=f(); print(f.__name__,'ok')
    a=A.copy(); 
    for k in range(8): y,x=(k//4)*C,(k%4)*C; a[y:y+2 if k<6 else y+1,x:x+C,3]=0; a[y+C-1:y+C,x:x+C,3]*=(k>=6); a[y:y+C,x+C-1:x+C,3]=0
    im=Image.fromarray(a.astype(np.uint8)); im.save(OUT+'daun.webp',quality=88,method=6,exact=True); b=Image.new('RGB',im.size,(120,150,180)); b.paste(im,(0,0),im); b.resize((1600,800)).save('/tmp/daun.jpg')
