# Angkot, pickup, truk bak kayu, bus, bajaj
from mobil import *
from motor import sein, lampu
def kunci(rows): return [tuple(r) for r in rows]
def interior(s,z0,z1,w,y0,col=0x3a3c40): s.c('white',col,.9).kotak((0,y0-.02,(z0+z1)/2),(w*2-.06,.04,z1-z0),.004)
def kena(s,o,d): # sinar dari luar: titik permukaan pertama yang terkena + arah tegak lurusnya
    o,d=A(*o),A(*d)/np.linalg.norm(d); b=(1e9,None)
    for e in s.L:
        T=e[0].P[e[0].I]; a,u,v=T[:,0],T[:,1]-T[:,0],T[:,2]-T[:,0]; h=np.cross(d,v); k=(u*h).sum(1); k=np.where(np.abs(k)<1e-14,1e-14,k); w=o-a; p=(w*h).sum(1)/k; g=np.cross(w,u); q=(g@d)/k; t=(v*g).sum(1)/k; m=(p>=0)&(q>=0)&(p+q<=1)&(t>1e-4)
        if m.any():
            j=np.where(m)[0][t[m].argmin()]
            if t[j]<b[0]: n=np.cross(u[j],v[j]); n/=np.linalg.norm(n)+1e-15; b=(t[j],n if n@d<0 else -n)
    return None if b[1] is None else (o+d*b[0],b[1])
def basis(n): x=np.cross((0,1.,0),n); x/=np.linalg.norm(x); return np.stack([x,np.cross(n,x),n],1)
def lampu_muka(s,x,y,r,dalam=.028,n=3.2,emis=2.,col=0xf4f5ee,bingkai=0x17181a): # lampu depan yang duduk tepat di muka bodi, mengikuti lengkungnya
    H=[kena(s,(x+u*r[0],y+v*r[1],9.),(0,0,-1.)) for u in (-.95,-.5,0,.5,.95) for v in (-.95,-.5,0,.5,.95)]; P=np.array([h[0] for h in H if h]); M=np.c_[np.ones(len(P)),P[:,0]-x,P[:,1]-y]; a,b,c=np.linalg.lstsq(M,P[:,2],rcond=None)[0]; N=A(-b,-c,1.); N/=np.linalg.norm(N); R=basis(N); C=A(x,y,a); C=C+N*max(((P-C)@N).max(),0)
    th=np.arange(28)/28*2*np.pi; X=np.sign(np.cos(th))*np.abs(np.cos(th))**(2/n)*r[0]; Y=np.sign(np.sin(th))*np.abs(np.sin(th))**(2/n)*r[1]; K=[np.stack([X*k,Y*k,np.full(28,z)],1)@R.T+C for k,z in ((1.10,-.07),(1.13,.012),(1.10,.021),(1.0,.021),(.98,.012))]; s.c('white',bingkai,.35,.25).add(np.concatenate(K),grid(28,5,True),35,keluar=C-N*.2)
    D=Rupa(); lampu(D,(0,0,0),r,dalam,tx.LAMPU,emis,col,n=n); p,st,*e=D.L[-1]; p=p.cp(); p.P=p.P@R.T+C+N*.014; p.N=p.N@R.T; s.L.append([p,st,*e])
def sein_muka(s,o,d,sz=(.085,.14,.05)): p,n=kena(s,o,d); n=A(n[0],n[1]*.3,n[2]); n/=np.linalg.norm(n); s.c('white',0xe88a18,.15,2.4).kotak(p+n*(.016-sz[2]/2),sz,.014,R=basis(n))
def gandar(s,z,r,x,xs,ys,L=.5,dif=True): # poros, gardan, dan per daun yang menggantung di sasis
    s.c('white',0x26282c,.6,.4).cyl((-x,r,z),(x,r,z),r*.13,seg=10); (s.bola((0,r,z),(r*.40,r*.36,r*.42),12,8) if dif else 0); s.cermin(lambda q:s.pipa([(q*xs,ys,z-L),(q*xs,(ys+r+r*.17)/2-.01,z-L*.5),(q*xs,r+r*.17,z),(q*xs,(ys+r+r*.17)/2-.01,z+L*.5),(q*xs,ys,z+L)],.022,8,18,gepeng=1.8))
