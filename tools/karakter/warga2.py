# Warga tambahan: mahasiswa, perempuan muda, pegawai kantor, kakek, nenek, bapak gempal, satpam, anak SD perempuan, tukang, siswi SMA.
# Keluar: public/char/warga2.{bin,json} + lapisan wajah public/tex/{org3,org4}.webp. Resep dasarnya diambil dari warga.py supaya bentuk dan formatnya sama. 'hd' = versi mutu Ultra.
import re, os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'warga.py')).read(); iris=lambda a,b:SRC[SRC.index(a):SRC.index(b)]
exec(compile(iris('import sys, numpy','spek=dict('),'warga','exec'))
exec(compile(iris('SLOT=dict(','V={}\ndef buat'),'warga','exec'))
LAP=['org1','org3','org4','baju1','baju2','kain','white','gedek']
spek=dict(
 mhs=dict(sex='male',age={'young':1},race={'asian':.62,'caucasian':.26,'african':.12},muscle=.44,weight=.36,height=.55),
 cewek=dict(sex='female',age={'young':1},race={'asian':.66,'caucasian':.24,'african':.10},muscle=.42,weight=.42,height=.55),
 kantorw=dict(sex='female',age={'old':.18,'young':.82},race=RAS,muscle=.45,weight=.52,height=.5),
 kakek=dict(sex='male',age={'old':1},race={'asian':.6,'african':.3,'caucasian':.1},muscle=.34,weight=.36,height=.4),
 nenek=dict(sex='female',age={'old':1},race={'asian':.62,'african':.28,'caucasian':.10},muscle=.36,weight=.5,height=.38),
 gemuk=dict(sex='male',age={'old':.3,'young':.7},race=RAS,muscle=.38,weight=1.,height=.46),
 satpam=dict(sex='male',age={'old':.2,'young':.8},race={'asian':.5,'african':.38,'caucasian':.12},muscle=.66,weight=.6,height=.47),
 sdp=dict(sex='female',age={'child':1},race=RAS,muscle=.48,weight=.45,height=.5),
 tukang=dict(sex='male',age={'old':.3,'young':.7},race={'asian':.5,'african':.42,'caucasian':.08},muscle=.8,weight=.42,height=.48),
 siswi=dict(sex='female',age={'young':.8,'child':.2},race=RAS,muscle=.42,weight=.44,height=.46))
if len(sys.argv)>1 and any(a in spek for a in sys.argv): spek={k:v for k,v in spek.items() if k in sys.argv}
TB={k:Tubuh(kaki=None,**v) for k,v in spek.items()}; isi=lambda k:TB.get(k) or next(iter(TB.values()))
W2,H2=256*Z,476*Z; org3=np.full((S,S,3),200.); org4=np.full((S,S,3),200.); org3[476*Z:]=REF; org4[476*Z:]=REF
for L,x,t in ((org3,0,('young_lightskinned_male_diffuse2.png','young_darkskinned_male_diffuse.png',.30,'male','eyebrow006',isi('mhs').V)),(org3,256,('old_lightskinned_male_diffuse2.png','old_darkskinned_male_diffuse.png',.38,'male','eyebrow009',isi('kakek').V,(120,112,104),.7)),(org4,0,('young_lightskinned_female_diffuse2.png','young_darkskinned_female_diffuse.png',.18,'female','eyebrow010',isi('cewek').V,(34,25,20))),(org4,256,('old_lightskinned_female_diffuse2.png','old_darkskinned_female_diffuse.png',.30,'female','eyebrow011',isi('nenek').V,(110,100,92),.6))): tempel(L,x*Z,0,W2,H2,crop(kulit(*t)[0]))
if 'badan' not in sys.argv: im8(org3).save(TEX+'org3.webp',quality=90,method=6); im8(org4).save(TEX+'org4.webp',quality=90,method=6)
WJ=dict(mhs=('org3',1),cewek=('org4',1),kantorw=('org4',1),kakek=('org3',0),nenek=('org4',0),gemuk=('org1',0),satpam=('org3',1),sdp=('org4',1),tukang=('org1',0),siswi=('org4',1))
# pakaian MakeHuman terdiri dari beberapa pulau: yang di bawah pinggang = bawahan
def pisah(b,nm):
    su=b.prox('clothes',nm); k=np.round(su.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components; I=w[su.I]; e=np.r_[I[:,[0,1]],I[:,[1,2]]]; n,l=connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(w.max()+1,)*2)); l=l[w]; bw=np.zeros(len(su.P),bool)
    for i in range(n):
        q=l==i
        if q.any() and su.P[q,1].mean()<b.hip[1]+.10*b.k: bw|=q
    a=su.cp(); a.buang(bw); c=su.cp(); c.buang(~bw); return a,c
