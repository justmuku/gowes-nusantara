# Karakter pemain tambahan (wanita, bapak) + isi lemari utk semua: kemeja, jaket, celana panjang, sandal, rambut, kerudung.
# Keluar: public/char/{wanita,bapak}.{bin,json}, lemari pria di public/char/pria.{bin,json}, tekstur kepala_*, rambut_*, kemeja, batik, jaket.
import sys, glob, numpy as np, mh, wajah, aksesori as ak
from busana import *
from PIL import Image, ImageDraw
from scipy.spatial.transform import Rotation as Rt
OUT=os.environ.get('KR_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); D=mh.DATA
save=lambda im,n,q=86:Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(OUT+n+'.webp',quality=q,method=6)
rd=lambda p:np.asarray(Image.open(D+p).convert('RGB')).astype(np.float32); rs=lambda x,w,h:np.asarray(Image.fromarray(np.clip(x,0,255).astype(np.uint8)).resize((w,h),Image.LANCZOS)).astype(float)
R2={'asian':.72,'african':.14,'caucasian':.14}
SPEK=dict(
 pria=dict(t=dict(muscle=.62,weight=.45),rambut=['short01','short03','short04'],cap='short02'),
 wanita=dict(t=dict(sex='female',age={'young':1},race=R2,muscle=.52,weight=.42,height=.75,prop=1.),kulit=('young_lightskinned_female_diffuse.png','young_darkskinned_female_diffuse.png',.22),alis='eyebrow010',rambut=['ponytail01','bob01','long01'],cap='ponytail01'),
 bapak=dict(t=dict(sex='male',age={'old':.42,'young':.58},race={'asian':.62,'african':.26,'caucasian':.12},muscle=.5,weight=.70,height=.5),kulit=('old_lightskinned_male_diffuse.png','middleage_darkskinned_male_diffuse.png',.40),alis='eyebrow009',rambut=['short02','short01','short03'],cap='short02'))
T0=Tubuh(**SPEK['pria']['t']); LM0=[T0.J['foot.L'][0][1],T0.J['lowerleg01.L'][0][1],T0.J['upperleg01.L'][0][1],T0.J['upperarm01.L'][0][1],T0.J['neck01'][0][1],T0.J['head'][0][1]]
KUV=(.635,.14,.365,.68)
def crop(p,u0,v0,us,vs): p.T=(p.T-[u0,v0])/[us,vs]; return p
def genggaman(T):
    H=Tangan(T); r=.0168
    def bingkai(A,rol):
        A=A/np.linalg.norm(A)
        if rol is None: X=A; Y=-H.p-X*(-H.p@X); Y/=np.linalg.norm(Y); Z=np.cross(X,Y)
        else: Z=A; n=-H.p-Z*(-H.p@Z); n/=np.linalg.norm(n); s=np.cross(n,Z); Y=n*np.cos(rol)-s*np.sin(rol); X=np.cross(Y,Z)
        return np.stack([X,Y,Z],1)
    eks=lambda Q,C,F:{'q':[[round(float(v),5) for v in Q[i][j].as_quat()] for i in range(1,6) for j in range(3)],'f':F.T.round(6).tolist(),'c':C.round(6).tolist()}
    C0=H.mc-H.m*.010+H.p*(H.tp+r); F0=bingkai(H.k,None); th=np.radians(38); A1=H.m*np.cos(th)-H.k*np.sin(th); C1=H.K[2][0]*.65+H.K[5][0]*.35-H.m*.022+H.p*(H.tp*.92+r); F1=bingkai(A1,np.radians(34)); t0=dict(a=-2.7,z=-.03,w=1.5); t1=dict(a=-1.9,z=.03,w=1.2); G=[];REM=[]
    for C,A,F,tk,an in ((C0,H.k,F0,t0,{2:(.42,.42,.25),3:(.5,.5,.3)}),(C1,A1,F1,t1,{2:(.30,.42,.3),3:(.42,.5,.3)})):
        Q=H.genggam(C,A,r,tk=tk); G.append(eks(Q,C,F)); Q=dict(Q)
        for i,a in an.items(): K=H.K[i]; ax=np.cross(K[1]-K[0],H.p); ax/=np.linalg.norm(ax); ad=H.rapat(i,.8); Q[i]=[Rt.from_rotvec(ad.apply(ax)*a[0])*ad]+[Rt.from_rotvec(ax*q) for q in a[1:]]
        REM.append(eks(Q,C,F))
    lem={i:[Rt.from_rotvec(np.cross((H.K[i][1]-H.K[i][0])/np.linalg.norm(H.K[i][1]-H.K[i][0]),H.p)*q) for q in ((.05,.1,.1) if i==1 else (.22,.32,.2))] for i in range(1,6)}
    return dict(genggam=G,rem=REM,lemas=eks(lem,C0,F0))
def belah(b,p,arm): # pola jahit: depan, belakang, lengan kiri & kanan
    out=[]; c=p.P[p.I].mean(1); nz=p.N[p.I][:,:,2].mean(1); wa=wl(p,arm)[p.I].mean(1)>.5
    for m,f in ((~wa&(nz>=0),0),(~wa&(nz<0),1),(wa&(c[:,0]>0),2),(wa&(c[:,0]<0),3)):
        q=p.cp(); q.I=q.I[m]
        if len(q.I): q.rapikan(); out.append((q,f))
    return out
def sandal(b,T): # sandal jepit: alas dari jejak kaki + tali Y
    kk=b.badan.cp(); kk.potong(np.where(wl(kk,LEG)>.5,.028*b.k*8.3/8.3-(kk.P[:,1]-kk.P[:,1].min()),-1)); o=[]
    from scipy.spatial import ConvexHull
    for sd,s in (('.L',1),('.R',-1)):
        m=kk.P[:,0]*s>0; P=kk.P[m][:,[0,2]]; h=P[ConvexHull(P).vertices]; c=h.mean(0); th=np.linspace(0,2*np.pi,48,endpoint=False); d=h-c; an=np.arctan2(d[:,1],d[:,0]); i=np.argsort(an); r=np.interp(th,an[i],np.hypot(*d[i].T),period=2*np.pi); r=np.real(np.fft.ifft(np.fft.fft(r)*np.exp(-(np.fft.fftfreq(48)*48/7)**2)))+.0045; ol=c+np.c_[np.cos(th),np.sin(th)]*r[:,None]; y0=kk.P[:,1].min(); V=[];I=[]
        for y,g in ((y0-.021,.94),(y0-.017,1.),(y0-.006,1.),(y0-.001,.985)): V.append(np.c_[c[0]+(ol[:,0]-c[0])*g,np.full(48,y),c[1]+(ol[:,1]-c[1])*g])
        V=np.concatenate(V+[np.array([[c[0],y0-.021,c[1]],[c[0],y0-.001,c[1]]])])
        for q in range(3):
            for j in range(48): a,e=q*48+j,q*48+(j+1)%48; I+=[[a,a+48,e],[e,a+48,e+48]]
        for j in range(48): I+=[[192,j,(j+1)%48],[193,144+(j+1)%48,144+j]]
        P2,N2,I2=ak.halus(V,np.array(I),40); fl=(N2*(P2-np.array([c[0],y0-.01,c[1]]))).sum(1).mean()
        if fl<0: I2=I2[:,::-1]; N2=-N2
        W=np.zeros((len(P2),len(TULANG))); W[:,IX['foot'+sd]]=1; o.append((P2,N2,I2,W,0))
        # tali: dari sela jempol ke kedua sisi tengah kaki, menempel kulit
        K=b.badan.cp(); import trimesh; mm=(K.P[:,0]*s>0)&(K.P[:,1]<.13); F=K.I[mm[K.I].all(1)]; tm=trimesh.Trimesh(K.P,F,process=False); zt=P[:,1].max(); L=zt-P[:,1].min(); ax=c[0]; w=np.ptp(P[:,0])
        A=np.array([ax-s*w*.16,.09,zt-L*.17]); ends=[np.array([ax+s*w*.50,y0+.004,zt-L*.52]),np.array([ax-s*w*.46,y0+.004,zt-L*.50])]
        from trimesh.ray.ray_pyembree import RayMeshIntersector; rx=RayMeshIntersector(tm)
        for e in ends:
            t=np.linspace(0,1,14); q=A*(1-t[:,None])+e*t[:,None]; q[:,1]=.2; loc,ir,_=rx.intersects_location(q,np.tile([0,-1.,0],(14,1)),multiple_hits=False); y=np.full(14,np.nan); y[ir]=loc[:,1]; ok_=~np.isnan(y); y=np.where(ok_,y,y0+.01); q[:,1]=y+.0045; q[-1]=e; q[0,1]=min(q[0,1],q[1,1]); q=np.r_[[A*[1,0,1]+[0,y0,0]],q]; d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); up=np.array([0,1.,0]); sdv=np.cross(d,up); sdv/=np.maximum(np.linalg.norm(sdv,axis=1,keepdims=True),1e-6); nn=np.cross(sdv,d); w_=.0032+.0042*np.linspace(0,1,15)[:,None]; R=[q+sdv*w_+nn*0,q+nn*.0032,q-sdv*w_,q-nn*.0022]; V2=np.stack(R,1).reshape(-1,3); I3=[]
            for a in range(14):
                for j in range(4): x,y1=a*4+j,a*4+(j+1)%4; I3+=[[x,y1,x+4],[y1,y1+4,x+4]]
            P3,N3,I4=ak.halus(V2,np.array(I3),70); 
            if (N3*(P3-np.repeat(q,4,0).mean(0))).sum(1).mean()<0 and 0: I4=I4[:,::-1]
            W3=np.zeros((len(P3),len(TULANG))); W3[:,IX['foot'+sd]]=1; o.append((P3,N3,I4,W3,1))
    ps=[Part(P,N,np.c_[np.full(len(P),.25+.5*z),np.full(len(P),.5)],W,I) for P,N,I,W,z in o]; return gabung(*ps)