def angkot():
    s=Rupa(); r=.285; W=.785
    K=kunci([(-1.93,.44,.60,.68,1.02,.67,1.12),(-1.92,.38,.68,.74,1.05,.73,1.50),(-1.89,.33,.725,.768,1.07,.755,1.76),(-1.82,.30,.74,.780,1.08,.768,1.855),(-1.6,.285,.745,.785,1.085,.772,1.895),(-.6,.28,.745,.785,1.085,.772,1.915),(.55,.28,.745,.785,1.08,.772,1.90),(.92,.28,.745,.785,1.07,.770,1.845),(1.16,.28,.745,.785,1.06,.768,1.62),(1.42,.28,.742,.782,1.04,.764,1.24),(1.52,.285,.738,.778,1.02,.758,1.10),(1.66,.30,.725,.765,.98,.745,1.03),(1.80,.33,.695,.735,.92,.71,.96),(1.88,.37,.62,.66,.86,.63,.89),(1.905,.42,.50,.54,.80,.50,.83)])
    b=Bodi(s,K,.13,.075,.030); sd=lambda P:np.abs(P[:,0])-.55; ax=(1.10,-1.18); Rl=r*1.20
    for z in ax: b.lubang(lambda P,z=z:np.minimum(Rl-np.hypot(P[:,1]-r,P[:,2]-z),np.abs(P[:,0])-.42))
    # pintu samping kiri terbuka: lubang + tepi
    pt=poli([(-.42,.40),(.44,.40),(.44,1.74),(-.42,1.74)],.06); b.lubang(lambda P:np.minimum(pt(P[:,2],P[:,1]),P[:,0]-.5)); 
    for n,pts in enumerate([[(1.27,1.12),(.62,1.12),(.62,1.66),(.86,1.66),(1.05,1.48)],[(.50,1.12),(-.42,1.12),(-.42,1.67),(.50,1.67)],[(-.52,1.12),(-1.78,1.12),(-1.72,1.66),(-.52,1.66)]]):
        g=poli(pts,.045); b.jendela(lambda P,g=g,n=n:np.minimum(np.minimum(g(P[:,2],P[:,1]),sd(P)),-P[:,0]+.4 if n==1 else 9))
    g=poli([(-.63,1.12),(.63,1.12),(.585,1.70),(-.585,1.70)],.06); b.jendela(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-.75),.02); g=poli([(-.58,1.16),(.58,1.16),(.54,1.68),(-.54,1.68)],.06); b.jendela(lambda P:np.minimum(g(P[:,0],P[:,1]),-1.80-P[:,2]),.018)
    # lis putih khas + garis pintu
    b.potong(lambda P:np.minimum(.060-np.abs(P[:,1]-.90),np.minimum(1.70-P[:,2],sd(P))),('white',0xf0efe8,.3,.02,0))
    for zc,c in ((.58,0),(1.30,.10)): b.garis(lambda P,zc=zc,c=c:P[:,2]-zc+c*sm(.8,.4,P[:,1])*2.2,lambda P:np.minimum(np.minimum(P[:,1]-.33,1.72-P[:,1]),sd(P)))
    b.garis(lambda P:P[:,2]+.50,lambda P:np.minimum(np.minimum(P[:,1]-.33,1.74-P[:,1]),-P[:,0]-.4)); b.garis(lambda P:P[:,1]-.32,lambda P:np.minimum(np.minimum(1.28-P[:,2],P[:,2]+.5),sd(P))); g=poli([(-.62,.50),(.62,.50),(.60,1.74),(-.60,1.74)],.06); b.garis(lambda P:g(P[:,0],P[:,1]),lambda P:-1.78-P[:,2])
    # muka: gril, lampu kotak bulat, bemper
    g=poli([(-.66,.66),(.66,.66),(.66,.86),(-.66,.86)],.03); b.potong(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-1.6),HIT); s.c('detail',0xffffff,.5); s.bidang((-.40,.69,1.906),(.40,.69,1.906),(.40,.83,1.900),(-.40,.83,1.900),uv=tx.KISI)
    for q in (1,-1): lampu_muka(s,q*.510,.760,(.105,.074),n=4.); s.c('white',0xe88a18,.15,2.4).kotak((q*.690,.755,1.790),(.045,.13,.10),.012,R=ry(q*.6)); s.c('detail',0xd81c14,.12,2.7).kotak((q*.655,.86,-1.905),(.13,.30,.05),.014); s.c('white',0xe88a18,.15,2.4).kotak((q*.655,1.055,-1.905),(.13,.08,.05),.014)
    s.c('white',0x1d1e21,.6).selongsong([(.42,1.88,.60,.085,.085,4),(.42,1.945,.62,.085,.085,4),(.42,1.965,.58,.07,.07,4)],22,8,miring=0.).selongsong([(.42,-1.96,.58,.07,.07,4),(.42,-1.935,.62,.085,.085,4),(.42,-1.87,.60,.085,.085,4)],22,8,miring=0.); plat(s,(0,.45,1.975),.40,.125,1,3); plat(s,(0,.72,-1.940),.40,.125,-1,3)
    # papan trayek di atap depan, stiker
    s.c('detail',0xffffff,.4).bidang((-.46,1.885,.90),(.46,1.885,.90),(.46,2.045,.86),(-.46,2.045,.86),uv=tx.TRAYEK); s.c('white',0x202124,.5).kotak((0,1.965,.860),(.95,.185,.03),.006).kotak((-.34,1.868,.850),(.05,.06,.03),.004).kotak((.34,1.868,.850),(.05,.06,.03),.004); s.c('detail',0xffffff,.4); s.bidang((-.44,1.09,-1.925),(-.44,1.09,-1.925),(-.44,1.09,-1.925),(-.44,1.09,-1.925),uv=tx.STIKER) if 0 else 0
    s.c('detail',0xffffff,.4).bidang((-W+.0055,1.0,-.62),(-W+.0055,1.0,.42),(-W+.0105,1.11,.42),(-W+.0105,1.11,-.62),uv=tx.STIKER)
    # dalam: lantai, bangku menyamping, jok sopir
    interior(s,-1.8,1.3,.74,.42); s.c('kain',0x7a2a24,.85).kotak((-.48,.66,-.65),(.38,.12,2.0),.04,seg=2).kotak((-.64,.92,-.65),(.08,.40,2.0),.03,seg=2).kotak((.48,.66,-1.15),(.38,.12,1.1),.04,seg=2).kotak((.64,.92,-1.15),(.08,.40,1.1),.03,seg=2); penumpang_kursi(s,.72,.66,.70,.50,2,0x2c2e32,.42); s.c('white',0x2a2b2e,.7).kotak((0,.98,1.22),(1.38,.18,.26),.05,seg=2).kotak((0,.66,1.22),(.34,.51,.14),.02).kotak((0,.55,.40),(1.4,.30,.04),.01)
    s.c('white',0x17181a,.5).lathe((-.36,1.03,1.02),(-.36,1.045,.99),[(0,.0001),(0,.02),(1,.02)],10); th=np.linspace(0,2*np.pi,24); c0=A(-.36,1.05,1.0); s.pipa([c0+A(np.cos(t)*.17,np.sin(t)*.12,-np.sin(t)*.12*1.0) for t in th],.012,6,48).pipa([c0+A(-.17,0,0),c0+A(0,-.012,.004),c0+A(.17,0,0)],.010,6,8).cyl((-.36,1.040,1.0),(-.36,.955,1.17),.017,seg=10)
    for z in ax:
        for q in (1,-1): s.c(*CAT()); spakbor(s,z,r,Rl,.782,q,.32); roda(s,q*.690,z,r,.165,col=0xc6c8ca,rr=r*.66,gaya='kaleng',q=q)
    for q in (1,-1): spion(s,.75,1.13,1.20,q,(.07,.095),False); gagang(s,W,.98,.70,q)
    wiper(s,.45,1.467,1.10,.05,1.18,1.417); wiper(s,-.15,1.467,1.10,-.50,1.18,1.417); s.c('white',0x6a6c70,.4,.7).cyl((-.42,.24,-1.80),(-.42,.24,-1.98),.022,.024,12).kotak((-.42,.290,-1.86),(.022,.090,.024),.003); return s
