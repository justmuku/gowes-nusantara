# Warga Sumatera Barat: bundo dan uni berbaju kuruang, mak tuo, angku bersarung, uda berkain sandang, pandeka (pesilat), dan anak sekolah berkerudung.
# Keluar: public/char/ranah.{bin,json}, public/hd/ranah.{bin,json} dengan 'hd'. Setelah itu jalankan rapikan_warga.py. Resep dasarnya diambil dari warga.py dan warga2.py.
import re, os
AKAR=os.path.dirname(os.path.abspath(__file__)); S1=open(AKAR+'/warga.py').read(); S2=open(AKAR+'/warga2.py').read(); iris=lambda s,a,b:s[s.index(a):s.index(b)]
exec(compile(iris(S1,'import sys, numpy','# ---------- lapisan tekstur'),'warga','exec')); KUV=(.635,.14,.365,.68); W2,H2=256*Z,476*Z
exec(compile(iris(S1,'SLOT=dict(','V={}\ndef buat'),'warga','exec'))
exec(compile(iris(S2,'# pakaian MakeHuman terdiri','def buat(n)'),'warga2','exec'))
LAP=['org1','org2','org3','org4','baju1','kain','white','sarung','songket','songket2','gedek']
spek=dict(
 bundo=dict(sex='female',age={'old':.45,'young':.55},race={'asian':.70,'african':.14,'caucasian':.16},muscle=.44,weight=.70,height=.45),
 uni=dict(sex='female',age={'young':1},race={'asian':.70,'african':.08,'caucasian':.22},muscle=.42,weight=.44,height=.52),
 maktuo=dict(sex='female',age={'old':1},race={'asian':.66,'african':.20,'caucasian':.14},muscle=.36,weight=.55,height=.38),
 angku=dict(sex='male',age={'old':1},race={'asian':.62,'african':.22,'caucasian':.16},muscle=.38,weight=.42,height=.43),
 uda=dict(sex='male',age={'old':.40,'young':.60},race={'asian':.64,'african':.20,'caucasian':.16},muscle=.52,weight=.62,height=.47),
 pandeka=dict(sex='male',age={'young':1},race={'asian':.62,'african':.22,'caucasian':.16},muscle=.66,weight=.42,height=.50),
 gadih=dict(sex='female',age={'child':1},race={'asian':.72,'african':.10,'caucasian':.18},muscle=.46,weight=.45,height=.5))
if any(a in spek for a in sys.argv): spek={k:v for k,v in spek.items() if k in sys.argv}
TB={k:Tubuh(kaki=None,**v) for k,v in spek.items()}
WJ=dict(bundo=('org2',0),uni=('org2',1),maktuo=('org4',0),angku=('org3',0),uda=('org1',0),pandeka=('org3',1),gadih=('org4',1))
def lapis_kain(p,y0,t,s=1.7): p.T=np.c_[p.P[:,0]*s+p.P[:,2]*s*.6,(p.P[:,1]-y0)/t]; return p # motif songket: kaki kain (pucuak rabuang) tepat di ujung bawahnya
def kuruang(b,o,lengan,bawah,lepas,lebar,it=45,selip=0): # selip: ujung bawahnya masuk ke balik sambungan (bawahan)
     # baju kuruang & taluak balango: badan lurus dan lengan lebar; (sebelum dikelim, sesudah dikelim)
    t=b.ketat(o,5); t.potong(np.where(wl(t,ARM[1:])>.5,lengan-b.tl(t.P),1)); t.potong(t.P[:,1]-(b.hip[1]+bawah-.045*b.k)); q=sm(b.hip[1]+.22*b.k,b.hip[1]+min(bawah,0)+.02,t.P[:,1]); qa=sm(.10,1.7,b.tl(t.P))*np.clip(wl(t,ARM[1:]),0,1); t.P+=t.N*(lepas*q+lebar*qa)[:,None]; t=longgar(b,t,q,it); t.potong(t.P[:,1]-(b.hip[1]+bawah)); t.P-=t.N*[1,0,1]*(selip*(1-sm(b.hip[1]+max(bawah,.02)+.012*b.k,b.hip[1]+max(bawah,.02)+.062*b.k,t.P[:,1])))[:,None]; p=t.cp(); t.tebal(.002,.014); return p,t
