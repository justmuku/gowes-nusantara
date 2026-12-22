# Warga: pria, bapak, jaket (pemotor/ojol), mbak berkerudung, ibu gamis, anak SD, petani, pegowes.
# Keluar: public/char/warga.{bin,json} + lapisan tekstur public/tex/{org1,org2,baju1,baju2,baju3,jrs}.webp
import sys, numpy as np, json, mh, wajah, aksesori as ak
from busana import *
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=HERE+'/../../public/tex/'; CH=HERE+'/../../public/char/'; D=mh.DATA; S=512
rd=lambda p,s=None:np.asarray((lambda im:im.resize((s,s),Image.LANCZOS) if s else im)(Image.open(D+p).convert('RGB'))).astype(np.float32)
im8=lambda x:Image.fromarray(np.clip(x,0,255).astype(np.uint8)); rs=lambda x,w,h:np.asarray(im8(x).resize((w,h),Image.LANCZOS)).astype(np.float32)
RAS={'asian':.72,'african':.18,'caucasian':.10}
# ---------- lapisan tekstur ----------
org1=np.full((S,S,3),200.); org2=np.full((S,S,3),200.); KUV=(.635,.14,.365,.68) # potongan kepala pada uv dasar
REF=np.array([172.,135.,111.]) # nada kulit rujukan: warna titik = kulit/REF
def kulit(terang,gelap,t,sex,alis,V,warna=(30,23,19),kuat=.93,scalp=True):
    a=rd('skins/textures/'+terang); b=rd('skins/textures/'+gelap); m=a*(1-t)+b*t; n=2048; yy,xx=np.mgrid[0:n,0:n]/n
    if scalp: s=gf(np.clip((62-b.mean(-1))/26,0,1),3)*(xx>.635)*(yy>.17)*(yy<.86); m=m*(1-.8*s[...,None])+b*.5*(.8*s[...,None])
    m=wajah.lukis_alis(m.copy(),Busana.__new__(Busana) if 0 else Part.dari(V,mh.BF[mh.BG=='body'],mh.BT,mh.BFT[mh.BG=='body'],np.zeros((len(V),1))),V,alis,warna,kuat)
    r=m[int(.12*n):int(.2*n),int(.2*n):int(.3*n)].reshape(-1,3).mean(0); return m*(REF/r)**.75, m
def tempel(L,x,y,w,h,m): L[y:y+h,x:x+w]=rs(m,w,h)
crop=lambda m:m[int(.18*2048):int(.86*2048),int(.635*2048):]
spek=dict(
 pria=dict(sex='male',age={'young':1},race=RAS,muscle=.58,weight=.45,height=.5),
 bapak=dict(sex='male',age={'old':.45,'young':.55},race={'asian':.62,'african':.28,'caucasian':.10},muscle=.5,weight=.68,height=.45),
 jaket=dict(sex='male',age={'young':1},race={'asian':.55,'african':.30,'caucasian':.15},muscle=.5,weight=.5,height=.5),
 mbak=dict(sex='female',age={'young':1},race=RAS,muscle=.45,weight=.45,height=.5),
 ibu=dict(sex='female',age={'old':.4,'young':.6},race=RAS,muscle=.45,weight=.68,height=.45),
 sd=dict(sex='male',age={'child':1},race=RAS,muscle=.5,weight=.45,height=.5),
 petani=dict(sex='male',age={'old':.85,'young':.15},race={'asian':.55,'african':.35,'caucasian':.10},muscle=.55,weight=.35,height=.45),
 gowes=dict(sex='male',age={'young':1},race=RAS,muscle=.62,weight=.45))
