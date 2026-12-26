"""Pakaian tambahan pemain dari model MakeHuman (CC0): kaos lengan panjang, kemeja yang ujungnya di luar celana (lengan pendek & panjang), dan sepatu kulit.
Diunduh hanya kalau dipakai. Keluar per karakter: public/char/busana_{pria,wanita,bapak}.{json,bin}; tekstur kemeja2, kemeja2_n, kaospj_n, sepatukulit.
Sesudah ini jalankan bentuk2.py (ikut gemuk/kurus/otot) dan pola.py (bentangan kain untuk desain sendiri).
pakai: python3 busana2.py [tekstur] [pria wanita bapak]"""
import sys,os,json,numpy as np,mh
from busana import *
from lemari import SPEK,OUT,D,rd,rs,save,crop
from PIL import Image
import scipy.sparse as sp
def pulau(p): # nomor pulau tiap titik, tersambung lewat segitiga
    n=len(p.P); I=p.I; A=sp.coo_matrix((np.ones(I.size),(I.ravel(),np.roll(I,1,1).ravel())),(n,n)); return sp.csgraph.connected_components(A,False)[1]
def atas(p,y): # hanya pulau yang ada di atas pinggang
    L=pulau(p); k=np.bincount(L); my=np.bincount(L,p.P[:,1])/k; q=p.cp(); q.buang(~(my[L]>y)); return q
