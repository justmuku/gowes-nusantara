# Bangun karakter pemain -> public/char/pemain.{bin,json} + tekstur webp
import sys, os, numpy as np, mh
from tubuh import *; from mesh import *
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); os.makedirs(OUT,exist_ok=True); D=mh.DATA
T=Tubuh(muscle=.62,weight=.45); V,W,J=T.V,T.W,T.J; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
save=lambda im,n,q=86:(Image.fromarray(np.clip(im,0,255).astype(np.uint8)) if isinstance(im,np.ndarray) else im).save(OUT+n+'.webp',quality=q,method=6)
rd=lambda p:np.asarray(Image.open(D+p).convert('RGB')).astype(np.float32)
B=mh.BG=='body'; TI=mh.BG=='helper-tights'
badan=Part.dari(V,mh.BF[B],mh.BT,mh.BFT[B],W)
badan0=badan.cp()
hull=Part.dari(V,mh.BF[TI],mh.BT,mh.BFT[TI],W)
def prox(cat,n):
    p=mh.Proxy(cat,n); return Part.dari(p.fit(V),p.F,p.T,p.FT,(W[p.R]*p.W[...,None]).sum(1))
sh,elb,wr=(J[b+'.L'][0] for b in ('upperarm01','lowerarm01','wrist')); hipL,knL,anL=(J[b+'.L'][0] for b in ('upperleg01','lowerleg01','foot'))
def tlengan(P): # 0 di bahu, 1 di siku, 2 di pergelangan
    Q=np.c_[np.abs(P[:,0]),P[:,1:]]; u=elb-sh; L=np.linalg.norm(u); a=(Q-sh)@u/L**2; v=wr-elb; b=(Q-elb)@v/(v@v); return np.where(b>0,1+b,np.minimum(a,1.0+0*a))
wl=lambda p,names:p.W[:,[IX[n+s] for n in names for s in ('.L','.R')]].sum(1)
ARM=['clavicle','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist']+JARI; LEG=['upperleg01','upperleg02','lowerleg01','lowerleg02','foot']
# ---------- kulit ----------
t=tlengan(badan.P); isarm=wl(badan,ARM[1:])>.5; isleg=wl(badan,LEG)>.5
lengan=badan.cp(); a=np.where(isarm,t-.33,-1); lengan.potong(a)
kaki=badan.cp(); yy=np.where(isleg,np.minimum(.70-kaki.P[:,1],kaki.P[:,1]-.155),-1); kaki.potong(yy)
kepala=badan.cp(); d=np.where(wl(kepala,ARM[1:])>.2,-1,kepala.P[:,1]-1.415-.25*np.abs(kepala.P[:,2]-.02)*0); kepala.potong(d)
# dada di bawah kerah tak perlu: batasi ke sekitar leher
r=np.hypot(kepala.P[:,0]*1.0,(kepala.P[:,2]-.01)*1.1); kepala.potong(np.where(kepala.P[:,1]>1.52,1,.128-r))
tangan=lengan
# ---------- pakaian ----------
su=prox('clothes','male_casualsuit06'); up=su.T[:,1]>.57; kaos=su.cp(); kaos.buang(~up); jeans=su.cp(); jeans.buang(up)
u=(knL-hipL)/np.linalg.norm(knL-hipL)
def tpaha(P): Q=np.c_[np.abs(P[:,0]),P[:,1:]]; return (Q-hipL)@u/np.linalg.norm(knL-hipL)
celana=jeans.cp(); celana.potong(np.where(wl(celana,LEG)>.5,.86-tpaha(celana.P),1)); 
# pipa celana dilebarkan & jatuh lurus
q=sm(.35,.86,tpaha(celana.P))*(wl(celana,LEG)>.5); celana.P+=celana.N*(.012*q)[:,None]; celana.tebal(.003,.02)
kaos.P+=kaos.N*.0015; kaos.tebal(.0025,.012)
# jersey & bib dari kulit luar, menempel
def ketat(o,smooth=3):
    p=hull.cp(); k=np.round(p.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); n=w.max()+1; P=np.zeros((n,3)); P[w]=p.P; import scipy.sparse as sp; I=w[p.I]; e=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]; b=np.asarray((A>0).sum(1)).ravel()<4
    for _ in range(smooth):
        P=P+.5*((A@P)/dg-P); P=P-.52*((A@P)/dg-P)
    p.P=P[w]; p.N=vnormal(P,I)[w]; p.P=p.P+p.N*o; return p