def sandang(b,t,sisi=1,lebar=.056,x0=.098,bawah=.02,tb=.011): # kain yang disampirkan di satu bahu, turun di depan dan di belakang
    h=t.cp(); h.P=h.P+h.N*tb; x=h.P[:,0]*sisi; k=b.k; h.potong(np.where(wl(h,ARM[2:])>.35,-1,1.)); h.potong(lebar*k-np.abs(h.P[:,0]*sisi-x0*k)); h.potong(h.P[:,1]-(b.hip[1]+bawah)); u=(h.P[:,0]*sisi-(x0-lebar)*k)/(2*lebar*k); h.P+=h.N*(np.sin(u*6.2832*2.5)*.0022)[:,None]; h=lemas(h,18,.12); h.N=vnormal_halus(h); h.T=np.c_[u*.36,(h.P[:,1]-(b.hip[1]+bawah))/.62]; h.tebal(.004,.012); return h
def bawahan(b,ujung,o,mekar,lipit,n): # sambungan baju di bawah pinggang: rapat ke badan di pinggang, lalu mengembang, supaya sambungannya tidak bertangga
    r=rokan(b,ujung,o,mekar,lipit,n); q=sm(b.hip[1]+.025*b.k,b.hip[1]+.115*b.k,r.P[:,1]); c=(r.P-[0,0,np.median(r.P[:,2])])*[1,0,1]; r.P-=c/np.linalg.norm(c,axis=1,keepdims=True)*((o-.002)*q)[:,None]; r.N=vnormal_halus(r); return r
def gabung_luar(b,t,h): # baju dengan kerudung di atasnya: titik baju yang tertutup kerudung didorong keluar sampai di luar kainnya, supaya selendang menumpang rapi di bahu
    from scipy.spatial import cKDTree; q=t.cp(); d,i=cKDTree(h.P).query(q.P); w=np.exp(-(d/(.045*b.k))**2); s=((h.P[i]-q.P)*q.N).sum(1); q.P+=q.N*(np.clip(s,0,.05*b.k)*w)[:,None]; q=longgar(b,q,np.full(len(q.P),.6),6); return q
def dobel(p): # kain yang bagian dalamnya terlihat (ujung kemeja saat duduk): sisi dalam ikut digambar
    q=p.cp(); q.N=-q.N; q.P=q.P+q.N*.0015; q.I=q.I[:,::-1]; return gabung(p,q)
def telanjang(b,dari): p=b.badan.cp(); p.potong(np.where(wl(p,LEG)>.5,dari-p.P[:,1],-1)); return p # betis sampai telapak kaki tanpa alas
def tanduak(b): # tikuluak tanduak: kain songket dilipat menyerupai atap bagonjong
    hx=b.head; k=b.k; n,m=25,18; U=np.linspace(-1,1,n); c=np.array([0,hx[1]+.135*k,hx[2]-.006*k]); P=[]
    for u in U:
        a=abs(u); ry=(.050*(1-a**2.2)+.004)*k; rz=(.092*(1-a**1.7)+.005)*k; y=(.105*a**1.8-.012)*k; z=-.012*a*k
        for i in range(m): t=i/m*6.28318; P.append(c+np.array([u*.225*k,y+np.sin(t)*ry*(1 if np.sin(t)>0 else .55),z+np.cos(t)*rz]))
    I=[]
    for i in range(n-1):
        for q in range(m): a,e=i*m+q,i*m+(q+1)%m; I+=[[a,e,a+m],[e,e+m,a+m]]
    P=np.array(P); I=np.array(I); N=vnormal(P,I)
    if ((P-c)*N).sum()<0: I=I[:,::-1]; N=-N
    h=kaku(P,N,I); h.T=np.c_[(P[:,0]/k+.225)/.45*2.0,.62+(P[:,1]-c[1])/k*1.6]; return h
