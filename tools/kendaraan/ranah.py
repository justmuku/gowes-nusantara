# Kendaraan khas Sumatera Barat: bendi beratap bagonjong, angkot ramai stiker, gerobak sate Padang. -> public/model/kendara_sb & public/hd/kendara_sb
# python3 ranah.py [hd] [nama ...]
import sys; from tulis import *; import mobil, besar, kecil
from baru import *
MR,KN,HT,EM=0xa81c1c,0xe8b828,0x18161a,0xd8a030
def bendi(): # badan bendi; kudanya dipasang di game (bergerak sendiri)
    s=Rupa(); r=.62; KY=lambda c=0x6a3a20:s.c('wood',c,.55); zp=-.95
    for q in (1,-1):
        x=q*.72; s.sw=(r,zp,1/r,2); s.c('white',0x26282c,.5,.6).lathe((x-.022,r,zp),(x+.022,r,zp),[(0,r-.012),(0,r),(1,r),(1,r-.012)],44,tutup=False); s.c('white',MR,.4).lathe((x-.020,r,zp),(x+.020,r,zp),[(0,r-.058),(0,r-.010),(1,r-.010),(1,r-.058),(0,r-.058)],44,tutup=False); s.c('white',KN,.4).lathe((x-.0215,r,zp),(x+.0215,r,zp),[(0,r-.040),(0,r-.028),(1,r-.028),(1,r-.040)],44,tutup=False).lathe((x-.08,r,zp),(x+.08,r,zp),[(0,.03),(.1,.07),(.5,.088),(.9,.07),(1,.03),(1,.0001)],18)
        for i in range(12): t=i/12*2*np.pi; d=A(0,np.cos(t),np.sin(t)); c=A(x,r,zp); s.c('white',[MR,KN,HT][i%3],.4); s.lathe(c+d*.07,c+d*(r-.05),[(0,.017),(.25,.013),(.45,.020),(.62,.013),(1,.014)],8)
        s.sw=s.sw0; s.c('white',0x26282c,.45,.6).pipa([(q*.53,.62,-1.45),(q*.53,.56,-1.15),(q*.53,.55,-.95),(q*.53,.56,-.75),(q*.53,.62,-.45)],.016,6,20,gepeng=2.4).kotak((q*.53,.588,-.95),(.05,.075,.07),.005); [s.kotak((q*.53,.665,z),(.030,.11,.034),.004) for z in (-1.44,-.46)]; s.pipa([(q*.50,.72,-.36),(q*.44,.68,-.36),(q*.44,.505,-.37)],.011,8,8)
        KY(0x4a2616).pipa([(q*.42,.74,-.35),(q*.44,.87,.20),(q*.42,1.00,1.0),(q*.38,1.04,1.75),(q*.40,1.02,2.0)],.024,9,26); s.c('white',EM,.35,.7); [s.cyl((q*a,b,z),(q*a2,b2,z+.06),.0275,.0275,10) for a,b,a2,b2,z in ((.426,.965,.424,.975,.80),(.384,1.036,.386,1.036,1.70))]
        # dinding hitam berlis emas, deretan pucuak rabuang, dan papan nama
        s.c('white',HT,.32,.03).kotak((q*.53,1.00,-1.02),(.035,.42,1.22),.012,seg=2); s.c('white',EM,.35,.6).kotak((q*.535,1.222,-1.02),(.06,.040,1.27),.012).kotak((q*.535,.795,-1.02),(.05,.028,1.24),.008)
        s.c('ukir',0xffffff,.5); s.bidang(*[A(q*.5495,y,-1.02+z*.5) for y,z in ((.835,q),(.835,-q),(.945,-q),(.945,q))],uv=(0,0,4.4,1)) if TX_UKIR else 0
        for i in range(12): z=-1.55+i*.0964; s.c('white',[KN,MR][i%2],.45).add(A([q*.5505,.826,z-.044],[q*.5505,.826,z+.044],[q*.5505,.916,z]),[[0,1,2]],180,keluar=A(0,.87,z)); s.c('white',HT,.45).add(A([q*.5512,.830,z-.022],[q*.5512,.830,z+.022],[q*.5512,.880,z]),[[0,1,2]],180,keluar=A(0,.85,z))
        s.c('white',PT,.45).kotak((q*.550,1.075,-1.02),(.006,.17,.92),.003); s.c('white',MR,.45); huruf(s,'BENDI RANAH',(q*.5545,1.075,-1.02),(0,0,-q),(0,1,0),.105,lebar=.80)
        KY(0x4a2616)
        for z in (-1.58,-.42): s.lathe((q*.51,1.20,z),(q*.51,2.05,z+.02),[(0,.022),(.08,.018),(.12,.026),(.18,.017),(.80,.016),(.86,.024),(.92,.017),(1,.017)],10)
        s.c('white',0x6a3a20,.6).kotak((q*.44,.50,-.38),(.18,.03,.22),.008)
        # lentera kuningan di tiang depan
        s.c('white',EM,.28,.85).pipa([(q*.51,1.62,-.40),(q*.58,1.64,-.39),(q*.60,1.60,-.38)],.008,6,10).lathe((q*.60,1.40,-.38),(q*.60,1.60,-.38),[(0,.012),(.04,.045),(.12,.050),(.14,.044),(.16,.0001)],12).lathe((q*.60,1.40,-.38),(q*.60,1.62,-.38),[(.66,.046),(.70,.060),(.86,.030),(.92,.012),(1,.010),(1,.0001)],12); s.c('white',0xfff0c0,.2,2.).lathe((q*.60,1.43,-.38),(q*.60,1.545,-.38),[(0,.040),(1,.042)],12,tutup=False)
    s.c('white',0x26282c,.45,.6).cyl((-.72,r,zp),(.72,r,zp),.034,seg=12); KY().kotak((0,.75,-.98),(1.08,.10,1.31),.01,k=1.5).kotak((0,.865,-.62),(.90,.15,.30),.008,k=1.5).kotak((0,.865,-1.39),(.92,.15,.36),.008,k=1.5); s.c('white',HT,.32,.03).kotak((0,1.00,-1.62),(1.08,.42,.035),.012,seg=2).kotak((0,.92,-.38),(1.08,.26,.035),.012,seg=2); s.c('white',EM,.35,.6).kotak((0,1.222,-1.625),(1.12,.040,.05),.012).kotak((0,1.058,-.38),(1.10,.026,.05),.010)
    s.c('white',PT,.45).kotak((0,1.03,-1.641),(.74,.20,.006),.003); s.c('white',MR,.45); huruf(s,'BENDI RANAH',(0,1.03,-1.6455),(-1,0,0),(0,1,0),.105,lebar=.66); s.c('white',MR,.4,2.7).kotak((-.46,.90,-1.640),(.07,.05,.02),.006).kotak((.46,.90,-1.640),(.07,.05,.02),.006)
    s.c('songket',0xffffff,.7).kotak((0,1.00,-1.38),(.96,.13,.42),.05,seg=2,k=2.2).kotak((0,1.26,-1.58),(.96,.40,.09),.04,R=rx(-.10),seg=2,k=2.2).kotak((0,1.00,-.62),(.96,.13,.36),.05,seg=2,k=2.2)
    # atap: melengkung di samping, kedua ujungnya naik meruncing seperti gonjong
    nx,nz=19,25; X,Z=np.meshgrid(np.linspace(-1,1,nx),np.linspace(-1,1,nz)); u=np.abs(X); w=np.abs(Z); lb=.70*(1-.10*w**3); P=np.stack([X*lb,2.20-.24*u**2.5+.30*w**2.7*(1-.62*u**1.3),-1.0+Z*(.86+.06*w**3*(1-u))],-1)
    s.c('kain',0xffffff,.62,0,1).add(P.reshape(-1,3),grid(nx,nz),70,keluar=A(0,1.,-1.),k=1.4); kecil.dbl(s,.005)
    s.c('white',EM,.32,.7)
    for a in (0,-1): s.pipa([P[a,i]+A(0,.004,0) for i in range(nx)],.014,7,40)
    for a in (0,-1): s.pipa([P[i,a]+A(0,.002,0) for i in range(nz)],.012,7,50)
    s.pipa([P[i,nx//2]+A(0,.010,0) for i in range(nz)],.013,7,50)
    for a,q in ((0,-1),(-1,1)): c=P[a,nx//2]; s.lathe(c+A(0,-.01,0),c+A(0,.20,q*.075),[(0,.020),(.18,.028),(.30,.014),(.46,.022),(.60,.010),(1,.001)],10)
    # rumbai marawa di sekeliling tepi atap
    RB=[MR,KN,HT]
    def rumbai(a,b,i):
        if 1:
            c=(a+b)/2; d=b-a; s.c('kain',RB[i%3],.8).add(np.array([c-d*.48,c+d*.48,c+d*.30-A(0,.075,0),c-A(0,.105,0),c-d*.30-A(0,.075,0)]),[[0,1,2],[0,2,3],[0,3,4]],180,keluar=False); kecil.dbl(s)
    for a in (0,-1): [rumbai(P[a,i],P[a,i+1],i) for i in range(nx-1)]
    for a in (0,-1): [rumbai(P[i,a],P[i+1,a],i) for i in range(0,nz-1)]
    # tali & sabuk kuda
    s.c('white',0x2a1a12,.6); s.pipa([(np.cos(t)*.29,1.00+np.sin(t)*.31,1.42) for t in np.linspace(0,2*np.pi,28)],.016,6,48,gepeng=2.2); s.cermin(lambda q:s.pipa([(q*.12,1.33,-.35),(q*.20,1.42,.6),(q*.14,1.52,1.6),(q*.085,1.52,2.02)],.007,5,16)); return geser(s,-.40)
TX_UKIR=False
def angkot(): # angkot Ranah: badan berwarna, sirip atap, pita pelangi, dan tulisan besar
    s=besar.angkot(); W=.785
    PL=[0xf4c81c,0xe8482a,0xf4f2ea,0x1c9ad0,0x2aa84a]
    for q in (1,-1):
        # pita pelangi bergelombang di bawah lis putih, dari belakang ke depan; di sisi pintu berhenti di tepi pintunya
        zz=np.linspace(-1.72,1.36,56)
        for k,c in enumerate(PL):
            y0=lambda z:.668+.0315*k+.010*np.sin(z*4.2)
            for a,b in zip(zz[:-1],zz[1:]):
                m=(a+b)/2
                if q>0 and -.55<m<.55: continue
                h=.0262; X=lambda y,z:q*(W+.0055-.004*sm(1.0,1.36,z)); P=A([X(0,a),y0(a),a],[X(0,b),y0(b),b],[X(0,b),y0(b)+h,b],[X(0,a),y0(a)+h,a]); s.c('white',c,.3).add(P,[[0,1,2],[0,2,3]],180,keluar=A(0,.7,m))
        s.c('white',0xffffff,.3); huruf(s,'SALERO' if q>0 else 'RANAH BUNDO',(q*(W+.004),1.40,-1.13),(0,0,-q),(0,1,0),.23,lebar=.96,dua=False); s.c('white',PL[0],.3); huruf(s,'BASAMO KITO MAJU',(q*(W+.006),1.205,-1.13),(0,0,-q),(0,1,0),.06,lebar=.90,dua=False)
    # pita kaca depan, sirip atap belakang, tulisan kaca belakang
    nm=A(0,.70,.714); a=A(0,1.715,1.055)+nm*.030; b=A(0,1.590,1.178)+nm*.030; xx=np.linspace(-.56,.56,15); lk=lambda x:-nm*.045*(x/.56)**2; P=np.array([[x,*(c+lk(x))[1:]] for c in (b,a) for x in xx]); s.c('white',0xf4c81c,.4).add(P,grid(15,2),180,keluar=A(0,1.2,.4)); s.c('white',0xa81c1c,.35); huruf(s,'MINANG RAYO',(a+b)/2+nm*.004,(1,0,0),A(0,.714,-.70),.082,lebar=.72,dua=False)
    s.c('white',0xffffff,.28,.05,1).kotak((0,1.985,-1.86),(1.30,.030,.24),.012,R=rx(.16),seg=2); [s.kotak((q*.52,1.935,-1.84),(.035,.12,.14),.010) for q in (1,-1)]; s.c('white',0xd81c14,.12,2.7).kotak((0,1.972,-1.985),(.60,.018,.016),.004)
    s.c('white',0xf4f2ea,.35); huruf(s,'TIGO PUTRA',(0,1.40,-1.948),(-1,0,0),(0,1,.10),.13,lebar=.92,dua=False)
    for q in (1,-1): s.c('white',0xfff2c8,.12,2.).lathe((q*.36,.52,1.985),(q*.36,.52,2.005),[(0,.05),(.9,.055),(1,.05),(1,.0001)],16); s.c('white',0xc8ccd0,.2,.9).lathe((q*.36,.52,1.96),(q*.36,.52,2.008),[(0,.045),(.2,.062),(1,.062),(1,.053)],18)
    return s
B=Berkas(); B.kasar=''; HD=sys.argv[1:2]==['hd']; pilih=sys.argv[2:] if HD else sys.argv[1:]
def dua(f): mobil.GARIS=True; R=f(); mobil.GARIS=False; R2=f(); mobil.GARIS=True; return R,R2
D=dict(bendi=lambda:B.tambah('bendi',dua(bendi),(11000,3000,1500)),angkotsb=lambda:B.tambah('angkotsb',dua(angkot),(13000,3400,2200),ring=1),sate=lambda:B.tambah('sate',kecil.gerobak(sate=True),(15000,3600,1500)))
for k,f in D.items():
    if not pilih or k in pilih: f()
R0=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/')
if HD: B.galat=.0007; B.tulis_hd(R0+'hd/kendara_sb',{k:16000 for k in D})
else: B.tulis(R0+'model/kendara_sb',bool(pilih) and os.path.exists(R0+'model/kendara_sb.json'))
