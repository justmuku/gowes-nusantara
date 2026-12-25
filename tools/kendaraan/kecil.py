# Muatan motor (sayur, galon, kerupuk), becak, gerobak bakso, sepeda warga
import json, subprocess
from besar import *
import motor
def rak(s,x,z,w,d,y,t=.012): s.c('white',0x3a3c40,.5,.6); [s.pipa([(x-w/2,y,zz),(x+w/2,y,zz)],t*.7,6,2) for zz in np.linspace(z-d/2,z+d/2,5)]; s.pipa([(x-w/2,y,z-d/2),(x+w/2,y,z-d/2),(x+w/2,y,z+d/2),(x-w/2,y,z+d/2),(x-w/2,y,z-d/2)],t,6,5)
def kantong(s,c,h,r,rng,isi): # plastik bening berisi sayur, digantung
    s.c('white',0xd8dcdc,.25).lathe(A(*c)-A(0,.0,0),A(*c)-A(0,.095,0),[(0,.004),(.4,.012),(.75,r*.55),(1,r*.62)],8,tutup=False); b=A(*c)-A(0,.06+h*.55,0)
    if isi==0: s.c('white',0xc83018,.22); [s.bola(b+rng.uniform(-1,1,3)*[r*.55,h*.35,r*.55],(r*.42,r*.40,r*.42),7,5) for _ in range(7)]
    elif isi==1: s.c('white',0xd83a1c,.3); [s.pipa([b+rng.uniform(-1,1,3)*[r*.5,h*.3,r*.5]+A(0,.04,0),b+rng.uniform(-1,1,3)*[r*.5,h*.3,r*.5],b+rng.uniform(-1,1,3)*[r*.5,h*.35,r*.5]-A(0,.03,0)],[.007,.009,.003],5,5) for _ in range(9)]
    elif isi==2: ikat(s,b,rng)
    elif isi==3: s.c('white',0xf0e2c0,.5); [s.bola(b+rng.uniform(-1,1,3)*[r*.55,h*.38,r*.55],(r*.36,r*.40,r*.36),7,5) for _ in range(7)]
    elif isi==4: s.c('white',0xf2efe6,.55); [s.kotak(b+A(0,(i-1.5)*h*.2,0),(r*1.3,h*.17,r*1.1),.006) for i in range(4)]
    else: s.c('white',0x8a3a58,.35); [s.bola(b+rng.uniform(-1,1,3)*[r*.55,h*.38,r*.55],(r*.30,r*.33,r*.30),6,4) for _ in range(9)]
def sayur():
    s=motor.bebek(); g=np.random.default_rng(4); rak(s,0,-.70,1.26,.62,.905); s.c('wood',0xd8b080,.8).kotak((0,.925,-.70),(1.30,.022,.64),.005,k=2.)
    for q in (1,-1):
        rak(s,q*.47,-.66,.36,.78,.345); peti(s,(q*.47,.36,-.66),(.38,.36,.80),0xc8a070); sayur_pile(s,q*.47,-.66,.36,.80,.66,.20,g,20); s.c('white',0x3a3c40,.5,.6); [s.pipa([(q*.29,.35,z),(q*.20,.90,z)],.010,6,2) for z in (-1.0,-.36)]
        for z in (-.99,-.41): s.c('wood',0xb8905c,.8).kotak((q*.62,1.40,z),(.028,.95,.028),.004,k=2.)
    for z in (-.99,-.41): s.c('wood',0xb8905c,.8).kotak((0,1.86,z),(1.30,.028,.028),.004,k=2.)
    for q in (1,-1): s.c('wood',0xb8905c,.8).kotak((q*.62,1.86,-.70),(.028,.028,.62),.004,k=2.)
    s.c('wood',0xb8905c,.8).kotak((0,1.86,-.70),(1.28,.024,.024),.004,k=2.); peti(s,(-.32,.94,-.70),(.60,.22,.56),0xc8a070); peti(s,(.32,.94,-.70),(.60,.22,.56),0xc8a070); sayur_pile(s,-.32,-.70,.58,.56,1.06,.16,g,20); sayur_pile(s,.32,-.70,.58,.56,1.06,.16,g,20)
    k=0
    for z in (-.99,-.70,-.41):
        for i in range(7): kantong(s,(-.54+i*.18+g.uniform(-.02,.02),1.85,z),g.uniform(.13,.20),.062,g,(k*5+i)%6); k+=1
    s.c('white',0x7fae48,.6); [s.pipa([(x,1.10,-.55),(x+g.uniform(-.05,.05),1.38,-.52),(x+g.uniform(-.12,.12),1.60,-.45)],[.012,.010,.005],6,6) for x in np.linspace(-.5,.5,9)]
    nx,nz=13,9; X,Z=np.meshgrid(np.linspace(-.70,.70,nx),np.linspace(-1.08,-.32,nz)); s.c('terpal',0xf0b070,.8).add(np.c_[X.ravel(),(1.90+.03*np.cos(X*9)*np.cos(Z*11)-.05*np.abs(X/.7)**4).ravel(),Z.ravel()],grid(nx,nz),70,keluar=A(0,0,-.7),k=1.2); dbl(s,.003); return s