TB={k:Tubuh(kaki=.87 if k=='gowes' else None,**v) for k,v in spek.items()}
m1,f1=kulit('young_lightskinned_male_diffuse3.png','young_darkskinned_male_diffuse.png',.32,'male','eyebrow012',TB['pria'].V); m2,_=kulit('old_lightskinned_male_diffuse.png','middleage_darkskinned_male_diffuse.png',.40,'male','eyebrow009',TB['bapak'].V); m3,_=kulit('young_lightskinned_female_diffuse.png','young_darkskinned_female_diffuse.png',.20,'female','eyebrow010',TB['mbak'].V,(34,25,20)); m4,_=kulit('middleage_lightskinned_female_diffuse.png','middleage_darkskinned_female_diffuse.png',.25,'female','eyebrow011',TB['ibu'].V,(34,25,20))
W2,H2=256,476
for L,x,m in ((org1,0,m1),(org1,256,m2),(org2,0,m3),(org2,256,m4)): tempel(L,x,0,W2,H2,crop(m))
# pita bawah: tangan (dari uv dasar) & kulit polos & mata
hu=(.355,.79,.42,.21); hb=m1[int(hu[1]*2048):int((hu[1]+hu[3])*2048),int(hu[0]*2048):int((hu[0]+hu[2])*2048)]
ey=np.full((36,36,3),238.); yy,xx=np.mgrid[0:36,0:36]-17.5; rr=np.hypot(xx,yy); ey[rr<8.5]=(46,30,22); ey[rr<3.8]=(8,7,7); ey=gf(ey,(.7,.7,0)); org1[476:512,0:36]=ey
org1[476:512,40:512]=REF
def rongga(nm): # bayangan lipatan dari peta normal (konkaf = gelap)
    n=nm/127.5-1; d=np.gradient(n[...,0],axis=1)-np.gradient(n[...,1],axis=0); s=nm.shape[0]/1024; return np.clip(gf(d,2.2*s)*s*7+gf(n[...,1],1.5*s)*.22,-.4,.4)
def netral(p,tn=205,sig=60,mask=None): # kain jadi abu-abu ternormalisasi supaya bisa diberi warna
    q=rd(p); L=q@np.array([.3,.5,.2]); s=q.shape[0]/1024; bg=gf(L,sig*s); return np.clip(tn*(L/np.maximum(bg,12))**.9,20,255)
f6='clothes/male_casualsuit06/male_casualsuit06_'; n6=rd(f6+'normal.png'); L=netral(f6+'diffuse.png'); h=L.shape[0]; L[:int(.42*h)]=214+np.random.default_rng(2).normal(size=(int(.42*h),h))*4; baju1=L*(1+.62*rongga(n6))
baju2n=Image.open(D+'clothes/male_casualsuit01/male_casualsuit01_diffuse.png').size[0]
f1_='clothes/male_casualsuit01/male_casualsuit01_'; baju2=netral(f1_+'diffuse.png')*(1+.26*rongga(rd(f1_+'normal.png',baju2n)))
f5='clothes/male_casualsuit05/male_casualsuit05_'; q5=rd(f5+'diffuse.png'); baju3=netral(f5+'diffuse.png',195)*(1+.5*rongga(rd(f5+'normal.png',2048)))
for n,x in (('baju1',baju1),('baju2',baju2),('baju3',baju3)): im8(rs(np.repeat(np.clip(x,0,255)[...,None],3,-1),S,S)).save(TEX+n+'.webp',quality=82,method=6)
j=np.asarray(Image.open(CH+'jersey.webp').convert('RGB').resize((S,S),Image.LANCZOS)).astype(float); jn=np.asarray(Image.open(CH+'jersey_n.webp').convert('RGB').resize((S,S))).astype(float); t=j[...,0]*(1+.6*rongga(jn)); jr=np.repeat(t[...,None],3,-1)*(1-.80*(j[...,1:2]/255))*(1-j[...,2:3]/255*.0); jr=jr*(1-j[...,2:3]/255)+245*j[...,2:3]/255; im8(jr).save(TEX+'jrs.webp',quality=84)
im8(org1).save(TEX+'org1.webp',quality=90,method=6); im8(org2).save(TEX+'org2.webp',quality=90,method=6)
# sepatu masuk jrs? pakai lapisan sendiri kecil: tempel di org1 pita -> cukup warna titik
# ---------- rakit ----------
SLOT=dict(kulit=0,baju=1,celana=2,kepala=3,sepatu=4,rambut=5,putih=6,mata=7,aksen=8)
LAP=['org1','org2','baju1','baju2','baju3','jrs','kain','white','gedek']
def uvkepala(p,L,kiri):
    bd=p.T[:,0]<.6; p.T=np.c_[(p.T[:,0]-KUV[0])/KUV[2]*(W2/S)+(0 if kiri else .5),1-(1-(p.T[:,1]-KUV[1])/KUV[3])*(H2/S)]; p.T[bd]=(.5,.03); return p
