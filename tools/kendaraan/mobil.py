# Mobil: kulit bodi halus dari penampang, lalu jendela/pintu/lampu dipotong tepat dgn fungsi 2D.
from rupa import *
GARIS=True # False: tanpa celah panel, untuk model jarak menengah & jauh
import tekstur as tx
from motor import plat, HTM, PLS, KRM, ALU, KRT
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def poli(pts,r=0.): # jarak bertanda ke poligon (positif di dalam), sudut membulat r
    P=np.array(pts,float)
    def f(x,y):
        q=np.stack([x,y],-1); d=np.full(x.shape,1e9); s=np.ones(x.shape); n=len(P)
        for i in range(n):
            a,b=P[i],P[i-1]; e=b-a; w=q-a; t=np.clip((w@e)/(e@e),0,1); v=w-t[...,None]*e; d=np.minimum(d,(v**2).sum(-1)); c1=y>=a[1]; c2=y<b[1]; c3=e[0]*w[...,1]>e[1]*w[...,0]; k=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(k,-s,s)
        return -s*np.sqrt(d)
    if r<=0: return f
    c=P.mean(0); g=poli_susut(P,r); h=poli(g); return lambda x,y:h(x,y)+r
def poli_susut(P,r): # geser tiap sisi ke dalam sejauh r
    n=len(P); ar=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); Q=P if ar>0 else P[::-1]; L=[]
    for i in range(n): a,b=Q[i],Q[(i+1)%n]; e=(b-a)/np.linalg.norm(b-a); m=np.array([-e[1],e[0]]); L.append((a+m*r,e))
    out=[]
    for i in range(n): (p,d),(q,e)=L[i-1],L[i]; k=d[0]*e[1]-d[1]*e[0]; t=((q-p)[0]*e[1]-(q-p)[1]*e[0])/k; out.append(p+d*t)
    return np.array(out)