def kabin(s,z0,K,o): # kabin pickup/truk; dinding belakang rata
    b=Bodi(s,K,o.get('miring',.12),o.get('sudut',.08),o.get('mahkota',.035)); W=max(k[3] for k in K); sd=lambda P:np.abs(P[:,0])-.6*W; g=poli(o['kaca'],.05); b.jendela(lambda P:np.minimum(g(P[:,2],P[:,1]),sd(P))); g2=poli(o['depan'],.07); b.jendela(lambda P:np.minimum(g2(P[:,0],P[:,1]),P[:,2]-o['zd']),.022); g3=poli(o['blk'],.05); b.jendela(lambda P:np.minimum(g3(P[:,0],P[:,1]),K[0][0]+.05-P[:,2]),.018); return b,W
def sayur_pile(s,x,z,w,d,y,h,rng,n=26): # tumpukan sayur: kol, tomat, wortel, daun
    for i in range(n):
        a,c=rng.uniform(-1,1,2); hh=h*(1-.55*max(abs(a),abs(c))**2); p=(x+a*w*.42,y+hh*rng.uniform(.55,1.),z+c*d*.42); k=rng.integers(0,6)
        if k<2: kol(s,p,rng.uniform(.085,.12),rng)
        elif k==2: s.c('white',[0xc62a18,0xd8481c,0xb8301c][rng.integers(3)],.28); [s.bola(A(*p)+rng.uniform(-1,1,3)*[.10,.02,.10],(.040,.035,.040),9,6) for _ in range(7)]
        elif k==3: s.c('white',0xe0701c,.55); [s.lathe(A(*p)+rng.uniform(-1,1,3)*[.08,.02,.05],A(*p)+rng.uniform(-1,1,3)*[.08,.03,.05]+A(.0,.0,.17),[(0,.008),(.1,.020),(.75,.013),(1,.002)],7) for _ in range(6)]
        elif k==4: s.c('white',0x4a2a58,.18); [s.lathe(A(*p)+rng.uniform(-1,1,3)*[.09,.02,.05],A(*p)+rng.uniform(-1,1,3)*[.09,.03,.05]+A(.02,.0,.20),[(0,.006),(.08,.018),(.6,.030),(.95,.022),(1,.004)],8) for _ in range(4)]
        else: ikat(s,p,rng)
def kol(s,c,r,rng):
    s.c('white',0x9cc070,.6).bola(c,(r,r*.86,r),12,8); s.c('white',0x5c8f3c,.65)
    for i in range(5):
        a=i*1.257+rng.uniform(0,.4); R=ry(a); u=np.linspace(-1,1,5); P=[]
        for v in np.linspace(0,1,4): P.append(np.stack([u*r*.75*np.sin(.5+v*2.2),np.full(5,-r*.7+v*r*1.35),r*(.72+.42*np.sin(v*2.4))+.012*np.cos(u*5+a)-np.abs(u)*r*.25],1))
        s.add(np.concatenate(P)@R.T+A(*c),grid(5,4),70,keluar=A(*c))
def ikat(s,c,rng,col=(0x3f7d2c,0x5a9a3a,0x2f6a28)): # seikat kangkung/bayam
    d=rng.uniform(0,6.28); R=ry(d)@rx(rng.uniform(-.3,.2)); s.c('white',0x9ac06a,.6)
    for i in range(6): a=rng.uniform(-.03,.03,2); s.cyl(A(*c)+R@A(a[0],a[1],-.14),A(*c)+R@A(a[0]*2.2,a[1]*2+.02,.06),.007,.005,5)
    s.c('white',0xd8b050,.7).lathe(A(*c)+R@A(0,0,-.05),A(*c)+R@A(0,0,-.03),[(0,.045),(1,.045)],10,tutup=False)
    for i in range(16): s.c('white',col[i%3],.6); q=A(rng.uniform(-.10,.10),rng.uniform(-.02,.07),rng.uniform(.02,.17)); L=rng.uniform(.06,.10); w=L*.42; Q=R@ry(rng.uniform(-1.2,1.2))@rx(rng.uniform(-.7,.5)); P=np.array([(0,0,-L*.5),(-w,.012,-.05*L),(0,.0,0),(w,.012,-.05*L),(-w*.6,.004,L*.3),(w*.6,.004,L*.3),(0,-.012,L*.6)])@Q.T+A(*c)+R@q; s.add(P,[[0,2,1],[0,3,2],[1,2,4],[2,3,5],[2,5,6],[2,6,4]],80,keluar=A(*c)-A(0,.4,0))
def karung(s,c,sz,rng,col=0xe8e4d8): # karung penuh: badan menggembung, kedua ujung dijahit pipih dan tertutup
    nt=18; th=np.arange(nt)/nt*2*np.pi; P=[]; f=rng.uniform(0,6.28,2); b=rng.uniform(-1,1,nt); K=((-1.04,.80,.05),(-1.0,.83,.09),(-.965,.88,.30),(-.88,.96,.66),(-.66,1.02,.92),(-.33,1.03,1.02),(0,1.05,1.05))
    for v,kx,ky in K+tuple((-v,kx,ky) for v,kx,ky in K[-2::-1]):
        x=np.sign(np.cos(th))*np.abs(np.cos(th))**.74*sz[0]*kx; y=np.sign(np.sin(th))*np.abs(np.sin(th))**.82*sz[1]*ky*(1+.05*b*(ky>.5)); y=np.maximum(y,-sz[1]*.90); lip=.012*np.sin(x/sz[0]*5+f[int(v>0)])*(ky<.4); P.append(np.stack([x,y+lip,np.full(nt,v*sz[2]*.96)-np.sign(v)*.10*sz[2]*(np.abs(x)/sz[0])**3*(ky<.7)],1))
    nv=len(P); P.append(P[0].mean(0)[None]); P.append(P[nv-1].mean(0)[None]); I=np.concatenate([grid(nt,nv,True),[[nv*nt,(i+1)%nt,i] for i in range(nt)],[[nv*nt+1,(nv-1)*nt+i,(nv-1)*nt+(i+1)%nt] for i in range(nt)]])
    s.c('karung',col,.92).add(np.concatenate(P)@ry(rng.uniform(-.3,.3)).T+A(*c),I,62,k=2.5,keluar=A(*c))
