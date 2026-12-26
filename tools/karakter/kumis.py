"""Topeng kumis, jenggot, dan riasan pemain.
 - topeng_{k}.webp: G = tingkat kumis, B = tingkat jenggot (R kulit kepala dari topeng.py tidak diubah). Tingkat 0,75..1 = inti (kumis tipis / jenggot dagu), 0,5 = batas gaya lebat
 - rias_{k}.webp: R bibir, G perona pipi, B kelopak mata
 - kumis_{k}.bin: tingkat kumis & jenggot tiap titik kepala (u8 x 2) untuk membuat helai tebal di game
pakai: python3 kumis.py"""
import sys,json,numpy as np,mh
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from topeng import peta,bagian,baca,CH
from bentuk import SPEK
from tubuh import Tubuh
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def daerah(V,names,k=.35):
    w=np.zeros(len(V)); 
    for n in names: i,d=mh.target(n); m=np.linalg.norm(d,axis=1); w[i]=np.maximum(w[i],m/m.max())
    w[13380:]=0; return np.nonzero(w>k)[0],w
def tanda(c):
    V=Tubuh(**SPEK[c]).V; ku,_=daerah(V,['mouth-upperlip-volume-incr']); kl,_=daerah(V,['mouth-lowerlip-volume-incr']); hd,_=daerah(V,['nose-base-down'],.5); bd=np.unique(mh.BF[mh.BG=='body'])
    P=V[bd]; mid=P[(np.abs(P[:,0])<.0025)&(P[:,2]>.09)]; mid=mid[np.argsort(-mid[:,1])]
    tip=mid[np.argmax(mid[:,2])]; bw=mid[(mid[:,1]<tip[1])&(mid[:,1]>tip[1]-.03)]; L=V[np.r_[ku,kl]]; L=L[L[:,2]>L[:,2].max()-.035]; sd,w=daerah(V,['mouth-angles-up'],.6); xc=float(np.average(np.abs(V[sd][:,0]),weights=w[sd])); at=V[ku]; at=at[at[:,2]>L[:,2].max()-.03]; bl=V[kl]; bl=bl[bl[:,2]>L[:,2].max()-.03]
    yt=at[np.abs(at[:,0])<.006][:,1].max(); yb=bl[np.abs(bl[:,0])<.006][:,1].min(); ysn=bw[(bw[:,1]<tip[1]-.006)&(bw[:,1]>yt+.004)]; sn=ysn[np.argmin(ysn[:,2])]; ym=(at[:,1].min()+bl[:,1].max())/2
    ch=mid[(mid[:,1]<yb-.01)&(mid[:,1]>yb-.05)]; dg=ch[np.argmax(ch[:,2])]
    ear,_=daerah(V,['l-ear-scale-incr'],.4); er=V[ear]
    return dict(hidung=tip,sn=sn,xc=xc,yt=yt,yb=yb,ym=ym,zb=L[:,2].max(),dagu=dg,telinga=[er[:,1].min(),er[:,1].max(),er[:,2].max()])