def bahu_atas(b,o,lengan,bawah,lepas=.030,it=45,halus=5): # atasan longgar dari kulit luar tubuh: lengan 0..2, ujung bawah relatif pinggul
    t=b.ketat(o,halus); t.potong(np.where(wl(t,ARM[1:])>.5,lengan-b.tl(t.P),1)); t.potong(t.P[:,1]-(b.hip[1]+bawah)); q=sm(b.hip[1]+.16,b.hip[1]+min(bawah,0),t.P[:,1]); t.P+=t.N*(lepas*q)[:,None]; t=longgar(b,t,q,it); t.tebal(.002,.012); return t
def rokan(b,ujung=None,o=.012,mekar=.014,lipit=.010,n=9): # rok, sarung, jarik; bobotnya terbagi ke dua kaki
    r=b.ketat(o,4,b.rok); r.potong(b.hip[1]+.12-r.P[:,1]); 
    if ujung is not None: r.potong(r.P[:,1]-ujung)
    q=sm(b.hip[1],.1 if ujung is None else ujung,r.P[:,1]); f=np.sin(np.arctan2(r.P[:,0],r.P[:,2])*n)*lipit*q; r.P+=r.N*(mekar*q+f)[:,None]; r.N=vnormal(r.P,r.I); r.tebal(.002,.015); lr=.5+.5*np.tanh(r.P[:,0]/.05); g=sm(b.hip[1]-.05,b.hip[1]-.35,r.P[:,1])[:,None]; WL=np.zeros_like(r.W); s=sm(b.kn[1]+.12,b.kn[1]-.15,r.P[:,1])
    for sd,a in (('.L',lr),('.R',1-lr)): WL[:,IX['upperleg02'+sd]]+=a*(1-s*.75); WL[:,IX['lowerleg01'+sd]]+=a*s*.75
    r.W=r.W*(1-g)+WL*g; return r
def kaku(P,N,I,tulang='head',uv=3.): W=np.zeros((len(P),len(TULANG))); W[:,IX[tulang]]=1; return Part(P,N,np.c_[P[:,0]*uv,P[:,1]*uv],W,np.array(I))
def bubut(c,R,n=28,miring=0.): # benda bundar dari profil (jari-jari, tinggi, geser z)
    th=np.arange(n)/n*2*np.pi; P=np.concatenate([c+np.stack([np.sin(th)*r,np.full(n,h)+np.cos(th)*r*miring,np.cos(th)*r*1.16+dz],1) for r,h,dz in R]); I=[]
    for i in range(len(R)-1):
        for q in range(n): a,e=i*n+q,i*n+(q+1)%n; I+=[[a,e,a+n],[e,e+n,a+n]]
    P,N,I=ak.halus(P,np.array(I),40); return kaku(P,N,I)
def celana_jeans(b,j):
    _,k=suit06(b); lo,hi=j.T.min(0),j.T.max(0); l2,h2=k.T.min(0),k.T.max(0); j.T=(j.T-lo)/(hi-lo)*(h2-l2)+l2; return j
def pendekkan(b,j,sampai,longg=.014): j.potong(np.where(wl(j,LEG)>.5,sampai-b.tp(j.P),1)); q=sm(.3,.8,b.tp(j.P))*(wl(j,LEG)>.5); j.P+=j.N*(longg*q)[:,None]; return j
def sepatu2(b,n,kaus='putih'): # sepatu lain; sol dan kaus kaki dibedakan dari letaknya
    p=b.prox('clothes',n); y=p.P[:,1]-p.P[:,1].min(); p.T=p.P[:,[0,2]]*3; so=p.cp(); so.potong(.018*b.k-y); up=p.cp(); up.potong(y-.018*b.k); return [(up,'kain','sepatu',.45),(so,'white','sepatu',.7)]