def rata(p): p.T=np.c_[np.full(len(p.P),.5),np.full(len(p.P),.03)]; return p # kulit polos
def kulit_ke(p,wj): return rata(p)
def kemas(v,b,G): # G: {grup:[(part,lapis,slot,kasar)]}
    out={}
    occ=[g[0] for k in ('badan','rambut') if k in G for g in G[k]]; al=[g[0] for k in G for g in G[k]]; ao(al,occ,ray=32,jarak=.25*b.k)
    for n,L in G.items():
        ps=[]
        for p,lp,sl,ks in L: p.A=np.c_[p.A[:,0],np.full(len(p.P),LAP.index(lp)),np.full(len(p.P),SLOT[sl]),np.full(len(p.P),ks)]; ps.append(p)
        out[n]=gabung(*ps)
    return out
def mata(b): 
    p=b.prox('eyes','low-poly'); p.W[:]=0; p.W[:,IX['head']]=1; k=p.P[:,2]>np.median(p.P[:,2])-.004*b.k; p.I=p.I[k[p.I].all(1)]; p.rapikan(); c=np.where(p.P[:,0]>0,p.P[p.P[:,0]>0,0].mean(),p.P[p.P[:,0]<0,0].mean()); yc=p.P[:,1].mean(); r=.0155*b.k; p.T=np.c_[(18+(p.P[:,0]-c)/r*17)/S,(18+(p.P[:,1]-yc)/r*17)/S]; return p
def sepatu(b,warna=True):
    p=b.prox('clothes','shoes02'); so=(p.T[:,0]>.78)&(p.T[:,1]<.15); s=p.cp(); s.buang(so); k=p.cp(); k.buang(~so); s.T=s.P[:,[0,2]]*3; k.T=k.P[:,[0,1]]*3; y=s.P[:,1]-s.P[:,1].min(); sol=s.cp(); sol.potong(.024*b.k-y); s.potong(y-.024*b.k); return [(s,'kain','sepatu',.6),(sol,'white','putih',.7),(k,'kain','putih',.9)]
def rambutp(b,n='short02'): p=b.prox('hair',n); p.W[:]=0; p.W[:,IX['head']]=1; p.T=p.P[:,[0,1]]*4; return p
def helm(b,kaca):
    hd=b.kepala(); y0=b.head[1]-.055*b.k; hd.potong(hd.P[:,1]-y0); hx=b.head; k=b.k; bw=hx[1]+.092*k
    def cut(g):
        x,y,z=g[...,0],g[...,1],g[...,2]; dep=np.minimum(np.minimum(z-(hx[2]+.030*k),bw-y),1); return np.maximum(dep,(hx[1]-.028*k)-y)
    h=b.levelset([hd],.036*k,hx-np.array([.17,.13,.17])*k,hx+np.array([.17,.24,.19])*k,res=.0062*k,sig=2.2,cut=cut); h.W[:]=0; h.W[:,IX['head']]=1; o=[(h,'white','kepala',.18)]
    # bantalan dalam gelap & bibir helm
    def cv(g): x,y,z=g[...,0],g[...,1],g[...,2]; return np.maximum(np.maximum(y-(bw+.018*k),(hx[1]-(.03 if kaca else -.055)*k)-y),(hx[2]+.018*k)-z)
    sd=b.levelset([hd],.041*k,hx-np.array([.17,.13,.17])*k,hx+np.array([.17,.24,.19])*k,res=.0062*k,sig=2.2,cut=cv); d=b.levelset([hd],.0375*k,hx-np.array([.17,.13,.17])*k,hx+np.array([.17,.24,.19])*k,res=.0062*k,sig=2.2,cut=cv); sd.W[:]=0; sd.W[:,IX['head']]=1; n=sd.N; keep=(sd.P-hx)@np.array([0,0,1.])>.03*k; q=((sd.P-(hx+[0,.05*k,.02*k]))*n).sum(1)>.03*k; sd.I=sd.I[(keep&q)[sd.I].all(1)]; sd.rapikan(); return o,[(sd,'white','aksen',.05)]