CAT=lambda ro=.20:('white',0xffffff,ro,.06,1); KACA=('white',0x0e151a,.05,.42,0); KARET=('white',0x101113,.6,0.,0); HIT=('white',PLS,.55,0.,0)
class Bodi:
    # K: (z, ybawah, wsill, wmaks, ybelt, wbelt, yatas) ; miring = kemiringan dinding kaca (m per m)
    def __init__(b,s,K,miring=.26,sudut=.085,mahkota=.035,nz=170,cat=None,buka_bawah=False,cincin=10):
        b.s=s; b.miring=miring; K=np.array(K,float); 
        from scipy.interpolate import PchipInterpolator as PC
        o=np.argsort(K[:,0]); K=K[o]; b.K=K; d=np.r_[0,np.cumsum(np.hypot(np.diff(K[:,0]),np.diff(K[:,6])*.8+np.diff(K[:,3])*.5)+.012)]; Q=PC(d,K)(np.linspace(0,d[-1],nz)); b.f=PC(K[:,0]+np.arange(len(K))*1e-6,K)
        P=[]; 
        for z,y0,ws,wm,yb,wb,yt in Q:
            H=[(0,y0),(ws*.55,y0),(ws-.05,y0)]; H+=[(ws-.05+.05*np.sin(a)*1.0,y0+.05-.05*np.cos(a)) for a in np.linspace(.3,np.pi/2,4)]
            ym=y0+(yb-y0)*.52
            for t in np.linspace(.15,1,7): H.append((ws+(wm-ws)*np.sin(t*np.pi/2),y0+.05+(ym-y0-.05)*t))
            for t in np.linspace(.12,1,8): H.append((wm+(wb-wm)*t**2.2,ym+(yb-ym)*t))
            gh=max(yt-yb,0.); r=min(sudut,gh*.48+.012); wt=max(wb-miring*gh,.02)
            ye=yt-min(mahkota,gh*.4+.012); 
            for t in np.linspace(.10,1,8): y=yb+(max(ye-r,yb)-yb)*t; H.append((wb-miring*(y-yb)-.012*np.sin(t*np.pi)*0,y))
            for a in np.linspace(.2,1,6)*np.pi/2: H.append((wt-r*.9*(1-np.cos(a))-.0,max(ye-r,yb)+(min(r,ye-yb if ye>yb else 0.)+.0)*np.sin(a)))
            x0=H[-1][0]
            for t in np.linspace(.2,1,6): H.append((x0*(1-t),ye+(yt-ye)*(1-(1-t)**2)))
            H=np.array(H); M=H[1:-1][::-1]*[-1,1]; P.append(np.c_[np.r_[H[:,0],M[:,0]],np.r_[H[:,1],M[:,1]],np.full(len(H)*2-2,z)])
        nt=len(P[0])
        if cincin: # tutup depan-belakang dibuat bercincin rapat supaya bayangan & potongannya rata
            ujung=lambda R:[R.mean(0)+(R-R.mean(0))*k for k in np.linspace(.04,1,cincin,endpoint=False)]
            P=ujung(P[0])+P+ujung(P[-1])[::-1]; nz=len(P)
        b.nt=nt; P=np.concatenate(P); I=grid(nt,nz,True); s.c(*(cat or CAT())); k=len(P); P=np.vstack([P,P[:nt].mean(0),P[-nt:].mean(0)]); I=np.concatenate([I,[[k,i,(i+1)%nt] for i in range(nt)],[[k+1,(nz-1)*nt+(i+1)%nt,(nz-1)*nt+i] for i in range(nt)]]); t=P[I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); c=t.mean(1); ctr=np.c_[np.zeros(len(c)),np.interp(c[:,2],Q[:,0],(Q[:,1]+Q[:,6])/2),c[:,2]]; g=((c-ctr)*n)[:len(grid(nt,nz,True))].sum()
        if g<0: I=I[:,::-1]
        t=P[I[-2*nt:]]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); f=n[:,2]*np.r_[-np.ones(nt),np.ones(nt)]<0; J=I[-2*nt:]; J[f]=J[f][:,::-1]; I[-2*nt:]=J
        s.add(P,I,34,keluar=False); b.i=len(s.L)-1
    def w(b,z,y): q=b.f(np.atleast_1d(z))[0]; return q[5]-b.miring*max(0,y-q[4]) if y>q[4] else q[3]
    def sisi(b,P): return np.abs(P[:,0])
    def potong(b,f,st,geser=0.): # wilayah f(P)>0 jadi bagian baru bergaya st, digeser masuk
        s=b.s; s.bagi(b.i,f,st); p=s.L[-1][0]
        if geser: p.P=p.P-p.N*geser
        return len(s.L)-1
    def jendela(b,f,karet=.014,masuk=.006,st=None): # f positif di dalam kaca; kaca menyelip di balik karet supaya tak ada celah
        s=b.s; g=s.L[b.i][0].cp(); g.potong(f(g.P)+karet*.8); g.P=g.P-g.N*masuk; b.potong(lambda P:f(P)+karet,KARET); s.L[-1][0].potong(-f(s.L[-1][0].P)); s.L.append([g,st or KACA,s.sw0,True])
    def garis(b,g,batas,w=.0048): # celah panel: dibelah satu sisi demi satu sisi, karena garisnya jauh lebih sempit daripada segitiga bodinya
        if not GARIS: return
        s=b.s; p,st,sw,ao=s.L[b.i]; sisa=[]; k=p.cp()
        for f in (lambda P:g(P)+w,lambda P:w-g(P),batas):
            d=f(p.P); q=p.cp(); q.potong(-d); p.potong(d); sisa.append(q)
        s.L[b.i]=[gabung(*sisa),st,sw,ao]
        for f in (lambda P:g(P)+w+.005,lambda P:w+.005-g(P),lambda P:batas(P)+.005): # alur gelapnya sedikit lebih lebar dan masuk ke bawah bodi, jadi tidak ada celah tembus
            if len(k.I): k.potong(f(k.P))
        if len(k.I): k.P=k.P-k.N*.0028; s.L.append([k,('white',0x0b0b0c,.8,0.,0),sw,ao])
    def lubang(b,f): b.s.lubangi(b.i,f)
def spakbor(s,z,r,R,w,q,wd=.30,y=None,lis=True): # celung roda: tabung gelap + bibir
    y=r if y is None else y; a=np.linspace(-.28,np.pi+.28,26); X=[w*q-.0*q,(w-wd)*q]; P=np.concatenate([np.stack([np.full(26,x),y+R*np.sin(a),z+R*np.cos(a)],1) for x in X]); P=np.vstack([P,A((w-wd)*q,y,z)]); I=list(grid(26,2))+[[26+i,27+i,52] for i in range(25)]; s.c('white',0x0c0c0d,.95).add(P,np.array(I),60,keluar=False); p=s.L[-1][0]; t=p.P[p.I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); c=t.mean(1); m=((A(0,y,z)-c)*n)[:,1:].sum(1)+((c[:,0]*q)<(w-wd+.01))*n[:,0]*q; p.I[m<0]=p.I[m<0][:,::-1]; p.N=vnormal(p.P,p.I)
    if lis: s.pipa([(w*q-.004*q,y+(R+.004)*np.sin(t),z+(R+.004)*np.cos(t)) for t in np.linspace(-.2,np.pi+.2,22)],.012,8,22,gepeng=.8)
