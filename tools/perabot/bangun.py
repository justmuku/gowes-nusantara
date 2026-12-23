# Panggang 28 perabot rumah jadi public/model/perabot.{json,bin}. python3 bangun.py [nama ...]
import sys; from bentuk import *; import barang; from tulis import *
# segitiga untuk mutu tinggi; sedang 62%, rendah 38%. Tanpa penyederhanaan kasar karena semuanya dilihat dari dekat
T=dict(sofa=8500,ranjangjati=11000,ranjang=7500,mejakerja=9500,kompor=9500,mejamakan=12500,monstera=6500,kipas=6100,kasur=4500,akuarium=6500,gitar=5000,kursirotan=5500)
B=Berkas(); B.kasar=''; pilih=sys.argv[1:]
for k,f in barang.D.items():
    n=T.get(k,5000)
    if not pilih or k in pilih: R=f(); n=min(n,sum(len(p.I) for p,*_ in R.L)); B.tambah(k,R,(n,int(n*.62),int(n*.38)))
B.tulis(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/model/perabot'),bool(pilih))
