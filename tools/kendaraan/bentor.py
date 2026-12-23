# Bentor (becak motor) gaya Gorontalo: kabin kecil beroda dua di depan, motor bebek menempel rapat di belakangnya, atap panjang menaungi pengemudi.
from baru import *
from mobil import sm, poli
MZ=-.44 # geseran motor
ZR,RR=.47,.285 # as & jari-jari roda kabin
HTM2=0x17181a
def xsisi(y,z): # setengah lebar dinding kabin: menggembung di bibir roda, melebar di kaki depan
    d=np.hypot(y-RR,z-ZR); return .462+.058*np.exp(-((d-.345)/.055)**2)*np.clip((y-.24)/.12,0,1)+.050*sm(.72,1.25,z)*sm(.80,.30,y)-.012*sm(.7,1.0,y)
def lembaran(s,q,x,zz,yy,f,st,nz=56,ny=34,tebal=.012,sudut=60): # dinding tipis dua sisi; f(y,z)>0 = ada
    Z,Y=np.meshgrid(np.linspace(*zz,nz),np.linspace(*yy,ny)); P=np.c_[q*x(Y,Z).ravel(),Y.ravel(),Z.ravel()]; I=grid(nz,ny); luar=A(q*9,.6,.5); inn=A(0,.6,.5)
    for off,ke in ((0,inn),(-tebal,luar)):
        s.c(*st).add(P+A(q*off,0,0),I,sudut,keluar=ke); s.L[-1][0].potong(f(s.L[-1][0].P))
    return len(s.L)-2
def tabung(s,pts,r,st,seg=8,n=None): return s.c(*st).pipa(pts,r,seg,n)
def pita(s,q,K,col,ang,n=30): # sapuan cat di dinding samping: K = [(z, y, setengah lebar)]
    Q=cr(np.array(K,float),n); T=np.gradient(Q[:,:2],axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); P=[]
    for u in (-1,0,1): z=Q[:,0]-T[:,1]*Q[:,2]*u; y=Q[:,1]+T[:,0]*Q[:,2]*u; P.append(np.c_[q*(xsisi(y,z)+ang),y,z])
    s.c('white',col,.32,.03).add(np.concatenate(P),grid(n,3),80,keluar=A(0,.7,.5)); s.L[-1][0].huruf=True
def garisP(pts,r=.05,n=7,tutup=True): # sudut-sudut poligon dibulatkan -> jalur
    P=[A(*p) for p in pts]; m=len(P); O=[]
    for i in range(m):
        a,b,c=P[i-1],P[i],P[(i+1)%m]; u,v=(a-b),(c-b); lu,lv=np.linalg.norm(u),np.linalg.norm(v); k=min(r,lu*.45,lv*.45); p0,p1=b+u/lu*k,b+v/lv*k; O+=[(1-t)**2*p0+2*t*(1-t)*b+t*t*p1 for t in np.linspace(0,1,n)]
    return O+[O[0]] if tutup else O
def motor_belakang(s):
    B=bebek(); n0=len(s.L)
    # buang roda depan, garpu, spatbor depan, tameng kaki, lampu depan, sein depan, plat depan
    ambil(s,B,lambda c,p:not(p.P[:,2].min()>.30 and c[1]<.80) and not(c[2]>.36 and c[1]<.93) and not(c[2]>.44) and not(p.P[:,2].max()>.50 and p.P[:,1].min()<.6 and c[2]>.0),(0,0,MZ))
    # rangka tulang yang telanjang + tutup karburator, seperti motor bentor sungguhan
    R=('white',0x232529,.45,.5,0); tabung(s,[(0,.96,-.115),(0,.84,-.155),(0,.66,-.255),(0,.52,-.40)],.026,R,12,20); s.cermin(lambda q:tabung(s,[(q*.022,.90,-.13),(q*.075,.66,-.17),(q*.088,.44,-.20),(q*.085,.33,-.30)],.013,R,8,18)); s.c('white',0x8d9196,.5,.35).selongsong([(.60,-.185,.045,.05,.05,3),(.58,-.24,.062,.085,.09,3),(.555,-.30,.05,.06,.07,3)],16,10,miring=-.7)
