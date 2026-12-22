# Muatan motor (sayur, galon, kerupuk), becak, gerobak bakso, sepeda warga
import json, subprocess
from besar import *
import motor
def rak(s,x,z,w,d,y,t=.012): s.c('white',0x3a3c40,.5,.6); [s.pipa([(x-w/2,y,zz),(x+w/2,y,zz)],t*.7,6,2) for zz in np.linspace(z-d/2,z+d/2,5)]; s.pipa([(x-w/2,y,z-d/2),(x+w/2,y,z-d/2),(x+w/2,y,z+d/2),(x-w/2,y,z+d/2),(x-w/2,y,z-d/2)],t,6,5)
def kantong(s,c,h,r,rng,isi): # plastik bening berisi sayur, digantung
    s.c('white',0xd8dcdc,.25).lathe(A(*c)-A(0,.0,0),A(*c)-A(0,.07,0),[(0,.004),(.5,.012),(1,r*.55)],8,tutup=False); b=A(*c)-A(0,.06+h*.55,0)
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
    nx,nz=13,9; X,Z=np.meshgrid(np.linspace(-.70,.70,nx),np.linspace(-1.08,-.32,nz)); s.c('terpal',0xf0b070,.8).add(np.c_[X.ravel(),(1.90+.03*np.cos(X*9)*np.cos(Z*11)-.05*np.abs(X/.7)**4).ravel(),Z.ravel()],grid(nx,nz),70,keluar=A(0,0,-.7),k=1.2); return s