def galon():
    s=motor.bebek()
    for q in (1,-1):
        rak(s,q*.40,-.64,.36,.86,.315); s.c('white',0x3a3c40,.5,.6); [s.pipa([(q*.24,.32,z),(q*.225,.70,z),(q*.215,.862,z),(q*.12,.880,-.99 if z<-.6 else -.37)],.011,6,10) for z in (-1.02,-.26)]; s.pipa([(q*.232,.60,-1.02),(q*.56,.60,-1.03),(q*.58,.60,-1.0),(q*.58,.60,-.28),(q*.56,.60,-.25),(q*.232,.60,-.26)],.009,6,20)
        for z in (-.85,-.43): s.c('white',0x5fb4dc,.06,.12); s.lathe((q*.40,.33,z),(q*.40,.83,z),[(0,.10),(.01,.128),(.05,.135),(.20,.135),(.23,.128),(.26,.135),(.45,.135),(.48,.128),(.51,.135),(.70,.135),(.80,.118),(.89,.060),(.93,.032),(1,.030)],22); s.c('white',0x1c58b0,.45).lathe((q*.40,.815,z),(q*.40,.848,z),[(0,.036),(.8,.036),(1,.030),(1,.0001)],16)
    rak(s,0,-.68,.62,.62,.895); [s.kotak((q*.09,.872,z),(.035,.05,.04),.004) for q in (1,-1) for z in (-.52,-.68)]
    for x in (-.155,.155):
        for z in (-.83,-.53): s.c('white',0x3f9a34,.38,.1).lathe((x,.91,z),(x,1.17,z),[(0,.095),(.03,.115),(.10,.133),(.5,.138),(.88,.128),(.97,.10),(1,.055)],22); s.c('white',0x3f9a34,.38,.1).lathe((x,1.155,z),(x,1.255,z),[(0,.094),(1,.094),(1,.088),(0,.088)],22,tutup=False); s.c('white',0xb89a4a,.35,.8).cyl((x,1.165,z),(x,1.225,z),.018,.014,10,.003); s.c('white',0xf2f2ee,.5).lathe((x,1.03,z),(x,1.06,z),[(0,.1395),(1,.1395)],22,tutup=False)
    s.c('ban',0x3a3a3c,.9).pipa([(-.285,1.0,-.965),(0,1.01,-.975),(.285,1.0,-.965),(.298,1.0,-.68),(.285,1.0,-.395),(0,1.01,-.385),(-.285,1.0,-.395),(-.298,1.0,-.68),(-.285,1.0,-.965)],.010,6,40); return s