def tajam(p): # normal ulang dari posisi
    k=np.round(p.P*1e5).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.reshape(-1); P=np.zeros((w.max()+1,3)); P[w]=p.P; p.N=vnormal(P,w[p.I])[w]
def ke(p,mask,uv): q=p.cp(); q.I=q.I[mask[q.I].all(1)] if mask.dtype==bool else q.I; q.rapikan(); q.T=uv(q); return q
def belah(p,arm): # peta uv pola jahit: depan, belakang, lengan/kaki kiri & kanan
    out=[]; c=p.P[p.I].mean(1); n=np.cross(p.P[p.I[:,1]]-p.P[p.I[:,0]],p.P[p.I[:,2]]-p.P[p.I[:,0]]); nz=p.N[p.I][:,:,2].mean(1); wa=wl(p,arm)[p.I].mean(1)>.5
    for i,(m,f) in enumerate(((~wa&(nz>=0),0),(~wa&(nz<0),1))):
        q=p.cp(); q.I=q.I[m]; q.rapikan(); out.append((q,f))
    for s in (1,-1):
        q=p.cp(); q.I=q.I[wa&(c[:,0]*s>0)]; q.rapikan(); out.append((q,2 if s>0 else 3))
    return out
jh=ketat(.0065); t=tlengan(jh.P); ia=wl(jh,ARM[1:])>.5; dd=np.where(ia,.62-t,1.); jh.potong(dd); 
# batas bawah jersey melengkung (belakang lebih panjang), kerah tegak
jh.potong(jh.P[:,1]-(.935-.03*sm(.02,-.1,jh.P[:,2]))); jh.potong(1.545+.10*(-jh.P[:,2]+.02)-jh.P[:,1]); x=sm(1.02,.93,jh.P[:,1]); jh.P+=jh.N*(.004*x)[:,None]
bh=ketat(.0035); bh.potong(1.03-bh.P[:,1]); bh.potong(np.where(wl(bh,LEG)>.5,.70-tpaha(bh.P),1))
def atlas(p,kind):
    o=[]
    for q,f in belah(p,ARM[1:] if kind=='j' else ['kosong'] if 0 else ([] if kind=='b' else ARM[1:])):
        if len(q.I)==0: continue
        P=q.P
        if kind=='j':
            if f<2: uv=np.c_[.25+(P[:,0]*(1 if f==0 else -1))/.46*.5*.98,(P[:,1]-.88)/.70]; uv[:,0]+=(.0 if f==0 else .46)-.02
            else:
                s=1 if f==2 else -1; Q=np.c_[P[:,0]*s,P[:,1:]]; ax=(elb-sh)/np.linalg.norm(elb-sh); fw=np.array([0,0,1.])-ax*ax[2]; fw/=np.linalg.norm(fw); sd=np.cross(ax,fw); r=Q-sh; an=np.arctan2(r@fw,r@sd); uv=np.c_[.955+.0*an,(r@ax)*0]; uv=np.c_[.94+(an/np.pi)*.042,(.02 if s>0 else .52)+np.clip((r@ax+.06)/.30,0,1)*.44]
        else: uv=np.c_[.25+(P[:,0]*(1 if f==0 else -1))/.46*.5+(.5 if f else 0),(P[:,1]-.60)/.46]
        q.T=uv; o.append(q)
    return gabung(*o)