def buat(n):
    S=SPEK[n]; T=Tubuh(**S['t']); b=Busana(T); J=T.J; k=b.k; O={}; keras={}; LM=[J['foot.L'][0][1],J['lowerleg01.L'][0][1],J['upperleg01.L'][0][1],J['upperarm01.L'][0][1],J['neck01'][0][1],J['head'][0][1]]; dn=J['neck01'][0][1]-LM0[4]
    ke0=lambda y:np.interp(y,[0]+LM+[LM[-1]+.3],[0]+LM0+[LM0[-1]+.3]); dari0=lambda y:np.interp(y,[0]+LM0+[LM0[-1]+.3],[0]+LM+[LM[-1]+.3])
    badan=b.badan; ln=badan.cp(); ln.potong(np.where(wl(ln,ARM[1:])>.5,b.tl(ln.P)-.33,-1)); kaki=badan.cp(); kaki.potong(np.where(wl(kaki,LEG)>.5,np.minimum(b.hip[1]-.235-kaki.P[:,1],kaki.P[:,1]-.155),-1)); tangan=badan.cp(); tangan.potong(np.where(wl(tangan,ARM[1:])>.5,b.tl(tangan.P)-1.76,-1)); telapak=badan.cp(); telapak.potong(np.where(wl(telapak,LEG)>.5,.175-telapak.P[:,1],-1))
    kepala=badan.cp(); kepala.potong(np.where(wl(kepala,ARM[1:])>.2,-1,kepala.P[:,1]-1.415-dn)); r=np.hypot(kepala.P[:,0],(kepala.P[:,2]-.01)*1.1); kepala.potong(np.where(kepala.P[:,1]>1.52+dn,1,.128-r))
    su=b.prox('clothes','male_casualsuit06'); up=su.T[:,1]>.57; kaos=su.cp(); kaos.buang(~up); jeans=su.cp(); jeans.buang(up); celana=jeans.cp(); celana.potong(np.where(wl(celana,LEG)>.5,.86-b.tp(celana.P),1)); q=sm(.35,.86,b.tp(celana.P))*(wl(celana,LEG)>.5); celana.P+=celana.N*(.012*q)[:,None]; celana.tebal(.003,.02); kaos.P+=kaos.N*.0015; kaos.tebal(.0025,.012); panjang=jeans; panjang.tebal(.0025,.015)
    if n=='wanita': # kaos jatuh lurus sedikit di bagian bawah
        pass
    # kemeja & jaket
    s1=b.prox('clothes','male_casualsuit01'); u,v=s1.T[:,0],s1.T[:,1]; kemeja=s1.cp(); kemeja.buang((u>.355)&(u<.715)); kemeja.potong(np.where(wl(kemeja,ARM[1:])>.5,.92-b.tl(kemeja.P),1)); kemeja.P+=kemeja.N*.002; kemeja.tebal(.0025,.012); s5=b.prox('clothes','male_casualsuit05'); u,v=s5.T[:,0],s5.T[:,1]; jaket=s5.cp(); jaket.buang((v<.45)&(u<.605)); jaket.P+=jaket.N*.002; jaket.tebal(.003,.014)
    # jersey & bib: uv dihitung di ruang tubuh pria supaya teksturnya sama
    jh=b.ketat(.0065); jh.potong(np.where(wl(jh,ARM[1:])>.5,.62-b.tl(jh.P),1.)); y0=lambda P:ke0(P[:,1]); jh.potong(y0(jh.P)-(.935-.03*sm(.02,-.1,jh.P[:,2]))); jh.potong(1.545+.10*(-jh.P[:,2]+.02)-y0(jh.P)); jh.P+=jh.N*(.004*sm(1.02,.93,y0(jh.P)))[:,None]; bh=b.ketat(.0035); bh.potong(1.03-y0(bh.P)); bh.potong(np.where(wl(bh,LEG)>.5,.70-b.tp(bh.P),1)); o=[]
    for q,f in belah(b,jh,ARM[1:]):
        P=np.c_[q.P[:,0],y0(q.P),q.P[:,2]]
        if f<2: P[:,0]=np.clip(P[:,0],-.18,.18); q.T=np.c_[.25+(P[:,0]*(1 if f==0 else -1))/.46*.5*.98+(.0 if f==0 else .46)-.02,(P[:,1]-.88)/.70]
        else: s=1 if f==2 else -1; Q=np.c_[q.P[:,0]*s,q.P[:,1:]]; ax=(b.el-b.sh)/np.linalg.norm(b.el-b.sh); fw=np.array([0,0,1.])-ax*ax[2]; fw/=np.linalg.norm(fw); sd=np.cross(ax,fw); r=Q-b.sh; an=np.arctan2(r@fw,r@sd); q.T=np.c_[.94+(an/np.pi)*.042,(.02 if s>0 else .52)+np.clip((r@ax+.06)/.30,0,1)*.44]
        o.append(q)
    jersey=gabung(*o); o=[]
    for q,f in belah(b,bh,[]) if 0 else [(q,f) for q,f in belah(b,bh,ARM[1:])]: q.T=np.c_[.25+(q.P[:,0]*(1 if f==0 else -1))/.46*.5+(.5 if f else 0),(y0(q.P)-.60)/.46]; o.append(q)
    bib=gabung(*o); jersey.tebal(.002,.012); bib.tebal(.002,.012)
    sp=b.prox('clothes','shoes02'); so=(sp.T[:,0]>.78)&(sp.T[:,1]<.15); sepatu=sp.cp(); sepatu.buang(so); kk=sp.cp(); kk.buang(~so); kk.tebal(.002,.012); u0,u1=kk.T.min(0),kk.T.max(0); crop(kk,u0[0],u0[1],u1[0]-u0[0],u1[1]-u0[1])
    g=badan.cp(); w1=g.W[:,[IX[f'finger{i}-1.{s}'] for i in range(1,6) for s in 'LR']].sum(1); w2=g.W[:,[IX[f'finger{i}-{j}.{s}'] for i in range(1,6) for j in (2,3) for s in 'LR']].sum(1); g.potong(np.where(wl(g,['wrist']+JARI)>.35,.5-w2,-1)); g.potong(b.tl(g.P)-1.93); g.P+=g.N*.0014; g.tebal(.0012,.004); sarung=g
    kepw=lambda p:(p.W.__setitem__(slice(None),0),p.W.__setitem__((slice(None),IX['head']),1),p)[2]
    mata=kepw(b.prox('eyes','low-poly')); bulu=kepw(b.prox('eyelashes','eyelashes01')); K=ak.Kepala(kepala,len(TULANG),IX['head'],c=np.array([0,1.688,.045])+[0,J['head'][0][1]-LM0[5],J['head'][0][2]-T0.J['head'][0][2]]); helm,aero,tali,topi,kcm=K.helm(),K.helm(True),K.tali(),K.topi(),K.kacamata(); jm=ak.jam(ln,b.el,b.wr,IX['lowerarm02.L'],len(TULANG)); rb=kepw(b.prox('hair',S['cap'])); d=rb.P-K.c; th=np.arctan2(d[:,0],d[:,2]); ph=np.arcsin(np.clip(d[:,1]/np.linalg.norm(d,axis=1),-1,1)); jau=np.linalg.norm(d,axis=1); rb.potong(np.where(jau>.155,1.,.19+.08*np.cos(th)-.2*ak.sm(.4,1.,-np.cos(th))-ph)); rbt={h:kepw(b.prox('hair',h)) for h in S['rambut']}
    # rambut panjang/kuncir ikut leher & punggung di bagian bawah
    for h in list(rbt.values())+[rb]:
        w=sm(J['neck01'][0][1]+.06,J['neck01'][0][1]-.10,h.P[:,1])[:,None]; H=np.zeros_like(h.W); H[:,IX['spine01']]=1; h.W=h.W*(1-w*.8)+H*w*.8
    sdl=sandal(b,T); tutup=[kepala,ln,kaki,sepatu,kk]; ao([kaos,celana,ln,kaki,sepatu,kk],[kaos,celana]+tutup); ao([panjang],[kaos,panjang]+tutup); ao([kemeja,jaket],[kemeja,panjang]+tutup); ao([tangan],[tangan]); ao([telapak,sdl],[telapak,sdl],jarak=.05); ao([kepala],[kepala,jersey,rbt[S['rambut'][0]]]); ao([jersey,bib],[jersey,bib]+tutup); ao([sarung],[sarung])
    for h in rbt.values(): ao([h],[h,kepala],jarak=.06)
    ao([rb],[rb,kepala],jarak=.06); ao([helm],[helm,kepala],jarak=.05,ray=40); ao([aero],[aero,kepala],jarak=.05,ray=40); ao([topi],[topi,kepala],jarak=.06); kepala.A=.35+.65*kepala.A
    ex={}
    if n=='wanita':
        kl=kaos.cp(); kl.P=kl.P+kl.N*.008; h=lemas(kerudung(b,kl,.265,.10,1)); ao([h],[h,kepala,kaos],jarak=.12); kb=h.P[:,1]<J['neck01'][0][1]+.02; h.A[kb,0]=np.maximum(h.A[kb,0],.8); h.T=np.c_[h.P[:,0]*2.4+h.P[:,2]*1.4,h.P[:,1]*2.4]; O['kerudung']=h; k2=gabung(kaos.cp(),kemeja.cp(),jaket.cp()); k2.P=k2.P+k2.N*.006; h2=lemas(kerudung(b,k2,.265,.10,1)); ao([h2],[h2,kepala,kaos],jarak=.12); kb=h2.P[:,1]<J['neck01'][0][1]+.02; h2.A[kb,0]=np.maximum(h2.A[kb,0],.8); h2.T=np.c_[h2.P[:,0]*2.4+h2.P[:,2]*1.4,h2.P[:,1]*2.4]; O['kerudung2']=h2
    # uv ke tekstur bersama
    crop(kaos,0,.585,.94,1-.585); crop(celana,0,1-.86,.77,.43); crop(panjang,0,1-.86,.77,.43); kepala.T=(kepala.T-[KUV[0],KUV[1]])/[KUV[2],KUV[3]]
    rata=[172.,135.,111.]
    if n!='pria':
        a_,b_,t=S['kulit']; a=rd('skins/textures/'+a_); bb=rd('skins/textures/'+b_); m=a*(1-t)+bb*t; Z=2048; yy,xx=np.mgrid[0:Z,0:Z]/Z; sc=gf(np.clip((62-bb.mean(-1))/26,0,1),3)*(xx>.635)*(yy>.17)*(yy<.86); m=m*(1-.8*sc[...,None])+bb*.55*(.8*sc[...,None]); m=wajah.lukis_alis(m.copy(),badan,T.V,S['alis'],(32,24,20) if n=='wanita' else (34,29,26)); r_=m[int(.12*Z):int(.2*Z),int(.2*Z):int(.3*Z)].reshape(-1,3).mean(0); P0=np.array([float(x) for x in json.load(open(OUT+'pemain.json'))['rata']]); m=m*(P0/r_)**.85; rata=P0.round(1).tolist()
        if n=='wanita': pass
        kl=m[int(.18*Z):int(.86*Z),int(.635*Z):]; Image.fromarray(np.clip(kl,0,255).astype(np.uint8)).resize((768,1408),Image.LANCZOS).save(OUT+f'kepala_{n}.webp',quality=86,method=6)
    w=Tulis(); isi=dict(kemeja=kemeja,jaket=jaket,panjang=panjang,tangan=tangan,telapak=telapak,sandal=sdl,**{'rambut_'+h:p for h,p in rbt.items()},**O)
    if n!='pria': isi=dict(kepala=kepala,lengan=ln,kaki=kaki,kaos=kaos,celana=celana,jersey=jersey,bib=bib,sepatu=sepatu,kauskaki=kk,sarung=sarung,mata=mata,bulu=bulu,rbawah=rb,jam=jm,**isi)
    # ringankan: bagian padat disederhanakan sedikit
    def tulis():
        for q,p in isi.items(): w.tambah(q,p)
    if n=='pria': tulis()
    if n!='pria':
        # kerudung & penutup kepala terlalu padat: disederhanakan tanpa mengubah bentuk
        pd=[q for q in (isi.get('kerudung'),isi.get('kerudung2'),helm,aero,topi) if q is not None]; tg=[6500 if q in (isi.get('kerudung'),isi.get('kerudung2')) else 5200 for q in pd]; hs=sederhana([(q,np.c_[q.N,q.T*0 if q.A.shape[1]<2 else np.c_[q.A[:,1],q.A[:,1]]*2.],[.5,.5,.5,1,1],[t],.02 if q in (isi.get('kerudung'),isi.get('kerudung2')) else .05) for q,t in zip(pd,tg)])
        for q,I in zip(pd,hs): q.I=I[0]; q.rapikan()
        tulis()
        for q,p in dict(helm=helm,aero=aero,tali=tali,topi=topi,kacamata=kcm).items(): w.tambah(q,p,False)
        w.simpan(OUT+n,{'tulang':TULANG,'sendi':T.sendi(),**genggaman(T),'rata':rata})
    else: w.simpan(OUT+n,{})