def peti(s,c,sz,col=0xc89a62): # peti kayu bilah
    x,y,z=sz; s.c('wood',col,.85)
    for q in (1,-1):
        for i in range(3): yy=c[1]+y*(i+.5)/3; s.kotak((c[0]+q*x/2,yy,c[2]),(.016,y/3*.78,z),.003,k=2.).kotak((c[0],yy,c[2]+q*z/2),(x,y/3*.78,.016),.003,k=2.)
    s.kotak((c[0],c[1]+.01,c[2]),(x,.016,z),.003,k=2.)
def pickup(isi=None):
    s=Rupa(); r=.30; K=kunci([(.42,.44,.72,.775,1.06,.765,1.72),(.43,.42,.735,.79,1.07,.775,1.80),(.50,.40,.74,.80,1.075,.785,1.86),(.95,.395,.74,.80,1.07,.785,1.875),(1.18,.395,.74,.80,1.06,.782,1.80),(1.42,.395,.74,.80,1.045,.778,1.46),(1.62,.395,.738,.798,1.02,.772,1.12),(1.74,.40,.73,.79,.99,.76,1.05),(1.90,.42,.70,.76,.94,.725,.98),(1.985,.45,.63,.69,.88,.65,.915),(2.01,.50,.52,.58,.83,.53,.86)])
    b,W=kabin(s,.42,K,dict(kaca=[(1.50,1.11),(.60,1.11),(.60,1.68),(1.10,1.68),(1.28,1.52)],depan=[(-.66,1.12),(.66,1.12),(.60,1.72),(-.60,1.72)],zd=1.10,blk=[(-.5,1.25),(.5,1.25),(.48,1.62),(-.48,1.62)])); sd=lambda P:np.abs(P[:,0])-.5; Rl=r*1.2; b.lubang(lambda P:np.minimum(Rl-np.hypot(P[:,1]-r,P[:,2]-1.32),np.abs(P[:,0])-.42))
    for zc in (.53,): b.garis(lambda P:P[:,2]-zc,lambda P:np.minimum(np.minimum(P[:,1]-.44,1.76-P[:,1]),sd(P)))
    b.garis(lambda P:P[:,2]-(1.58-.62*sm(.95,.50,P[:,1])),lambda P:np.minimum(np.minimum(P[:,1]-.44,1.09-P[:,1]),sd(P)))
    g=poli([(-.64,.66),(.64,.66),(.64,.84),(-.64,.84)],.03); b.potong(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-1.7),HIT); s.c('detail',0xffffff,.5).bidang((-.36,.68,2.013),(.36,.68,2.013),(.36,.82,2.008),(-.36,.82,2.008),uv=tx.KISI)
    for q in (1,-1): sein_muka(s,(q*1.72,.75,2.94),(-q,0,-1)); lampu_muka(s,q*.500,.75,(.112,.078),n=5.); spion(s,.76,1.14,1.40,q,(.07,.10),False); gagang(s,W-.005,.98,.66,q)
    s.c('white',0x1d1e21,.6).selongsong([(.47,1.96,.68,.10,.10,4),(.47,2.04,.70,.10,.10,4),(.47,2.065,.66,.085,.085,4)],22,8,miring=0.); plat(s,(0,.50,2.075),.40,.125,1,0); interior(s,.45,1.6,.74,.50); penumpang_kursi(s,.82,.66,.78,.50,2,lantai=.50); s.c('white',0x2a2b2e,.7).kotak((0,1.0,1.42),(1.38,.18,.26),.05,seg=2).kotak((0,.71,1.44),(.34,.44,.14),.02)
    # rangka & bak
    s.c('white',0x1a1b1d,.7,.2).cermin(lambda q:s.kotak((q*.36,.50,-.70),(.07,.12,2.9),.01)).cermin(lambda q:[s.kotak((q*.36,.617,z),(.06,.13,.09),.006) for z in (.05,-.90,-1.95)]); gandar(s,-1.30,r,.68,.36,.450,.42); s.c(*CAT(.35)); z0,z1=-2.12,.36; 
    if isi: isi(s,z0,z1)
    else:
        s.kotak((0,.70,(z0+z1)/2),(1.62,.05,z1-z0),.006)
        for q in (1,-1):
            s.kotak((q*.80,.90,(z0+z1)/2),(.035,.36,z1-z0),.010); s.kotak((q*.80,1.085,(z0+z1)/2),(.060,.035,z1-z0),.012)
            for i in range(6): s.kotak((q*.822,.89,z0+.22+i*(z1-z0-.44)/5),(.020,.30,.055),.007)
        s.kotak((0,.90,z0),(1.60,.36,.035),.010).kotak((0,1.085,z0),(1.62,.035,.055),.012).kotak((0,.92,z1),(1.60,.42,.035),.01); s.c('white',0x1a1b1d,.5,.5); 
        for q in (1,-1): s.pipa([(q*.74,1.08,z1+.02),(q*.74,1.86,z1+.02),(q*.60,1.93,z1+.02),(0,1.93,z1+.02)],.018,8,14); s.kotak((q*.83,1.05,z0+.05),(.02,.07,.05),.004); s.c('detail',0xd81c14,.12,2.7).kotak((q*.63,.52,z0-.03),(.16,.10,.05),.012); s.c('white',0xe88a18,.15,2.4).kotak((q*.76,.52,z0-.03),(.09,.10,.05),.012); s.c('white',0x1a1b1d,.5,.5)
    plat(s,(0,.54,z0-.06),.40,.125,-1,0); s.c('white',0x1a1b1d,.5,.5).kotak((0,.50,z0-.005),(1.5,.09,.07),.012).kotak((0,.54,z0-.045),(.24,.05,.03),.003)
    if not isi:
        rng=np.random.default_rng(5)
        for x,z in ((-.52,-.05),(.0,-.05),(.52,-.05),(-.52,-.60),(.52,-.60)): peti(s,(x,.725,z),(.50,.30,.50)); sayur_pile(s,x,z,.48,.48,.98,.14,rng,11)
        for x,y,z in ((-.50,.84,-1.20),(0,.84,-1.20),(.50,.84,-1.20),(-.50,.84,-1.78),(.02,.84,-1.78),(.52,.84,-1.78),(-.26,1.06,-1.22),(.28,1.06,-1.25),(-.24,1.06,-1.76),(.3,1.06,-1.74),(0,1.27,-1.5)): karung(s,(x,y,z),(.235,.115,.29),rng)
        kol(s,(0,.86,-.60),.13,rng); [kol(s,(rng.uniform(-.2,.2),rng.uniform(.80,1.0),rng.uniform(-.8,-.4)),.11,rng) for _ in range(9)]
    for z in (1.32,-1.30):
        for q in (1,-1):
            if z>0: s.c(*CAT()); spakbor(s,z,r,Rl,W-.004,q,.32)
            roda(s,q*.70,z,r,.18,col=0xc6c8ca,rr=r*.64,gaya='kaleng',q=q)
    s.c('white',0x17181a,.8).cermin(lambda q:s.kotak((q*.70,.34,-1.70),(.24,.34,.012),.003).kotak((q*.70,.61,-1.70),(.17,.21,.010),.003)); return s
