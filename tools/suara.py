# Semua suara game disintesis di sini (model fisik sederhana), bukan rekaman. Keluar: public/snd/*.ogg
# Putaran (loop) dibuat dgn konvolusi melingkar lewat FFT, jadi sambungannya tidak terdengar.
import numpy as np, subprocess, os, sys, tempfile, wave
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
SR=32000; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/snd/'); os.makedirs(OUT,exist_ok=True)
G=lambda s:np.random.default_rng(s); T=lambda d:np.arange(int(d*SR))/SR; dB=lambda x:10**(x/20)
def simpan(n,x,puncak=.89,q=3):
    if n in globals().get('PINDAH',()): return # sekarang dibuat lebih lembut di suara_hewan.py
    x=np.asarray(x,float); x=x-x.mean(); x=x/np.abs(x).max()*puncak; f=tempfile.mktemp('.wav'); w=wave.open(f,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libvorbis','-q:a',str(q),OUT+n+'.ogg'],check=True); os.remove(f); print(f'{n:16s} {len(x)/SR:5.2f} s {os.path.getsize(OUT+n+".ogg")/1024:6.1f} KB')
def bp(x,a,b,o=2): return sosfilt(butter(o,[a/(SR/2),min(b/(SR/2),.99)],'band',output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,min(f/(SR/2),.99),'low',output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x)
def warna(n,bentuk,seed): # derau melingkar dgn spektrum bentuk(f)
    f=np.fft.rfftfreq(n,1/SR); g=G(seed); X=(g.normal(size=len(f))+1j*g.normal(size=len(f)))*bentuk(np.maximum(f,1e-3)); X[0]=0; x=np.fft.irfft(X,n); return x/x.std()
def lingkar(x,h): n=len(x); h2=np.zeros(n); k=len(h)//n+1; h=np.pad(h,(0,k*n-len(h))); h2=h.reshape(k,n).sum(0); return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h2),n)
lonceng=lambda f,c,w:np.exp(-(np.log(f/c)/w)**2)
def dering(modes,d,seed=0): # jumlah sinus teredam: (f, peluruhan detik, kuat)
    t=T(d); g=G(seed); return sum(a*np.exp(-t/tau)*np.sin(2*np.pi*f*t+g.uniform(0,.5)) for f,tau,a in modes)
def pukul(x,t0,s,k=1.): i=int(t0*SR)%len(x); n=min(len(s),len(x)-i); x[i:i+n]+=s[:n]*k; 
def taburL(n,seq): # tabur bunyi pendek melingkar
    x=np.zeros(n)
    for t0,s,k in seq:
        i=int(t0*SR)%n; j=(np.arange(len(s))+i)%n; np.add.at(x,j,s*k)
    return x
# ---------- mesin 4 langkah ----------
PINDAH={'ayam','petok','kodok','jangkrik','tonggeret','decit','mangkok'}
def mesin(rpm,dur,sil,seed,pipa,tau=.0016,redam=1400,derau=.35,mek=.10,ketuk=0,var=.07,gas=1.6,dengung=0,urut=None,hadir=1.0):
    g=G(seed); fc=rpm/120; nc=max(4,round(dur*fc)); n=int(round(nc/fc*SR)); fc=nc*SR/n; exc=np.zeros(n); tk=np.zeros(n); kt=np.zeros(n); sl=1+g.normal(0,.05,sil); ph=np.arange(sil)/sil if urut is None else np.array(urut)
    t=T(.03); p=(t/tau)*np.exp(1-t/tau)-.45*(t/(tau*4.2))*np.exp(1-t/(tau*4.2)); nb=(t/tau)*np.exp(1-t/(tau*1.6))
    for c in range(nc):
        for s in range(sil):
            t0=(c+ph[s]+g.normal(0,.0035))/fc; a=sl[s]*(1+g.normal(0,var)); i=int(t0*SR)%n; j=(np.arange(len(t))+i)%n; exc[j]+=a*p+derau*a*nb*g.normal(size=len(t))
            for q in (.23,.49,.77): i=int((t0+q/fc/2+g.normal(0,.0004))*SR)%n; m=T(.012); j=(np.arange(len(m))+i)%n; tk[j]+=g.uniform(.5,1.)*np.exp(-m/.0011)*np.sin(2*np.pi*g.uniform(3300,5600)*m)
            if ketuk: i=int((t0+g.normal(0,.0003))*SR)%n; m=T(.02); j=(np.arange(len(m))+i)%n; kt[j]+=g.uniform(.4,1.)*sum(np.exp(-m/ta)*np.sin(2*np.pi*f*m+g.uniform(0,6))*k for f,ta,k in ((950,.004,1),(1750,.003,.9),(2700,.0022,.7),(3900,.0016,.45)))
    ir=dering([(f,q/(np.pi*f),a) for f,q,a in pipa],.25,seed); ir[0]+=.6; x=lingkar(exc,ir); x/=x.std(); x=np.tanh(x*gas/2)/np.tanh(gas/2); f=np.fft.rfftfreq(n,1/SR); X=np.fft.rfft(x)/(1+(f/redam)**2)**.75; x=np.fft.irfft(X,n); x/=x.std()
    X=np.fft.rfft(x); x=np.fft.irfft(X*(f>42)*np.clip(f/110,.4,14)**hadir,n); x/=x.std() # pengeras HP lemah di nada rendah: angkat nada tengah
    am=1+.35*np.sin(2*np.pi*fc*np.arange(n)/SR); y=x+mek*.8*(tk/max(tk.std(),1e-6)*.8+warna(n,lambda f:lonceng(f,2600,.7),seed+1)*am*.55)
    if ketuk: y+=ketuk*kt/kt.std()
    if dengung: k=round(dengung*2*nc); y+=.10*np.sin(2*np.pi*k*np.arange(n)/n+.6*np.sin(2*np.pi*nc*np.arange(n)/n))
    return y
def buat_mesin():
    bebek=[(118,5,1.),(310,6,.8),(560,7,.55),(980,8,.35),(1650,9,.2)]; matik=[(96,4,1.),(245,5,.75),(430,6,.5),(860,7,.25)]; sport=[(140,6,1.),(385,8,1.),(720,9,.8),(1240,10,.5),(2100,10,.3)]
    simpan('motor_diam',mesin(1550,2.6,1,1,bebek,hadir=1.4,mek=.16,var=.10)); simpan('motor_jalan',mesin(5200,2.4,1,2,bebek,hadir=1.4,tau=.0011,redam=2000,mek=.13,gas=2.2)); simpan('matik_diam',mesin(1700,2.6,1,3,matik,hadir=1.6,mek=.20,var=.09,redam=1100)); simpan('matik_jalan',mesin(5600,2.4,1,4,matik,hadir=1.7,tau=.0011,redam=1500,mek=.18,gas=1.8,dengung=7)); simpan('sport_jalan',mesin(6400,2.4,1,5,sport,tau=.0009,redam=3000,mek=.10,gas=2.8))
    simpan('bajaj_jalan',mesin(3000,2.6,1,6,[(150,5,1.),(420,7,1.),(760,8,.7),(1500,8,.45)],tau=.0010,redam=2600,mek=.22,var=.16,gas=2.6))
    simpan('mobil_diam',mesin(850,2.6,4,7,[(62,3,1.),(150,4,.5),(330,5,.3)],hadir=2.1,tau=.0034,redam=520,derau=.2,mek=.12,var=.05,gas=1.)); simpan('mobil_jalan',mesin(2500,2.4,4,8,[(82,3,1.),(190,4,.6),(410,5,.4),(900,6,.15)],hadir=2.0,tau=.0024,redam=800,derau=.25,mek=.10,var=.04,gas=1.2))
    simpan('truk_diam',mesin(680,3.0,4,9,[(55,3,1.),(118,4,.8),(260,5,.6),(520,6,.35)],tau=.0036,redam=900,derau=.4,mek=.14,ketuk=.34,hadir=1.6,var=.13,gas=1.7)); simpan('truk_jalan',mesin(1700,2.6,6,10,[(72,3,1.),(150,4,.8),(330,5,.6),(700,6,.4)],tau=.0028,redam=1200,derau=.5,mek=.16,ketuk=.26,hadir=1.6,var=.10,gas=1.9,dengung=11))
def buat_jalan():
    n=int(2.8*SR); simpan('ban_mobil',warna(n,lambda f:lonceng(f,820,.75)+.35*lonceng(f,2400,.8)+.3*lonceng(f,160,.6),11))
    n=int(3.2*SR); r=warna(n,lambda f:lonceng(f,430,.8)+.45*lonceng(f,1500,.7)+.18*lonceng(f,4200,.7),12); simpan('gelinding_aspal',r*(1+.12*warna(n,lambda f:(f<9)*1.,13)))
    g=G(14); seq=[]
    for i in range(1500): d=g.uniform(.004,.016); t=T(d*3); f=g.uniform(1400,6200); seq.append((g.uniform(0,3.2),np.exp(-t/d*1.4)*np.sin(2*np.pi*f*t+g.uniform(0,6))*.6+np.exp(-t/d*2)*g.normal(size=len(t))*.5,g.gamma(1.4,.4)))
    simpan('gelinding_kerikil',taburL(n,seq)+.55*warna(n,lambda f:lonceng(f,900,1.),15)); seq=[]
    for i in range(420): d=g.uniform(.01,.03); t=T(d*3); seq.append((g.uniform(0,3.2),lp(np.exp(-t/d*1.6)*g.normal(size=len(t)),900),g.gamma(1.5,.5)))
    simpan('gelinding_tanah',taburL(n,seq)*1.2+.5*warna(n,lambda f:lonceng(f,260,.8)+.2*lonceng(f,2500,.8),16))
    n=int(6*SR); simpan('angin',warna(n,lambda f:(f/200)**-.55*(f>60)*(f<5200)*(1+1.2*lonceng(f,520,.5)),17)*(1+.35*np.clip(warna(n,lambda f:(f<1.6)*1.,18),-1.6,2)),q=2)
    n=int(2*SR); t=np.arange(n)/SR; r=warna(n,lambda f:lonceng(f,2600,.5)+.6*lonceng(f,5200,.4),19); e=.5+.5*np.cos(2*np.pi*30*t); g=G(20); seq=[(k/42.,dering([(g.uniform(2300,3200),.004,1),(g.uniform(4800,6400),.0025,.7)],.02,k),g.uniform(.5,1.)) for k in range(84)]; simpan('rantai',.35*r*e**2+taburL(n,seq)*1.6)
    n=int(1.6*SR); t=np.arange(n)/SR; r=warna(n,lambda f:lonceng(f,1250,.16)+.8*lonceng(f,2480,.10)+.35*lonceng(f,640,.4),21); simpan('selip',r*(1+.3*np.sin(2*np.pi*35*t))+.4*warna(n,lambda f:lonceng(f,3800,.5),22))
    n=int(1.8*SR); t=np.arange(n)/SR; k=lambda f:round(f*n/SR)*SR/n; x=sum(a*np.sin(2*np.pi*k(f)*t+.5*np.sin(2*np.pi*k(5.5)*t)+p) for f,a,p in ((1180,1,0),(2360,.7,1),(3540,.45,2),(4720,.25,.5))); simpan('rem_karet',np.tanh(x*(1.1+.5*warna(n,lambda f:(f<40)*(f>3)*1.,23)))+.35*warna(n,lambda f:lonceng(f,2100,.8),24)); n=int(1.4*SR); t=np.arange(n)/SR; k=lambda f:round(f*n/SR)*SR/n; simpan('rem_cakram',warna(n,lambda f:lonceng(f,3300,.5)+.4*lonceng(f,900,.6),25)*.8+.5*np.sin(2*np.pi*k(2140)*t+.4*np.sin(2*np.pi*k(23)*t)))
def buat_sepeda():
    simpan('freewheel',dering([(4300,.0022,1.),(6900,.0014,.7),(2350,.003,.45),(9800,.0008,.4)],.03,30)+np.r_[G(31).normal(size=60)*np.linspace(1,0,60),np.zeros(int(.03*SR)-60)]*.5)
    g=G(32); x=np.zeros(int(.34*SR)); 
    for t0,a in ((0,.5),(.055,1.),(.082,.6),(.15,.35)): pukul(x,t0,dering([(1750,.006,1.),(3100,.005,.8),(5200,.003,.6),(880,.01,.5)],.05,int(t0*1e3))+np.exp(-T(.05)/.002)*g.normal(size=int(.05*SR))*.6,a)
    simpan('gigi',x)
    # bel lama: kring-kring, pemukul berputar menabrak kubah
    kub=[(2240,.55,1.),(2262,.5,.8),(5480,.28,.6),(5530,.26,.45),(9350,.12,.3),(12800,.07,.15)]; x=np.zeros(int(1.7*SR)); g=G(33)
    for r0 in (0,.42):
        for i in range(13): pukul(x,r0+i*.0235+g.normal(0,.0012),dering(kub,.9,i),(.55+.45*(i%2))*(1-.035*i)); pukul(x,r0+i*.0235,np.exp(-T(.006)/.0012)*g.normal(size=int(.006*SR)),.5)
    simpan('bel_tua',np.tanh(x*.55)); x=np.zeros(int(1.6*SR)); kb=[(3120,.65,1.),(3134,.6,.7),(7850,.22,.35),(13900,.08,.15)]; pukul(x,0,dering(kb,1.5,1),1.); pukul(x,.17,dering(kb,1.3,2),.75); simpan('bel_baru',x)
    # decit rangka/rantai karatan
    t=T(.34); e=np.sin(np.pi*np.clip(t/.3,0,1))**.7; f=1350+420*np.sin(np.pi*t/.32)+18*np.sin(2*np.pi*46*t); x=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR))*e+.4*np.sin(4*np.pi*np.cumsum(f)/SR)*e; x+=.25*bp(G(34).normal(size=len(t)),1500,5000)*e; simpan('decit',x)
    g=G(35); x=np.zeros(int(1.5*SR)); lg=lambda s:[(g.uniform(380,900),g.uniform(.03,.09),1.),(g.uniform(1100,2300),g.uniform(.03,.07),.8),(g.uniform(2600,4600),.03,.55),(g.uniform(5200,8200),.018,.35)]
    for t0,a in ((0,1.),(.06,.5),(.13,.75),(.24,.55),(.33,.3),(.46,.38),(.62,.2),(.74,.14)): pukul(x,t0,dering(lg(0),.4,int(t0*999))+np.exp(-T(.4)/.006)*g.normal(size=int(.4*SR))*.7,a)
    sr=bp(g.normal(size=len(x)),900,5200)*np.exp(-((T(1.5)-.34)/.26)**2)*.30; pukul(x,0,np.exp(-T(.3)/.05)*np.sin(2*np.pi*70*T(.3)*(1-.4*T(.3))),1.3); simpan('jatuh',np.tanh((x+sr)*.9))
    t=T(.3); simpan('gedebuk',np.exp(-t/.045)*np.sin(2*np.pi*(95*t-60*t*t))+.5*lp(G(36).normal(size=len(t))*np.exp(-t/.02),1100)); t=T(.16); simpan('getar',np.exp(-t/.02)*np.sin(2*np.pi*150*t)+.6*dering([(1900,.012,1),(3300,.008,.7),(760,.02,.7)],.16,3)[:len(t)]+.4*np.exp(-t/.004)*G(37).normal(size=len(t)))
    t=T(.55); n=len(t); simpan('ciprat',(bp(G(38).normal(size=n),700,7500)*np.exp(-t/.11)*(1-np.exp(-t/.008)))+.4*sum(dering([(f,.02,1)],.55,i)*0+np.where(t>o,np.exp(-(t-o)/.02)*np.sin(2*np.pi*(f*(t-o)+f*6*(t-o)**2)),0)*.35 for i,(f,o) in enumerate(((900,.08),(1300,.14),(700,.2),(1600,.27),(1100,.33))))); t=T(.09); simpan('langkah',lp(G(39).normal(size=len(t))*np.exp(-t/.014),1500)+.4*np.exp(-t/.02)*np.sin(2*np.pi*120*t))