def roda(s,x,z,r,w,n=5,col=0xaab0b6,rr=None,gaya='palang',q=1): # roda mobil
    rr=rr or r*.70; s.ban(x,z,r,w,rr,seg=44,bibir=False); ganda=q*x<0; s.putar(r,z); (s if ganda else s.c('white',0x141517,.7,.3).lathe((x-q*w*.1,r,z),(x-q*w*.05,r,z),[(0,rr*.93),(1,rr*.93)],28).c('white',0x8a8e92,.35,.9).lathe((x+q*w*.0,r,z),(x+q*w*.03,r,z),[(0,rr*.66),(1,rr*.66)],28)); s.c('white',col,.28,.8)
    a,b=(x-q*w*.40,r,z),(x+q*w*.44,r,z); s.lathe(a,b,[(0,rr*1.0),(.02,rr*1.03),(.5,rr*.93),(.88,rr*.95),(.95,rr*1.03),(1,rr*1.03),(1,rr*.97),(.90,rr*.90),(.5,rr*.88),(0,rr*.96)],40,40,tutup=False); hx=x+q*w*.30
    if ganda: # roda belakang ganda: pelek cekung dilihat dari luar, piringnya jauh di dalam dengan naf menonjol
        o=-q; s.lathe((x+o*w*.38,r,z),(x-o*w*.04,r,z),[(0,rr*.93),(.30,rr*.88),(.80,rr*.80),(1,rr*.70),(1,rr*.36),(.96,rr*.34),(.96,.0001)],36,40,tutup=False); p=s.L[-1][0]; p.I=p.I[:,::-1]; p.N=-p.N # yang terlihat sisi dalamnya
        for i in range(8): t=(i+.5)/8*2*np.pi; c=A(x-o*w*.04,r+np.cos(t)*rr*.56,z+np.sin(t)*rr*.56); s.c('white',0x0d0d0e,.9).lathe(c,c+A(o*.004,0,0),[(0,rr*.085),(1,rr*.085),(1,.0001)],12)
        for i in range(8): t=i/8*2*np.pi; c=A(x-o*w*.04,r+np.cos(t)*rr*.41,z+np.sin(t)*rr*.41); s.c('white',0x9a9c9e,.4,.8).lathe(c,c+A(o*.024,0,0),[(0,.013),(1,.012),(1,.0001)],8)
        s.c('white',0x6a6e72,.45,.7).lathe((x-o*w*.04,r,z),(x+o*w*.30,r,z),[(0,rr*.32),(.55,rr*.29),(.85,rr*.24),(1,rr*.15),(1,.0001)],20); s.diam(); return
    if gaya=='palang':
        for i in range(n):
            t=i/n*2*np.pi+.3; d=A(0,np.cos(t),np.sin(t)); e=A(0,-np.sin(t),np.cos(t)); c=A(hx,r,z)
            for o in (-1,1):
                P=[]
                for R,wd,th,of,dx in ((rr*.14,.030,.030,.010,.004),(rr*.45,.022,.026,.020,.010),(rr*.75,.020,.022,.036,.006),(rr*.95,.026,.020,.050,-.004)):
                    for sx,se in ((-1,-1),(1,-1),(1,1),(-1,1)): P.append(c+d*R+e*(o*of*(r/.3)+se*wd*.5*(r/.3))+A(q*dx+sx*th*.5,0,0))
                P=np.array(P); s.add(P,grid(4,4,True),25,keluar=None)
        s.lathe((hx-q*.018,r,z),(hx+q*.026,r,z),[(0,rr*.22),(.7,rr*.22),(1,rr*.17),(1,.0001)],20); s.c('white',0x202226,.4,.5).lathe((hx+q*.024,r,z),(hx+q*.031,r,z),[(0,rr*.13),(1,rr*.11),(1,.0001)],18)
    else: # pelek kaleng truk/angkot
        s.lathe((x+q*w*.02,r,z),(x+q*w*.34,r,z),[(0,rr*.90),(.25,rr*.80),(.45,rr*.62),(.85,rr*.50),(1,rr*.40),(1,.0001)],36,40)
        for i in range(8): t=i/8*2*np.pi; c=A(x+q*w*.135,r+np.cos(t)*rr*.70,z+np.sin(t)*rr*.70); s.c('white',0x0d0d0e,.9).lathe(c-A(q*.004,0,0),c+A(q*.012,0,0),[(0,rr*.085),(1,rr*.085),(1,.0001)],12)
        for i in range(6): t=i/6*2*np.pi; c=A(x+q*w*.34,r+np.cos(t)*rr*.29,z+np.sin(t)*rr*.29); s.c('white',0x8a8c8e,.4,.8).lathe(c-A(q*.01,0,0),c+A(q*.018,0,0),[(0,.013),(1,.012),(1,.0001)],8)
        s.c('white',0x55585c,.5,.6).lathe((x+q*w*.3,r,z),(x+q*w*.46,r,z),[(0,rr*.20),(.8,rr*.18),(1,rr*.13),(1,.0001)],18)
    s.diam()