wl0=wl
def wl(p,names): return wl0(p,names) if len(names) else np.zeros(len(p.P))
jersey=atlas(jh,'j'); bib=atlas(bh,'b'); 
jpos=jersey.cp(); bpos=bib.cp(); jersey.tebal(.002,.012); bib.tebal(.002,.012)
sp=prox('clothes','shoes02'); so=sp.T[:,0]>.78; so&=sp.T[:,1]<.15; sepatu=sp.cp(); sepatu.buang(so); kaos_kaki=sp.cp(); kaos_kaki.buang(~so); kaos_kaki.tebal(.002,.012)
# sarung tangan tanpa jari
g=badan.cp(); w1=g.W[:,[IX[f'finger{i}-1.L'] for i in range(1,6)]+[IX[f'finger{i}-1.R'] for i in range(1,6)]].sum(1); w2=g.W[:,[IX[f'finger{i}-{j}.{s}'] for i in range(1,6) for j in (2,3) for s in 'LR']].sum(1); wrs=wl(g,['wrist']); kk=np.where(w1+w2+wrs>.5,1,-1.); tt=tlengan(g.P); g.potong(np.where(wl(g,['wrist']+JARI)>.35,.5-w2,-1)); g.potong(tlengan(g.P)-1.93); g.P+=g.N*.0014; g.tebal(.0012,.004); sarung=g
# jam tangan: gelang & badan di pergelangan kiri
mata=prox('eyes','low-poly'); mata.W[:]=0; mata.W[:,IX['head']]=1
bulu=prox('eyelashes','eyelashes01'); rambut=prox('hair','short01'); 
for p in (bulu,rambut): p.W[:]=0; p.W[:,IX['head']]=1
bl=prox('eyelashes','eyelashes01'); bulu=bl
# ---------- aksesori ----------
import aksesori as ak
K=ak.Kepala(kepala,len(TULANG),IX['head']); helm=K.helm(); aero=K.helm(True); tali=K.tali(); topi=K.topi(); kcm=K.kacamata(); jm=ak.jam(lengan,elb,wr,IX['lowerarm02.L'],len(TULANG))
rbawah=rambut.cp(); d=rbawah.P-K.c; th=np.arctan2(d[:,0],d[:,2]); ph=np.arcsin(d[:,1]/np.linalg.norm(d,axis=1)); rbawah.potong(.19+.08*np.cos(th)-.2*ak.sm(.4,1.,-np.cos(th))-ph) # rambut di bawah tepi topi/helm
# ---------- AO ----------
tutup=[kepala,lengan,kaki,sepatu,kaos_kaki]
ao([kaos,celana,lengan,kaki,sepatu,kaos_kaki],[kaos,celana]+tutup); ao([kepala],[kepala,jersey,rambut]); ao([jersey,bib],[jersey,bib]+tutup); ao([sarung],[sarung]); ao([rambut,rbawah],[rambut,kepala],jarak=.06); ao([helm],[helm,kepala],jarak=.05,ray=40); ao([aero],[aero,kepala],jarak=.05,ray=40); ao([topi],[topi,kepala],jarak=.06);  
for p in (kepala,): p.A=.35+.65*p.A
print('ao ok')
# ---------- tekstur kulit ----------
a=rd('skins/textures/young_lightskinned_male_diffuse3.png'); b=rd('skins/textures/young_darkskinned_male_diffuse.png'); S=2048; m=a*.70+b*.30
hd=np.clip((95-b.mean(-1))/60,0,1); xx=np.arange(S)[None,:]/S; yy=np.arange(S)[:,None]/S; scalp=gf(np.clip((62-b.mean(-1))/26,0,1),3)*(xx>.635)*(yy>.17)*(yy<.86); m=m*(1-.8*scalp[...,None])+b*.55*(.8*scalp[...,None])
import wajah; m=wajah.lukis_alis(m.copy(),badan0,V,'eyebrow012')
kl=m[int(.18*S):int(.86*S),int(.635*S):]; rata=m[int(.12*S):int(.2*S),int(.2*S):int(.3*S)].reshape(-1,3).mean(0); print('rata kulit',rata)
save(Image.fromarray(kl.astype(np.uint8)).resize((768,1408),Image.LANCZOS),'kepala',88); uvK=[.635,1-.86,.365,.68]
ds=np.clip(m,0,255).astype(np.uint8); im=Image.fromarray(ds); dr=np.zeros((S,S),np.float32); # hapus detail badan yg tertutup baju
yb,xb=np.mgrid[0:S,0:S]/S; msk=((xb>.13)&(xb<.63)&(yb>.10)&(yb<.66)).astype(np.float32); keep=np.zeros((S,S),np.float32)
for p in (lengan,kaki):
    _,mm=rasterUV(p,p.P,512); keep=np.maximum(keep,np.asarray(Image.fromarray((mm*255).astype(np.uint8)).resize((S,S),Image.BILINEAR))/255.)