def truk(isi=None):
    s=Rupa(); r=.41; K=kunci([(1.52,.62,.94,1.0,1.42,.99,2.12),(1.53,.60,.955,1.02,1.43,1.005,2.24),(1.60,.58,.96,1.03,1.435,1.015,2.31),(2.2,.575,.96,1.03,1.43,1.015,2.33),(2.72,.575,.96,1.03,1.42,1.012,2.27),(2.90,.575,.958,1.028,1.41,1.008,2.10),(3.05,.58,.955,1.025,1.40,1.0,1.72),(3.15,.585,.95,1.02,1.38,.995,1.46),(3.20,.60,.935,1.005,1.34,.98,1.40),(3.235,.64,.88,.95,1.28,.92,1.33),(3.245,.70,.78,.85,1.22,.80,1.26)])
    b,W=kabin(s,1.52,K,dict(kaca=[(2.98,1.50),(1.76,1.50),(1.76,2.08),(2.62,2.08),(2.80,1.94)],depan=[(-.90,1.48),(.90,1.48),(.84,2.13),(-.84,2.13)],zd=2.55,blk=[(-.6,1.6),(.6,1.6),(.58,2.05),(-.58,2.05)],miring=.10,sudut=.10)); sd=lambda P:np.abs(P[:,0])-.7; Rl=r*1.17; b.lubang(lambda P:np.minimum(Rl-np.hypot(P[:,1]-r,P[:,2]-2.42),np.abs(P[:,0])-.55))
    b.garis(lambda P:P[:,2]-1.66,lambda P:np.minimum(np.minimum(P[:,1]-.62,2.18-P[:,1]),sd(P))); b.garis(lambda P:P[:,2]-(3.04-.16*sm(1.3,.8,P[:,1])),lambda P:np.minimum(np.minimum(P[:,1]-.62,1.5-P[:,1]),sd(P))); b.potong(lambda P:np.minimum(.045-np.abs(P[:,1]-1.30),np.minimum(3.12-P[:,2],sd(P))),('white',0xf4f2ea,.3,.02,0))
    g=poli([(-.62,.92),(.62,.92),(.66,1.16),(-.66,1.16)],.04); b.potong(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-2.9),HIT); s.c('detail',0xffffff,.45).bidang((-.58,.94,3.250),(.58,.94,3.250),(.60,1.14,3.248),(-.60,1.14,3.248),uv=tx.KISI); s.c('white',KRM,.15,1.).kotak((0,1.04,3.254),(1.0,.022,.012),.004)
    for q in (1,-1): sein_muka(s,(q*1.95,1.02,4.15),(-q,0,-1),(.10,.17,.05)); lampu_muka(s,q*.780,1.03,(.112,.080),n=5.); s.c(*HIT).pipa([(q*.985,1.62,2.90),(q*1.20,1.70,3.0),(q*1.22,1.95,3.02),(q*.975,2.10,2.78)],.014,8,14).kotak((q*1.22,1.82,3.02),(.17,.36,.06),.02,seg=2); s.c('white',0x9fb0be,.03,1.).kotak((q*1.22,1.82,2.988),(.145,.32,.004),.002); gagang(s,W-.008,1.36,1.84,q); s.c(*HIT).kotak((q*.92,.52,2.95),(.22,.05,.34),.012)
    s.c('white',0x26282c,.55).selongsong([(.60,3.18,.92,.14,.14,5),(.60,3.30,.98,.14,.14,5),(.60,3.335,.94,.125,.125,5)],24,8,miring=0.); plat(s,(0,.62,3.345),.44,.14,1,3); s.c('white',0xf4e8b0,.15,2.).cermin(lambda q:s.kotak((q*.70,.60,3.335),(.20,.08,.02),.01))
    interior(s,1.55,3.05,.95,.80); penumpang_kursi(s,2.1,.85,1.12,.52,2,lantai=.80); s.c('white',0x2a2b2e,.7).kotak((0,1.36,2.90),(1.8,.22,.26),.05,seg=2).kotak((0,1.03,2.92),(.40,.50,.16),.02); s.c('white',0x17181a,.5).pipa([A(-.45,1.52,2.62)+A(np.cos(t)*.21,np.sin(t)*.09,-np.sin(t)*.19) for t in np.linspace(0,2*np.pi,24)],.014,6,40).pipa([(-.66,1.52,2.62),(-.45,1.505,2.63),(-.24,1.52,2.62)],.012,6,8).cyl((-.45,1.51,2.625),(-.45,1.40,2.84),.022,seg=10)
    # sasis, tangki, bak kayu bercat
    s.c('white',0x17181a,.75,.2).cermin(lambda q:s.kotak((q*.38,.66,-.70),(.08,.20,5.1),.012)); s.c('white',0x55585c,.45,.6).lathe((-.92,.55,.35),(-.92,.55,1.15),[(0,.17),(.03,.20),(.97,.20),(1,.17)],24); s.c('white',0x1c1d20,.6).kotak((.86,.56,.75),(.36,.34,.55),.03); [s.kotak((q*.57,.60,z),(.36,.07,.05),.006) for q in (1,-1) for z in (.56,.94)]; [s.kotak((q*.38,.855,z),(.075,.23,.09),.006) for q in (1,-1) for z in (-2.93,-1.37,.19)]; gandar(s,-1.92,r,.88,.38,.575,.62)
    z0,z1=-3.28,1.34
    if isi: isi(s,z0,z1)
    else:
        s.c('wood',0xb89468,.8); y0=.98; z0,z1=-3.28,1.34; [s.kotak((0,.90,z0+.35+i*.78),(2.1,.12,.10),.01,k=1.2) for i in range(6)]; s.kotak((0,y0,(z0+z1)/2),(2.18,.05,z1-z0),.006,k=.8); col=[0x2a64b0,0xe0b428,0xf2efe4,0xb82a22]; 
        for q in (1,-1):
            for i in range(6): c=[0x2a64b0,0x2a64b0,0xe0b428,0x2a64b0,0xf2efe4,0x2a64b0][i]; s.c('white',c,.6).kotak((q*1.08,1.10+i*.235,(z0+z1)/2),(.040,.215,z1-z0),.006,k=.9)
            for i in range(7): s.c('white',0xb82a22 if i%2 else 0xe0b428,.6).kotak((q*1.118,1.66,z0+.12+i*(z1-z0-.24)/6),(.045,1.46,.085),.008,k=1.)
            s.c('white',0xf2efe4,.6).kotak((q*1.09,2.42,(z0+z1)/2),(.085,.075,z1-z0+.06),.012,k=.9)
            s.c('white',0x17181a,.5,.6); [s.kotak((q*1.142,1.25,z0+.12+i*(z1-z0-.24)/6),(.012,.07,.10),.003) for i in range(7)]
        for i in range(8): s.c('white',0x2a64b0 if i%2 else 0x3a78c4,.62).kotak((0,1.10+i*.235,z1),(2.16,.215,.04),.006,k=.9)
        s.c('white',0xb82a22,.6).kotak((0,2.96,z1+.02),(2.24,.09,.07),.01,k=1.); [s.c('white',0xe0b428,.6).kotak((x,2.0,z1+.045),(.085,2.0,.05),.008,k=1.) for x in (-1.0,-.35,.35,1.0)]
        s.c('baktruk',0xffffff,.55).bidang((1.06,1.02,z0-.030),(-1.06,1.02,z0-.030),(-1.06,2.42,z0-.030),(1.06,2.42,z0-.030)); s.c('white',0x2a64b0,.6).kotak((0,1.72,z0),(2.16,1.42,.05),.006,k=.9).kotak((0,2.44,z0),(2.22,.075,.08),.012); [s.c('white',0xb82a22,.6).kotak((x,1.72,z0-.02),(.08,1.46,.045),.008) for x in (-1.09,1.09)]
        # terpal bergelombang menutup muatan
        nx,nz=23,31; X,Zz=np.meshgrid(np.linspace(-1.16,1.16,nx),np.linspace(z0-.03,z1-.02,nz)); u=X/1.16; rg=np.random.default_rng(3); H=2.50+.52*(1-np.abs(u)**2.6)+.045*np.sin(Zz*4.2+u*2)*(1-u**2)+.03*np.sin(Zz*9+u*5); H=np.where(np.abs(u)>.985,2.30,H); s.c('terpal',0xffffff,.8).add(np.c_[X.ravel(),H.ravel(),Zz.ravel()],grid(nx,nz),60,keluar=A(0,0,-1),k=.6)
        s.c('white',0xd8c890,.8); [s.pipa([A(x*1.17,2.51+.54*(1-abs(x)**2.6),z) if abs(x)<.98 else A(x*1.17,1.9,z) for x in np.linspace(-1,1,13)],.010,5,25) for z in (-2.7,-1.7,-.7,.3,1.0)]
    for q in (1,-1): s.c('detail',0xd81c14,.12,2.7).kotak((q*.80,.80,z0-.04),(.20,.13,.06),.014); s.c('white',0xe88a18,.15,2.4).kotak((q*.965,.80,z0-.04),(.12,.13,.06),.014); s.c('white',0x17181a,.85).kotak((q*.80,.42,-2.72),(.50,.56,.014),.004); s.c('white',0xc8ccd0,.5).kotak((q*.80,.30,-2.729),(.36,.07,.004),.002); s.c('white',0x1c1d20,.8).kotak((q*.80,.80,-2.567),(.46,.012,.38),.004,R=rx(-.588))
    plat(s,(0,.80,z0-.05),.44,.14,-1,3); s.c('white',0x17181a,.6,.3).kotak((0,.60,z0+.02),(1.9,.10,.10),.012).kotak((0,.80,z0+.02),(2.06,.17,.07),.010).kotak((0,.80,z0-.026),(.30,.06,.05),.004)
    for z in (2.42,-1.92):
        for q in (1,-1):
            if z>0: s.c(*CAT()); spakbor(s,z,r,Rl,W-.004,q,.36); roda(s,q*.88,z,r,.23,col=0xd8b83c,rr=r*.62,gaya='kaleng',q=q)
            else: roda(s,q*.90,z,r,.22,col=0xd8b83c,rr=r*.62,gaya='kaleng',q=-q); roda(s,q*.65,z,r,.22,col=0x55585c,rr=r*.62,gaya='kaleng',q=-q)
    s.c('white',0x1c1d20,.8).cermin(lambda q:s.kotak((q*.80,.90,-1.92),(.56,.012,1.0),.004)); return s