V={}
def buat(n):
    T=TB[n]; b=Busana(T); hd=b.kepala(); uvkepala(hd,*WJ[n]); hx=b.head; k=b.k; ptg=lambda G,y:[g[0].potong(y-g[0].P[:,1]) for g in G['rambut']]; G={'badan':[(hd,WJ[n][0],'kulit',.6),(mata(b),'org1','mata',.12)]}; B=G['badan']; kain=lambda p:polaXY(p); sp=sepatu(b); R=lambda p:(rata(p),'org1','kulit',.62); rb=lambda h:[(rambutp(b,h),'kain','rambut',.55)]
    if n=='mhs':
        a,_=pisah(b,'male_casualsuit02'); _,j=suit06(b); B+=[(kain(a),'kain','baju',.92),(j,'baju1','celana',.92),R(b.lengan(1.72))]; G['rambut']=rb('short01')
        zb=T.J['spine02'][0]; import trimesh; q=trimesh.creation.box([.29,.40,.15]).subdivide().subdivide().subdivide(); P=q.vertices.copy(); hf=np.array([.145,.20,.075]); r=.045; Q=np.clip(P,-hf+r,hf-r); d=P-Q; dl=np.linalg.norm(d,axis=1,keepdims=True); P=Q+d/np.maximum(dl,1e-9)*np.minimum(dl,r); bz=T.V[:13380]; zz=bz[(np.abs(bz[:,0])<.05)&(np.abs(bz[:,1]-zb[1])<.05),2].min(); P+=np.array([0,zb[1]-.02,zz-.085]); G['tas']=[(kaku(P,vnormal(P,q.faces),q.faces,'spine02'),'kain','aksen',.85)]
        h=b.ketat(.017); x=np.abs(h.P[:,0]); h.potong(.021-np.abs(x-.092*k)); h.potong(h.P[:,1]-zb[1]+.08); h.potong(np.where(wl(h,ARM[1:])>.5,-1,1.)); G['tas'].append((kain(h),'kain','aksen',.85))
    elif n=='cewek':
        a,j=pisah(b,'female_casualsuit01'); B+=[(kain(a),'kain','baju',.9),(celana_jeans(b,j),'baju1','celana',.92),R(b.lengan(.26))]; G['rambut']=rb('ponytail01'); G['rambut2']=rb('long01')
    elif n=='kantorw':
        a,c=pisah(b,'female_elegantsuit01'); B+=[(kain(a),'kain','baju',.72),(kain(c),'kain','celana',.85),R(b.kaki(b.kn[1]+.16)),R(b.lengan(1.78))]; G['rambut']=rb('bob02'); sp=sepatu2(b,'shoes03')
    elif n in ('kakek','nenek'):
        t=bahu_atas(b,.013 if n=='kakek' else .010,1.86 if n=='kakek' else 1.84,-.10 if n=='kakek' else .07,.024 if n=='kakek' else .008); r=rokan(b,None,.015 if n=='kakek' else .019,.016 if n=='kakek' else .003,.006 if n=='kakek' else .003,7); B+=[(kain(t),'kain','baju',.9),(kain(r),'kain','celana',.92),R(b.lengan(1.76)),R(b.kaki(.30))]
        if n=='kakek':
            G['rambut']=rb('short01'); c0=np.array([0,hx[1]+.098*k,hx[2]+.006*k]); G['peci']=[(bubut(c0,[(.084*k,-.012*k,0),(.087*k,-.012*k,0),(.0865*k,.03*k,-.001),(.083*k,.075*k,-.003),(.079*k,.082*k,-.003),(.04*k,.083*k,-.003),(.0005,.083*k,-.003)]),'kain','kepala',.96)]; ptg(G,c0[1]-.002*k)
        else:
            G['rambut']=rb('short04'); import trimesh; q=trimesh.creation.icosphere(subdivisions=3,radius=1.); P=q.vertices*np.array([.052,.044,.036])*k; P*=1+.05*np.sin(np.arctan2(P[:,1],P[:,0])*9)[:,None]; P+=np.array([0,hx[1]+.075*k,hx[2]-.105*k]); G['rambut'].append((kaku(P,vnormal(P,q.faces),q.faces),'kain','rambut',.55))
    elif n=='gemuk':
        t,j=suit06(b); B+=[(t,'baju1','baju',.9),(pendekkan(b,j,.96,.018),'baju1','celana',.92),R(b.kaki(b.kn[1]+.06)),R(b.lengan(.30))]; G['rambut']=rb('short04')
    elif n=='satpam':
        su=b.prox('clothes','male_casualsuit01'); u=su.T[:,0]; cel=(u>.355)&(u<.715); t=su.cp(); t.buang(cel); c=su.cp(); c.buang(~cel); B+=[(t,'baju2','baju',.82),(c,'baju2','celana',.9),R(b.lengan(1.72))]; G['rambut']=rb('short02'); sp=sepatu2(b,'shoes03')
        s=b.ketat(.022,6); yb=b.hip[1]+.105*k; s.potong(.021-np.abs(s.P[:,1]-yb)); s.potong(np.where(wl(s,ARM)>.4,-1,1.)); s.T=s.P[:,:2]*3; G['atribut']=[(s,'white','aksen',.45)]; import trimesh
        def lempeng(c,w,h,tb,slot,kasar): q=trimesh.creation.box([w,h,tb]); P=q.vertices[q.faces].reshape(-1,3)+np.array(c); N=np.repeat(q.face_normals,3,0); G['atribut'].append((kaku(P,N,np.arange(len(P)).reshape(-1,3),'spine01'),'white',slot,kasar))
        zf=t.P[(np.abs(t.P[:,1]-(b.sh[1]-.10*k))<.02)&(np.abs(np.abs(t.P[:,0])-.085*k)<.02),2].max(); lempeng([.085*k,b.sh[1]-.10*k,zf+.002],.05,.018,.006,'kepala',.4); lempeng([-.085*k,b.sh[1]-.10*k,zf+.002],.034,.04,.006,'putih',.35)
        K=ak.Kepala(hd,len(TULANG),IX['head'],c=np.array([0,hx[1]+.074*k,hx[2]-.005*k])); tp=K.topi(k); tp.T=tp.P[:,[0,1]]*3; G['topi']=[(tp,'kain','celana',.9)]; ptg(G,np.percentile(tp.P[:,1],12)+.004)
    elif n=='sdp':
        t,_=suit06(b); r=rokan(b,b.kn[1]-.05*k,.011,.036,.012,12); t.potong(t.P[:,1]-(b.hip[1]+.085*k)); B+=[(t,'baju1','baju',.9),(kain(r),'kain','celana',.9),R(b.kaki(b.kn[1]+.10*k)),R(b.lengan(.30))]; G['rambut']=rb('ponytail01')
        zb=T.J['spine02'][0]; import trimesh; q=trimesh.creation.box([.25,.31,.13]).subdivide().subdivide().subdivide(); P=q.vertices.copy(); hf=np.array([.125,.155,.065]); rr=.035; Q=np.clip(P,-hf+rr,hf-rr); d=P-Q; dl=np.linalg.norm(d,axis=1,keepdims=True); P=Q+d/np.maximum(dl,1e-9)*np.minimum(dl,rr); bz=T.V[:13380]; zz=bz[(np.abs(bz[:,0])<.05)&(np.abs(bz[:,1]-zb[1])<.05),2].min(); P+=np.array([0,zb[1],zz-.072]); G['tas']=[(kaku(P,vnormal(P,q.faces),q.faces,'spine02'),'kain','aksen',.8)]; h=b.ketat(.016); x=np.abs(h.P[:,0]); h.potong(.019-np.abs(x-.085*k)); h.potong(h.P[:,1]-zb[1]+.06); h.potong(np.where(wl(h,ARM[1:])>.5,-1,1.)); G['tas'].append((kain(h),'kain','aksen',.8))
    elif n=='tukang':
        t=b.ketat(.012,4); a=wl(t,ARM[1:]); t.potong(np.where(a>.02,.16*k-np.abs(t.P[:,0]),1.)); x=np.abs(t.P[:,0]); t.potong(np.where(t.P[:,1]>b.sh[1]-.05*k,.034*k-np.abs(x-.088*k),1.)); t.potong(t.P[:,1]-(b.hip[1]+.03)); t.tebal(.002,.012); _,j=suit06(b); kl=b.badan.cp(); a=wl(kl,ARM[1:]); kl.potong(np.where(a>.3,1,np.minimum(kl.P[:,1]-(b.sh[1]-.24*k),b.neck[1]+.02*k-kl.P[:,1]))); B+=[(kain(t),'kain','baju',.92),(pendekkan(b,j,1.02,.012),'baju1','celana',.94),R(b.kaki(b.kn[1]+.04)),R(kl)]; G['rambut']=rb('short02'); h,_=helm(b,0); G['helm']=h
    elif n=='siswi':
        t=bahu_atas(b,.010,1.88,.075,.010); r=rokan(b,None,.019,.018,.012,11); B+=[(kain(t),'kain','baju',.9),(kain(r),'kain','celana',.9),R(b.lengan(1.80)),R(b.kaki(.30))]; h=kerudung(b,t,.29); G['hijab']=[(kain(h),'kain','kepala',.88)]
    B+=sp; V[n]=(T,b,kemas(n,b,G)); print(n,{g:len(p.I) for g,p in V[n][2].items()},flush=True)
for n in spek: buat(n)
D=iris('TARGET=dict(','R=sederhana(tg)')+SRC[SRC.index('R=sederhana(tg)'):]
D=D.replace("hijab=(1300,190))","hijab=(1300,190),rambut2=(420,70),peci=(260,60),atribut=(300,60))").replace("CO+'warga.bin'","CO+'warga2.bin'").replace("CO+'warga.json'","CO+'warga2.json'").replace("print('warga',","print('warga2',")
exec(compile(D,'warga','exec'))