def bentor():
    s=Rupa(); C=('white',0xffffff,.24,.05,1); HP=('white',HTM2,.42,.05,0); TR=('white',0xffffff,.28,.1,1); PTH=('white',PT,.35,.02,0); KN=('white',0xf0c020,.35,.03,0); KRO=('white',KRM,.12,1.,0)
    motor_belakang(s)
    # ---- roda kabin ----
    for q in (1,-1):
        x=q*.500; s.ban(x,ZR,RR,.080,.222,tapak=.45,seg=44); s.pelek(x,ZR,RR,.226,.050,6,0xc9ccd0,kasar=.22,logam=.9); s.putar(RR,ZR).c('white',0x9a9ea4,.35,.85).lathe((x-q*.075,RR,ZR),(x-q*.03,RR,ZR),[(0,.05),(.2,.085),(1,.090),(1,.02)],24).diam()
        # rumah roda bagian dalam & penahan lumpur
        s.c(*HP).lathe((q*.36,RR,ZR),(q*.462,RR,ZR),[(0,.328),(1,.330)],30,tutup=False); s.L[-1][0].potong(s.L[-1][0].P[:,1]-.24); s.c(*HP).lathe((q*.358,RR,ZR),(q*.362,RR,ZR),[(0,.328),(0,.03),(1,.03),(1,.328)],24,tutup=False); s.L[-1][0].potong(s.L[-1][0].P[:,1]-.24)
        s.c('ban',0x2a2a2c,.95).kotak((q*.505,.285,.085),(.135,.40,.010),.004,R=rx(.05)); s.c('white',0xc0140e,.25).kotak((q*.505,.36,.078),(.07,.035,.006),.002)
        tabung(s,[(q*.34,.44,.12),(q*.40,.36,.28),(q*.42,.30,.47),(q*.40,.36,.66),(q*.34,.42,.80)],.016,('white',0x2c2f34,.5,.6,0),8,20)
    s.c('white',0x26282c,.45,.6).cyl((-.50,RR,ZR),(.50,RR,ZR),.017,seg=12)
    # ---- dinding samping berlukis ----
    bd=poli([(.085,.455),(.085,1.0),(.62,1.0),(.75,.92),(.87,.76),(.98,.61),(1.10,.51),(1.24,.44),(1.31,.36),(1.30,.225),(.86,.205),(.70,.25),(.30,.30)],.02); lub=lambda P:np.hypot(P[:,1]-RR,P[:,2]-ZR)-.330
    f=lambda P:np.minimum(bd(P[:,2],P[:,1]),lub(P)); tepi=[(.085,.44),(.085,1.0),(.62,1.0),(.75,.92),(.87,.76),(.98,.61),(1.10,.51),(1.24,.44),(1.31,.36),(1.30,.225),(.80,.205)]
    for q in (1,-1):
        i=lembaran(s,q,xsisi,(.06,1.34),(.18,1.02),f,C,64,40)
        # lukisan: sapuan api dari bibir roda menuju hidung, dicat sebagai pita mulus
        for K,cw,ang in (([(.10,.800,.004),(.22,.775,.030),(.42,.722,.046),(.62,.706,.040),(.80,.640,.034),(.96,.520,.024),(1.10,.415,.004)],0xf0c020,.0060),([(.13,.845,.003),(.26,.838,.016),(.44,.795,.024),(.62,.768,.018),(.76,.720,.003)],0xf0c020,.0060),([(.16,.788,.003),(.30,.756,.016),(.46,.722,.024),(.62,.704,.020),(.80,.638,.017),(.94,.532,.010),(1.04,.455,.003)],0xe2571c,.0095),([(.24,.690,.002),(.40,.668,.010),(.60,.655,.012),(.78,.585,.009),(.92,.490,.002)],PT,.0065)): pita(s,q,K,cw,ang)
        s.bagi(i,lambda P:np.minimum(.006-np.abs(P[:,1]-.972),.70-P[:,2]),PTH); s.bagi(i,lambda P:np.minimum(.030-np.abs(P[:,1]-(.300-.02*(P[:,2]-1.))),P[:,2]-.86),PTH)
        s.c(*PTH); huruf(s,'PUTRA BAHARI',(q*(float(xsisi(.885,.36))+.004),.885,.355),(0,0,-q),(0,1,0),.072)
        tabung(s,[(q*(float(xsisi(y,z))+.002),y,z) for y,z in [(b,a) for a,b in tepi]],.0095,PTH if 0 else TR,8,70)
        tabung(s,[(q*(float(xsisi(RR+.331*np.sin(t),ZR+.331*np.cos(t)))+.004),RR+.331*np.sin(t),ZR+.331*np.cos(t)) for t in np.linspace(-.12,np.pi+.02,26)],.0085,PTH,8,52)
        # dinding dalam (sisi bangku & kaki)
        dl=poli([(.09,.36),(.09,1.0),(.62,1.0),(.75,.92),(.87,.76),(.98,.61),(1.10,.51),(1.22,.45),(1.22,.36)],.01); lembaran(s,q,lambda Y,Z:np.full(Y.shape,.437),(.08,1.24),(.34,1.01),lambda P:dl(P[:,2],P[:,1]),('white',0x2b2e33,.6,.05,0),30,18,.006)
        # ---- panel jendela hitam berbingkai ----
        xp=lambda Y,Z:.462-.045*(Y-1.0)/.66; pn=poli([(.085,.985),(.700,.985),(.640,1.17),(.500,1.665),(.085,1.665)],.02); J=[[(.215,1.235),(.440,1.235),(.420,1.600),(.215,1.600)],[(.115,1.06),(.170,1.06),(.170,1.60),(.115,1.60)],[(.215,1.045),(.440,1.045),(.440,1.185),(.215,1.185)],[(.490,1.060),(.640,1.060),(.590,1.225),(.500,1.545),(.480,1.545)]]; G=[poli(j,.035) for j in J]
        lembaran(s,q,xp,(.08,.72),(.98,1.67),lambda P:np.minimum(pn(P[:,2],P[:,1]),-np.max([g(P[:,2],P[:,1]) for g in G],0)),HP,44,64,.014)
        for j in J: tabung(s,[(q*(float(xp(p[1],p[0]))+.001),p[1],p[0]) for p in garisP(j,.045,5)],.0055,TR,6,60)
        tabung(s,[(q*(float(xp(y,z))),y,z) for z,y in ((.085,.99),(.085,1.665))],.0125,TR,8,2); tabung(s,[(q*float(xp(y,z)),y,z) for z,y in ((.705,.99),(.645,1.17),(.503,1.665))],.0125,TR,8,24)
        # palang masuk rangkap dari jendela ke hidung
        for o in (0,.045): tabung(s,[(q*(.452-o),1.015,.70),(q*(.462-o),.72,.95),(q*(.470-o),.45,1.215)],.0095,TR,8,16)
        # lampu bulat krom + sein, tertanam di bahu dinding
        s.c(*KRO).bola((q*.500,.800,.815),(.058,.058,.066),18,10); lampu(s,(q*.500,.806,.856),(.055,.055),.026,tx.LAMPU,2.,0xf6f7f2,nrm=A(0,.10,1),n=2.); s.c(*KRO).bola((q*.512,.655,.930),(.043,.043,.050),16,9); lampu(s,(q*.512,.660,.960),(.041,.041),.022,tx.LAMPU,2.,0xf6f7f2,nrm=A(0,.10,1),n=2.)
        s.c('white',PLS,.45).kotak((q*.505,.535,1.055),(.062,.062,.075),.014,seg=2); s.c('white',0xe88a18,.12,2.4).kotak((q*.505,.538,1.096),(.050,.046,.014),.006)
        s.c('white',PLS,.45).kotak((q*.375,.515,.070),(.145,.085,.040),.010); s.c('detail',0xd81c14,.12,2.7).kotak((q*.402,.515,.047),(.080,.066,.014),.005); s.c('white',0xe88a18,.15,2.4).kotak((q*.330,.515,.047),(.046,.066,.014),.005)
    # ---- hidung, bemper, lantai ----
    s.c(*C).lembar([(.440,1.215,.512,.010,.0),(.415,1.300,.514,.050,.0),(.360,1.345,.512,.080,.0),(.285,1.350,.508,.085,.0),(.235,1.325,.500,.080,.0)],.012,31,20,balik=False,p=2.4); 
    zh=lambda x,y:np.interp(y,[.235,.285,.360,.415,.440],[1.325,1.350,1.345,1.300,1.215])+np.interp(y,[.235,.285,.360,.415,.440],[.080,.085,.080,.050,.010])*(1-np.abs(x/.51)**2.4)
    for q in (1,-1): # sayap cat di kiri-kanan plat
        for x0,x1,h0,h1,cw,ang in ((.150,.440,.034,.004,PT,.004),(.165,.380,.019,.002,0xf0c020,.0065)):
            t=np.linspace(0,1,14); X=x0+(x1-x0)*t; Yc=.322+.055*t**1.4; H=h0*(1-t)**.8+h1; P=[np.c_[q*X,Yc+H*u,zh(X,Yc+H*u)+ang] for u in (-1,0,1)]; s.c('white',cw,.32,.03).add(np.concatenate(P),grid(14,3),80,keluar=A(0,.3,.5)); s.L[-1][0].huruf=True
    tabung(s,[(-.525,.235,.88),(-.532,.225,1.16),(-.49,.225,1.345),(-.30,.225,1.415),(0,.225,1.440),(.30,.225,1.415),(.49,.225,1.345),(.532,.225,1.16),(.525,.235,.88)],.021,HP,10,54); tabung(s,[(-.50,.448,1.225),(-.30,.452,1.262),(0,.455,1.275),(.30,.452,1.262),(.50,.448,1.225)],.011,TR,8,26); plat(s,(0,.318,1.448),.23,.085,1,2,-.05)
    s.c('ban',0x3a3a3d,.95).kotak((0,.405,.96),(.88,.018,.66),.004,k=4.); s.c('white',0x26282c,.6,.3).kotak((0,.385,.62),(.88,.020,1.10),.004)
    for z in (.74,.86,.98,1.10): s.c('ban',0x232325,.95).kotak((0,.417,z),(.80,.008,.022),.003)
    # ---- bangku belang ----
    s.c(*C).kotak((0,.505,.625),(.866,.175,.016),.006); s.c('white',0x1b1c1f,.6).kotak((0,.505,.6345),(.62,.105,.006),.002); [s.c('white',0x8a8e92,.4,.7).cyl((-.31,y,.640),(.31,y,.640),.0045,seg=6) for y in np.linspace(.462,.548,4)]
    for x,w,cw in ((-.340,.190,0x1a1a1c),(-.150,.186,0xeeece4),(.036,.186,0x1a1a1c),(.0,.0,0),(.222,.186,0xeeece4),(.380,.128,0x1a1a1c)):
        if not w: continue
        s.c('kain',cw,.50).kotak((x,.655,.395),(w,.125,.480),.045,seg=3).kotak((x,.945,.170),(w,.560,.095),.040,R=rx(-.13),seg=3)
    # ---- punggung kabin: panel cat, pengeras suara, rak ----
    s.c(*C).kotak((0,.725,.085),(.900,.545,.016),.006); s.c('white',0x55595e,.55,.1).kotak((0,.765,.074),(.70,.31,.010),.004)
    for x,y,r in ((-.225,.765,.110),(.225,.765,.110),(0,.835,.055),(0,.700,.055)):
        a,b=(x,y,.070),(x,y,.040); s.c(*KRO).lathe((x,y,.069),(x,y,.058),[(0,r*1.06),(1,r*1.06),(1,r*.94),(.2,r*.94)],26,tutup=False); s.c('white',0x111214,.7).lathe((x,y,.066),(x,y,.0665),[(0,r*.95),(1,r*.95)],22); s.c('white',0x1d1e21,.55).lathe((x,y,.0655),(x,y,.050),[(0,r*.90),(.35,r*.82),(-.1,r*.42),(.55,r*.36),(1,r*.20),(1.1,.0001)],24)
    s.c(*HP).kotak((0,1.006,.055),(.900,.022,.165),.009,seg=2); tabung(s,[(-.45,1.008,-.030),(0,1.008,-.036),(.45,1.008,-.030)],.0105,TR,8,14)
    # kaitan motor ke kabin
    R=('white',0x26282c,.45,.6,0); s.cermin(lambda q:tabung(s,[(q*.085,.40,-.30),(q*.16,.42,-.10),(q*.33,.43,.12)],.019,R,10,14)); s.cermin(lambda q:tabung(s,[(q*.02,.90,-.115),(q*.10,.93,-.03),(q*.20,.965,.06)],.013,R,8,14)); s.cermin(lambda q:tabung(s,[(q*.05,.62,-.27),(q*.14,.55,-.08),(q*.26,.50,.08)],.012,R,8,14))
    # ---- atap: kulit hitam melengkung, menjulur ke belakang di atas pengemudi ----
    nx,nz=35,46; z=np.linspace(1.00,-1.10,nz); yc=np.interp(z,[-1.10,-.80,-.45,-.10,.10,.45,.70,.90,1.00],[2.075,1.995,1.905,1.835,1.810,1.800,1.785,1.735,1.690]); w=np.interp(z,[-1.10,-1.02,-.80,-.40,.0,.10,.62,.80,.94,1.00],[.26,.385,.475,.555,.625,.640,.640,.590,.500,.440]); from scipy.ndimage import gaussian_filter1d as gf; yc=gf(yc,2.0,mode='nearest'); w=gf(w,1.2,mode='nearest'); jt=np.interp(z,[-1.10,-.6,.0,.5,1.0],[.045,.075,.120,.130,.075])
    u=np.linspace(-1,1,nx); kb=np.exp(-((z-.34)/.30)**4); P=[]
    for k in range(nz): P.append(np.stack([u*w[k],yc[k]-jt[k]*np.abs(u)**2.3+.022*kb[k]*(1-sm(.40,.56,np.abs(u))),np.full(nx,z[k])],1))
    P=np.array(P); Q=P.reshape(-1,3); s.c('kain',0x202226,.36).add(Q,grid(nx,nz),75,keluar=A(0,0,.2),k=1.5); s.c('kain',0x3b3e45,.75).add(Q-A(0,.010,0),grid(nx,nz),75,keluar=A(0,9,.2),k=1.5)
    ring=np.concatenate([P[:,0],P[-1,1:],P[::-1,-1][1:],P[0,::-1][1:]])-A(0,.005,0); tabung(s,ring[::2],.0115,TR,8,120)
    s.cermin(lambda q:tabung(s,[(q*.425,1.655,.10),(q*.445,1.75,-.15),(q*.43,1.835,-.50),(q*.36,1.955,-.86)],.011,TR,8,22)); tabung(s,[(-.425,1.665,.10),(0,1.70,.10),(.425,1.665,.10)],.011,TR,8,10); tabung(s,[(-.42,1.665,.50),(0,1.705,.52),(.42,1.665,.50)],.011,TR,8,10); tabung(s,[(-.424,1.850,-.55),(0,1.885,-.56),(.424,1.850,-.55)],.009,TR,8,10)
    return s
