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
# embik pendek dan lembut: getarannya dangkal supaya tidak terdengar "ma-ma-ma-maa"
simpan('kambing',lp(vokal(.66,A((0,262),(.18,322),(.6,300),(1,238)),A((0,0),(.18,.8),(.45,1),(.75,.55),(1,0)),[(A((0,380),(.2,610),(1,470)),120,1),(A((0,1050),(.25,1380),(1,1150)),190,.42)],3,.02,.05,1.25,(11.5,.012,.14)),2600))
simpan('kuda',lp(vokal(1.35,A((0,520),(.14,800),(.35,740),(.7,500),(1,300)),A((0,0),(.12,1),(.45,.8),(.8,.4),(1,0)),[(A((0,950),(.4,1250),(1,800)),240,1),(2400,320,.28)],4,.04,.12,1.05,(9.5,.045,.22)),3200))
simpan('kucing',vokal(.85,A((0,430),(.25,690),(.6,610),(1,390)),A((0,0),(.12,.55),(.4,1),(.75,.7),(1,0)),[(A((0,380),(.35,880),(.75,760),(1,420)),100,1),(A((0,2300),(.35,1650),(1,980)),150,.55),(3500,300,.18)],5,.012,.04,1.0))
simpan('anjing',lp(vokal(.19,A((0,280),(.25,470),(1,220)),A((0,0),(.16,1),(.45,.7),(1,0)),[(A((0,480),(.3,780),(1,500)),160,1),(1450,280,.35)],6,.07,.16,1.05),2600))
simpan('bebek',lp(vokal(.16,A((0,235),(.3,255),(1,195)),A((0,0),(.14,1),(.55,.7),(1,0)),[(A((0,820),(.4,1000),(1,800)),150,1),(2050,260,.35)],7,.04,.08,.9),2700))
def ker(d,a,b,s): return vokal(d,A((0,a),(.4,b),(1,a*.8)),A((0,0),(.15,1),(.7,.8),(1,0)),[(1300,340,1),(2300,380,.45)],s,.12,.22,1.0)
x=np.zeros(int(1.1*SR)); [pukul(x,t0,ker(d,a,b,s),k) for t0,d,a,b,s,k in ((0,.12,820,1180,1,.7),(.17,.10,900,1300,2,.8),(.31,.22,960,1500,3,1),(.60,.10,860,1200,4,.6),(.74,.18,900,1350,5,.8))]; simpan('monyet',lp(x,3300))
def tok(f,d,k): t=T(d); return np.sin(2*np.pi*np.cumsum(kv(len(t),A((0,f),(1,f*.82))))/SR)*np.exp(-t/(d*.35))*np.minimum(1,t/.004)*(1+.6*np.sign(np.sin(2*np.pi*k*t)))
x=np.zeros(int(4.6*SR)); [ (pukul(x,i*.72,tok(560,.13,60),1-.13*i),pukul(x,i*.72+.21,tok(410,.24,48),1.1-.14*i)) for i in range(6)]; simpan('tokek',lp(np.tanh(2*x),4200))
simpan('merak',vokal(.95,A((0,640),(.3,980),(.6,1010),(1,680)),A((0,0),(.12,1),(.7,.9),(1,0)),[(A((0,900),(.35,1500),(1,900)),180,1),(2300,320,.25)],8,.02,.05,1.05))
g=G(9); t=T(.95); fl=np.maximum(0,np.sin(2*np.pi*(10.5*t+1.2*t*t)))**2.2*np.exp(-t*2.0); simpan('kepak',lp(g.normal(size=len(t)),1500)*fl+.4*bp(g.normal(size=len(t)),1500,5200)*fl**1.6,.8)
# klonteng bambu di leher kambing, sapi, dan kerbau: beberapa ketukan kayu pelan yang tidak beraturan
g=G(21); x=np.zeros(int(1.5*SR))
for t0,a in ((0,.9),(.19,.55),(.47,.75),(.60,.35),(.98,.4)): pukul(x,t0,dering([(505,.045,1.),(1090,.024,.42),(1760,.012,.16)],.3,int(t0*99))*np.minimum(1,T(.3)/.0015),a*g.uniform(.85,1.1))
simpan('klonteng',lp(x,2600))
# ayam betina: "tok.. tok.. petook" pelan
def kok(f0,f1,d,k,sd): t=T(d); n=len(t); f=kv(n,A((0,f0),(.35,f1),(1,f0*.84)))*(1+.01*lp(G(sd).normal(size=n),60)*10); p=2*np.pi*np.cumsum(f)/SR; e=np.sin(np.pi*np.clip(t/d,0,1))**1.4; return (np.sin(p)+.34*np.sin(2*p)+.16*np.sin(3*p)+.05*np.sin(4*p))*e*(1+.10*np.sin(2*np.pi*70*t))*k
x=np.zeros(int(1.5*SR)); [pukul(x,t0,kok(f0,f1,d,k,i)) for i,(t0,f0,f1,d,k) in enumerate(((0,400,430,.085,.5),(.27,410,440,.085,.6),(.60,395,430,.08,.45),(.86,420,455,.09,.7),(1.02,430,620,.30,1.)))]; simpan('petok',lp(x,2400))
# ayam jago dari kejauhan
x=np.zeros(int(1.8*SR))
for i,(t0,d,a,b) in enumerate(((0,.17,420,540),(.21,.15,540,610),(.40,.26,610,800),(.70,.95,840,590))):
    t=T(d); u=t/d; f=(a+(b-a)*u**(2.2 if i==3 else 1)+(50*np.sin(np.pi*u) if i==3 else 0))*(1+.010*lp(G(31+i).normal(size=len(t)),70)*18); p=2*np.pi*np.cumsum(f)/SR; q=sum(np.sin(k*p)*k**-1.1*(.35+1.3*lonceng(np.array(f.mean()*k),1200,.5)) for k in range(1,9)); pukul(x,t0,q/np.abs(q).max()*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.09),.8+.2*(i==3))