def deta(b): # ikat kepala pesilat: kain berlipat dengan satu ujung mencuat
    hx=b.head; k=b.k; n=44; c=np.array([0,hx[1]+.094*k,hx[2]+.004*k]); R=[(.0855,-.022),(.0925,-.014),(.0955,.008),(.0945,.034),(.0885,.052),(.078,.061),(.05,.064),(.0005,.064)]; P=[]
    for j,(r,y) in enumerate(R):
        s=j/(len(R)-1)
        for i in range(n): t=i/n*6.28318; w=np.sin(min(1,s*2.2)*np.pi*.5)*(1-s)*1.4; f=.0032*np.sin(t*5+y*70)*w; pk=.040*np.exp(-((t-.55)/.30)**2)*np.exp(-((s-.42)/.24)**2); P.append(c+np.array([np.sin(t)*(r+f)*k*.955,(y+pk+.012*np.cos(t)*(1-s))*k,np.cos(t)*(r+f)*k*1.10-.006*k]))
    I=[]
    for j in range(len(R)-1):
        for q in range(n): a,e=j*n+q,j*n+(q+1)%n; I+=[[a,e,a+n],[e,e+n,a+n]]
    P=np.array(P); I=np.array(I); return kaku(P,vnormal(P,I),I,uv=4.)