def bus():
    s=Rupa(); r=.48; W=1.24; K=kunci([(-5.52,.60,1.05,1.12,1.62,1.10,2.55),(-5.50,.52,1.14,1.19,1.64,1.175,2.95),(-5.42,.46,1.18,1.225,1.65,1.21,3.15),(-5.2,.42,1.19,1.238,1.655,1.222,3.26),(-4.6,.40,1.19,1.24,1.66,1.225,3.30),(0,.40,1.19,1.24,1.66,1.225,3.32),(4.2,.40,1.19,1.24,1.66,1.225,3.31),(4.85,.40,1.19,1.24,1.655,1.224,3.26),(5.15,.40,1.188,1.236,1.65,1.218,3.10),(5.34,.40,1.18,1.228,1.64,1.205,2.60),(5.46,.41,1.165,1.212,1.62,1.188,1.92),(5.51,.43,1.14,1.186,1.58,1.16,1.66),(5.545,.48,1.06,1.105,1.45,1.07,1.52),(5.555,.56,.92,.97,1.32,.93,1.38)])
    b=Bodi(s,K,.045,.13,.045,nz=200); sd=lambda P:np.abs(P[:,0])-.9; Rl=r*1.16; ax=(3.42,-3.05)
    for z in ax: b.lubang(lambda P,z=z:np.minimum(Rl-np.hypot(P[:,1]-r,P[:,2]-z),np.abs(P[:,0])-.7))
    g=poli([(4.95,1.72),(-5.05,1.72),(-5.05,2.78),(4.72,2.78)],.16); b.jendela(lambda P:np.minimum(g(P[:,2],P[:,1]),sd(P)),.03); g=poli([(-1.10,1.56),(1.10,1.56),(1.04,2.94),(-1.04,2.94)],.16); b.jendela(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-4.95),.03); g=poli([(-1.0,1.95),(1.0,1.95),(.95,2.85),(-.95,2.85)],.14); b.jendela(lambda P:np.minimum(g(P[:,0],P[:,1]),-5.25-P[:,2]),.03)
    # sekat jendela, livery melengkung
    for i in range(6): zc=-3.6+i*1.55; s.c('white',0x101214,.35,.1).cermin(lambda q:s.kotak((q*1.205,2.25,zc),(.012,1.05,.075),.003,R=rz(q*.045)))
    b.potong(lambda P:np.minimum(np.minimum(P[:,1]-(.52+.23*(P[:,2]+3.6)*.62),(.98+.23*(P[:,2]+3.9)*.62)-P[:,1]),np.minimum(1.60-P[:,1],sd(P)) ),('white',0xe8a81c,.25,.04,0)); b.potong(lambda P:np.minimum(np.minimum(P[:,1]-(1.03+.23*(P[:,2]+3.9)*.62),(1.16+.23*(P[:,2]+3.9)*.62)-P[:,1]),np.minimum(1.60-P[:,1],sd(P))),('white',0xb8241c,.25,.04,0))
    for i in range(7): zz=-4.6+i*1.18; (abs(zz-ax[0])>.7 and abs(zz-ax[1])>.7) and b.garis(lambda P,zz=zz:P[:,2]-zz,lambda P:np.minimum(np.minimum(P[:,1]-.46,1.32-P[:,1]),sd(P)))
    b.garis(lambda P:P[:,1]-1.34,lambda P:np.minimum(4.0-P[:,2],np.minimum(P[:,2]+5.2,sd(P)))); b.potong(lambda P:.48-P[:,1],HIT)
    # pintu depan kiri
    g=poli([(5.02,.52),(4.18,.52),(4.18,2.72),(4.86,2.72)],.05); b.garis(lambda P:g(P[:,2],P[:,1]),lambda P:P[:,0]-.9,.010); s.c('white',0x101214,.12,.4).kotak((1.236,1.25,4.60),(.012,1.05,.62),.004)
    for q in (1,-1):
        lampu_muka(s,q*.955,.985,(.108,.108),n=2.,col=0xf6f7f2); lampu_muka(s,q*.715,.970,(.086,.086),n=2.,col=0xf6f7f2); s.c('white',0xe88a18,.15,2.4).kotak((q*1.13,.98,5.40),(.07,.20,.10),.02,R=ry(q*.6)); s.c('detail',0xd81c14,.12,2.7).kotak((q*1.05,1.05,-5.50),(.20,.66,.08),.03,seg=2); s.c('white',0xe88a18,.15,2.4).kotak((q*1.05,1.45,-5.50),(.20,.10,.08),.02)
        s.c(*HIT).pipa([(q*1.06,2.95,5.18),(q*1.32,2.92,5.55),(q*1.40,2.70,5.72),(q*1.40,2.44,5.74)],.028,9,18).kotak((q*1.40,2.22,5.74),(.22,.50,.10),.04,seg=2); s.c('white',0x9fb0be,.03,1.).kotak((q*1.40,2.22,5.688),(.19,.45,.004),.002)
    s.c('detail',0xb0b2b4,.5).bidang((-.55,.66,5.560),(.55,.66,5.560),(.55,.86,5.562),(-.55,.86,5.562),uv=tx.GRIL); plat(s,(0,.56,5.575),.44,.14,1,3); plat(s,(0,.86,-5.535),.44,.14,-1,3); s.c('white',0x0f1012,.3).kotak((0,3.02,5.12),(1.7,.24,.04),.02,R=rx(-.35)); s.c('detail',0xffd890,.3,2.).bidang((-.80,2.92,5.185),(.80,2.92,5.185),(.80,3.12,5.112),(-.80,3.12,5.112),uv=tx.TRAYEK)
    s.c('white',0xe4e4e0,.5).kotak((0,3.36,-1.2),(1.75,.20,2.6),.07,seg=2).kotak((0,3.35,2.2),(.7,.10,.7),.03,seg=2); s.c('detail',0x8a8a8a,.6).bidang((.7,3.462,-2.3),(.7,3.462,-.1),(-.7,3.462,-.1),(-.7,3.462,-2.3),uv=tx.KISI); s.c('detail',0x5a5a5c,.7).bidang((-.6,.62,-5.532) if 0 else (.75,1.18,-5.515),(-.75,1.18,-5.515),(-.75,1.72,-5.505),(.75,1.72,-5.505),uv=tx.KISI)
    interior(s,-5.2,5.0,1.18,1.18)
    for i in range(9):
        z=-4.4+i*.98; [s.c('kain',0x8a2430,.85).kotak((x,1.95,z-.2),(.95,.95,.14),.05,R=rx(-.15),seg=2) for x in (-.66,.66)]
    s.c('white',0x26282c,.7).kotak((0,1.40,5.0),(2.1,.32,.40),.08,seg=2)
    for q in (1,-1): s.c('white',0x17181a,.5).pipa([(q*.75,1.68,5.36),(q*.35,1.95,5.42),(q*.05,2.15,5.36)],.010,6,10)
    for z in ax:
        for q in (1,-1): s.c(*CAT()); spakbor(s,z,r,Rl,W-.003,q,.42); roda(s,q*1.08,z,r,.27,col=0xc2c5c8,rr=r*.64,gaya='kaleng',q=q if z>0 else -q)
    return s