def spion(s,x,y,z,q,sz=(.095,.065),cat=True): s.c(*HIT).pipa([(q*x,y-.02,z-.01),(q*(x+.05),y+.0,z),(q*(x+.09),y+.02,z)],.016,8,6,gepeng=1.5); (s.c(*CAT()) if cat else s.c(*HIT)); s.selongsong([(y+.035,z-.045,sz[0]*.86,sz[1]*.86,sz[1]*.8,3),(y+.035,z-.01,sz[0],sz[1],sz[1]*.95,3),(y+.03,z+.035,sz[0]*.85,sz[1]*.8,sz[1]*.75,2.6),(y+.028,z+.060,sz[0]*.4,sz[1]*.4,sz[1]*.4,2.3)],20,12,miring=0.,x=q*(x+.05+sz[0])); s.c('white',0x9fb0be,.03,1.).kotak((q*(x+.05+sz[0]),y+.034,z-.0465),(sz[0]*1.5,sz[1]*1.35,.004),.002)
def gagang(s,x,y,z,q): s.c(*CAT()).pipa([(q*(x-.004),y,z-.075),(q*(x+.022),y+.002,z-.055),(q*(x+.022),y+.002,z+.055),(q*(x-.004),y,z+.075)],.010,8,14,gepeng=1.4)
def wiper(s,x0,z0,y0,x1,y1,z1): s.c(*KARET).pipa([(x0,y0,z0),((x0+x1)/2,(y0+y1)/2+.012,(z0+z1)/2+.018),(x1,y1,z1)],.006,6,8)
def lampu_sudut(b,f,dalam=None): # rumah lampu gelap mengilap + reflektor terang
    b.potong(f,('white',0x23272b,.10,.4,0)); 
def penumpang_kursi(s,z,w,y=.55,h=.62,baris=2,col=0x2a2c30,lantai=None): 
    if lantai is not None: s.c('white',0x1c1d20,.8); [s.kotak((q*w*.45,(lantai+y-.05)/2,z),(.36,y-.05-lantai,.34),.008) for q in (-1,1)]
    for q in (np.linspace(-1,1,baris) if baris>1 else [0]): s.c('kain',col,.9).kotak((q*w*.45,y,z),(.46,.14,.46),.05,seg=2).kotak((q*w*.45,y+h*.5,z-.24),(.46,h,.12),.05,R=rx(-.18),seg=2).kotak((q*w*.45,y+h+.08,z-.30),(.24,.16,.08),.035,seg=2)