def kerudung(b,dalam,pj=.255):
    hx=b.head; k=b.k; yc=hx[1]+.034*k
    def cut(g):
        x,y,z=g[...,0],g[...,1],g[...,2]; e=np.sqrt((x/(.070*k))**2+((y-yc)/(.103*k))**2); face=np.where(z>hx[2]+.012,(1.-e)*.07,-1); low=(hx[1]-pj*k-.09*k*np.exp(-(x/(.10*k))**2)*(z>0))-y; return np.maximum(low,np.abs(x)-.168*k)
    h=b.levelset([b.badan,dalam],.0135*k,(-.2,hx[1]-(pj+.13)*k,-.2),(.2,hx[1]+.25*k,.25),cut=cut,res=.0062); 
    e=np.sqrt((h.P[:,0]/(.073*k))**2+((h.P[:,1]-yc)/(.104*k))**2); h.potong(np.where(h.P[:,2]>hx[2]-.0,e-1,.5)); h.tebal(.003,.010)
    y=h.P[:,1]; w=sm(hx[1]-.10*k,hx[1]-.02*k,y)[:,None]; H1=np.zeros_like(h.W); H1[:,IX['head']]=1; h.W=h.W*(1-w)+H1*w; fold=np.sin(np.arctan2(h.P[:,0],h.P[:,2]-hx[2]+.02)*17+y*30)*.0028*(1-sm(hx[1]-.09*k,hx[1]-.03*k,y)); h.P+=h.N*fold[:,None]; return h
def polaXY(p,s=2.4): p.T=np.c_[p.P[:,0]*s+p.P[:,2]*s*.6,p.P[:,1]*s]; return p
def suit06(b,lengan=None): su=b.prox('clothes','male_casualsuit06'); up=su.T[:,1]>.57; k=su.cp(); k.buang(~up); j=su.cp(); j.buang(up); return k,j
def longgar(b,p,q,it): # haluskan kuat di bagian bawah supaya kain jatuh lurus, tidak mencetak tubuh
    k=np.round(p.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); n=w.max()+1; P=np.zeros((n,3)); P[w]=p.P; Q=np.zeros(n); Q[w]=q; import scipy.sparse as sp; I=w[p.I]; e=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]; y=P[:,1].copy(); N0=vnormal(P,I)
    for _ in range(it): P=P+(.5*Q)[:,None]*((A@P)/dg-P); P[:,1]=y
    P=P+N0*(.010*Q)[:,None]; p.P=P[w]; p.N=vnormal(P,I)[w]; return p