def terompet(f,d,seed,kasar=.10,forman=(2700,.45),gliss=.0,udara=.10,nh=26): # klakson: membran/udara, kaya harmonik di sekitar forman
    t=T(d); g=G(seed); ff=f*(1-gliss*np.exp(-t/.05))*(1+.0015*lp(g.normal(size=len(t)),30)*30); p=2*np.pi*np.cumsum(ff)/SR; x=np.zeros(len(t))
    for h in range(1,nh+1):
        fh=f*h
        if fh>SR*.46: break
        x+=(h**-.55)*(.35+1.9*lonceng(np.array(fh),*forman))*np.sin(h*p+g.uniform(0,6.28))
    x/=np.abs(x).max(); x=np.tanh(2*x); e=np.minimum(1,t/.012)*np.minimum(1,(d-t)/.03); return (x+udara*bp(g.normal(size=len(t)),1500,7000))*np.clip(e,0,1)
def buat_klakson():
    x=np.zeros(int(.52*SR)); pukul(x,0,terompet(418,.16,40,forman=(3100,.4))); pukul(x,.23,terompet(416,.24,41,forman=(3100,.4))); simpan('klakson_motor',x); simpan('klakson_mobil',terompet(402,.42,42,forman=(2300,.6))+terompet(506,.42,43,forman=(2300,.6)))
    d=1.0; simpan('klakson_truk',sum(terompet(f,d,44+i,forman=(1300,.7),gliss=.06,udara=.22) for i,f in enumerate((185,233,277))))
    N=[(523,.15),(659,.15),(784,.15),(659,.15),(523,.15),(784,.30),(659,.15),(784,.15),(880,.15),(784,.42)]; x=np.zeros(int(2.2*SR)); t0=0
    for i,(f,d) in enumerate(N): pukul(x,t0,terompet(f/1.0,d+.02,50+i,forman=(1700,.6),gliss=.03,udara=.16,nh=18)+.6*terompet(f/2,d+.02,70+i,forman=(1100,.6),gliss=.03)); t0+=d+.035
    simpan('telolet',x[:int((t0+.05)*SR)])
    # genta delman: lonceng kuningan yang diinjak pak kusir, dua ketukan lalu satu lagi
    gt=[(655,.55,.35),(1312,.62,1.),(1319,.58,.7),(1590,.40,.45),(1985,.30,.3),(2630,.34,.6),(2641,.30,.4),(3920,.16,.25),(5300,.09,.14)]; x=np.zeros(int(1.9*SR))
    for i,(t1,a) in enumerate(((0,1.),(.24,.8),(.62,.95))): pukul(x,t1,dering(gt,1.25,130+i)*np.minimum(1,T(1.25)/.0012),a); s=T(.012); pukul(x,t1,bp(G(140+i).normal(size=len(s)),1200,5200)*np.exp(-s/.002),.22*a)
    simpan('genta',lp(np.tanh(x*.6),6800))