keep=gf(keep,14)*2; keep=np.clip(keep,0,1)[...,None]; mm=m*keep+rata*(1-keep); save(Image.fromarray(np.clip(mm,0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS),'kulit',86)
# ---------- kaos ----------
def crop(p,u0,v0,us,vs): p.T=(p.T-[u0,v0])/[us,vs]
nm=rd('clothes/male_casualsuit06/male_casualsuit06_normal.png'); H=nm.shape[0]; V0=.585
nk=nm[:int((1-V0)*H)]; crop(kaos,0,V0,.94,1-V0); nk=nk[:,:int(.94*H)]; TW,TH=1024,512; nks=np.asarray(Image.fromarray(nk.astype(np.uint8)).resize((TW,TH),Image.LANCZOS)).astype(np.float32); save(nks,'kaos_n',88)
def kanvas(w,h): im=Image.new('L',(w,h),0); return im,ImageDraw.Draw(im)
def sepeda(d,cx,cy,s,w): # gambar sepeda kecil (karya sendiri) utk sablon
    P=lambda x,y:(cx+x*s,cy-y*s); L=lambda *a:d.line([P(*q) for q in a],fill=255,width=w,joint='curve')
    for x in (-1,1): r=.62; d.ellipse([*P(x-r,r),*P(x+r,-r)],outline=255,width=w)
    L((-1,0),(-.45,.95),(.62,1.0),(-.1,-.05),(-1,0)); L((-.1,-.05),(-.52,1.12)); L((1,0),(.58,1.18)); L((.58,1.18),(.8,1.28),(.92,1.12)); L((-.75,1.14),(-.32,1.14))
from PIL import ImageFont
FT=[f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(f)][0]
dep,dd=kanvas(1000,1000); sepeda(dd,500,420,120,16); f=ImageFont.truetype(FT,92); dd.text((500,640),'GOWES',font=f,fill=255,anchor='mm'); f=ImageFont.truetype(FT,46); dd.text((500,718),'NUSANTARA',font=f,fill=255,anchor='mm'); dep=np.asarray(dep)/255.
def cap(im,P,cx,cy,w,flip=False): # proyeksi gambar (persegi lebar w meter) dari depan/belakang
    x=(P[...,0]-cx)*(-1 if flip else 1)/w+.5; y=.5-(P[...,1]-cy)/w; n=im.shape[0]; return map_coordinates(im,[y*n,x*n],order=1,cval=0)
kp=su.cp(); kp.buang(~up); crop(kp,0,V0,.94,1-V0); R,mk=rasterUV(kp,np.c_[kp.P,kp.N],1024); R=R[::2] ; P3=R[...,:3]; N3=R[...,3:]
nx=(nks[...,0]-127.5)/127.5; ny=(nks[...,1]-127.5)/127.5; tone=230+38*gf(ny,1.2)+10*nx; rn=np.random.default_rng(3); tone+=gf(rn.normal(size=tone.shape),.7)*7; tl=tlengan(P3.reshape(-1,3)).reshape(P3.shape[:2]); 
kerah=(np.hypot(P3[...,0],P3[...,2]-.01)<.092)&(P3[...,1]>1.4); tone-=18*gf(kerah.astype(float),1.5); ac=np.clip(cap(dep,P3,0,1.30,.25)*(N3[...,2]>.25),0,1)*(np.abs(P3[...,0])<.14); save(np.stack([tone,ac*235,np.zeros_like(tone)],-1),'kaos',88)
# ---------- celana pendek ----------
df=rd('clothes/male_casualsuit06/male_casualsuit06_diffuse.png'); lo=slice(int(.43*H),int(.86*H)); dfc=df[lo,:int(.77*H)]; nc=nm[lo,:int(.77*H)]; crop(celana,0,1-.86,.77,.43); L=dfc@np.array([.3,.5,.2]); bg=gf(L,40); tone=np.clip(168*(L/np.maximum(bg,20))*(.72+.28*bg/bg.mean()),30,250); rs=lambda x:np.asarray(Image.fromarray(np.clip(x,0,255).astype(np.uint8)).resize((1024,576),Image.LANCZOS)); tn=rs(tone); save(np.stack([tn,tn*0,tn*0],-1),'celana',84); save(rs(nc),'celana_n',86)
# ---------- jersey & bib (pola dilukis dari posisi 3D) ----------
def rajut(p,S2,fn,nama):
    R,mk=rasterUV(p,np.c_[p.P,p.N],S2); P,N=R[...,:3],R[...,3:]; c,h=fn(P,N); gy,gx=np.gradient(gf(h,1.)); n=np.stack([-gx*S2/900.,gy*S2/900.,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); save(c,nama,88); save((n*.5+.5)*255,nama+'_n',86)
def lipat(P,N,am): # kerut halus kain
    x,y,z=P[...,0],P[...,1],P[...,2]; k=np.sin(y*95+np.sin(x*17+z*9)*2.2+np.abs(x)*30)*np.sin(x*23+y*7+1.3); return am*np.maximum(k,-.3)
bk=np.zeros((1000,1000)); b2,d2=kanvas(1000,1000); f=ImageFont.truetype(FT,120); d2.text((500,500),'GOWES',font=f,fill=255,anchor='mm'); f=ImageFont.truetype(FT,62); d2.text((500,600),'NUSANTARA',font=f,fill=255,anchor='mm'); bk=np.asarray(b2)/255.
def fj(P,N):
    x,y,z=P[...,0],P[...,1],P[...,2]; t=tlengan(P.reshape(-1,3)).reshape(x.shape); arm=(np.abs(x)>.185)&(t>.05); f=N[...,2]>0; tone=np.full(x.shape,226.); ac=np.zeros(x.shape); wt=np.zeros(x.shape); hh=np.zeros(x.shape); ln=lambda d,w:np.clip(1-np.abs(d)/w,0,1)
    # pita dada miring + garis tipis, sisi rusuk, manset lengan, kerah
    s=y-1.185-.16*np.abs(x)*0-.22*x; ac=np.maximum(ac,((s>0)&(s<.075)&~arm)*1.); ac=np.maximum(ac,((s>-.028)&(s<-.014)&~arm)*1.); ac=np.where(arm,((t>.52)|((t>.44)&(t<.475)))*1.,ac); ac=np.maximum(ac,(y>1.487)*(~arm)*1.); 
    wt=np.maximum(wt,(cap(dep*0+np.asarray(dep),P,.075,1.30,.13)*(f&(x>0))>.4)*1.); wt=np.maximum(wt,cap(bk,P,0,1.30,.30,True)*(~f)*(~arm))
    # ritsleting depan
    zp=f&(np.abs(x)<.0035)&(y<1.53)&(y>.93); tone-=60*(f*ln(x,.008)*~arm); tone+=zp*50; wt=np.where(zp,.6,wt); hh+=f*ln(np.abs(x)-.008,.004)*1.2
    # saku belakang 3 buah + karet bawah
    b=(~f)&~arm&(np.abs(x)<.15); pk=b*(ln(y-1.075,.004)+(y<1.075)*(ln(x-.05,.003)+ln(x+.05,.003))); tone-=55*np.clip(pk,0,1); hh+=pk*1.0; hem=(y<.957)&~arm; tone-=22*hem; hh+=hem*np.sin(y*2600)*.25; man=arm&(t>.585); hh+=man*np.sin(t*900)*.2
    side=ln(np.abs(N[...,2]),.10)*(~arm); tone-=18*side; hh+=lipat(P,N,1.6)*(sm(1.15,1.0,y)+.35)*(~hem); tone+=gf(np.random.default_rng(1).normal(size=x.shape),.6)*5; return np.stack([tone,ac*255,wt*255],-1),hh
rajut(jpos,1024,fj,'jersey')
def fb(P,N):
    x,y,z=P[...,0],P[...,1],P[...,2]; t=tpaha(P.reshape(-1,3)).reshape(x.shape); ln=lambda d,w:np.clip(1-np.abs(d)/w,0,1); g=t>.60; ac=((t>.60)&(t<.625))*1.; tone=np.full(x.shape,205.)-20*g; hh=g*np.sin(t*700)*.25; sp=ln(np.abs(np.abs(x)-.115)-.0,.0025)*(t<.6); tone-=40*sp; hh+=sp+lipat(P,N,1.0)*(t<.55); tone+=gf(np.random.default_rng(2).normal(size=x.shape),.6)*5; return np.stack([tone,ac*255,ac*0],-1),hh
rajut(bpos,768,fb,'bib')
# ---------- sepatu & kaus kaki ----------
R,mk=rasterUV(sepatu,np.c_[sepatu.P,sepatu.N],1024); P,N=R[...,:3],R[...,3:]; L=rd('clothes/shoes02/shoes02_diffuse.png')@np.array([.33,.34,.33]); L=np.asarray(Image.fromarray(L.astype(np.uint8)).resize((1024,1024),Image.LANCZOS)).astype(float); hp=L-gf(L,14); y0=sepatu.P[:,1].min(); y=P[...,1]-y0; z=P[...,2]; sol=sm(.030,.024,y-.012*sm(.05,-.06,z)*1.0); tone=np.clip(205+hp*1.0,70,255); laces=np.clip((hp-10)/18,0,1)*(np.abs(np.abs(P[...,0])-.204)<.022)*(z>.03)*(z<.12)*(N[...,1]>.3); tapak=(y<.004)*1.; ln=lambda d,w:np.clip(1-np.abs(d)/w,0,1); tone=tone*(1-sol)+sol*(232-95*tapak-60*ln(y-.016,.0018)-30*(np.sin(z*900)>.6)*(y<.012)); gar=np.maximum(ln(z-.06-.55*(y-.045),.006),ln(z-.035-.55*(y-.045),.006))*(np.abs(N[...,0])>.55)*(y>.034)*(y<.075); save(np.stack([tone,np.clip(gar*(1-sol)*1.6,0,1)*255,np.clip(sol+laces,0,1)*255],-1),'sepatu',86)
kk=Image.fromarray(np.uint8(np.clip(L,0,255))); u0=kaos_kaki.T.min(0); u1=kaos_kaki.T.max(0); crop(kaos_kaki,u0[0],u0[1],u1[0]-u0[0],u1[1]-u0[1]); kr=rd('clothes/shoes02/shoes02_diffuse.png'); hh=kr.shape[0]; c=kr[int((1-u1[1])*hh):int((1-u0[1])*hh),int(u0[0]*hh):int(u1[0]*hh)].mean(-1); c=np.asarray(Image.fromarray(np.clip(c*1.35,0,255).astype(np.uint8)).resize((256,128),Image.LANCZOS)); save(np.stack([c,c*0,c*0],-1),'kauskaki',84)
# ---------- mata, alis, bulu mata, rambut ----------
wajah.iris(D+'eyes/materials/brown_eye.png',OUT+'mata.webp')
import glob
def alpha(p,n,size,col=None,gain=1):
    im=Image.open(p).convert('RGBA').resize(size,Image.LANCZOS); q=np.asarray(im).astype(float).copy()
    g=q[...,:3].mean(-1,keepdims=True); w=q[...,3:]>40
    if col: g=np.clip(g/g[w].mean(),.3,2.4); q[...,:3]=np.clip(g*col,0,255)
    q[...,:3]=np.where(q[...,3:]>8,q[...,:3],q[...,:3][w[...,0]].mean(0)); Image.fromarray(q.astype(np.uint8)).save(OUT+n+'.webp',quality=88,exact=True)
alpha(glob.glob(D+'eyelashes/eyelashes01/*.png')[0],'bulu',(256,256),(14,11,10))
kepala.T=(kepala.T-[uvK[0],uvK[1]])/[uvK[2],uvK[3]]
# ---------- genggaman ----------
H=Tangan(T); r=.0168
def bingkai(C,A,rol): # kolom X,Y,Z bingkai stang dlm ruang tangan
    A=A/np.linalg.norm(A)
    if rol is None: X=A; Y=-H.p-X*(-H.p@X); Y/=np.linalg.norm(Y); Z=np.cross(X,Y)
    else: Z=A; n=-H.p-Z*(-H.p@Z); n/=np.linalg.norm(n); s=np.cross(n,Z); Y=n*np.cos(rol)-s*np.sin(rol); X=np.cross(Y,Z)
    return np.stack([X,Y,Z],1)
def ekspor(Q,C,F): return {'q':[[round(float(v),5) for v in Q[i][j].as_quat()] for i in range(1,6) for j in range(3)],'f':F.T.round(6).tolist(),'c':C.round(6).tolist()}
C0=H.mc-H.m*.010+H.p*(H.tp+r); F0=bingkai(C0,H.k,None); th=np.radians(38); A1=H.m*np.cos(th)-H.k*np.sin(th); C1=H.K[2][0]*.65+H.K[5][0]*.35-H.m*.022+H.p*(H.tp*.92+r); F1=bingkai(C1,A1,np.radians(34)); tk0=dict(a=-2.7,z=-.03,w=1.5); tk1=dict(a=-1.9,z=.03,w=1.2)
G=[ekspor(H.genggam(C0,H.k,r,tk=tk0),C0,F0),ekspor(H.genggam(C1,A1,r,tk=tk1),C1,F1)]; REM=[]
for Cx,Ax,Fx,tk,an in ((C0,H.k,F0,tk0,{2:(.42,.42,.25),3:(.5,.5,.3)}),(C1,A1,F1,tk1,{2:(.30,.42,.3),3:(.42,.5,.3)})): # telunjuk & jari tengah menjulur ke tuas rem
    Q=H.genggam(Cx,Ax,r,tk=tk)
    for i,a in an.items(): K=H.K[i]; ax=np.cross(K[1]-K[0],H.p); ax/=np.linalg.norm(ax); ad=H.rapat(i,.8); Q[i]=[Rt.from_rotvec(ad.apply(ax)*a[0])*ad]+[Rt.from_rotvec(ax*q) for q in a[1:]]
    REM.append(ekspor(Q,Cx,Fx))
import numpy as _n
lemas={i:[Rt.from_rotvec(_n.cross((H.K[i][1]-H.K[i][0])/_n.linalg.norm(H.K[i][1]-H.K[i][0]),H.p)*q) for q in ((.05,.1,.1) if i==1 else (.22,.32,.2))] for i in range(1,6)}
from busana import sederhana
pd=[helm,aero,topi]
for q,I in zip(pd,sederhana([(q,np.c_[q.N,np.c_[q.A[:,1],q.A[:,1]]*2.],[.5,.5,.5,1,1],[5200],.05) for q in pd])): q.I=I[0]; q.rapikan()
o=Tulis()
for n,p in dict(kepala=kepala,lengan=lengan,kaki=kaki,kaos=kaos,celana=celana,jersey=jersey,bib=bib,sepatu=sepatu,kauskaki=kaos_kaki,sarung=sarung,mata=mata,bulu=bulu,rbawah=rbawah,jam=jm).items(): o.tambah(n,p)
for n,p in dict(helm=helm,aero=aero,tali=tali,topi=topi,kacamata=kcm).items(): o.tambah(n,p,False)
o.simpan(OUT+'pemain',{'tulang':TULANG,'sendi':T.sendi(),'genggam':G,'rem':REM,'lemas':ekspor(lemas,C0,F0),'rata':rata.round(1).tolist()})