def bangun_mobil(o):
    s=Rupa(); b=Bodi(s,o['K'],o.get('miring',.26),o.get('sudut',.085),o.get('mahkota',.03)); r=o['r']; Lf,Lb=o['K'][-1][0],o['K'][0][0]; ax=o['as']; Rl=r*1.17; W=max(k[3] for k in o['K'])
    if o['K'][0][0]>o['K'][-1][0]: Lf,Lb=Lb,Lf
    for z in ax: b.lubang(lambda P,z=z:np.minimum(Rl-np.hypot(P[:,1]-r,P[:,2]-z),np.abs(P[:,0])-W*.45))
    sd=lambda P:np.abs(P[:,0])-.42*W
    for pts in o['kaca']: g=poli(pts,.045); b.jendela(lambda P,g=g:np.minimum(g(P[:,2],P[:,1]),sd(P)))
    if 'pilar' in o: # pilar antar jendela hitam doff
        g=poli(o['pilar'],.02); b.potong(lambda P:np.minimum(g(P[:,2],P[:,1]),sd(P)),('white',0x141517,.35,.1,0))
    g=poli(o['depan'],.06); b.jendela(lambda P:np.minimum(g(P[:,0],P[:,1]),np.minimum(P[:,2]-o['zd'],1)),.018); g2=poli(o['belakang'],.06); b.jendela(lambda P:np.minimum(g2(P[:,0],P[:,1]),o['zb']-P[:,2]),.018)
    # garnis & bemper belakang
    zb=o['zb']; s.c('white',KRM,.12,1.).kotak((0,o['yp'][1]+.095,o['zpb']-.004),(.62,.030,.018),.006); b.garis(lambda P:P[:,1]-o.get('ybb',.52),lambda P:Lb+.42-P[:,2]); b.garis(lambda P:P[:,1]-o.get('ybd',.62)-.12*np.abs(P[:,0]),lambda P:np.minimum(np.minimum(P[:,2]-(Lf-.55),np.abs(P[:,0])-.50),1.)); b.potong(lambda P:np.minimum(np.minimum(o.get('ybh',.40)-P[:,1],Lb+.30-P[:,2]),.62-np.abs(P[:,0])),HIT); s.c('white',0xb01810,.2).cermin(lambda q:s.kotak((q*.60,.44,Lb+.045),(.13,.032,.03),.004,R=ry(-q*.45)))
    # plastik hitam bawah
    b.potong(lambda P:o.get('lis',.27)-P[:,1],HIT)
    for zc,y0,y1 in o['pintu']: # garis pintu tegak (lengkung mengikuti roda)
        b.garis(lambda P,zc=zc:P[:,2]-zc(P[:,1]) if callable(zc) else P[:,2]-zc,lambda P,y0=y0,y1=y1:np.minimum(np.minimum(P[:,1]-y0,y1-P[:,1]),sd(P)))
    if 'sill' in o: ys,za,zz=o['sill']; b.garis(lambda P:P[:,1]-ys,lambda P:np.minimum(np.minimum(P[:,2]-za,zz-P[:,2]),sd(P)))
    if 'kap' in o: zk,wk=o['kap']; b.garis(lambda P:np.abs(P[:,0])-wk-.05*(P[:,2]-zk),lambda P:np.minimum(P[:,2]-zk,P[:,1]-o['ykap'])); 
    if 'bagasi' in o: g=poli(o['bagasi'],.05); b.garis(lambda P:g(P[:,0],P[:,1]),lambda P:o['zb']+.05-P[:,2])
    # lampu depan: bentuk di proyeksi samping-depan (|x|,y)
    g=poli(o['lampu'],.018); b.potong(lambda P:np.minimum(g(np.abs(P[:,0]),P[:,1]),P[:,2]-(Lf-.62)),('white',0x30353a,.06,.5,0)); j=len(s.L)-1; g3=poli(poli_susut(np.array(o['lampu']),.014),.012); s.bagi(j,lambda P:g3(np.abs(P[:,0]),P[:,1]),('detail',0xf2f4f2,.10,2.,0)); p=s.L[-1][0]; X=np.array(o['lampu']); x0,y0=X.min(0); x1,y1=X.max(0); U=tx.LAMPU; p.T=np.c_[U[0]+(U[2]-U[0])*np.clip((np.abs(p.P[:,0])-x0)/(x1-x0),0,1),U[1]+(U[3]-U[1])*np.clip((p.P[:,1]-y0)/(y1-y0),0,1)]
    s.bagi(len(s.L)-1,lambda P,x1=x1:np.abs(P[:,0])-(x1-.075),('white',0xe88a18,.12,2.4,0))
    g=poli(o['lampub'],.018); b.potong(lambda P:np.minimum(g(np.abs(P[:,0]),P[:,1]),(Lb+.45)-P[:,2]),('detail',0xd81c14,.10,2.7,0)); p=s.L[-1][0]; X=np.array(o['lampub']); x0,y0=X.min(0); x1,y1=X.max(0); U=tx.REM; p.T=np.c_[U[0]+(U[2]-U[0])*np.clip((np.abs(p.P[:,0])-x0)/(x1-x0),0,1),U[1]+(U[3]-U[1])*np.clip((p.P[:,1]-y0)/(y1-y0),0,1)]
    s.bagi(len(s.L)-1,lambda P,y0=y0,y1=y1:np.minimum(P[:,1]-(y0+(y1-y0)*.36),(y0+(y1-y0)*.62)-P[:,1]),('white',0xe88a18,.12,2.4,0))
    # gril
    for pts,uv,col in o['gril']: g=poli(pts,.02); b.potong(lambda P:np.minimum(g(P[:,0],P[:,1]),P[:,2]-(Lf-.4)),('detail',col,.45,0.,0)); p=s.L[-1][0]; p.T=np.c_[uv[0]+(uv[2]-uv[0])*((p.P[:,0]*4)%1.0*.96+.02)*0+(uv[0]+uv[2])/2*0+uv[0]+(uv[2]-uv[0])*(.5+.48*np.clip(p.P[:,0]/max(abs(np.array(pts)[:,0]).max(),.01),-1,1)),uv[1]+(uv[3]-uv[1])*(.02+.96*np.clip((p.P[:,1]-np.array(pts)[:,1].min())/(np.ptp(np.array(pts)[:,1])),0,1))]
    for z in ax:
        for q in (1,-1): s.c(*(HIT if o.get('klad') else CAT())); spakbor(s,z,r,Rl,float(b.f(np.atleast_1d(z))[0][3])-.004,q); roda(s,q*(W-o['wb']*.5-.018),z,r,o['wb'],o.get('nj',5),o.get('pelek',0xaab0b6),q=q)
    ym=b.f(np.atleast_1d(o['zs']))[0]; 
    for q in (1,-1):
        spion(s,ym[5]-.02,ym[4]+.02,o['zs'],q)
        for z,y in o['gagang']: gagang(s,b.w(z,y),y,z,q)
        s.c('white',0xe88a18,.15,2.4).kotak((q*(b.w(o['zs']+.55,.8)-.001),.80,o['zs']+.55),(.008,.026,.055),.003) if o.get('sein',1) else 0
    plat(s,(0,o['yp'][0],Lf+.012),.40,.125,1,o.get('np',0)); plat(s,(0,o['yp'][1],o['zpb']),.40,.125,-1,o.get('np',0),o.get('mpb',0.)); s.c('white',0x8a8e92,.3,.8).cyl((-.42,o.get('yk',.235),Lb+.14),(-.42,o.get('yk',.235)-.003,Lb-.02),.026,.028,14,.004).kotak((-.42,o.get('yk',.235)+.075,Lb+.09),(.022,.12,.026),.003)
    return s,b