def nada(kontur,e,harm=((1,1.),),fm=0,seed=0): p=2*np.pi*np.cumsum(kontur)/SR; return sum(a*np.sin(h*p+(fm*np.sin(2*np.pi*31*np.arange(len(p))/SR) if fm else 0)) for h,a in harm)*e
def buat_alam():
    g=G(60)
    def cuit(f0,f1,d,b=0,am=0): t=T(d); u=t/d; f=f0+(f1-f0)*u+b*np.sin(np.pi*u)*f0; e=np.sin(np.pi*u)**.6*(1+am*np.sin(2*np.pi*55*t)); return nada(f,e,((1,1.),(2,.12)))
    def rangkai(L,d): x=np.zeros(int(d*SR)); [pukul(x,t0,s,k) for t0,s,k in L]; return x
    simpan('burung1',rangkai([(0,cuit(3300,4200,.09),.8),(.13,cuit(4100,3100,.10),1),(.27,cuit(3000,4400,.08),.8),(.38,cuit(4600,3300,.16,.08),1),(.60,cuit(3500,3900,.06),.6)],.8)); simpan('burung2',rangkai([(i*.082,cuit(5200-i*60,4300,.055),.6+.4*(i%2)) for i in range(9)],.85)); simpan('burung3',rangkai([(0,cuit(2300,2900,.18,.1),1),(.24,cuit(2900,2500,.14),.8),(.44,cuit(2200,3400,.24,.05,.3),1),(.74,cuit(3300,2300,.2),.7)],1.0)); simpan('burung4',rangkai([(i*.19+.02*g.random(),cuit(6100,5400,.05,.05),.7) for i in range(5)],1.0))
    def ku(f,d,k=1): t=T(d); u=t/d; return nada(f*(1+.05*np.sin(np.pi*u)-.03*u),np.sin(np.pi*np.clip(u,0,1))**.8,((1,1.),(2,.22),(3,.06)))*k+.03*bp(g.normal(size=len(t)),500,1500)*np.sin(np.pi*u)
    simpan('tekukur',rangkai([(0,ku(610,.34),1.),(.40,ku(690,.20),.9),(.66,ku(650,.24),.8)],1.05)); simpan('perkutut',rangkai([(0,ku(820,.13),.8),(.2,ku(880,.10),.7),(.33,ku(860,.10),.7),(.46,ku(900,.22),1.)],.8))
    # ayam jantan
    seg=[(0,.17,430,560),(.21,.15,560,640),(.40,.26,640,860),(.70,.95,900,620)]; x=np.zeros(int(1.8*SR))
    for i,(t0,d,a,b) in enumerate(seg): t=T(d); u=t/d; f=(a+(b-a)*u**(2.2 if i==3 else 1)+ (60*np.sin(np.pi*u) if i==3 else 0))*(1+.012*lp(g.normal(size=len(t)),70)*18); p=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(h*p)*h**-.6*(.3+1.6*lonceng(np.array(f.mean()*h),1250,.45)+1.1*lonceng(np.array(f.mean()*h),2900,.35)) for h in range(1,14)); s=np.tanh(s*.5)*(1+.35*np.sin(2*np.pi*72*t)); pukul(x,t0,s*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.09).clip(0),.8+.2*(i==3))
    simpan('ayam',x); t=T(.16); x=np.zeros(int(1.5*SR)); [pukul(x,t0,np.tanh(3*nada(np.linspace(620,430,len(t)),np.sin(np.pi*t/.16)**.5,((1,1),(2,.8),(3,.6),(5,.4))))*(1+.4*np.sin(2*np.pi*85*t)),a) for t0,a in ((0,.6),(.22,.8),(.40,.7),(.62,1),(.80,.8),(1.05,.6))]; simpan('petok',x)
    n=int(5*SR); t=np.arange(n)/SR; seq=[]
    for s in range(9):
        f=g.uniform(4100,5300); per=g.uniform(.45,.75); k=round(5/per); per=5/k; o=g.uniform(0,per); a=g.uniform(.15,1.)**1.5
        for i in range(k):
            for q in range(3): u=T(.017); seq.append((o+i*per+q*.026+g.normal(0,.002),np.sin(2*np.pi*f*u)*np.sin(np.pi*u/.017),a))
    simpan('jangkrik',taburL(n,seq)+.02*warna(n,lambda f:lonceng(f,4700,.15),61)); n=int(7*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for s,(f,w,am) in enumerate(((3900,.05,132),(5100,.06,176),(6300,.05,98))): k=round(am*7)/7; e=.35+.65*(.5+.5*np.sin(2*np.pi*(s+1)/7*t+s*2))**2; x+=warna(n,lambda q:lonceng(q,f,w),62+s)*(.5+.5*np.sin(2*np.pi*k*t))**2*e
    simpan('tonggeret',x); n=int(5*SR); seq=[]
    for s in range(6):
        f=g.uniform(300,900); per=5/round(5/g.uniform(.7,1.5)); o=g.uniform(0,per); a=g.uniform(.3,1.)
        for i in range(int(round(5/per))): d=g.uniform(.11,.2); u=T(d); r=g.uniform(38,60); seq.append((o+i*per+g.normal(0,.05),np.tanh(2.*np.sin(2*np.pi*f*(1+.12*u/d)*u+1.5*np.sin(2*np.pi*r*u)))*np.sin(np.pi*u/d)**.7*(.55+.45*np.sin(2*np.pi*r*u)),a))
    simpan('kodok',lp(taburL(n,seq),2600)); n=int(9*SR); t=np.arange(n)/SR; e1=(.5+.5*np.sin(2*np.pi*t/9-1.2))**2.4; e2=(.5+.5*np.sin(2*np.pi*2*t/9+1))**3; simpan('ombak',warna(n,lambda f:(f/300)**-.7*(f>40)*(f<6500),66)*(.18+e1)+warna(n,lambda f:lonceng(f,3000,.9),67)*(.05+.55*np.roll(e1,int(.5*SR))+.25*e2),q=2)
    n=int(5*SR); g=G(68); seq=[]
    for i in range(2600): d=g.uniform(.002,.007); u=T(d*4); f=g.uniform(1500,7500); seq.append((g.uniform(0,5),np.exp(-u/d)*np.sin(2*np.pi*f*(1+u*g.uniform(0,30))*u),g.gamma(1.1,.35)))
    simpan('hujan',.55*warna(n,lambda f:(f/900)**-.25*(f>150)*(f<12000),69)+taburL(n,seq)*.7,q=2)
    n=int(5.5*SR); t=np.arange(n)/SR; g=G(70); x=lp(np.cumsum(g.normal(size=n))*.02,220)*0; b=np.zeros(n)
    for i in range(26): t0=g.gamma(1.6,.5); k=np.exp(-t0/1.6)*g.uniform(.4,1.); i0=int(t0*SR); m=min(n-i0,int(1.2*SR)); b[i0:i0+m]+=k*np.exp(-np.arange(m)/SR/g.uniform(.12,.5))
    r=g.normal(size=n); x=lp(r,150,3)*b*3+lp(r,900)*b*.35*np.exp(-t/.9)+bp(r,900,6000)*np.exp(-t/.05)*.5; simpan('guntur',np.tanh(x/np.abs(x).max()*2.2))
    n=int(6*SR); t=np.arange(n)/SR; x=warna(n,lambda f:(f/120)**-.9*(f>35)*(f<3000),71)+.35*warna(n,lambda f:lonceng(f,600,.5),72)*(1+.4*warna(n,lambda f:(f<3)*1.,73)); simpan('kota',x,q=1); n=int(6*SR); simpan('daun',warna(n,lambda f:lonceng(f,3600,.8)+.3*lonceng(f,900,.7),74)*np.clip(.55+.4*warna(n,lambda f:(f<.8)*1.,75),.05,2),q=2)
    x=np.zeros(int(1.3*SR)); mk=[(2140,.34,1.),(2165,.3,.5),(4480,.2,.6),(7100,.12,.4),(10400,.07,.25)]; [pukul(x,t0,dering(mk,.6,i),a) for i,(t0,a) in enumerate(((0,1.),(.17,.8),(.34,1.),(.62,.7),(.79,.9)))]; simpan('mangkok',x)
    x=np.zeros(int(1.4*SR)); [pukul(x,t0,dering([(640,.05,1.),(1330,.03,.6),(2150,.015,.4)],.25,i)+np.exp(-T(.25)/.003)*g.normal(size=int(.25*SR))*.3,a) for i,(t0,a) in enumerate(((0,1),(.24,1),(.48,1),(.86,.8),(1.1,.8)))]; simpan('kentongan',x); x=np.zeros(int(.5*SR)); [pukul(x,t0,dering([(f,.16,1),(f*2.76,.07,.5),(f*5.4,.03,.3)],.4,i),a) for i,(t0,f,a) in enumerate(((0,2950,.8),(.075,3950,1.)))]; simpan('koin',x)
def buat_orang(): # napas terengah: derau yang dibentuk rongga mulut
    for n,d,F,sd in (('hela',.62,((1450,.35,1.),(2700,.25,.55),(5200,.4,.25)),80),('hembus',.74,((620,.45,1.),(1250,.35,.8),(2500,.35,.3)),81)):
        t=T(d); u=t/d; w=warna(len(t),lambda f:sum(a*lonceng(f,c,q) for c,q,a in F),sd); simpan(n,w*np.sin(np.pi*u**(.8 if n=='hela' else .55))**1.5)
# ---------- air: gelembung (nadanya naik saat pecah), lembar air yang tersibak, tetes ----------
def gelembung(f,tau,naik=.18): # satu gelembung: sinus teredam yang nadanya naik
    t=T(min(.12,tau*6)); return np.exp(-t/tau)*np.sin(2*np.pi*f*(t+naik*t*t/tau*.5))*np.minimum(1,t/.0006)
def tetesan(g,n,dur,t0,sebar,f0,f1,k=1.): # hujan butir air yang jatuh kembali ke permukaan
    x=np.zeros(int(dur*SR))
    for i in range(n):
        u=t0+g.gamma(1.7,sebar); 
        if u>dur-.02: continue
        f=np.exp(g.uniform(np.log(f0),np.log(f1))); pukul(x,u,gelembung(f,g.uniform(.0025,.011)*(1200/f)**.45,g.uniform(.05,.35)),k*g.gamma(1.3,.5)*np.exp(-u/dur*1.6)); s=T(.006); pukul(x,u,hp(g.normal(size=len(s)),2500)*np.exp(-s/.0012),k*.35*g.random()*np.exp(-u/dur*1.6))
    return x
def cipratan(seed,dur,buka,tutup,pita,butir,sebar,berat=0.,f=(700,4200)): # sibakan air + butir jatuh; berat = hantaman nada rendah
    g=G(seed); t=T(dur); e=(1-np.exp(-t/buka))*np.exp(-t/tutup); r=warna(len(t),lambda q:sum(a*lonceng(q,c,w) for c,w,a in pita),seed+1); gr=1+.55*np.clip(lp(g.normal(size=len(t)),130)*9,-1.4,1.8)
    x=r*e*gr; x=x/np.abs(x).max()+tetesan(g,butir,dur,buka*2.5,sebar,*f,k=.42)
    if berat: x+=berat*np.exp(-t/.05)*np.sin(2*np.pi*(150*t-260*t*t))+berat*.6*lp(g.normal(size=len(t)),420)*np.exp(-t/.04)*3
    return np.tanh(x*1.1)*np.minimum(1,(dur-t)/.05)
def buat_air():
    n=int(3.4*SR); g=G(90) # ban sepeda di aspal basah: desis halus berbutir
    r=warna(n,lambda f:lonceng(f,5400,.42)+.55*lonceng(f,2900,.5)+.12*lonceng(f,900,.6),91); seq=[]
    for i in range(1500): d=g.uniform(.0008,.003); u=T(d*4); seq.append((g.uniform(0,3.4),np.exp(-u/d)*np.sin(2*np.pi*g.uniform(3200,9500)*u+g.uniform(0,6)),g.gamma(1.1,.5)))
    simpan('ban_basah',r*(1+.28*warna(n,lambda f:(f<70)*(f>2)*1.,92))+taburL(n,seq)*.9)
    n=int(3.2*SR); g=G(93); seq=[] # roda membelah genangan
    for i in range(900): f=np.exp(g.uniform(np.log(380),np.log(3000))); seq.append((g.uniform(0,3.2),gelembung(f,g.uniform(.004,.014)*(900/f)**.4,g.uniform(.05,.3)),g.gamma(1.2,.5)))
    simpan('air_belah',warna(n,lambda f:lonceng(f,1500,.75)+.5*lonceng(f,4200,.6)+.45*lonceng(f,420,.6),94)*np.clip(1+.42*warna(n,lambda f:(f<16)*(f>3)*1.,95),.25,2.4)+taburL(n,seq)*1.1)
    n=int(3*SR); simpan('ban_mobil_basah',warna(n,lambda f:lonceng(f,2500,.75)+.7*lonceng(f,5600,.5)+.42*lonceng(f,480,.7),96)*(1+.16*warna(n,lambda f:(f<40)*(f>2)*1.,97)))
    n=int(5*SR); g=G(98); seq=[] # air mengalir di talang & selokan
    for i in range(1300): f=np.exp(g.uniform(np.log(420),np.log(2600))); seq.append((g.uniform(0,5),gelembung(f,g.uniform(.005,.018)*(900/f)**.4,g.uniform(.05,.4)),g.gamma(1.,.6)))
    simpan('talang',taburL(n,seq)+.30*warna(n,lambda f:lonceng(f,2300,.8),99)*(1+.3*warna(n,lambda f:(f<6)*1.,100)),q=2)
    K=((1700,.6,1.),(4300,.5,.8),(700,.5,.4)); B=((1100,.7,1.),(3200,.7,.9),(420,.5,.6))
    simpan('kecipak1',cipratan(101,.34,.004,.030,K,14,.035)); simpan('kecipak2',cipratan(103,.38,.006,.036,((1300,.6,1.),(3600,.5,.7),(600,.5,.5)),17,.04)); simpan('kecipak3',cipratan(105,.30,.003,.024,((2100,.5,1.),(5000,.5,.8)),11,.03))
    simpan('ciprat1',cipratan(107,.62,.010,.075,K,46,.075,.12)); simpan('ciprat2',cipratan(109,.70,.014,.090,B,54,.08,.18)); simpan('ciprat3',cipratan(111,.56,.008,.065,((1900,.6,1.),(4800,.5,.9),(800,.5,.4)),40,.065,.10))
    simpan('byur1',cipratan(113,1.15,.022,.17,B,130,.15,.40,(500,3800))); simpan('byur2',cipratan(115,1.30,.030,.21,((950,.7,1.),(2800,.8,.9),(360,.5,.7)),150,.17,.46,(450,3500)))
    simpan('byur_mobil',cipratan(117,1.9,.060,.34,((800,.8,1.),(2600,.9,1.),(300,.6,.7)),260,.27,.35,(420,3400))) # tirai air dari ban mobil
    g=G(119); t=T(.8); x=np.zeros(len(t)) # air mengenai baju & helm
    for i in range(70): u=g.gamma(1.5,.06); m=T(.03); pukul(x,min(u,.75),lp(g.normal(size=len(m)),g.uniform(900,2600))*np.exp(-m/g.uniform(.003,.008)),g.gamma(1.3,.6)*np.exp(-u*4)*3)
    simpan('ciprat_badan',np.tanh(x)+.5*tetesan(g,24,.8,.12,.1,900,3200,.4))
    for i,(f,d) in enumerate(((1180,.030),(1720,.021),(860,.040))): x=np.zeros(int(.22*SR)); pukul(x,0,gelembung(f,d,.35),1.); pukul(x,.018,gelembung(f*1.7,d*.5,.3),.4); s=T(.01); pukul(x,0,hp(G(121+i).normal(size=len(s)),3000)*np.exp(-s/.0016),.25); simpan('tetes%d'%(i+1),x)
# ---------- pesta tahun baru: kembang api, terompet kertas, tepuk tangan ----------
def buat_pesta():
    g=G(201); d=1.25; t=T(d); u=t/d # roket naik: desir api yang meredup + siulan tipis
    x=bp(g.normal(size=len(t)),700,5200)*(1-u)**.8*np.minimum(1,t/.02)*.55; f=1500+900*u-260*u*u+18*np.sin(2*np.pi*9*t); x+=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.minimum(1,u*1.02))**1.4*.16; simpan('kembang_naik',x,.6)
    def ledak(sd,d,f0,tau): # pukulan udara, lalu gema panjang dari gedung dan bukit
        g=G(sd); t=T(d); b=np.sin(2*np.pi*np.cumsum(f0*(.55+.45*np.exp(-t/.09)))/SR)*np.exp(-t/tau); n=lp(g.normal(size=len(t)),900)*np.exp(-t/(tau*.55)); n/=np.abs(n).max(); r=lp(g.normal(size=len(t)),420)*np.exp(-t/(tau*2.6)); r/=np.abs(r).max(); k=hp(g.normal(size=len(t)),1500)*np.exp(-t/.012); k/=np.abs(k).max(); x=np.tanh(1.7*(b+.8*n+.25*k))+.32*r*(1+.5*np.sin(2*np.pi*3.1*t)); return x*np.minimum(1,(d-t)/.3)
    simpan('kembang_dor1',ledak(203,2.6,74,.30),.95); simpan('kembang_dor2',ledak(205,2.2,96,.22),.95)
    g=G(207); d=1.9; x=np.zeros(int(d*SR)) # bunga api kecil yang meretih
    for i in range(330): c=T(g.uniform(.004,.012)); t0=.05+1.55*g.beta(1.5,2.2); pukul(x,t0,hp(g.normal(size=len(c)),1400)*np.exp(-c/g.uniform(.0008,.0028)),g.gamma(1.2,.5)*(1-t0/d))
    simpan('kembang_retih',lp(np.tanh(x*.8),8200),.7)
    for n,f,L,sd in (('terompet1',392,((0,.55),),211),('terompet2',466,((0,.2),(.27,.62)),213)): # lidah plastik di dalam corong kertas: sengau, nadanya melorot di ujung
        d=max(a+b for a,b in L)+.05; x=np.zeros(int(d*SR))
        for i,(a,b) in enumerate(L):
            t=T(b); g=G(sd+i); ff=f*(1+.05*np.exp(-t/.03)-.06*np.clip((t-b+.13)/.13,0,1)**2)*(1+.006*np.sin(2*np.pi*5.6*t+i)); q=2*np.pi*np.cumsum(ff)/SR; y=sum((.25+1.6*lonceng(np.array(f*h*1.),1250,.35)+.9*lonceng(np.array(f*h*1.),2900,.3))/h**.7*np.sin(h*q+g.uniform(0,6.28)) for h in range(1,24)); y=np.tanh(1.6*y/np.abs(y).max())+.05*bp(g.normal(size=len(t)),1500,6000); pukul(x,a,y*np.minimum(1,t/.018)*np.minimum(1,(b-t)/.035))
        simpan(n,lp(x,6200),.7)
    g=G(217); d=5.0; x=np.zeros(int(d*SR)) # tepuk tangan orang banyak: tiap orang punya irama dan bunyi telapak sendiri
    for o in range(46):
        f=g.uniform(750,1900); per=g.uniform(.17,.27); t0=g.uniform(0,.7); ak=g.uniform(3.0,4.6); k=g.uniform(.25,1.)**1.6; c=T(.03); s=bp(g.normal(size=len(c)),f*.6,f*1.9)*np.exp(-c/g.uniform(.003,.007)); s/=np.abs(s).max()
        while t0<ak: pukul(x,t0,s,k*g.uniform(.6,1.)*min(1,(ak-t0)/1.2+.1)); t0+=per*g.uniform(.86,1.15)
    simpan('tepuk',np.tanh(x*.7),.7)
if __name__=='__main__':
    F=dict(mesin=buat_mesin,jalan=buat_jalan,sepeda=buat_sepeda,klakson=buat_klakson,alam=buat_alam,orang=buat_orang,air=buat_air,pesta=buat_pesta)
    for k,f in F.items():
        if len(sys.argv)<2 or k in sys.argv: f()