def galon():
    s=motor.bebek()
    for q in (1,-1):
        rak(s,q*.40,-.64,.36,.86,.315); s.c('white',0x3a3c40,.5,.6); [s.pipa([(q*.24,.32,z),(q*.22,.86,z),(q*.12,.86,z)],.011,6,6) for z in (-1.02,-.26)]; s.pipa([(q*.58,.60,-1.06),(q*.58,.60,-.22)],.009,6,2)
        for z in (-.85,-.43): s.c('white',0x5fb4dc,.06,.12); s.lathe((q*.40,.33,z),(q*.40,.83,z),[(0,.10),(.01,.128),(.05,.135),(.20,.135),(.23,.128),(.26,.135),(.45,.135),(.48,.128),(.51,.135),(.70,.135),(.80,.118),(.89,.060),(.93,.032),(1,.030)],22); s.c('white',0x1c58b0,.45).lathe((q*.40,.815,z),(q*.40,.848,z),[(0,.036),(.8,.036),(1,.030),(1,.0001)],16)
    rak(s,0,-.68,.62,.62,.895)
    for x in (-.155,.155):
        for z in (-.83,-.53): s.c('white',0x3f9a34,.38,.1).lathe((x,.91,z),(x,1.17,z),[(0,.095),(.03,.115),(.10,.133),(.5,.138),(.88,.128),(.97,.10),(1,.055)],22); s.c('white',0x3f9a34,.38,.1).lathe((x,1.17,z),(x,1.255,z),[(0,.094),(1,.094),(1,.088),(0,.088)],22,tutup=False); s.c('white',0xb89a4a,.35,.8).cyl((x,1.165,z),(x,1.225,z),.018,.014,10,.003); s.c('white',0xf2f2ee,.5).lathe((x,1.03,z),(x,1.06,z),[(0,.1395),(1,.1395)],22,tutup=False)
    s.c('ban',0x3a3a3c,.9).pipa([(-.30,1.0,-.99),(0,1.02,-1.0),(.30,1.0,-.99),(.31,1.0,-.68),(.30,1.0,-.38),(0,1.02,-.37),(-.30,1.0,-.38),(-.31,1.0,-.68),(-.30,1.0,-.99)],.010,6,40); return s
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
        c=A((i%2-.5)*.27,1.08+(i//2)*.24+g.uniform(-.02,.02),-.66+g.uniform(-.05,.05)); s.c('karung',[0xffe8c0,0xfff0d8,0xffd8b0][i%3],.35).bola(c,(.145,.135,.27),14,9); s.c('white',0xc83028,.5).lathe(c+A(0,.10,-.24),c+A(0,.125,-.30),[(0,.02),(.3,.012),(1,.05)],9,tutup=False)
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
        s.c('white',0xc8ccd0,.2,.9).pipa([(q*.47,r+.36,.40),(q*.52,r+.39,.62),(q*.50,r+.33,.90)],.012,8,14,gepeng=2.6); RG().pipa([(q*.44,.55,.62),(q*.50,.36,.62)],.016,8,2)
        # rangka tenda
        s.c('white',0xb8bcc0,.25,.9).pipa([(q*.455,.98,.24),(q*.48,1.60,.22),(q*.40,1.80,.24)],.011,8,14).pipa([(q*.455,.84,.80),(q*.50,1.50,.95),(q*.40,1.70,.98)],.011,8,14)
    C().kotak((0,.555,.62),(.88,.030,.86),.008).kotak((0,.78,.19),(.88,.48,.028),.01); C().lembar([(.60,1.04,.44,.02,0),(.50,1.12,.42,.02,0),(.42,1.14,.36,.01,0)],.02,13,8,balik=False); s.c('kain',0xb02828,.8).kotak((0,.70,.40),(.84,.13,.42),.045,seg=2).kotak((0,.95,.245),(.84,.44,.09),.04,R=rx(-.08),seg=2); s.c('wood',0xa87848,.8).kotak((0,.575,.86),(.84,.014,.34),.003,k=2.)
    nx,nz=15,11; X,Zz=np.meshgrid(np.linspace(-.52,.52,nx),np.linspace(.12,1.08,nz)); u=np.abs(X/.52); Y=1.84-.17*u**3.2-.10*((Zz-.55)/.55)**2*np.sign(Zz-.55)*.6-.02*np.cos(Zz*18); s.c('terpal',0xffffff,.75).add(np.c_[X.ravel(),Y.ravel(),Zz.ravel()],grid(nx,nz),70,keluar=A(0,1.,.5),k=1.4); s.c('terpal',0xe0e0ff,.8).lembar([(1.80,.125,.46,-.0,0),(1.45,.13,.47,.0,0),(1.05,.15,.45,.0,0)],.004,11,8)
    # rangka belakang + sadel + setang dorong
    RG().pipa([(0,.52,.20),(0,.46,-.10),(0,.42,-.26)],.022,10,12).pipa([(0,.42,-.26),(0,.94,-.50)],.020,10,2).pipa([(0,.80,.16),(0,.66,-.12),(0,.62,-.36)],.018,8,12).cermin(lambda q:s.pipa([(q*.03,.42,-.26),(q*.055,r,-.86)],.013,8,2).pipa([(q*.02,.80,-.44),(q*.055,r,-.86)],.011,8,2)); s.c('white',0x2a2018,.5).selongsong([(.965,-.66,.10,.025,.035,2.8),(.970,-.58,.105,.03,.04,2.8),(.960,-.46,.05,.022,.03,2.6),(.950,-.36,.025,.016,.02,2.4)],20,22); s.c('white',0xb8bcc0,.25,.9).pipa([(-.42,1.06,-.06),(-.40,1.06,.10),(-.20,1.05,.165),(.20,1.05,.165),(.40,1.06,.10),(.42,1.06,-.06)],.013,8,26); s.cermin(lambda q:s.c('ban',0x2a2a2c,.95).cyl((q*.418,1.06,.02),(q*.422,1.06,-.10),.0165,.0165,10,.003)); s.c('white',KRM,.2,.9).putar(.42,-.26); s.sw=(.42,-.26,1.26,2); s.lathe((-.045,.42,-.26),(-.039,.42,-.26),[(0,.06),(0,.088),(1,.088),(1,.06)],28,tutup=False); [s.pipa([(-.042,.42,-.26),(-.042,.42+np.cos(a)*.075,-.26+np.sin(a)*.075)],.006,5,2) for a in np.arange(5)*1.2566]; s.cermin(lambda q:s.pipa([(q*.05,.42,-.26),(q*.065,.42-q*.165,-.26)],.009,6,2)); s.diam(); return s
def gerobak():
    s=Rupa(); r=.30; M=lambda c=0x2a78bc,ro=.42:s.c('white',c,ro)
    for q in (1,-1): x=q*.44; s.ban(x,.05,r,.045,r-.035,seg=34); s.putar(r,.05).c('white',0xb0b4b8,.35,.85).lathe((x-.016,r,.05),(x+.016,r,.05),[(0,r-.036),(0,r-.055),(1,r-.055),(1,r-.036)],34,tutup=False); [s.pipa([(x,r,.05),(x,r+np.cos(i/12*6.2832)*(r-.05),.05+np.sin(i/12*6.2832)*(r-.05))],.003,4,2,tutup=False) for i in range(12)]; s.diam()
    s.c('white',0x8a8e92,.4,.7).cyl((-.47,r,.05),(.47,r,.05),.012,seg=8); M().kotak((0,.86,0),(.74,.58,1.20),.012); M(0xf2efe6).kotak((0,.90,0),(.752,.34,.96),.006); s.c('white',0xc8281c,.4).kotak((0,1.10,0),(.76,.035,1.22),.006).kotak((0,.60,0),(.76,.035,1.22),.006); s.c('papan1',0xffffff,.5); s.bidang((.379,.76,.46),(.379,.76,-.46),(.379,1.04,-.46),(.379,1.04,.46),uv=(0,.75,1,.875)); s.bidang((-.379,.76,-.46),(-.379,.76,.46),(-.379,1.04,.46),(-.379,1.04,-.46),uv=(0,.75,1,.875))
    s.c('wood',0xc89868,.7).kotak((0,1.165,0),(.80,.030,1.28),.006,k=2.)
    for x in (-.36,.36):
        for z in (.58,.06,-.58): M().kotak((x,1.46,z),(.034,.58,.034),.004)
    s.c('white',0xc4d4d8,.04,.25); [s.kotak((x,1.44,.32),(.004,.46,.48),.001) for x in (-.36,.36)]; s.kotak((0,1.44,.585),(.68,.46,.004),.001); s.c('wood',0xc89868,.7).kotak((0,1.42,.32),(.68,.014,.46),.003,k=2.)
    g=np.random.default_rng(2); s.c('white',0xb8a898,.5); [s.bola((g.uniform(-.26,.26),1.205+.022*(i%2),.16+g.uniform(0,.34)),.024,8,6) for i in range(26)]; s.c('white',0xf0d890,.6); [s.bola((-.24+i*.12,1.46,.32+g.uniform(-.12,.12)),(.05,.028,.06),9,6) for i in range(5)]
    s.c('white',0xc4c8cc,.18,.95).lathe((0,1.18,-.30),(0,1.44,-.30),[(0,.17),(.04,.19),(.92,.19),(.96,.20),(1,.20),(1,.18)],28).lathe((0,1.44,-.30),(0,1.51,-.30),[(0,.195),(.3,.18),(.7,.10),(.8,.03),(1,.03),(1,.0001)],28); s.c('white',0xf4f2ea,.3); [s.lathe((-.28,1.18+i*.026,-.02),(-.28,1.22+i*.026,-.02),[(0,.035),(1,.075),(1,.07)],14) for i in range(5)]; s.c('white',0xc82818,.25).lathe((.28,1.18,-.05),(.28,1.36,-.05),[(0,.032),(.7,.032),(.85,.014),(1,.010)],10).lathe((.20,1.18,.02),(.20,1.36,.02),[(0,.032),(.7,.032),(.85,.014),(1,.010)],10)
    M().selongsong([(1.78,-.76,.44,.02,.02,6),(1.80,-.70,.47,.022,.02,6),(1.84,0,.47,.05,.02,6),(1.80,.70,.47,.022,.02,6),(1.78,.76,.44,.02,.02,6)],26,24,miring=0.); s.c('white',0xf0c828,.4); [s.kotak((q*.47,1.755,-.66+i*.12),(.008,.07,.06),.002) for q in (1,-1) for i in range(12)]; s.c('white',0x8a8e92,.4,.7).pipa([(-.30,1.02,-.60),(-.30,1.06,-.88),(.30,1.06,-.88),(.30,1.02,-.60)],.014,8,22); M().kotak((-.30,.35,-.5),(.04,.60,.04),.004).kotak((.30,.35,-.5),(.04,.60,.04),.004); return s
def sepeda_mentah(ids):
    subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'sepeda.mjs'),'/tmp/spd.bin',*ids],check=True,stdout=subprocess.DEVNULL); b=open('/tmp/spd.bin','rb').read(); out={}
    for m in json.load(open('/tmp/spd.bin.json')): g=lambda k,c,t='<f4',n=None:np.frombuffer(b,t,(n or m['n'])*c,m[k]).reshape(-1,c).astype(float); out[m['id']]=(g('P',3),g('N',3),g('T',2),g('C',3),g('M',4),g('S',4),np.frombuffer(b,'<u4',m['ni'],m['I']).reshape(-1,3).astype(int),m)
    return out
