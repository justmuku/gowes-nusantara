# Suara hewan: getaran pita suara -> resonansi rongga mulut yang berubah, disintesis seperti tools/suara.py. Jalankan: python3 tools/suara_hewan.py
import os; _d=os.path.dirname(os.path.abspath(__file__)); _s=open(_d+'/suara.py').read(); exec(_s[:_s.index('# ---------- mesin 4 langkah')])
kv=lambda n,P:np.interp(np.linspace(0,1,n),[p[0] for p in P],[p[1] for p in P])
def vokal(d,f0,amp,F,seed=1,kasar=.02,napas=.05,tilt=1.0,getar=(0,0,0)): # F: [(kurva frekuensi, lebar pita, kuat)]
    n=int(d*SR); g=G(seed); f=kv(n,f0)*(1+kasar*lp(g.normal(size=n),60)*8); vb,vd,va=getar; t=np.arange(n)/SR; f=f*(1+vd*np.sin(2*np.pi*vb*t)); ph=np.cumsum(f)/SR; x=np.zeros(n)
    for k in range(1,60):
        m=f*k<SR*.45
        if not m.any(): break
        x+=np.sin(2*np.pi*k*ph)*m/k**tilt
    x+=napas*g.normal(size=n)*3; y=np.zeros(n); B=512; w=np.hanning(B*2)
    for c,bw,a in F: # saringan resonansi per potongan supaya bisa bergeser
        fc=kv(n,c) if not np.isscalar(c) else np.full(n,c); o=np.zeros(n+B*2)
        for i in range(-B,n,B):
            i0=max(i,0); i1=min(i+B*2,n); s=np.zeros(B*2); s[i0-i:i1-i]=x[i0:i1]; q=fc[min(max(i+B,0),n-1)]; r=np.exp(-np.pi*bw/SR); from scipy.signal import lfilter; z=lfilter([(1-r)*1.0],[1,-2*r*np.cos(2*np.pi*q/SR),r*r],s*w); o[i0:i1]+=z[i0-i:i1-i]
        o=o[:n]; y+=a*o/(o.std()+1e-9)
    y*=kv(n,amp)*(1-va+va*(.5+.5*np.sin(2*np.pi*vb*t))**1.5 if va else 1); return np.r_[y,np.zeros(int(.04*SR))]
A=lambda *p:list(p)
simpan('sapi',vokal(1.7,A((0,92),(.15,128),(.6,136),(1,88)),A((0,0),(.12,.7),(.35,1),(.75,.9),(1,0)),[(A((0,260),(.3,480),(.8,430),(1,280)),90,1),(A((0,700),(.3,980),(1,760)),130,.55),(2300,260,.12)],1,.02,.03,1.1))
simpan('kerbau',vokal(1.15,A((0,170),(.2,205),(.7,185),(1,140)),A((0,0),(.1,.9),(.6,1),(1,0)),[(A((0,420),(.4,640),(1,480)),110,1),(A((0,1300),(.5,1650),(1,1300)),170,.6),(2700,300,.25)],2,.06,.08,.95))
simpan('kambing',vokal(1.0,A((0,300),(.12,365),(.7,340),(1,285)),A((0,0),(.07,.9),(.5,1),(.85,.7),(1,0)),[(A((0,420),(.12,720),(1,640)),110,1),(A((0,1100),(.15,1750),(1,1650)),160,.8),(2750,240,.4)],3,.03,.06,.85,(8.2,.035,.62)))
simpan('kuda',vokal(1.6,A((0,620),(.12,980),(.35,900),(.7,560),(1,320)),A((0,0),(.08,1),(.5,.85),(.85,.5),(1,0)),[(A((0,1100),(.4,1500),(1,900)),220,1),(2600,300,.55),(3900,420,.2)],4,.05,.14,.8,(9.5,.06,.45)))
simpan('kucing',vokal(.85,A((0,430),(.25,690),(.6,610),(1,390)),A((0,0),(.12,.55),(.4,1),(.75,.7),(1,0)),[(A((0,380),(.35,880),(.75,760),(1,420)),100,1),(A((0,2300),(.35,1650),(1,980)),150,.55),(3500,300,.18)],5,.012,.04,1.0))
simpan('anjing',vokal(.21,A((0,300),(.25,560),(1,240)),A((0,0),(.10,1),(.45,.8),(1,0)),[(A((0,520),(.3,900),(1,560)),150,1),(1650,260,.6),(2900,400,.25)],6,.10,.22,.8))
simpan('bebek',vokal(.17,A((0,250),(.3,275),(1,205)),A((0,0),(.08,1),(.6,.8),(1,0)),[(A((0,900),(.4,1150),(1,880)),130,1),(2350,220,.8),(3300,260,.5)],7,.05,.10,.55))
def ker(d,a,b,s): return vokal(d,A((0,a),(.4,b),(1,a*.8)),A((0,0),(.15,1),(.7,.8),(1,0)),[(1500,320,1),(2700,380,.8),(4200,500,.4)],s,.16,.30,.7)
x=np.zeros(int(1.1*SR)); [pukul(x,t0,ker(d,a,b,s),k) for t0,d,a,b,s,k in ((0,.12,820,1180,1,.7),(.17,.10,900,1300,2,.8),(.31,.22,960,1500,3,1),(.60,.10,860,1200,4,.6),(.74,.18,900,1350,5,.8))]; simpan('monyet',x)
def tok(f,d,k): t=T(d); return np.sin(2*np.pi*np.cumsum(kv(len(t),A((0,f),(1,f*.82))))/SR)*np.exp(-t/(d*.35))*np.minimum(1,t/.004)*(1+.6*np.sign(np.sin(2*np.pi*k*t)))
x=np.zeros(int(4.6*SR)); [ (pukul(x,i*.72,tok(560,.13,60),1-.13*i),pukul(x,i*.72+.21,tok(410,.24,48),1.1-.14*i)) for i in range(6)]; simpan('tokek',lp(np.tanh(2*x),4200))
simpan('merak',vokal(.95,A((0,640),(.3,980),(.6,1010),(1,680)),A((0,0),(.12,1),(.7,.9),(1,0)),[(A((0,900),(.35,1500),(1,900)),180,1),(2500,300,.5),(3900,400,.2)],8,.02,.05,.75))
g=G(9); t=T(.95); fl=np.maximum(0,np.sin(2*np.pi*(10.5*t+1.2*t*t)))**2.2*np.exp(-t*2.0); simpan('kepak',lp(g.normal(size=len(t)),1500)*fl+.4*bp(g.normal(size=len(t)),1500,5200)*fl**1.6,.8)