def rapikan_ujung(b,p,z,z0=.42,lebar=.007): # ujung lengan baju: kerutannya dihaluskan sampai melingkar bersih, sedikit mengembang
    m=wl(p,ARM[1:])>.5; u=b.el-b.sh; L=np.linalg.norm(u); u=u/L; e1=np.cross(u,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(u,e1); t=b.tl(p.P)
    for sg in (1,-1):
        k=np.nonzero(m&(p.P[:,0]*sg>0))[0]; Q=p.P[k]*[sg,1,1]-b.sh; a=Q@u; x,y=Q@e1,Q@e2; r=np.hypot(x,y); an=np.arctan2(y,x); d=np.abs(t[k]-z*.92)<.16; A=lambda q:np.stack([np.ones_like(q),np.cos(q),np.sin(q),np.cos(2*q),np.sin(2*q)],1); c=np.linalg.lstsq(A(an[d]),r[d],rcond=None)[0]; r1=A(an)@c+lebar; w=sm(z0,z*.97,t[k]); f=(r*(1-w)+r1*w)/np.maximum(r,1e-6); P=b.sh+u*a[:,None]+(e1*x[:,None]+e2*y[:,None])*f[:,None]; p.P[k]=P*[sg,1,1]
    p.N=vnormal_las(p); return p
def vnormal_las(p):
    k=np.round(p.P*2e4).astype(np.int64); _,w=np.unique(k,axis=0,return_inverse=True); w=w.ravel(); n=w.max()+1; P=np.zeros((n,3)); P[w]=p.P; N=vnormal(P,w[p.I])[w]; return np.where((N*p.N).sum(1,keepdims=True)<0,p.N,N)
def buat(n):
    T=Tubuh(**SPEK[n]['t']); b=Busana(T); badan=b.badan; J=T.J; yp=b.hip[1]+.07
    s2=atas(b.prox('clothes','male_casualsuit02'),yp); s3=atas(b.prox('clothes','male_casualsuit03'),yp)
    kp=s2.cp(); kp.P+=kp.N*.0015; kp.tebal(.0025,.012)
    kj=s3.cp(); kj.P+=kj.N*.002; kjp=kj.cp(); kjp.tebal(.0025,.012); kjd=kj.cp(); kjd.potong(np.where(wl(kjd,ARM[1:])>.5,.80-b.tl(kjd.P),1)); q=sm(.35,.8,b.tl(kjd.P))*(wl(kjd,ARM[1:])>.5); rapikan_ujung(b,kjd,.80); kjd.tebal(.0025,.014)
    j6=b.prox('clothes','male_casualsuit06'); j6.buang(j6.T[:,1]>.57); tp=j6; tp.potong(np.where(wl(tp,LEG)>.5,1.50-b.tp(tp.P),1)); q=sm(.9,1.5,b.tp(tp.P))*(wl(tp,LEG)>.5); tp.P+=tp.N*(.008*q)[:,None]; tp.tebal(.003,.02); crop(tp,0,1-.86,.77,.43)
    sp1=b.prox('clothes','shoes01'); so=(sp1.T[:,0]>.82)&(sp1.T[:,1]>.7); sk=sp1.cp(); sk.buang(so)
    ln=badan.cp(); ln.potong(np.where(wl(ln,ARM[1:])>.5,b.tl(ln.P)-.33,-1)); kepala=b.kepala(); kaki=badan.cp(); kaki.potong(np.where(wl(kaki,LEG)>.5,b.hip[1]+.02-kaki.P[:,1],-1))
    for p in (kp,kjp,kjd): ao([p],[p,kepala,ln,kaki])
    ao([sk],[sk,kaki],jarak=.12); ao([tp],[kjd,tp,kaki])
    print(n,'baju y',[p.P[:,1].min().round(3) for p in (kp,kjp,kjd)],'sepatu',sk.P.min(0).round(3),sk.P.max(0).round(3))
    w=Tulis()
    for q,p in dict(kaospj=kp,kemejapj=kjp,kemejapd=kjd,sepatukulit=sk,tigaper=tp).items(): w.tambah(q,p)
    w.simpan(OUT+'busana_'+n,{})
def tekstur():
    def lipat(nm): d=nm/127.5-1; s=nm.shape[0]/1024; e=np.gradient(d[...,0],axis=1)-np.gradient(d[...,1],axis=0); return np.clip(gf(e,2.2*s)*s*7+gf(d[...,1],1.5*s)*.22,-.4,.4)
    N=1024
    for f,o in (('male_casualsuit03','kemeja2'),('male_casualsuit02','kaospj')):
        n=rd(f'clothes/{f}/{f}_normal.png'); L=205*(1+(.55 if o=='kemeja2' else 1.0)*rs((lipat(n)+.5)*255,N,N)/255-.5); 
        if o=='kemeja2': # kancing dan jahitan tetap terlihat: bagian terang kecil di gambar aslinya
            q=rd(f'clothes/{f}/{f}_diffuse.png'); s=rs(q,N,N); mn,mx=s.min(-1),s.max(-1); kc=np.clip((mn-120)/70,0,1)*(mx-mn<40); kc=np.where(gf(kc,3)>.28,kc,0); yy,xx=np.mgrid[0:N,0:N]/N; baju=~((xx>.10)&(xx<.80)&(yy<.60)&~((xx>.44)&(xx<.475))); B=np.where(baju,kc,0)*200; save(np.stack([L,L*0,B],-1),o,82)
        else: save(np.stack([L,L*0,L*0],-1),o,80)
        save(rs(n,N,N),o+'_n',84)
    # kain celana polos: lipatannya diambil dari celana jins, tanpa saku dan jahitannya
    a=np.asarray(Image.open(OUT+'celana.webp').convert('RGB')).astype(float)[...,0]; nn=np.asarray(Image.open(OUT+'celana_n.webp').convert('RGB')).astype(float); h,w=a.shape; yy,xx=np.mgrid[0:h,0:w]; at=sm(.30,.10,yy/h)[...,None]; b1=gf(a,(7,7)); b2=gf(a,(46,46)); L=205*(1+.75*(b1/np.maximum(b2,20)-1)); r=np.random.default_rng(4); L*=1+.02*gf(r.standard_normal(a.shape),(.6,2.2))*2; save(np.stack([L,L*0,L*0],-1),'celana2',84)
    m=np.stack([gf(nn[...,k],(5,5)) for k in range(3)],-1); m=m*(1-at)+np.array([127.5,127.5,255.])*at; save(m,'celana2_n',84)
    q=rd('clothes/shoes01/shoes01_diffuse.png'); L=q@np.array([.4,.45,.15]); S=768; L=rs(L,S,S); bg=gf(L,40); L=np.clip(200*(L/np.maximum(bg,20))**.9,20,255); yy,xx=np.mgrid[0:S,0:S]/S; sol=((yy<.31)|((np.hypot((xx-.42)/.46,(yy-.65)/.33)>1.0)))*1.; save(np.stack([L,L*0,L*0+gf(sol,2)*0],-1),'sepatukulit',84)
if __name__=='__main__':
    a=sys.argv[1:] or ['tekstur','pria','wanita','bapak']
    for x in a: tekstur() if x=='tekstur' else buat(x)