import json, os
def alpha(h,size,col):
    p=[f for f in glob.glob(D+f'hair/{h}/*.png') if 'thumb' not in f and 'normal' not in f and 'ao' not in f][0]; im=Image.open(p).convert('RGBA').resize(size,Image.LANCZOS); q=np.asarray(im).astype(float).copy(); g=q[...,:3].mean(-1,keepdims=True); w=q[...,3:]>40; g=np.clip(g/g[w].mean(),.3,2.2); q[...,:3]=np.clip(g*col,0,255); q[...,:3]=np.where(q[...,3:]>8,q[...,:3],q[...,:3][w[...,0]].mean(0)); Image.fromarray(q.astype(np.uint8)).save(OUT+f'rambut_{h}.webp',quality=78,method=6,exact=True)
def tekstur():
    for h in sorted({h for s in SPEK.values() for h in s['rambut']}): alpha(h,(768,768),(150,150,150))
    def lipat(nm): d=nm/127.5-1; s=nm.shape[0]/1024; e=np.gradient(d[...,0],axis=1)-np.gradient(d[...,1],axis=0); return np.clip(gf(e,2.2*s)*s*7+gf(d[...,1],1.5*s)*.22,-.4,.4)
    def netral(p,tn,sig=60): q=rd(p); L=q@np.array([.3,.5,.2]); s=q.shape[0]/1024; bg=gf(L,sig*s); return np.clip(tn*(L/np.maximum(bg,12))**.9,20,255)
    N=1024; f1='clothes/male_casualsuit01/male_casualsuit01_'; n1=rd(f1+'normal.png'); L=netral(f1+'diffuse.png',205); L=rs(L,N,N)*(1+.26*rs((lipat(n1)+.5)*255,N,N)/255*1-.13); save(rs(n1,N,N),'kemeja_n',84); yy,xx=np.mgrid[0:N,0:N]
    # flanel kotak: topeng aksen & putih dari anyaman benang
    g=lambda t,a,b:((t%64>=a)&(t%64<b))*1.; ka=np.clip(.5*g(xx,6,30)+.5*g(yy,6,30),0,1); wt=np.clip(g(xx,44,47)+g(yy,44,47),0,1)*.75; tw=((xx+yy)%4<2)*.12; save(np.stack([L*(1-tw*.5),np.clip(ka*(.86+tw),0,1)*255,wt*200],-1),'flanel',74)
    # batik: kawung + isen titik, digambar sendiri
    S=128; im=Image.new('L',(S*4,S*4),0); d=ImageDraw.Draw(im); w2=Image.new('L',(S*4,S*4),0); e=ImageDraw.Draw(w2)
    for cx in range(-1,6):
        for cy in range(-1,6):
            for ox in (0,.5):
                X,Y=(cx+ox)*S,(cy+ox)*S
                for a in range(4):
                    an=a*np.pi/2+np.pi/4; ux,uy=np.cos(an),np.sin(an); t=np.linspace(0,2*np.pi,40); P=lambda r1,r2:[(X+ux*S*.24+np.cos(q)*r1*ux-np.sin(q)*r2*uy,Y+uy*S*.24+np.cos(q)*r1*uy+np.sin(q)*r2*ux) for q in t]; d.polygon(P(S*.20,S*.125),fill=255); e.line(P(S*.20,S*.125),fill=235,width=4); d.polygon(P(S*.10,S*.045),fill=60); [e.ellipse([X+ux*S*r-3,Y+uy*S*r-3,X+ux*S*r+3,Y+uy*S*r+3],fill=235) for r in (.17,.24,.31)]
                for q in range(8): an=q*np.pi/4; e.ellipse([X+np.cos(an)*S*.07-2.6,Y+np.sin(an)*S*.07-2.6,X+np.cos(an)*S*.07+2.6,Y+np.sin(an)*S*.07+2.6],fill=220)
                e.ellipse([X-5,Y-5,X+5,Y+5],fill=235)
    A=np.asarray(im.resize((256,256),Image.LANCZOS)).astype(float); B=np.asarray(w2.resize((256,256),Image.LANCZOS)).astype(float); A=np.tile(A,(4,4)); B=np.tile(B,(4,4)); save(np.stack([rs(L,768,768),rs(A,768,768)*.95,rs(B,768,768)*.9],-1),'batik',62); save(np.stack([L,L*0,L*0],-1),'kemeja',84)
    f5='clothes/male_casualsuit05/male_casualsuit05_'; n5=rd(f5+'normal.png'); L=rs(netral(f5+'diffuse.png',198),N,N)*(1+.5*(rs((lipat(n5)+.5)*255,N,N)/255-.5)); save(np.stack([L,L*0,L*0],-1),'jaket',84); save(rs(n5,N,N),'jaket_n',84)
    save(np.stack([np.r_[np.full((32,64),235.)],np.r_[np.c_[np.zeros((32,32)),np.full((32,32),255.)]],np.zeros((32,64))],-1),'sandal',90)
if __name__=='__main__':
    a=sys.argv[1:] or ['tekstur',*SPEK]
    for n in a: tekstur() if n=='tekstur' else buat(n)