V={}
def buat(n):
    T=TB[n]; b=Busana(T); hd=b.kepala(); wj={'pria':('org1',1),'jaket':('org1',1),'gowes':('org1',1),'sd':('org1',1),'bapak':('org1',0),'petani':('org1',0),'mbak':('org2',1),'ibu':('org2',0)}[n]; uvkepala(hd,*wj); G={'badan':[(hd,wj[0],'kulit',.6),(mata(b),'org1','mata',.12)]}; B=G['badan']; hx=b.head; k=b.k
    if n in ('pria','sd'):
        t,j=suit06(b); B.append((t,'baju1','baju',.9)); 
        if n=='sd': j.potong(np.where(wl(j,LEG)>.5,.80-b.tp(j.P),1)); q=sm(.3,.8,b.tp(j.P))*(wl(j,LEG)>.5); j.P+=j.N*(.014*q)[:,None]; B.append((rata(b.kaki(b.kn[1]+.10)),'org1','kulit',.62))
        B.append((j,'baju1','celana',.92)); B.append((rata(b.lengan(.30)),'org1','kulit',.62)); G['rambut']=[(rambutp(b),'kain','rambut',.55)]
        if n=='pria': h,kc=helm(b,0); G['helm']=h; G['kaca']=kc
        else:
            bb=T.V[:13380]; bz=b.J if 0 else T.J['spine02'][0]; import trimesh; a=trimesh.creation.box([.25,.31,.13],); a=trimesh.creation.capsule(.055,.0) if 0 else a; a=a.subdivide().subdivide().subdivide(); P=a.vertices.copy(); hf=np.array([.125,.155,.065]); r=.035; Q=np.clip(P,-hf+r,hf-r); d=P-Q; dl=np.linalg.norm(d,axis=1,keepdims=True); P=Q+d/np.maximum(dl,1e-9)*np.minimum(dl,r)*1.0; N=vnormal(P,a.faces); zb=T.V[:13380][(np.abs(T.V[:13380,0])<.05)&(np.abs(T.V[:13380,1]-bz[1])<.05),2].min(); P+=np.array([0,bz[1]-.0,zb-.072]); W=np.zeros((len(P),len(TULANG))); W[:,IX['spine02']]=1; tas=Part(P,N,np.c_[P[:,0]*3,P[:,1]*3],W,np.array(a.faces)); G['tas']=[(tas,'kain','aksen',.8)]
            h=b.hull.cp(); h=b.ketat(.016); x=np.abs(h.P[:,0]); h.potong(.019-np.abs(x-.085*k)); h.potong(h.P[:,1]-bz[1]+.06); h.potong(np.where(wl(h,ARM[1:])>.5,-1,1.)); polaXY(h); G['tas'].append((h,'kain','aksen',.8))
            K=ak.Kepala(hd,len(TULANG),IX['head'],c=np.array([0,hx[1]+.074*k,hx[2]-.005*k])); tp=K.topi(k); tp.T=tp.P[:,[0,1]]*3; G['topi']=[(tp,'kain','kepala',.9)]
    elif n in ('bapak','petani'):
        su=b.prox('clothes','male_casualsuit01'); w=wl(su,LEG); y=su.P[:,1]; u,v=su.T[:,0],su.T[:,1]; cel=(u>.355)&(u<.715); t=su.cp(); t.buang(cel); c=su.cp(); c.buang(~cel); 
        if n=='petani': t.potong(np.where(wl(t,ARM[1:])>.5,1.02-b.tl(t.P),1)); t.tebal(.002,.012); c.potong(np.where(wl(c,LEG)>.5,c.P[:,1]-(b.kn[1]-.12),1)); c.tebal(.002,.012); B.append((rata(b.kaki(b.kn[1]-.05)),'org1','kulit',.62)); B.append((rata(b.lengan(.85)),'org1','kulit',.62))
        else: B.append((rata(b.lengan(1.72)),'org1','kulit',.62))
        B+= [(t,'baju2','baju',.88),(c,'baju2','celana',.92)]; G['rambut']=[(rambutp(b),'kain','rambut',.55)]
        if n=='bapak': h,kc=helm(b,0); G['helm']=h; G['kaca']=kc
        # caping anyaman
        th=np.arange(28)/28*2*np.pi; R=[(.0,.182),(.03,.176),(.10,.135),(.19,.088),(.27,.052),(.275,.047),(.19,.078),(.10,.122),(.0,.165)]; c0=np.array([0,hx[1]+.055*k,hx[2]-.012]); P=np.concatenate([c0+np.stack([np.sin(th)*r,np.full(28,h),np.cos(th)*r],1) for r,h in R]); I=[]
        for i in range(len(R)-1):
            for q in range(28): a,e=i*28+q,i*28+(q+1)%28; I+=[[a,a+28,e],[e,a+28,e+28]]
        P2,N2,I2=ak.halus(P,np.array(I),40); W=np.zeros((len(P2),len(TULANG))); W[:,IX['head']]=1; d=P2-c0; G['caping']=[(Part(P2,N2,np.c_[np.arctan2(d[:,0],d[:,2])/6.2832*5,np.hypot(d[:,0],d[:,2])*4],W,I2),'gedek','putih',.9)]
    elif n=='jaket':
        su=b.prox('clothes','male_casualsuit05'); U=su.T; cel=(U[:,1]<.45)&(U[:,0]<.605); t=su.cp(); t.buang(cel); c=su.cp(); c.buang(~cel); B+=[(t,'baju3','baju',.8),(c,'baju3','celana',.92),(rata(b.lengan(1.75)),'org1','kulit',.62)]; h,kc=helm(b,1); G['helm']=h; G['kaca']=kc; G['rambut']=[(rambutp(b),'kain','rambut',.55)]
    elif n in ('mbak','ibu'):
        t=b.ketat(.011,5); t.potong(np.where(wl(t,ARM[1:])>.5,1.90-b.tl(t.P),1))
        if n=='mbak':
            t.potong(t.P[:,1]-(b.hip[1]-.055)); q=sm(b.hip[1]+.16,b.hip[1]-.055,t.P[:,1]); t.P+=t.N*(.030*q)[:,None]; t=longgar(b,t,q,45); t.tebal(.002,.012); fc=b.prox('clothes','female_casualsuit01'); cel=(fc.T[:,1]<.57)&(fc.T[:,0]<.76); fc.buang(~cel); lo,hi=fc.T.min(0),fc.T.max(0); _,j=suit06(b); l2,h2=j.T.min(0),j.T.max(0); fc.T=(fc.T-lo)/(hi-lo)*(h2-l2)+l2; B.append((fc,'baju1','celana',.92)); B.append((polaXY(t),'kain','baju',.88))
        else:
            t.potong(t.P[:,1]-(b.hip[1]+.06)); r=b.ketat(.012,4,b.rok); r.potong(b.hip[1]+.12-r.P[:,1]); q=sm(b.hip[1],.1,r.P[:,1]); f=np.sin(np.arctan2(r.P[:,0],r.P[:,2])*9)*.010*q; r.P+=r.N*(.014*q+f)[:,None]; r.N=vnormal(r.P,r.I); r.tebal(.002,.015); lr=.5+.5*np.tanh(r.P[:,0]/.05); g=sm(b.hip[1]-.05,b.hip[1]-.35,r.P[:,1])[:,None]; WL=np.zeros_like(r.W); s=sm(b.kn[1]+.12,b.kn[1]-.15,r.P[:,1]); 
            for sd,a in (('.L',lr),('.R',1-lr)): WL[:,IX['upperleg02'+sd]]+=a*(1-s*.75); WL[:,IX['lowerleg01'+sd]]+=a*s*.75
            r.W=r.W*(1-g)+WL*g; B.append((polaXY(t),'kain','baju',.9)); B.append((polaXY(r),'kain','baju',.9)); B.append((rata(b.kaki(.30)),'org1','kulit',.62))
        B.append((rata(b.lengan(1.80)),'org1','kulit',.62)); h=kerudung(b,t,.255 if n=='mbak' else .31); G['hijab']=[(polaXY(h),'kain','kepala',.88)]
        if n=='mbak': pass
    elif n=='gowes':
        Z=json.load(open(CH+'pemain.json'))['bagian']; buf=open(CH+'pemain.bin','rb').read()
        def ambil(nm):
            m=Z[nm]; q=np.frombuffer(buf,'<u2',m['n']*4,m['p']).reshape(-1,4)[:,:3]/65535*np.array(m['sc'])+np.array(m['lo']); N=np.frombuffer(buf,'i1',m['n']*4,m['no']).reshape(-1,4)[:,:3]/127.; T_=np.frombuffer(buf,'<u2',m['n']*2,m['uv']).reshape(-1,2)/65535*np.array(m['ts'])+np.array(m['tl']); I=np.frombuffer(buf,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int); W=np.zeros((m['n'],len(TULANG)))
            if 'si' in m:
                si=np.frombuffer(buf,'u1',m['n']*4,m['si']).reshape(-1,4); sw=np.frombuffer(buf,'u1',m['n']*4,m['sw']).reshape(-1,4)/255.; np.put_along_axis(W,si.astype(int),0,1)
                for q4 in range(4): np.add.at(W,(np.arange(m['n']),si[:,q4]),sw[:,q4])
            else: W[:,IX['head']]=1
            p=Part(q,N,T_,W,I); p.zn=np.frombuffer(buf,'u1',m['n'],m['zn']) if 'zn' in m else None; return p
        B+= [(ambil('jersey'),'jrs','baju',.6),(polaXY(ambil('bib')),'kain','celana',.55),(rata(ambil('lengan')),'org1','kulit',.62),(rata(ambil('kaki')),'org1','kulit',.62)]; a=ambil('aero'); z=a.zn; ds=a.cp(); a.I=a.I[(z<2)[a.I].all(1)]; a.rapikan(); ds.I=ds.I[~(z<2)[ds.I].all(1)]; ds.rapikan(); a.T=a.P[:,:2]*3; ds.T=ds.P[:,:2]*3; G['helm']=[(a,'white','kepala',.25),(ds,'white','aksen',.9)]; kc=ambil('kacamata'); kc.T=kc.P[:,:2]*3; G['kaca']=[(kc,'white','aksen',.08)]
    B+=sepatu(b); V[n]=(T,b,kemas(n,b,G)); print(n,{g:len(p.I) for g,p in V[n][2].items()})
