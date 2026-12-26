import sys; from tulis import *; import motor, mobil, besar, kecil, baru, bentor
B=Berkas(); B.kasar='' # cara kasar mencampur warna dan menyobek dinding di model jauh, jadi tidak dipakai
def dua(f,*a): mobil.GARIS=True; R=f(*a); mobil.GARIS=False; R2=f(*a); mobil.GARIS=True; return R,R2 # model dekat bercelah panel, model jauh polos
HD=sys.argv[1:2]==['hd']; B_nama=lambda:[n for n,*_ in B.t]; pilih=sys.argv[2:] if HD else sys.argv[1:] # 'hd' = model halus untuk mutu Ultra -> public/hd/kendaraan
D=dict(bebek=lambda:B.tambah('bebek',motor.bebek(),(9000,2600,1000)),matik=lambda:B.tambah('matik',motor.matik(),(9000,2600,1000)),ojol=lambda:B.tambah('ojol',motor.matik(True),(9000,2600,1000)),sport=lambda:B.tambah('sport',motor.sport(),(9500,2600,1000)),
 mpv=lambda:B.tambah('mpv',dua(mobil.mpv),(12000,3200,2200),ring=1),city=lambda:B.tambah('city',dua(mobil.city),(12000,3200,2200),ring=1),
 angkot=lambda:B.tambah('angkot',dua(besar.angkot),(12000,3200,2200),ring=1),pickup=lambda:B.tambah('pickup',dua(besar.pickup),(17000,3800,2200),ring=1),truk=lambda:B.tambah('truk',dua(besar.truk),(15000,3800,2200),ring=1),bus=lambda:B.tambah('bus',dua(besar.bus),(14000,3400,2200),ring=1),bajaj=lambda:B.tambah('bajaj',dua(besar.bajaj),(10000,2800,2200),ring=1),
 sayur=lambda:B.tambah('sayur',kecil.sayur(),(25000,5000,1800)),galon=lambda:B.tambah('galon',kecil.galon(),(13000,3400,1500)),kerupuk=lambda:B.tambah('kerupuk',kecil.kerupuk(),(17000,3800,1600)),becak=lambda:B.tambah('becak',kecil.becak(),(11000,3000,1400)),gerobak=lambda:B.tambah('gerobak',kecil.gerobak(),(15000,3600,1500)),mieayam=lambda:B.tambah('mieayam',kecil.gerobak(True),(15000,3600,1500)),sedan=lambda:B.tambah('sedan',dua(baru.sedan),(10000,2800,2200),ring=1),suv=lambda:B.tambah('suv',dua(baru.suv),(10000,2800,2200),ring=1),minibus=lambda:B.tambah('minibus',dua(baru.minibus),(10000,2800,2200),ring=1),ambulans=lambda:B.tambah('ambulans',dua(baru.minibus,True),(9000,2600,2200),ring=1),boks=lambda:B.tambah('boks',dua(baru.boks),(10000,2800,2200),ring=1),tangki=lambda:B.tambah('tangki',dua(baru.tangki),(12000,3200,2200),ring=1),pasir=lambda:B.tambah('pasir',dua(baru.pasir),(12000,3200,2200),ring=1),busmini=lambda:B.tambah('busmini',dua(baru.busmini),(13000,3200,2200),ring=1),trail=lambda:B.tambah('trail',dua(baru.trail),(9000,2600,1000)),roda3=lambda:B.tambah('roda3',dua(baru.roda3),(15000,3400,1500)),bentor=lambda:B.tambah('bentor',bentor.bentor(),(17000,3800,1500)),delman=lambda:B.tambah('delman',dua(baru.delman),(9000,2600,1400)),
 sepeda=lambda:sepeda(),pajang=lambda:pajang())
def sepeda():
    R=kecil.sepeda_mentah(['ontel','city','road']); g=Rupa(); g.c('wood',0xc89868,.8).kotak((0,.80,-.52),(.24,.022,.44),.004,k=2.); import numpy as np; rg=np.random.default_rng(1); kecil.karung(g,(0,.92,-.50),(.17,.12,.30),rg); kecil.karung(g,(.02,1.12,-.50),(.16,.10,.28),rg,0xd8d0b8)
    B.mentah('ontel',R['ontel'],(8000,2400,900),tambah=g); B.mentah('citybike',R['city'],(8000,2400,900)); B.mentah('roadbike',R['road'],(8000,2400,900))
def pajang(): # sepeda pajangan di toko (versi ringan; yang paling dekat memakai model penuh)
    R=kecil.sepeda_mentah(['ontel','lipat','fixie','mtb','gravel','enduro','aero'])
    for k,v in R.items(): B.mentah('pj_'+k,v,(9500,2600,800))
for k,f in D.items():
    if (not pilih or k in pilih) and not (HD and k=='pajang'): f()
if HD: B.galat=.0007; B.tulis_hd(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/hd/kendaraan'),{k:16000 for k in B_nama()}); sys.exit()
B.tulis(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/model/kendaraan'),bool(pilih))