simpan('ayam',lp(x,3000))
# kodok: empat ekor, nadanya bulat dan jeda panjang; jangkrik & tonggeret: dengung tipis di latar
def tabur(n,seq):
    x=np.zeros(n)
    for t0,s,k in seq: i=int(t0*SR)%n; np.add.at(x,(np.arange(len(s))+i)%n,s*k)
    return x
g=G(68); n=int(11*SR); seq=[]
for s in range(4):
    f=g.uniform(240,520); o=g.uniform(0,11); a=g.uniform(.4,1.); t0=o
    while t0<o+10: 
        for q in range(int(g.integers(1,4))): d=g.uniform(.13,.21); u=T(d); seq.append((t0+q*(d+.07),np.sin(2*np.pi*f*(1+.10*u/d)*u+.45*np.sin(2*np.pi*44*u))*np.sin(np.pi*u/d)**1.3*(.78+.22*np.sin(2*np.pi*44*u)),a*(1-.2*q)))
        t0+=g.uniform(1.6,4.6)
simpan('kodok',lp(tabur(n,seq),1300))
g=G(60); n=int(8*SR); seq=[]
for s in range(5):
    f=g.uniform(3500,4300); k=round(8/g.uniform(.7,1.2)); per=8/k; o=g.uniform(0,per); a=g.uniform(.1,1.)**1.5
    for i in range(k):
        for q in range(3): u=T(.020); seq.append((o+i*per+q*.030+g.normal(0,.003),np.sin(2*np.pi*f*u)*np.sin(np.pi*u/.020)**1.5,a))
simpan('jangkrik',lp(tabur(n,seq),5200)); n=int(9*SR); t=np.arange(n)/SR; x=np.zeros(n)
for s,(f,w,am) in enumerate(((3300,.06,88),(4100,.07,112))): e=.25+.75*(.5+.5*np.sin(2*np.pi*(s+1)/9*t+s*2))**2; x+=warna(n,lambda q:lonceng(q,f,w),62+s)*(.72+.28*np.sin(2*np.pi*round(am*9)/9*t))*e
simpan('tonggeret',lp(x,5000),q=2)
# decit rantai kering: gesekan pendek, bukan jeritan
t=T(.20); u=t/.20; f=920+190*np.sin(np.pi*u); p=2*np.pi*np.cumsum(f)/SR; e=np.sin(np.pi*u)**1.6; simpan('decit',lp((np.sin(p)+.22*np.sin(2*p))*e*.8+.5*bp(G(34).normal(size=len(t)),900,3000)*e,2800))
# mangkok bakso: ting-ting yang lebih bulat
mk=[(1560,.30,1.),(1578,.26,.45),(3240,.12,.26),(5100,.05,.08)]; x=np.zeros(int(1.2*SR)); [pukul(x,t0,dering(mk,.6,i)*np.minimum(1,T(.6)/.001),a) for i,(t0,a) in enumerate(((0,1.),(.20,.7),(.40,.9)))]; simpan('mangkok',lp(x,5200))
