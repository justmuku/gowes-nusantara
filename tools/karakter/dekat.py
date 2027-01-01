# Kepala dan rambut halus untuk warga yang dilihat dari dekat (src/orang/dekat.js). Semua varian memakai susunan titik yang sama dari tubuh dasar,
# jadi uv, segitiga, dan bobotnya cukup disimpan sekali; tiap varian hanya menyimpan letak titiknya.
# python3 dekat.py -> public/char/dekat.{json,bin}, public/char/dk_*.webp (kulit), dkt_*.webp (topeng cat rambut)
import re, os, sys, json
AKAR=os.path.dirname(os.path.abspath(__file__)); S1=open(AKAR+'/warga.py').read(); S2=open(AKAR+'/warga2.py').read(); S3=open(AKAR+'/warga3.py').read(); iris=lambda s,a,b:s[s.index(a):s.index(b,s.index(a))]
exec(compile(iris(S1,'import sys, numpy','spek=dict('),'warga','exec'))
spek={}
for s in(S1,S2,S3): L={}; exec(iris(s,'\nspek=dict(\n','\nif ' if s is not S1 else '\nTB='),globals(),L); spek.update(L['spek'])
RB=dict(pria='short02',sd='short02',bapak='short02',petani='short02',jaket='short02',gowes='short02',mhs='short01',cewek='ponytail01',cewek2='long01',kantorw='bob02',kakek='short01',nenek='short04',gemuk='short04',satpam='short02',sdp='ponytail01',tukang='short02',angku='short01',uda='short01',pandeka='short02')
KL=dict(pria='m1',jaket='m1',gowes='m1',sd='m1',bapak='m2',petani='m2',gemuk='m2',tukang='m2',uda='m2',mbak='m3',uni='m3',ibu='m4',bundo='m4',mhs='m5',satpam='m5',pandeka='m5',kakek='m6',angku='m6',cewek='m7',kantorw='m7',sdp='m7',siswi='m7',gadih='m7',nenek='m8',maktuo='m8')
PENUTUP=dict(pria=['helm'],bapak=['helm','caping'],jaket=['helm'],sd=['topi'],petani=['caping'],gowes=['helm'],kakek=['peci'],satpam=['topi'],tukang=['helm'],angku=['peci'],uda=['peci'],pandeka=['deta'])
buf=bytearray(); J={'v':{},'r':{},'kulit':KL}
def put(x):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(x.tobytes()); return o
def letak(P): lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); return {'p':put(np.round((P-lo)/sc*65535).astype('<u2')),'lo':lo.round(6).tolist(),'sc':sc.round(6).tolist()}
def las(P): _,w=np.unique(np.round(P,6),axis=0,return_inverse=True); return w.reshape(-1).astype('<u2')
def tetap(p,nama,rambut=0): # yang sama untuk semua varian
    n=len(p.P); T=p.T; tl=T.min(0); ts=np.maximum(T.max(0)-tl,1e-6); i4=np.argsort(-p.W,axis=1)[:,:4]; w4=np.take_along_axis(p.W,i4,1); w4=w4/w4.sum(1,keepdims=True); w=np.floor(w4*255+.5).astype(int); w[:,0]+=255-w.sum(1); J['r'][nama]={'n':n,'ni':int(p.I.size),'uv':put(np.round((T-tl)/ts*65535).astype('<u2')),'tl':tl.round(6).tolist(),'ts':ts.round(6).tolist(),'si':put(i4.astype('u1')),'sw':put(w.astype('u1')),'ao':put(np.round(np.clip(p.A[:,0],0,1)*255).astype('u1')),'ix':put(p.I.astype('<u2')),'w':put(las(p.P))}
TB={}; 
def tubuh(n):
    if n not in TB: T=Tubuh(kaki=.87 if n=='gowes' else None,**spek[n]); TB[n]=(T,Busana(T))
    return TB[n]