def kerupuk():
    s=motor.bebek(); g=np.random.default_rng(8)
    for q in (1,-1):
        x=q*.47; s.c('white',0xb8bcc0,.32,.8); [s.kotak((x+a*.195,.98,-.66+b*.385),(.030,1.24,.030),.004) for a in (-1,1) for b in (-1,1)]; [s.kotak((x,y,-.66),(.42,.028,.80),.004) for y in (.36,.78,1.19,1.60)]; s.kotak((x-q*.20,.98,-.66),(.006,1.22,.77),.001)
        for y in (.38,.80,1.21):
            for a in range(5): # kerupuk bulat berlapis menghadap luar, sedikit acak
                for w_ in range(8):
                    for lp in (0,1):
                        s.c('white',[0xf2d8a0,0xf6e6c4,0xeab888,0xf4c8a8,0xf0dcb0][g.integers(5)],.6); c=A(x+q*(.185-.05*lp+g.uniform(-.012,.012)),y+.05+a*.066+(lp*.03),-.66-.315+w_*.09+(a%2)*.045+g.uniform(-.012,.012)); R=rz(q*(-1.35+g.uniform(-.35,.35)))@ry(g.uniform(0,6)); th=np.arange(8)/8*2*np.pi; P=np.vstack([np.stack([np.cos(th)*.050,.010*np.cos(th*3+a),np.sin(th)*.048],1),A(0,.013,0)])@R.T+c; s.add(P,[[8,i_,(i_+1)%8] for i_ in range(8)]+[[8,(i_+1)%8,i_] for i_ in range(8)],70,keluar=False)
    s.c('white',0x3a3c40,.5,.6); [s.pipa([(-.48,y,z),(.48,y,z)],.012,6,2) for y in (.40,1.58) for z in (-.95,-.38)]; rak(s,0,-.68,.52,.60,.895)
    for i in range(6):
        c=A((i%2-.5)*.27,1.08+(i//2)*.24+g.uniform(-.02,.02),-.66+g.uniform(-.05,.05)); s.c('karung',[0xffe8c0,0xfff0d8,0xffd8b0][i%3],.35).bola(c,(.145,.135,.27),14,9); s.c('white',0xc83028,.5).lathe(c+A(0,.045,-.235),c+A(0,.085,-.315),[(0,.02),(.3,.012),(1,.05)],9,tutup=False)
    return s
def becak():
    s=Rupa(); r=.32; jr=lambda x,z:(s.ban(x,z,r,.040,r-.035,seg=36),s.putar(r,z).c('white',0xb8bcc0,.3,.9).lathe((x-.016,r,z),(x+.016,r,z),[(0,r-.036),(0,r-.052),(1,r-.052),(1,r-.036)],36,tutup=False).lathe((x-.05,r,z),(x+.05,r,z),[(0,.018),(.3,.024),(.7,.024),(1,.018)],10),[s.pipa([(x+(.03 if i%2 else -.03),r,z),(x,r+np.cos(i/18*6.2832)*(r-.05),z+np.sin(i/18*6.2832)*(r-.05))],.0022,4,2,tutup=False) for i in range(18)],s.diam())
    jr(-.52,.62); jr(.52,.62); jr(0,-.86); RG=lambda:s.c('white',0x1c5a9a,.35,.2)
    C=lambda:s.c('white',0xffffff,.32,.04,1); K=lambda:s.c('white',0xf0c828,.35,.03)
    # bak penumpang melengkung
    for q in (1,-1):
        th=np.linspace(0,1,14); P=[]; 
        for v in (0,1): P.append(np.stack([np.full(14,q*(.445+.012*v*0)),np.where(v==0,.56-.05*np.sin(th*np.pi),1.02-.36*sm(.35,1.,th)+.03*np.sin(th*3)),.18+th*.86],1))
        F=np.concatenate(P); G=F-A(q*.022,0,0); I=grid(14,2); n=len(F); E=[]; ring=list(range(14))+list(range(27,13,-1)); 
        for a,b in zip(ring,ring[1:]+ring[:1]): E+=[[a,b,b+n],[a,b+n,a+n]]
        C().add(np.vstack([F,G]),np.r_[I,I[:,::-1]+n,np.array(E)],35); K().pipa([(q*.445,1.02-.36*sm(.35,1.,t)+.03*np.sin(t*3)+.008,.18+t*.86) for t in th],.013,8,28)
        s.c('white',0xf4f2ea,.4).lathe((q*.446,.80,.46),(q*.452,.80,.46),[(0,.0001),(0,.10),(1,.10),(1,.0001)],20); s.c('white',0xc82820,.4).lathe((q*.4505,.80,.46),(q*.455,.80,.46),[(0,.0001),(0,.055),(1,.055),(1,.0001)],5)
        s.c('white',0xc8ccd0,.2,.9).pipa([(q*.446,r+.345,.345),(q*.47,r+.36,.40),(q*.52,r+.39,.62),(q*.50,r+.33,.90)],.012,8,14,gepeng=2.6); RG().pipa([(q*.44,.55,.62),(q*.50,.36,.62)],.016,8,2)
        # rangka tenda
        s.c('white',0xb8bcc0,.25,.9).pipa([(q*.455,.98,.24),(q*.48,1.60,.22),(q*.40,1.80,.24)],.011,8,14).pipa([(q*.455,.84,.80),(q*.50,1.50,.95),(q*.40,1.70,.98)],.011,8,14)
    C().kotak((0,.555,.62),(.88,.030,.86),.008).kotak((0,.78,.19),(.88,.48,.028),.01); C().lembar([(.60,1.04,.44,.02,0),(.50,1.12,.42,.02,0),(.42,1.14,.36,.01,0)],.02,13,8,balik=False); s.c('kain',0xb02828,.8).kotak((0,.70,.40),(.84,.13,.42),.045,seg=2).kotak((0,.95,.245),(.84,.44,.09),.04,R=rx(-.08),seg=2); s.c('wood',0xa87848,.8).kotak((0,.575,.86),(.84,.014,.34),.003,k=2.)
    nx,nz=15,11; X,Zz=np.meshgrid(np.linspace(-.52,.52,nx),np.linspace(.12,1.08,nz)); u=np.abs(X/.52); Y=1.84-.17*u**3.2-.10*((Zz-.55)/.55)**2*np.sign(Zz-.55)*.6-.02*np.cos(Zz*18); s.c('terpal',0xffffff,.75).add(np.c_[X.ravel(),Y.ravel(),Zz.ravel()],grid(nx,nz),70,keluar=A(0,1.,.5),k=1.4); dbl(s,.003); s.c('terpal',0xe0e0ff,.8).lembar([(1.80,.125,.46,-.0,0),(1.45,.13,.47,.0,0),(1.05,.15,.45,.0,0)],.004,11,8)
    # rangka belakang + sadel + setang dorong
    RG().pipa([(0,.52,.20),(0,.46,-.10),(0,.42,-.26)],.022,10,12).pipa([(0,.42,-.26),(0,.94,-.50)],.020,10,2).pipa([(0,.80,.16),(0,.66,-.12),(0,.62,-.36)],.018,8,12).cermin(lambda q:s.pipa([(q*.03,.42,-.26),(q*.055,r,-.86)],.013,8,2).pipa([(q*.02,.80,-.44),(q*.055,r,-.86)],.011,8,2)); s.c('white',0x2a2018,.5).selongsong([(.965,-.66,.10,.025,.035,2.8),(.970,-.58,.105,.03,.04,2.8),(.960,-.46,.05,.022,.03,2.6),(.950,-.36,.025,.016,.02,2.4)],20,22); s.c('white',0xb8bcc0,.25,.9).pipa([(-.42,1.06,-.06),(-.40,1.06,.10),(-.20,1.05,.165),(.20,1.05,.165),(.40,1.06,.10),(.42,1.06,-.06)],.013,8,26); s.cermin(lambda q:s.c('ban',0x2a2a2c,.95).cyl((q*.418,1.06,.02),(q*.422,1.06,-.10),.0165,.0165,10,.003)); s.c('white',KRM,.2,.9).putar(.42,-.26); s.sw=(.42,-.26,1.26,2); s.lathe((-.045,.42,-.26),(-.039,.42,-.26),[(0,.06),(0,.088),(1,.088),(1,.06)],28,tutup=False); [s.pipa([(-.042,.42,-.26),(-.042,.42+np.cos(a)*.075,-.26+np.sin(a)*.075)],.006,5,2) for a in np.arange(5)*1.2566]; s.cermin(lambda q:s.pipa([(q*.05,.42,-.26),(q*.065,.42-q*.165,-.26)],.009,6,2)); s.diam(); return s
def dbl(s,e=.0015): # lembar tipis: tambah sisi belakang
    s.L.append([s.L[-1][0].cp(),*s.L[-1][1:]]); p=s.L[-1][0]; p.I=p.I[:,::-1]; p.N=-p.N; p.P=p.P+p.N*e
def mangkuk(s,c,r=.072,n=1,col=0xf6f4ee): # tumpukan mangkuk bergaris
    for i in range(n): b=A(*c)+A(0,i*.021,0); s.c('white',col,.22).lathe(b,b+A(0,.052,0),[(0,r*.46),(.12,r*.50),(.55,r*.86),(1,r),(1,r*.955),(.55,r*.80),(.18,r*.40),(.18,.0001)],16,28,tutup=False); s.c('white',0x2a6a3a,.3).lathe(b+A(0,.041,0),b+A(0,.046,0),[(0,r*.966),(1,r*.990)],16,tutup=False)
def botol(s,c,h,r,col,tutup=0xf4f4f0,label=None): c=A(*c); s.c('white',col,.16).lathe(c,c+A(0,h,0),[(0,r*.8),(.02,r),(.56,r),(.68,r*.86),(.80,r*.42),(.88,r*.38),(1,r*.38)],12); s.c('white',tutup,.4).lathe(c+A(0,h*.95,0),c+A(0,h*1.16,0),[(0,r*.46),(.45,r*.46),(.6,r*.2),(1,r*.12)],10); (s.c('white',label,.5).lathe(c+A(0,h*.18,0),c+A(0,h*.48,0),[(0,r*1.015),(1,r*1.015)],12,tutup=False) if label else None)
def bangku(s,c,col,R): # bangku plastik kecil, tumpuk
    c=A(*c); Q=lambda p:c+R@A(*p); s.c('white',col,.38).kotak(Q((0,.0,0)),(.235,.016,.235),.007,R=R)
    for x in (-1,1):
        for z in (-1,1): s.pipa([Q((x*.098,-.005,z*.098)),Q((x*.120,-.215,z*.120))],[.017,.013],6,2)
    for q in (0,1):
        for d in (-1,1): a=(d*.109,-.10,-.109),(d*.109,-.10,.109); a=[(p[2],p[1],p[0]) if q else p for p in a]; s.pipa([Q(a[0]),Q(a[1])],.007,5,2)
def tusuk(s,c,u,g,mt=(0x7a3a1c,0x8a4420,0x6c3018),n=4): # satu tusuk sate: lidi dan empat potong daging. c pangkal lidi, u arah
    c=A(*c); u=A(*u); s.c('white',0xd8b878,.7).cyl(c,c+u*.205,.0016,.0012,4); w=np.cross(u,A(0,1,0)); a=np.arctan2(u[0],u[2])
    s.c('white',mt[g.integers(len(mt))],.38); pr=[(.086/.205,.0001)]
    for i in range(n): z=.090+i*.029; k=g.uniform(.9,1.12); pr+=[(z/.205,.0075*k),((z+.013)/.205,.0118*k),((z+.026)/.205,.0070*k)]
    s.lathe(c,c+u*.205,pr+[(.99,.0001)],6,sudut=70)
def isi_sate(s,g): # tusukan sate bertumpuk di nampan, lontong daun di rak atas, ketupat bergantung di depan
    s.c('white',0xc6cacd,.25,.82).kotak((0,1.016,.30),(.62,.010,.46),.004); s.c('sayur',0x6f9a48,.7).kotak((0,1.0225,.30),(.58,.003,.42),.001,k=2.)
    for l in range(4):
        for i in range(13-2*l):
            for q in (1,-1): z=.115+.015*l+i*.030+g.uniform(-.004,.004); tusuk(s,(q*(.035-.008*l),1.032+l*.0155,z),(q*np.cos(.06*(i%3-1)),0,np.sin(.06*(i%3-1))),g)
    for i in range(7): c=A(-.27+i*.088,1.318,.20+.012*(i%2)); s.c('white',[0x5c7a34,0x6a8a3c,0x4f6c2c][i%3],.62).lathe(c+A(0,0,-.085),c+A(0,0,.085),[(0,.012),(.04,.026),(.12,.030),(.88,.030),(.96,.026),(1,.012)],12)
    for i in range(6): c=A(-.225+i*.088,1.368,.205); s.c('white',[0x6a8a3c,0x4f6c2c,0x5c7a34][i%3],.62).lathe(c+A(0,0,-.085),c+A(0,0,.085),[(0,.012),(.04,.026),(.12,.030),(.88,.030),(.96,.026),(1,.012)],12)
    mangkuk(s,(.17,1.296,.46),.070,7); mangkuk(s,(-.16,1.296,.46),.070,5)
    for i in range(6): # ketupat anyaman janur
        x=-.30+i*.12; y=1.640-.03*(i%2); s.c('white',0xc8c070,.7).cyl((x,1.765,.700),(x,y+.055,.700),.0022,.0022,4); R=rz(np.pi/4)@ry(.3*(i%2)); s.c('gedek',[0xc4d478,0xb4c864][i%2],.75).kotak((x,y,.700),(.074,.074,.046),.014,R=R,seg=2,k=7.); s.c('white',0xb8c868,.8); [s.pipa([(x+q*.006,y-.05,.700),(x+q*.016,y-.085,.703),(x+q*.030,y-.115,.700)],[.004,.0035,.001],4,5) for q in (1,-1)]
def panggangan(s,g): # tungku arang panjang di sisi trotoar, tusukan sate melintang di atas bara
    s.c('white',0x4a4d52,.5,.6).kotak((.475,1.010,.26),(.150,.012,.56),.003); [s.kotak((.475+q*.074,1.036,.26),(.007,.060,.56),.002) for q in (1,-1)]; [s.kotak((.475,1.036,.26+q*.280),(.150,.060,.007),.002) for q in (1,-1)]; [s.cyl((.475+a*.055,.964,.26+b*.22),(.475+a*.055,1.006,.26+b*.22),.008,.008,8) for a in (1,-1) for b in (1,-1)]
    for i in range(46): c=(.475+g.uniform(-.060,.060),1.026+g.uniform(0,.012),.26+g.uniform(-.262,.262)); b=i%3==0; s.c('white',0xff5a18 if b else [0x2a2624,0x3a3432][i%2],.8,2.2 if b else 0.).kotak(c,(.026,.018,.024),.005,R=ry(g.uniform(0,3)))
    for i in range(11): tusuk(s,(.612,1.072,.03+i*.042+g.uniform(-.004,.004)),(-1,0,g.uniform(-.05,.05)),g,(0x5c2a14,0x7a3a18,0x4a2010))
    s.c('gedek',0xd8b070,.85).kotak((.480,1.110,.545),(.13,.006,.12),.002,R=rx(.5)@ry(.4),k=5.); s.c('wood',0xa87c48,.7).cyl((.455,1.085,.585),(.40,1.03,.66),.006,.007,7) # kipas anyaman
def gerobak(mie=False,sate=False): # gerobak bakso / mie ayam: rangka alumunium, lemari kaca bertulisan, panci di belakang, tabung gas, meja lipat
    s=Rupa(); r=.325; g=np.random.default_rng(5 if mie else 2); W=.36; AL=lambda ro=.34:s.c('white',0xc6cacd,ro,.82); CT=lambda ro=.42:s.c('white',0xffffff,ro,0.,1); PT=lambda:s.c('white',0xf4f1e8,.45); MR=0xc81e18; HJ=0x146a38
    ZR=.08
    for q in (1,-1):
        x=q*.445; s.ban(x,ZR,r,.042,r-.034,seg=38); s.putar(r,ZR).c('white',0xb4b8bc,.3,.88).lathe((x-.015,r,ZR),(x+.015,r,ZR),[(0,r-.035),(0,r-.054),(.5,r-.050),(1,r-.054),(1,r-.035)],38,tutup=False).lathe((x-.045,r,ZR),(x+.045,r,ZR),[(0,.012),(.06,.028),(.22,.028),(.28,.016),(.72,.016),(.78,.028),(.94,.028),(1,.012)],14)
        for i in range(18): a=i/18*6.2832; e=a+(.5 if i%4<2 else -.5); s.pipa([(x+(.030 if i%2 else -.030),r+np.cos(e)*.026,ZR+np.sin(e)*.026),(x,r+np.cos(a)*(r-.05),ZR+np.sin(a)*(r-.05))],.0017,4,2,tutup=False)
        s.diam(); s.c('white',0x303236,.5,.6); [s.pipa([(q*.33,.455,ZR+b*.23),(q*.36,.372,ZR+b*.10),(q*.36,.355,ZR)],.007+.002*k,6,8,gepeng=2.6) for b in (-1,1) for k in (0,)]; s.kotak((q*.36,.345,ZR),(.05,.045,.06),.006)
    s.c('white',0x55585c,.45,.7).cyl((-.47,r,ZR),(.47,r,ZR),.011,seg=10)
    # badan bawah: depan tertutup panel, belakang terbuka untuk tabung gas
    s.c('white',0x3c3e42,.55,.6); [s.kotak((q*.34,.445,0),(.034,.034,1.22),.004) for q in (1,-1)]; [s.kotak((0,.445,z),(.70,.030,.034),.004) for z in (-.59,-.1,.59)]; s.c('wood',0x9a7a54,.8).kotak((0,.470,0),(.70,.016,1.20),.003,k=2.)
    CT(); [s.kotak((q*.348,.725,.262),(.014,.50,.674),.003) for q in (1,-1)]; s.kotak((0,.725,.602),(.70,.50,.014),.003).kotak((0,.725,-.078),(.70,.50,.012),.003)
    AL(); [s.kotak((q*.356,.725,z),(.022,.53,.022),.003) for q in (1,-1) for z in (.604,-.080,-.604)]; [s.kotak((q*.358,y,0),(.016,.030,1.22),.003) for q in (1,-1) for y in (.488,.962)]; [s.kotak((0,y,z),(.72,.030,.016),.003) for y in (.488,.962) for z in (.608,-.608)]
    for q in (1,-1): # panel bertulis
        PT().kotak((q*.3565,.728,.262),(.004,.33,.56),.001); s.c('white',MR,.4); [s.kotak((q*.3592,.728+a*.155,.262),(.002,.006,.55),.0005) for a in (1,-1)]; [s.kotak((q*.3592,.728,.262+a*.272),(.002,.316,.006),.0005) for a in (1,-1)]
        u=(0,0,-q); s.c('white',HJ if mie else MR,.4).huruf('SATE' if sate else 'MIE AYAM' if mie else 'BAKSO',(q*.3592,.782,.262),u,(0,1,0),.118,lebar=.50,dua=False); s.c('white',0x1c2a5a if not mie else MR,.4).huruf('LIDAH · DAGING' if sate else 'PAKDE GIMAN' if mie else 'URAT · TELUR · HALUS',(q*.3592,.652,.262),u,(0,1,0),.050,lebar=.48,dua=False)
    PT().kotak((0,.728,.6105),(.56,.33,.004),.001); s.c('white',HJ if mie else MR,.4).huruf('SATE' if sate else 'MIE AYAM' if mie else 'BAKSO',(0,.782,.6137),(1,0,0),(0,1,0),.118,lebar=.50,dua=False); s.c('white',0x1c2a5a if not mie else MR,.4).huruf('PADANG' if sate else 'PANGSIT · CEKER' if mie else 'PAK KUMIS',(0,.652,.6137),(1,0,0),(0,1,0),.050,lebar=.48,dua=False)
    # tabung gas 3 kg + ember di rongga belakang
    s.c('white',0x4aa83a,.36,.08).lathe((.10,.48,-.36),(.10,.735,-.36),[(0,.098),(.03,.118),(.12,.134),(.5,.139),(.88,.130),(.97,.102),(1,.055)],24); [s.pipa([(.10+.085*np.cos(a-.75),.725,-.36+.085*np.sin(a-.75)),(.10+.092*np.cos(a-.75),.815,-.36+.092*np.sin(a-.75)),(.10+.092*np.cos(a),.830,-.36+.092*np.sin(a)),(.10+.092*np.cos(a+.75),.815,-.36+.092*np.sin(a+.75)),(.10+.085*np.cos(a+.75),.725,-.36+.085*np.sin(a+.75))],.0075,6,16) for a in (0,np.pi)]; s.c('white',0xb89a4a,.35,.8).cyl((.10,.735,-.36),(.10,.785,-.36),.017,.013,10,.003); s.c('white',0x1a1a1c,.5).cyl((.10,.785,-.36),(.10,.822,-.36),.030,.026,12,.004); s.c('white',0xe08a20,.5).pipa([(.10,.80,-.36),(.02,.83,-.30),(-.04,.90,-.28),(-.02,.97,-.30)],.008,6,18)
    s.c('white',0x2a66b8,.4).lathe((-.20,.48,-.36),(-.20,.71,-.36),[(0,.085),(.9,.118),(.92,.126),(1,.126),(1,.114),(.9,.110),(.55,.099),(.55,.0001)],20); s.c('white',0x8ab0c0,.1).lathe((-.20,.605,-.36),(-.20,.607,-.36),[(0,.098),(1,.098),(1,.0001)],16)
    # meja alumunium
    AL(.30).kotak((0,.990,0),(.775,.026,1.285),.005); [s.kotak((q*.384,1.006,0),(.008,.016,1.285),.002) for q in (1,-1)]
    # lemari kaca
    AL(); [s.kotak((q*.352,1.412,z),(.020,.826,.020),.003) for q in (1,-1) for z in (.604,-.604)]; [s.kotak((q*.352,1.292,.02),(.018,.58,.018),.003) for q in (1,-1)]; [s.kotak((q*.352,y,.312),(.018,.018,.57),.003) for q in (1,-1) for y in (1.012,1.292,1.574)]; [s.kotak((0,y,z),(.69,.018,.018),.003) for y in (1.012,1.574) for z in (.604,.02)]; s.kotak((0,1.292,.604),(.69,.018,.018),.003)
    s.c('wood',0xc89c68,.65).kotak((0,1.285,.312),(.68,.012,.56),.002,k=2.); s.c('white',0xf4f6f6,.4).kotak((0,1.006,.312),(.68,.006,.56),.001); AL(.4).kotak((0,1.580,.312),(.71,.008,.60),.002)
    for q in (1,-1): # tulisan cat di kaca samping, garis kilau kaca
        u=(0,0,-q); s.c('white',MR,.3).huruf('SATE' if sate else 'MIE AYAM' if mie else 'BAKSO',(q*.360,1.440,.312),u,(0,1,0),.120,lebar=.50); s.c('white',HJ,.3).huruf('LONTONG' if sate else 'PANGSIT' if mie else 'MIE · BIHUN',(q*.360,1.155,.312),u,(0,1,0),.066,lebar=.46)
    s.c('white',MR,.3).huruf('SATE' if sate else 'MIE AYAM' if mie else 'BAKSO',(0,1.440,.612),(1,0,0),(0,1,0),.120,lebar=.58)
    if sate: isi_sate(s,g)
    elif mie: # gulungan mi mentah, sawi, pangsit
        for i in range(5):
            for j in range(3):
                c=A(-.25+i*.125,1.325+.0,.14+j*.155)+A(*g.uniform(-.008,.008,3))*[1,0,1]; s.c('white',[0xf0cc5a,0xecc450,0xf4d468][g.integers(3)],.55).bola(c,(.052,.032,.058),10,7)
                for k in range(4): a=g.uniform(0,6.28); s.pipa([c+A(np.cos(a+t)*.046*(1-.12*k),.012+.007*k,np.sin(a+t)*.050*(1-.12*k)) for t in np.linspace(0,4.2,7)],.0055,5,14,tutup=False)
        for i in range(6):
            c=A(-.25+i*.10,1.02,.47+g.uniform(-.02,.02)); s.c('white',0xe8efd8,.5); [s.pipa([c+A(g.uniform(-.018,.018),.0,-.06),c+A(g.uniform(-.02,.02),.016,.02)],[.007,.010],5,2) for _ in range(3)]; s.c('sayur',0x8fd05a,.7).bola(c+A(0,.030,.055),(.040,.030,.055),8,6)
        s.c('white',0xe8b868,.55); [s.add(c0+A([-.05,0,-.03],[.05,0,-.04],[.04,.012,.05],[-.04,.018,.045],[0,.030,0])@ry(g.uniform(0,6)).T,[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,4],[2,1,4],[3,2,4],[0,3,4]],20,keluar=False) for c0 in [A(g.uniform(-.26,-.04),1.018+.012*(i%4),.12+g.uniform(0,.20)) for i in range(20)]]; mangkuk(s,(.14,1.012,.16),.070,7); mangkuk(s,(.27,1.012,.27),.070,5)
    else: # bakso di nampan, tahu, mi kuning, bihun
        AL(.25); [s.kotak((x,1.018,.30),(.30,.012,.44),.004) for x in (-.165,.165)]
        for q,x0 in ((0,-.165),(1,.165)):
            for l in range(3):
                nx,nz=6-l,8-l
                for i in range(nx):
                    for j in range(nz):
                        if q and l>1: continue
                        c=(x0+(i-(nx-1)/2)*.044+g.uniform(-.003,.003),1.044+l*.034,.30+(j-(nz-1)/2)*.050+g.uniform(-.003,.003))
                        if q and (i+j)%3==0 and l: s.c('white',0xdcb070,.6).kotak(c,(.044,.040,.044),.006,R=ry(g.uniform(0,1)))
                        else: s.c('white',[0xa89484,0xb09c8c,0x9c8878][g.integers(3)],.42).bola(c,.0235,8,6)
        for i in range(3): c=A(-.24+i*.12,1.33,.22); s.c('white',0xf2cf4e,.5).bola(c,(.055,.036,.075),10,7); [s.pipa([c+A(np.cos(a)*.05,.02,np.sin(a)*.06),c+A(np.cos(a+1.6)*.03,.040,np.sin(a+1.6)*.05),c+A(np.cos(a+3.)*.05,.018,np.sin(a+3.)*.066)],.005,5,8,tutup=False) for a in np.arange(6)*1.047]
        for i in range(2): c=A(-.18+i*.15,1.33,.42); s.c('white',0xf4f2ec,.5).bola(c,(.060,.034,.070),10,7)
        s.c('sayur',0x8fd05a,.7); [s.bola((.10+.05*(i%3),1.315+.02*(i//3),.44),(.036,.026,.06),8,6) for i in range(5)]; mangkuk(s,(.19,1.296,.20),.070,8)
    # panci di belakang, sebagian tenggelam di meja; tutup separuh terbuka
    zp=-.33; s.c('white',0xc8ccd0,.17,.95).lathe((-.06,.90,zp),(-.06,1.205,zp),[(0,.20),(.28,.215),(.94,.215),(.96,.224),(1,.224),(1,.206),(.6,.204),(.6,.0001)],34); s.c('white',0xb86a18 if sate else 0xc8a878,.12).lathe((-.06,1.150,zp),(-.06,1.151,zp),[(0,.205),(1,.205),(1,.0001)],26); s.c('white',0xa8968a,.4); [] if sate else [s.bola((-.06+.14*np.sqrt(g.random())*np.cos(a),1.152,zp-.10+.07*np.sin(a)),.021,8,5) for a in g.uniform(0,6.28,9)]
    th=np.linspace(0,np.pi,17); P=[(-.06+.222*np.cos(a),1.212,zp+.222*np.sin(a)) for a in th]; k=len(P); Q=[(x,1.218+.0,z) for x,_,z in P]; s.c('white',0xccd0d4,.16,.95).add(np.array(P+Q+[(-.06,1.255,zp+.07)]),[[i,i+1,k+i+1] for i in range(k-1)]+[[i,k+i+1,k+i] for i in range(k-1)]+[[k+i,k+i+1,2*k] for i in range(k-1)]+[[k-1,0,k],[k-1,k,2*k-1],[2*k-1,k,2*k]],40,keluar=A(-.06,1.19,zp+.1)); s.c('white',0x1c1c1e,.5).pipa([(-.10,1.250,zp+.07),(-.09,1.280,zp+.07),(-.03,1.280,zp+.07),(-.02,1.250,zp+.07)],.007,6,12); [s.pipa([(-.06+q*.206,1.14,zp-.05),(-.06+q*.262,1.145,zp-.03),(-.06+q*.262,1.145,zp+.03),(-.06+q*.206,1.14,zp+.05)],.007,6,12) for q in (1,-1)]
    s.c('white',0xc8ccd0,.2,.9).lathe((.232,1.001,-.52),(.232,1.13,-.52),[(0,.045),(1,.050),(1,.046),(.1,.041)],14); [s.pipa([(.232+g.uniform(-.02,.02),1.004,-.52+g.uniform(-.02,.02)),(.232+g.uniform(-.045,.045),1.20,-.52+g.uniform(-.045,.045))],[.003,.005],5,2) for _ in range(9)]
    # meja lipat di sisi trotoar: saus, kecap, sambal, tisu
    s.c('wood',0xb88a58,.7).kotak((.470,.955,.26),(.185,.016,.60),.004,k=2.); AL(); [s.pipa([(.366,.80,z),(.54,.945,z)],.006,6,2) for z in (.02,.50)]; z0=.05; panggangan(s,g) if sate else 0
    for z,cl,lb in () if sate else ((.03,0xd02818,0xf0d020),(.095,0xd02818,0xf0d020),(.165,0x2a120a,0xc83028),(.23,0xe06a18,0xf4f4f0)): botol(s,(.475,.963,z),.165,.029,cl,label=lb)
    if not sate: s.c('white',0xe8ecec,.15).lathe((.475,.963,.315),(.475,1.03,.315),[(0,.036),(1,.040),(1,.036)],14); s.c('white',0xc8200c,.35).lathe((.475,.965,.315),(.475,1.018,.315),[(0,.036),(1,.038)],14); s.c('white',0xe0408a,.45).kotak((.475,.996,.42),(.10,.066,.13),.010); s.c('white',0xfafafa,.7).add(A([.455,1.028,.39],[.495,1.028,.45],[.500,1.075,.44],[.452,1.070,.395],[.478,1.060,.42]),[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,4],[2,1,4],[3,2,4],[0,3,4]],20,keluar=False)
    # atap: seng tipis melengkung dgn lisplang bergigi & lampu
    s.selongsong([(1.822,-.74,.455,.040,.008,5),(1.826,-.70,.462,.044,.010,5),(1.832,0,.462,.050,.010,5),(1.826,.70,.462,.044,.010,5),(1.822,.74,.455,.040,.008,5)],26,16,miring=0.); s.L[-1][1]=('seng',0xe6eaee,.42,.35,0); CT(.5); [s.kotak((q*.458,1.800,0),(.012,.075,1.48),.003) for q in (1,-1)]; [s.kotak((0,1.800,z),(.92,.075,.012),.003) for z in (.738,-.738)]
    for q in (1,-1):
        u=(0,0,-q); s.c('white',0xf6e04a,.4).huruf('SATE PADANG AJO RANAH' if sate else 'MIE AYAM PAKDE GIMAN' if mie else 'BAKSO PAK KUMIS',(q*.4652,1.802,0),u,(0,1,0),.046,dua=False)
        for i in range(15): z=-.70+i*.10; s.c('kain',[0xf4c828,0xf2f0e8][i%2],.8).add(A([q*.459,1.764,z-.048],[q*.459,1.764,z+.048],[q*.462,1.716,z+.034],[q*.463,1.700,z],[q*.462,1.716,z-.034]),[[0,1,2],[0,2,3],[0,3,4]],180,keluar=False); dbl(s)
    for z in (.739,): 
        for i in range(9): x=-.40+i*.10; s.c('kain',[0xf4c828,0xf2f0e8][i%2],.8).add(A([x-.048,1.764,z],[x+.048,1.764,z],[x+.034,1.716,z+.003],[x,1.700,z+.004],[x-.034,1.716,z+.003]),[[0,1,2],[0,2,3],[0,3,4]],180,keluar=False); dbl(s)
    s.c('white',0x2a2a2c,.6).pipa([(0,1.828,-.14),(0,1.69,-.14)],.004,5,2); s.c('white',0xfff0d0,.3,2.).bola((0,1.665,-.14),(.028,.036,.028),12,8); s.c('white',0xf2f4f4,.3); [s.pipa([(x,1.824,-.50),(x+g.uniform(-.01,.01),1.70,-.50),(x+g.uniform(-.02,.02),1.60,-.50+g.uniform(-.02,.02))],[.004,.018,.030],7,8) for x in (-.22,-.17,-.12)]
    # gagang dorong, kaki, kentongan, lap, bangku
    s.c('white',0x8a8e92,.36,.75).pipa([(-.315,.955,-.60),(-.305,1.01,-.74),(-.29,1.062,-.875),(-.24,1.066,-.89),(.24,1.066,-.89),(.29,1.062,-.875),(.305,1.01,-.74),(.315,.955,-.60)],.0145,10,42); s.c('ban',0x2a2a2c,.95); [s.cyl((q*.20,1.066,-.89),(q*.315 if 0 else q*.278,1.066,-.887),.0185,.0185,12,.004) for q in (1,-1)]
    s.c('white',0x3c3e42,.5,.6); [s.pipa([(q*.32,.45,-.52),(q*.325,.06,-.575)],.013,8,2) for q in (1,-1)]; s.pipa([(-.322,.17,-.56),(.322,.17,-.56)],.009,6,2); s.c('ban',0x2a2a2c,.95); [s.cyl((q*.325,.045,-.577),(q*.325,.09,-.571),.018,.017,10,.004) for q in (1,-1)]
    s.c('wood',0xd8b468,.55).lathe((-.376,1.24,-.655),(-.376,1.46,-.655),[(0,.024),(.05,.030),(.94,.030),(1,.025)],14); s.c('white',0x140c06,.9).kotak((-.376,1.35,-.6855),(.008,.13,.004),.001); s.c('white',0x3a3028,.8).pipa([(-.376,1.46,-.655),(-.360,1.52,-.63),(-.352,1.54,-.615)],.003,4,6)
    s.c('kain',0xd8503c,.95).add(*(lambda n,m:(np.array([[.335-.012*np.sin(v*2.2)*0+.10*(u-.5)*(.9 if v>.3 else 1),1.083-.20*abs(v-.35)-.004*np.cos(u*14),-.885+(v-.35)*.045*(1 if v>.35 else 1.4)+.006*np.sin(u*11+v*5)] for v in np.linspace(0,1,m) for u in np.linspace(0,1,n)])-A(.17,0,0),grid(n,m)))(9,11),70,keluar=A(.17,1.0,-.86)); dbl(s)
    R=rz(np.pi/2+.10); [bangku(s,(-.415-.045*i,.700,-.355),[0xd83a2a,0x2a6ac0,0xd83a2a][i],R@ry(.0)) for i in range(3)]; s.c('white',0x303236,.6,.4).pipa([(-.354,.955,-.355),(-.372,.86,-.355),(-.55,.845,-.355),(-.56,.70,-.355)],.004,5,14); return s
def sepeda_mentah(ids):
    subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'sepeda.mjs'),'/tmp/spd.bin',*ids],check=True,stdout=subprocess.DEVNULL); b=open('/tmp/spd.bin','rb').read(); out={}
    for m in json.load(open('/tmp/spd.bin.json')): g=lambda k,c,t='<f4',n=None:np.frombuffer(b,t,(n or m['n'])*c,m[k]).reshape(-1,c).astype(float); out[m['id']]=(g('P',3),g('N',3),g('T',2),g('C',3),g('M',4),g('S',4),np.frombuffer(b,'<u4',m['ni'],m['I']).reshape(-1,3).astype(int),m)
    return out