def mpv():
    K=[(-2.18,.40,.60,.70,.92,.68,.96),(-2.165,.36,.70,.775,.98,.755,1.06),(-2.13,.32,.775,.825,1.02,.805,1.24),(-2.08,.29,.79,.842,1.035,.825,1.46),(-2.02,.27,.80,.848,1.04,.83,1.585),(-1.94,.25,.805,.852,1.045,.834,1.645),(-1.60,.235,.81,.856,1.045,.838,1.69),(-.8,.23,.812,.858,1.035,.84,1.712),(0,.23,.812,.858,1.02,.84,1.705),(.45,.23,.812,.858,1.01,.84,1.675),(.70,.23,.812,.858,1.005,.838,1.60),(1.02,.23,.81,.856,1.0,.834,1.365),(1.30,.23,.808,.852,.985,.825,1.135),(1.43,.235,.805,.848,.965,.812,1.042),(1.62,.24,.80,.842,.93,.795,1.0),(1.90,.25,.785,.822,.865,.76,.935),(2.05,.27,.755,.792,.81,.72,.875),(2.13,.29,.71,.745,.75,.67,.80),(2.175,.33,.62,.66,.69,.58,.715),(2.19,.38,.50,.54,.64,.46,.655)]
    return bangun_mobil(dict(K=K,r=.315,**{'as':(1.385,-1.365)},wb=.195,
        kaca=[[(.76,1.045),(-.06,1.075),(-.06,1.565),(.40,1.545),(.60,1.40)],[(-.17,1.08),(-1.02,1.10),(-1.05,1.575),(-.17,1.572)],[(-1.14,1.105),(-1.88,1.12),(-1.80,1.53),(-1.14,1.57)]],
        pilar=[(.10,1.06),(-1.5,1.09),(-1.5,1.585),(.10,1.575)],depan=[(-.70,1.05),(.70,1.05),(.585,1.60),(-.585,1.60)],zd=.55,belakang=[(-.66,1.13),(.66,1.13),(.56,1.555),(-.56,1.555)],zb=-1.93,
        pintu=[(-.115,.33,1.60),(lambda y:.86-.10*sm(.9,.3,y),.33,1.02),(lambda y:-1.09+.16*sm(.95,.45,y)*0+.30*sm(.80,.42,y),.33,1.60)],sill=(.325,-.78,.80),lis=.315,kap=(1.40,.66),ykap=.80,bagasi=[(-.70,.50),(.70,.50),(.64,1.62),(-.64,1.62)],
        lampu=[(.40,.74),(.52,.70),(.80,.76),(.80,.90),(.72,.90),(.46,.80)],lampub=[(.62,.92),(.86,.90),(.86,1.30),(.70,1.34)],
        gril=[([(-.38,.70),(.38,.70),(.42,.79),(-.42,.79)],tx.KISI,0xb8bcc0),([(-.50,.38),(.50,.38),(.56,.56),(-.56,.56)],tx.GRIL,0x8a8a8c)],
        zs=.70,gagang=[(-.02,.90),(-.98,.92)],yp=(.60,.74),zpb=-2.178,np=0))[0]