TANDA={}
def buat(c):
    q=tanda(c); X,ada,mt,J=peta(c); x,y,z=np.abs(X[...,0]),X[...,1],X[...,2]; xc=q['xc']; u=x/xc; mm=.001; print(c,{k:np.round(v,4).tolist() if hasattr(v,'__len__') else round(float(v),4) for k,v in q.items()})
    depan=(z>q['zb']-.055)
    # tepi atas bibir: melengkung turun ke sudut mulut
    lip=q['yt']-(q['yt']-q['ym'])*np.clip(u,0,1.4)**2.2; hid=q['sn'][1]+.001
    # jarak bertanda (m) ke daerah: positif di dalam
    kotak=lambda *a: np.minimum.reduce(a)
    tipis=kotak(y-(lip+.0012),(lip+.0052-.0012*u)-y,(1.0*xc-x)*.8)
    lebar=1.28*xc; atas=np.minimum(hid+0*x,lip+.0165-.0085*np.clip(u,0,1.5)); bawah=lip+.0004-.010*sm(.92,1.25,u); tebal=kotak(y-bawah,atas-y,(lebar-x)*.7)
    lv=lambda inti,luar: np.where(inti>0,.75+.25*np.clip(inti/.0012,0,1),np.where(luar>0,.5+.25*np.clip(luar/np.maximum(luar-inti,1e-5),0,1),.5*np.exp(np.minimum(luar,0)/.0035)))
    K=lv(tipis,tebal)*depan
    # jenggot: garis pipi dari depan telinga ke sudut mulut, garis leher di bawah rahang
    ty0,ty1,tz=q['telinga']; tz-=.017; dg=q['dagu']; zf=q['zb']; t=np.clip((zf-.012-z)/(zf-.012-(tz+.004)),0,1); pipi=q['ym']-.004+(ty0+.030-(q['ym']-.004))*t**1.35; leher=dg[1]-.030+.006*t; sbn=kotak(z-(tz-.006),(tz+.013-.010*sm(ty0+.03,ty1-.02,y))-z,y-ty0,(ty1-.018)-y) # cambang, menyambung ke rambut di depan telinga
    bib=np.where(depan,np.maximum(np.abs(y-q['ym'])/(1.12*(q['yt']-q['yb'])/2),0)**2+(x/(xc*1.02))**2,9.); luarbib=(np.sqrt(bib)-1)*.012
    jd=kotak(q['ym']-.004-y+.5*np.maximum(0,.016-x)*0, .0205-x-.18*np.maximum(0,q['yb']-y-.01)*0, y-(dg[1]-.026), z-(zf-.045)); jd=np.minimum(jd,luarbib-.0005); soul=kotak(.006-x,q['yb']-.0015-y,y-(q['yb']-.014)); jd=np.minimum(jd,np.maximum(q['yb']-.0075-y,soul))
    penuh=np.maximum(kotak(pipi-y,y-leher,z-(tz-.010)),sbn); penuh=np.minimum(penuh,luarbib); 
    # di bawah hidung bukan jenggot
    penuh=np.where((y>lip-.001)&(x<xc*1.05)&depan,np.minimum(penuh,-.001-(y-lip)),penuh); B=lv(jd,penuh)
    K=gf(K,1.1)*ada; B=gf(B,1.1)*ada
    f=CH+f'topeng_{c}.webp'; a=np.asarray(Image.open(f).convert('RGB')).copy(); rs=lambda m:np.asarray(Image.fromarray(np.clip(m*255,0,255).astype(np.uint8)).resize((a.shape[1],a.shape[0]),Image.LANCZOS)); a[...,0]=np.where(a[...,0]<6,0,a[...,0]); a[...,1]=rs(np.where(K>.12,K,0)); a[...,2]=rs(np.where(B>.12,B,0)); Image.fromarray(a).save(f,lossless=True,method=6)
    # riasan: bibir dari warna kulit aslinya (lebih merah dari sekitarnya) di dalam bentuk bibir
    im=np.asarray(Image.open(CH+('kepala' if c=='pria' else 'kepala_'+c)+'.webp').convert('RGB')).astype(float); ld=(1-np.sqrt((np.abs(y-q['ym'])/((q['yt']-q['yb'])/2*1.06))**2+(x/(xc*1.0))**2.6)); lb=sm(-.02,.16,ld)*depan; rg=gf(im[...,0]/(im[...,1]+1),1.5); r0=np.median(rg[(ld<-.25)&(ld>-.8)&depan&ada]); r1=np.percentile(rg[(ld>.25)&depan&ada],70); lb=lb*(.35+.65*sm(r0+.15*(r1-r0),r0+.6*(r1-r0),rg)); lb=gf(lb,1.)
    pp=np.array([xc*1.75,q['sn'][1]+.012,zf-.042]); dp=np.sqrt(((x-pp[0])/.026)**2+((y-pp[1]-.35*(x-pp[0]))/.017)**2+((z-pp[2])/.05)**2); pl=np.exp(-dp**2*1.4)*(z>zf-.09)
    ey=mt; xe=float(np.abs(bagian(J,baca('pemain' if c=='pria' else c)[1],'mata').P[:,0]).mean()); de=np.sqrt(((x-xe)/.021)**2+((y-ey[1]-.0075)/.0062)**2) if np.ndim(ey) else 9+0*x; km=np.exp(-de**2*1.2)*(z>zf-.09)*(y>ey[1]+.002)
    o=np.stack([lb,pl,km],-1)*ada[...,None]; Image.fromarray(np.clip(o*255,0,255).astype(np.uint8)).resize((384,704),Image.LANCZOS).save(CH+f'rias_{c}.webp',quality=86,method=6)
    # titik tanda di wajah sebelah kiri (x>0): [u, v, du/dx, dv/dx, du/dy, dv/dy] (per meter), untuk tahi lalat dan cat pipi
    xs,TT=X[...,0],{}; HH,WW=x.shape; dg2=q['dagu']
    for n,(tx,ty) in dict(bibir=(xc*.62,q['yt']+.0062),pipi=(xc*1.72,q['sn'][1]+.004),mata=(xe+.013,ey[1]-.019),dagu=(.0125,dg2[1]+.006),hidung=(.0105,q['hidung'][1]+.004),coret=(xc*1.75,q['sn'][1]+.003),garis=(xe+.003,ey[1]-.0205)).items():
        e=np.hypot(xs-tx,y-ty)+(z<zf-.075)*9+(~ada)*9; r,k0=np.unravel_index(np.argmin(e),e.shape); w=6; A=[];Bq=[]
        for a in range(-w,w+1):
            for b in range(-w,w+1):
                if ada[r+a,k0+b]: A.append([xs[r+a,k0+b]-xs[r,k0],y[r+a,k0+b]-y[r,k0],1]); Bq.append([b/WW,-a/HH])
        s_=np.linalg.lstsq(np.array(A),np.array(Bq),rcond=None)[0]; TT[n]=[round(float(v),4) for v in ((k0+.5)/WW,1-(r+.5)/HH,s_[0][0],s_[0][1],s_[1][0],s_[1][1])]
    TANDA[c]=TT
    # tingkat tiap titik kepala
    Jj,Bb=baca('pemain' if c=='pria' else c); k=bagian(Jj,Bb,'kepala'); T=np.asarray(k.T); H,W=K.shape; px=np.clip((T[:,0]*W).astype(int),0,W-1); py=np.clip(((1-T[:,1])*H).astype(int),0,H-1); lv2=np.stack([K[py,px],B[py,px]],1); open(CH+f'kumis_{c}.bin','wb').write(np.round(lv2*255).astype(np.uint8).tobytes())
    v=im.copy(); 
    for m,w,th in ((K,(20,60,255),.5),(K,(0,220,255),.75),(B,(40,200,60),.5),(B,(250,230,0),.75)): v=np.where((m>th)[...,None],v*.55+np.array(w)*.45,v)
    r=im*(1-lb[...,None]*.7)+np.array([170,30,50])*lb[...,None]*.7; r=r*(1-pl[...,None]*.5)+np.array([230,90,90])*pl[...,None]*.5; r=r*(1-km[...,None]*.6)+np.array([90,60,140])*km[...,None]*.6
    return np.hstack([im,v,r])
if __name__=='__main__':
    c=np.hstack([buat(n)[280:1180] for n in ('pria','wanita','bapak')]); Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((2304*2//2,300*2//2*1)).save('/tmp/vid/km.jpg',quality=88)
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save('/tmp/vid/km_penuh.png'); print('TANDA',json.dumps(TANDA,separators=(',',':')))