def bajaj():
    s=Rupa(); r=.235; C=lambda ro=.25:s.c('white',0x1f6fc4,ro,.05); 
    s.ban(0,1.00,r,.095,r*.58).pelek(0,1.00,r,r*.60,.06,4,0xb0b4b8); [ (s.ban(q*.60,-.80,r,.10,r*.58),s.pelek(q*.60,-.80,r,r*.60,.06,4,0xb0b4b8)) for q in (1,-1)]
    C().selongsong([(.52,1.30,.10,.10,.10,2.6),(.56,1.24,.20,.26,.16,2.6),(.62,1.12,.29,.33,.18,2.8),(.66,.92,.42,.33,.24,3.0),(.66,.74,.50,.32,.30,3.4)],30,34,miring=0.); lampu(s,(0,.70,1.275),(.095,.095),.04,tx.LAMPU,2.,0xf4f5ee,n=2.); C().selongsong([(r+.15,1.12,.075,.03,.05,2.6),(r+.17,1.0,.085,.03,.04,2.6),(r+.14,.86,.075,.03,.05,2.6)],18,14,miring=-.1)
    s.c('white',0x1c1d20,.7).kotak((0,.34,-.10),(1.12,.05,1.95),.01); C().kotak((0,.36,.0),(1.20,.09,1.75),.02,seg=2)
    # bodi belakang + pintu rendah
    C().selongsong([(.62,-1.28,.52,.28,.24,4),(.62,-1.24,.60,.34,.30,4),(.62,-.95,.63,.36,.30,4.5),(.62,-.45,.63,.36,.30,4.5),(.58,-.40,.61,.30,.26,4.5)],30,20,miring=0.); 
    for q in (1,-1): C().kotak((q*.605,.58,.12),(.035,.42,.86),.015,seg=2); C().kotak((q*.58,.36,-.80),(.18,.05,.62),.02)
    # tiang, atap terpal, kaca
    for q in (1,-1): C().pipa([(q*.47,.98,.80),(q*.53,1.40,.62),(q*.55,1.66,.48)],.022,8,12).pipa([(q*.61,.80,.52),(q*.60,1.64,.44)],.016,8,2).pipa([(q*.61,.90,-.42),(q*.60,1.68,-.42)],.018,8,2)
    s.c('kain',0x17181b,.75).selongsong([(1.36,-1.27,.55,.24,.40,4),(1.36,-1.20,.60,.34,.44,4.2),(1.40,-.90,.625,.36,.10,4.4),(1.66,-.40,.63,.12,.03,4.6),(1.68,.10,.63,.11,.03,4.6),(1.66,.50,.60,.09,.03,4.4),(1.62,.64,.55,.05,.03,4)],34,44,miring=0.); s.c('white',0x9fb6c0,.04,.35).lembar([(1.62,.50,.50,.01,0),(1.30,.665,.485,.015,0),(1.00,.80,.45,.02,0)],.004,13,10,balik=False); s.c(*KARET).pipa([(-.46,1.0,.812),(0,1.0,.835),(.46,1.0,.812)],.010,6,12); wiper(s,.05,.83,1.03,-.15,1.32,.68)
    # kemudi & bangku
    s.c('white',0x17181a,.4,.4).pipa([(-.30,.98,.56),(-.12,1.0,.64),(.12,1.0,.64),(.30,.98,.56)],.013,8,16).cyl((0,1.003,.635),(0,.72,.90),.020,seg=12); s.cermin(lambda q:s.c('ban',0x2c2c2e,.95).cyl((q*.20,.992,.61),(q*.315,.978,.553),.018,.018,10,.003)); s.c('kain',0x7a3a20,.8).kotak((0,.66,.10),(.62,.12,.40),.05,seg=2).kotak((0,.66,-.70),(1.10,.14,.48),.05,seg=2).kotak((0,1.0,-.98),(1.10,.56,.12),.05,R=rx(-.15),seg=2).kotak((0,.90,-.12),(.60,.34,.07),.03,seg=2); s.c('white',0x55585c,.6).kotak((0,.50,.10),(.5,.26,.34),.03).cermin(lambda q:s.kotak((q*.20,.72,-.098),(.04,.16,.030),.004))
    for q in (1,-1): sein(s,(q*.40,.86,1.0),1,q); s.c('detail',0xd81c14,.12,2.7).kotak((q*.48,.58,-1.275),(.12,.17,.03),.012); s.c('white',0xe88a18,.15,2.4).kotak((q*.48,.70,-1.275),(.12,.06,.03),.012); s.c(*HIT).pipa([(q*.44,1.05,.80),(q*.60,1.12,.86)],.008,6,4).kotak((q*.66,1.15,.86),(.13,.09,.03),.02,seg=2)
    plat(s,(0,.55,-1.30),.32,.11,-1,3); s.c('white',0x1c1d20,.6).kotak((0,.55,-1.286),(.20,.06,.03),.003).kotak((0,.40,-1.27),(1.05,.08,.07),.02); s.c('detail',0x9a9a9a,.6).bidang((.30,.70,-1.292),(-.30,.70,-1.292),(-.30,.86,-1.285),(.30,.86,-1.285),uv=tx.KISI); return s