kepw=lambda p:(p.W.__setitem__(slice(None),0),p.W.__setitem__((slice(None),IX['head']),1),p)[2]
# ---------- bagian bersama, diambil dari 'pria' ----------
T,b=tubuh('pria'); bd=b.badan.cp(); y0=b.neck[1]-.085*b.k; r=np.hypot(bd.P[:,0],(bd.P[:,2]-.01*b.k)*1.1); m=(wl(bd,ARM[1:])<.2)&(bd.P[:,1]>y0)&((bd.P[:,1]>b.neck[1]+.01)|(r<.118*b.k)); I=bd.I[m[bd.I].all(1)]; AMBIL=np.unique(I); urut=np.full(len(bd.P),-1); urut[AMBIL]=np.arange(len(AMBIL)); IK=urut[I]
def kepala(b): p=b.badan; return Part(p.P[AMBIL].copy(),p.N[AMBIL].copy(),(p.T[AMBIL]-[KUV[0],KUV[1]])/[KUV[2],KUV[3]],p.W[AMBIL].copy(),IK.copy())
def rambut(b,n): h=kepw(b.prox('hair',n)); w=sm(b.neck[1]+.06*b.k,b.neck[1]-.10*b.k,h.P[:,1])[:,None]; H=np.zeros_like(h.W); H[:,IX['spine01']]=1; h.W=h.W*(1-w*.8)+H*w*.8; return h
# tangan: dari atas siku sampai ujung jari (bagian di balik lengan baju dibuang di dekat.js), kiri dan kanan. Titiknya dipilih sekali dari 'pria', jadi susunannya sama untuk semua orang
# ditambah dada bagian atas, untuk kemeja yang kerahnya terbuka
mt_=((wl(bd,ARM[1:])>.5)&(b.tl(bd.P)>.25))|((wl(bd,ARM[1:])<.2)&(bd.P[:,1]<b.neck[1]-.03*b.k)&(bd.P[:,1]>b.neck[1]-.27*b.k)&(np.abs(bd.P[:,0])<.1*b.k)&(bd.P[:,2]>0)); It=bd.I[mt_[bd.I].all(1)]; AMBILT=np.unique(It); urut=np.full(len(bd.P),-1); urut[AMBILT]=np.arange(len(AMBILT)); IKT=urut[It]
def tangan(b): p=b.badan; return Part(p.P[AMBILT].copy(),p.N[AMBILT].copy(),p.T[AMBILT].copy(),p.W[AMBILT].copy(),IKT.copy())
k=kepala(b); Rm={n:rambut(b,n) for n in sorted(set(RB.values()))}; ao([k],[k,Rm['short02']]); k.A=.35+.65*k.A; mt=kepw(b.prox('eyes','low-poly')); bl=kepw(b.prox('eyelashes','eyelashes01')); bl.A[:]=1
for n,h in Rm.items(): ao([h],[h,k],jarak=.06)
tg=tangan(b); ao([tg],[tg],jarak=.05); tg.A=.45+.55*tg.A; tetap(k,'kepala'); tetap(tg,'tangan'); tetap(mt,'mata'); tetap(bl,'bulu'); [tetap(h,'r_'+n) for n,h in Rm.items()]
# ---------- tiap varian ----------
CHW={}; 
for f in('warga','warga2','ranah'): JJ=json.load(open(CH+f+'.json')); BB=open(CH+f+'.bin','rb').read(); [CHW.__setitem__(n,(v,BB)) for n,v in JJ['v'].items()]
def titikW(m,B): return np.frombuffer(B,'<u2',m['n']*3,m['p']).reshape(-1,3)/65535*np.array(m['sc'])+m['lo'],np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int)
import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector
def batas(P,I,c,d): # jarak permukaan paling dalam dari pusat kepala ke arah d; nan bila tidak tertutup
    ix=RayMeshIntersector(trimesh.Trimesh(P,I,process=False)); loc,ir,_=ix.intersects_location(np.repeat(c[None],len(d),0),d,multiple_hits=False); q=np.full(len(d),np.nan); q[ir]=np.linalg.norm(loc-c,axis=1); return q