def city():
    K=[(-1.86,.42,.55,.64,.86,.62,.90),(-1.845,.37,.66,.735,.93,.715,1.0),(-1.80,.32,.735,.785,.975,.765,1.13),(-1.73,.28,.755,.805,.995,.785,1.27),(-1.62,.25,.765,.815,1.0,.795,1.375),(-1.35,.225,.775,.822,1.005,.80,1.455),(-.8,.215,.78,.826,.995,.803,1.50),(-.1,.215,.78,.826,.98,.803,1.49),(.35,.215,.78,.826,.97,.80,1.415),(.72,.215,.778,.824,.96,.796,1.21),(1.02,.22,.775,.818,.94,.785,1.01),(1.14,.225,.77,.812,.915,.77,.955),(1.35,.235,.755,.798,.87,.745,.905),(1.60,.255,.72,.762,.795,.70,.83),(1.74,.285,.66,.70,.715,.63,.75),(1.80,.33,.56,.60,.65,.53,.68),(1.82,.38,.44,.48,.60,.42,.62)]
    return bangun_mobil(dict(K=K,r=.292,**{'as':(1.165,-1.215)},wb=.18,kaca=[[(.55,1.005),(-.20,1.025),(-.20,1.39),(.12,1.365),(.34,1.235)],[(-.30,1.03),(-1.05,1.045),(-1.18,1.30),(-1.0,1.385),(-.30,1.395)]],pilar=[(-.05,1.02),(-.75,1.03),(-.75,1.40),(-.05,1.395)],depan=[(-.66,.99),(.66,.99),(.56,1.41),(-.56,1.41)],zd=.28,belakang=[(-.58,1.045),(.58,1.045),(.50,1.36),(-.50,1.36)],zb=-1.52,
        pintu=[(-.25,.31,1.42),(lambda y:.66-.10*sm(.9,.3,y),.31,.98),(lambda y:-1.06+.24*sm(.85,.45,y),.31,1.10)],sill=(.305,-.80,.60),kap=(1.10,.62),ykap=.72,bagasi=[(-.62,.55),(.62,.55),(.56,1.42),(-.56,1.42)],
        lampu=[(.38,.66),(.52,.60),(.76,.68),(.77,.83),(.62,.80),(.42,.72)],lampub=[(.52,.82),(.80,.80),(.80,1.03),(.60,1.03)],gril=[([(-.30,.655),(.30,.655),(.34,.70),(-.34,.70)],tx.KISI,0x9a9ea2),([(-.42,.35),(.42,.35),(.50,.54),(-.50,.54)],tx.GRIL,0x8a8a8c)],zs=.50,gagang=[(-.16,.86),(-.96,.90)],yp=(.585,.66),zpb=-1.862,np=1,nj=6))[0]