def buat(n):
    T=TB[n]; b=Busana(T); hd=b.kepala(); uvkepala(hd,*WJ[n]); hx=b.head; k=b.k; hp,kn=b.hip[1],b.kn[1]; G={'badan':[(hd,WJ[n][0],'kulit',.6),(mata(b),'org1','mata',.12)]}; B=G['badan']; kain=lambda p:polaXY(p); sp=sepatu(b); R=lambda p:(rata(p),'org1','kulit',.62); rb=lambda h:[(rambutp(b,h),'kain','rambut',.55)]
    if n in ('bundo','uni','maktuo'):
        uj={'bundo':kn+.09*k,'uni':kn+.17*k,'maktuo':kn+.12*k}[n]; t0,t=kuruang(b,.013,1.88,-.045,.012,{'bundo':.020,'uni':.015,'maktuo':.018}[n],selip=.026); r1=bawahan(b,uj,.030,.020 if n!='uni' else .016,.006,9); r2=rokan(b,None,.013,.010,.004,7); r2.potong(hp+.0-r2.P[:,1])
        B+=[(kain(t),'kain','baju',.86),(kain(r1),'kain','baju',.86)]; B.append((lapis_kain(r2,r2.P[:,1].min(),.60),{'bundo':'songket','maktuo':'songket2'}[n],'celana',.62) if n!='uni' else (kain(r2),'kain','celana',.8)); B+=[R(b.lengan(1.80)),R(b.kaki(.30))]
        h=kerudung(b,t,{'bundo':.25,'uni':.28,'maktuo':.24}[n],.10 if n!='maktuo' else .06); h0=gabung_luar(b,t0,h) if n!='uni' else None; h.potong(.150*k-h.P[:,0]) if n!='uni' else 0; G['hijab']=[(kain(h),'kain','kepala',.86)]
        if n!='uni': s=sandang(b,h0,1,.064,.130,.03,.012); G['sandang']=[(s,'songket' if n=='bundo' else 'songket2','aksen',.62)]
        if n=='bundo': G['tanduak']=[(tanduak(b),'songket','aksen',.55)]
        if n!='maktuo': # caping pandan dipakai di atas kerudung saat ke sawah
            c0=np.array([0,hx[1]+.078*k,hx[2]-.010]); G['caping']=[(bubut(c0,[(.215*k,-.012*k,0),(.213*k,-.004*k,0),(.14*k,.040*k,0),(.07*k,.082*k,0),(.02*k,.108*k,0),(.0005,.112*k,0),(.0005,.104*k,0),(.07*k,.070*k,0),(.14*k,.030*k,0),(.213*k,-.013*k,0)],36),'gedek','aksen',.9)]
    elif n=='gadih':
        t0,t=kuruang(b,.011,1.86,-.04,.010,.010,selip=.022); r=rokan(b,None,.013,.020,.008,11); r.potong(hp+.0-r.P[:,1]); B+=[(kain(t),'kain','baju',.9),(kain(bawahan(b,kn+.16*k,.028,.016,.004,7)),'kain','baju',.9),(kain(r),'kain','celana',.9),R(b.lengan(1.78)),R(b.kaki(.24))]; h=kerudung(b,t,.27); G['hijab']=[(kain(h),'kain','kepala',.88)]
        zb=T.J['spine02'][0]; import trimesh; q=trimesh.creation.box([.25,.31,.13]).subdivide().subdivide().subdivide(); P=q.vertices.copy(); hf=np.array([.125,.155,.065]); rr=.035; Q=np.clip(P,-hf+rr,hf-rr); d=P-Q; dl=np.linalg.norm(d,axis=1,keepdims=True); P=Q+d/np.maximum(dl,1e-9)*np.minimum(dl,rr); bz=T.V[:13380]; zz=bz[(np.abs(bz[:,0])<.05)&(np.abs(bz[:,1]-zb[1])<.05),2].min(); P+=np.array([0,zb[1]-.02,zz-.085]); G['tas']=[(kaku(P,vnormal(P,q.faces),q.faces,'spine02'),'kain','aksen',.8)]
    elif n in ('angku','uda'):
        t0,t=kuruang(b,.013,1.87,-.09 if n=='angku' else -.03,.020 if n=='angku' else .012,.012,selip=0 if n=='angku' else .026); B+=[(kain(t),'kain','baju',.88),R(b.lengan(1.78))]
        if n=='angku': r=rokan(b,None,.015,.014,.006,7); r.T=np.c_[r.P[:,0]*1.9+r.P[:,2]*1.1,r.P[:,1]*1.9]; B+=[(r,'sarung','celana',.9),R(b.kaki(.30))]
        else: _,j=suit06(b); j.potong(hp+.0-j.P[:,1]); B+=[(j,'baju1','celana',.92),(dobel(kain(bawahan(b,hp-.12*k,.027,.004,.003,5))),'kain','baju',.88)]
        s=sandang(b,t0,1,.052,.114,.0 if n=='angku' else .06,.012); s.T=np.c_[s.T[:,0]*.7,s.T[:,1]*1.1]; G['sandang']=[(s,'sarung','aksen',.88)]
        G['rambut']=rb('short01'); c0=np.array([0,hx[1]+.098*k,hx[2]+.006*k]); G['peci']=[(bubut(c0,[(.084*k,-.012*k,0),(.087*k,-.012*k,0),(.0865*k,.03*k,-.001),(.083*k,.075*k,-.003),(.079*k,.082*k,-.003),(.04*k,.083*k,-.003),(.0005,.083*k,-.003)]),'kain','kepala',.96)]; [g[0].potong(c0[1]-.002*k-g[0].P[:,1]) for g in G['rambut']]
    elif n=='pandeka':
        t0,t=kuruang(b,.014,1.80,-.07,.022,.018); _,j=suit06(b); j.potong(np.where(wl(j,LEG)>.5,1.42-b.tp(j.P),1)); lg=np.clip(wl(j,LEG),0,1)*sm(.30,.75,b.tp(j.P))*(1-.25*sm(1.0,1.42,b.tp(j.P))); j.P+=j.N*(.040*lg)[:,None]; j=longgar(b,j,lg*.8,20); j.tebal(.002,.014); s=rokan(b,hp-.40*(hp-kn),.032,.020,.008,8); B+=[(kain(t),'kain','baju',.9),(kain(j),'kain','celana',.92),(dobel(lapis_kain(s,s.P[:,1].min(),.52)),'songket','aksen',.65),R(telanjang(b,kn-.10*k)),R(b.lengan(1.70))]
        cw=b.ketat(.040,6); yb=hp+.120*k; cw.potong(.026-np.abs(cw.P[:,1]-yb)); cw.potong(np.where(wl(cw,ARM)>.4,-1,1.)); B.append((kain(cw),'kain','kepala',.85)); G['rambut']=rb('short02'); d=deta(b); G['deta']=[(d,'kain','kepala',.88)]; [(g[0].potong(hx[1]+.080*k-g[0].P[:,1]),g[0].potong(np.maximum(hx[2]+.045*k-g[0].P[:,2],hx[1]-.0-g[0].P[:,1]))) for g in G['rambut']]; sp=[]
    B+=sp; V[n]=(T,b,kemas(n,b,G)); print(n,{g:len(p.I) for g,p in V[n][2].items()},flush=True)
V={}
for n in spek: buat(n)
D=iris(S1,'TARGET=dict(','R=sederhana(tg)')+S1[S1.index('R=sederhana(tg)'):]
D=D.replace("hijab=(1300,190))","hijab=(1300,190),rambut2=(420,70),peci=(260,60),deta=(520,90),tanduak=(620,110),sandang=(520,80))").replace("CO+'warga.bin'","CO+'ranah.bin'").replace("CO+'warga.json'","CO+'ranah.json'").replace("print('warga',","print('ranah',")
exec(compile(D,'warga','exec'))