import inspect
for n in spek: buat(n)
# ---------- sederhanakan & tulis ----------
TARGET=dict(badan=(3000,620),rambut=(420,70),helm=(520,90),kaca=(150,24),topi=(420,70),tas=(330,60),caping=(220,60),hijab=(1300,190))
tg=[]; kn=[]
for n,(T,b,G) in V.items():
    for g,p in G.items():
        q=np.c_[p.N*1.0,p.T*1.5,p.A[:,1:3]*2.]; w=[.35,.35,.35,.5,.5,1,1]; 
        fokus=np.ones(len(p.P)); tg.append((p,q,w,list(TARGET[g]),.08 if g!='badan' else .06)); kn.append((n,g))
for i,(n,g) in enumerate(kn):
    if n in ('gowes','petani') and g=='badan': tg[i]=tg[i][:3]+([3700,680],.05)
R=sederhana(tg); buf=bytearray(); meta={}
def put(x):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(x.tobytes()); return o
for (n,g),L in zip(kn,R):
    T,b,G=V[n]; p=G[g]; M=meta.setdefault(n,{'g':{}}); M['g'][g]=[]
    for I in L:
        u,inv=np.unique(I.reshape(-1),return_inverse=True); I=inv.reshape(-1,3); P,N,TT,W,A=p.P[u],p.N[u],p.T[u],p.W[u],p.A[u]; lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4=w4/w4.sum(1,keepdims=True); w=np.floor(w4*255+.5).astype(int); w[:,0]+=255-w.sum(1)
        M['g'][g].append(dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=put(np.round((P-lo)/sc*65535).astype('<u2')),no=put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=put(TT.astype('<f2')),a=put(np.c_[np.clip(A[:,0]*255,0,255),A[:,1],A[:,2],A[:,3]*255].round().astype('u1')),si=put(i4.astype('u1')),sw=put(w.astype('u1')),ix=put(I.astype('<u2'))))
    print(n,g,[x['ni']//3 for x in M['g'][g]],[x['n'] for x in M['g'][g]])
# genggaman stang motor/sepeda (r 0.0168) per tubuh
def bingkai(H,A): X=A/np.linalg.norm(A); Y=-H.p-X*(-H.p@X); Y/=np.linalg.norm(Y); return np.stack([X,Y,np.cross(X,Y)],1)
for n,(T,b,G) in V.items():
    H=Tangan(T); r=.0165; C=H.mc-H.m*.010*b.k+H.p*(H.tp+r); Q=H.genggam(C,H.k,r,tk=dict(a=-2.7,z=-.03,w=1.5)); F=bingkai(H,H.k); f4=lambda Q:[[round(float(v),4) for v in Q[i][j].as_quat()] for i in range(1,6) for j in range(3)]
    lem={i:[Rt.from_rotvec(np.cross((H.K[i][1]-H.K[i][0])/np.linalg.norm(H.K[i][1]-H.K[i][0]),H.p)*q) for q in ((.05,.1,.1) if i==1 else (.22,.32,.2))] for i in range(1,6)}
    meta[n].update(sendi=T.sendi(),genggam=[dict(q=f4(Q),f=F.T.round(5).tolist(),c=C.round(5).tolist())],lemas=dict(q=f4(lem),f=F.T.round(5).tolist(),c=C.round(5).tolist()))
open(CH+'warga.bin','wb').write(buf); json.dump({'tulang':TULANG,'lapis':LAP,'slot':SLOT,'v':meta},open(CH+'warga.json','w'),separators=(',',':')); print('warga',len(buf),os.path.getsize(CH+'warga.json'))