for n in spek:
    T,b=tubuh(n); kp=kepala(b); o={'kepala':letak(kp.P),'tangan':letak(tangan(b).P),'mata':letak(b.prox('eyes','low-poly').P),'bulu':letak(b.prox('eyelashes','eyelashes01').P),'pusat':(b.head+[0,.075*b.k,0]).round(5).tolist(),'k':round(float(b.k),4)}
    for q,nm in(('rambut',RB.get(n)),('rambut2',RB.get(n+'2'))):
        if not nm: continue
        h=rambut(b,nm); o[q]={'j':nm,**letak(h.P)}
        for tp in PENUTUP.get(n,[]):
            v,B=CHW[n]; PT,IT=titikW(v['g'][tp][0],B); c=np.array(o['pusat']); d=h.P-c; rr=np.linalg.norm(d,axis=1); d=d/rr[:,None]; q1=batas(PT,IT,c,d); ks=batas(kp.P,kp.I,c,d); sisi=[batas(PT,IT,c,(lambda e:e/np.linalg.norm(e,axis=1,keepdims=True))(d+np.array([0,dy,0]))) for dy in(.12,.24)]; bt=np.where(np.isnan(q1),np.where(np.isnan(sisi[0]),np.where(np.isnan(sisi[1]),9,sisi[1]+.012),sisi[0]+.004),q1-.005); r2=np.minimum(rr,np.maximum(bt,np.where(np.isnan(ks),0,ks)+.0012)); P=c+d*r2[:,None]; o[q+'_'+tp]={'j':nm,**letak(P)}; print(n,tp,'ditekan',int((r2<rr-1e-4).sum()),'dari',len(rr))
    J['v'][n]=o
# ---------- kulit ----------
RS=dict(m1=('young_lightskinned_male_diffuse3.png','young_darkskinned_male_diffuse.png',.32,'male','eyebrow012',tubuh('pria')[0].V),m2=('old_lightskinned_male_diffuse.png','middleage_darkskinned_male_diffuse.png',.40,'male','eyebrow009',tubuh('bapak')[0].V),m3=('young_lightskinned_female_diffuse.png','young_darkskinned_female_diffuse.png',.20,'female','eyebrow010',tubuh('mbak')[0].V,(34,25,20)),m4=('middleage_lightskinned_female_diffuse.png','middleage_darkskinned_female_diffuse.png',.25,'female','eyebrow011',tubuh('ibu')[0].V,(34,25,20)),m5=('young_lightskinned_male_diffuse2.png','young_darkskinned_male_diffuse.png',.30,'male','eyebrow006',tubuh('mhs')[0].V),m6=('old_lightskinned_male_diffuse2.png','old_darkskinned_male_diffuse.png',.38,'male','eyebrow009',tubuh('kakek')[0].V,(120,112,104),.7),m7=('young_lightskinned_female_diffuse2.png','young_darkskinned_female_diffuse.png',.18,'female','eyebrow010',tubuh('cewek')[0].V,(34,25,20)),m8=('old_lightskinned_female_diffuse2.png','old_darkskinned_female_diffuse.png',.30,'female','eyebrow011',tubuh('nenek')[0].V,(110,100,92),.6))
def rata_gelap(im,k): # bayangan besar di wajah (rongga mata, pipi) dilunakkan; garis halus dan cat rambut tetap
    L=im.mean(-1); w=np.clip((L-52)/45,0,1); lf=gf(L*w,34)/(gf(w,34)+1e-3); lf=np.maximum(gf(np.maximum(L,lf*.55)*w,26)/(gf(w,26)+1e-3),30); f=np.clip((np.median(lf[w>.5])/lf),.8,2.2)**k; return im*(1+(f-1)*np.clip((L-38)/40,0,1))[...,None]
if 'geo' not in sys.argv:
    for n,t in RS.items():
        im=crop(kulit(*t)[0]); im=rata_gelap(im,.5) if n in('m6','m8') else rata_gelap(im,.22); im8(rs(im,512,940)).save(CH+f'dk_{n}.webp',quality=84,method=6); L=rs(np.repeat(im.mean(-1)[...,None],3,-1),256,470)[...,0]; cat=np.clip((86-gf(L,.8))/36,0,1); yy,xx=np.mgrid[0:470,0:256]; cat*=(xx<256*.70); wj=((xx>95)&(xx<215)&(yy>150)&(yy<320)); cat[wj]=0; im8(np.stack([cat*255]*3,-1)).save(CH+f'dkt_{n}.webp',quality=80,method=6)
open(CH+'dekat.bin','wb').write(buf); json.dump(J,open(CH+'dekat.json','w'),separators=(',',':')); print('dekat',len(buf)//1024,'KB',{k:(v['n'],v['ni']//3) for k,v in J['r'].items()})
