# Tekstur 1024 untuk mutu Ultra di PC -> public/hd/tex/*.webp. Resepnya sama dengan tekstur 512 (tanah.py, bangunan.py, papan, detail),
# hanya dihitung dua kali lebih teliti. Lapisan lain dibesarkan halus, lalu diberi butiran baru dari teksturnya sendiri.
import numpy as np, os, sys, re, glob, cv2
from PIL import Image, ImageDraw, ImageFont
A=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[A]; OUT=A+'/../public/hd/tex/'; TEX=A+'/../public/tex/'; os.makedirs(OUT,exist_ok=True); H=1024
def simpan(n,a,q=86): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+n+'.webp',quality=q,method=6); print(n,os.path.getsize(OUT+n+'.webp')//1024,'KB',flush=True); return a
def muat(f,ganti): # jalankan resep lama dengan ukuran baru
    s=open(f'{A}/{f}').read()
    for a,b in ganti:
        if a not in s: raise SystemExit(f'{f}: tidak ketemu {a}')
        s=s.replace(a,b)
    ns={'__name__':'resep','__file__':f'{A}/{f}'}; exec(compile(s,f,'exec'),ns); ns['simpan']=simpan; return ns
def tanah():
    Q=muat('tanah.py',[('N=512','N=1024'),("Image.open(OUT+'tanah.webp')","Image.open(HD+'tanah.webp')"),
      ('r=g.gamma(2.,1.1)+1.1;','r=(g.gamma(2.,1.1)+1.1)*2;'),('h=fr(1.7,11)*2.2+fr(1.1,12)*.9+fr(.4,13)*.35;','h=fr(1.7,11)*4.0+fr(1.1,12)*1.5+fr(.4,13)*.40;'),('sela(H,2.2,.16)','sela(H,4.4,.085)'),('sela(H,7,.04)','sela(H,14,.022)'),
      ('f=lambda x:x.reshape(N,2,N,2,-1).mean((1,3))','f=lambda x:x.reshape(N,N,-1)'),('a.reshape(N,2,N,2,3).mean((1,3))','a')]); Q['HD']=OUT
    for n in ('tanah','rumput','hutan','aspal','kerikil'): Q[n]()
def bangunan():
    import tanah as T; Q=muat('bangunan.py',[('turun=lambda a:a.reshape(N,2,N,2,-1).mean((1,3))','N=1024; turun=lambda a:a'),("Image.open(OUT+'plaster.webp')","Image.open(HD+'plaster.webp')"),("Image.open(OUT+'kaca.webp')","Image.open(HD+'kaca.webp')"),
      ("(q%2)*256+2,(q//2)*256+2,(q%2)*256+254,(q//2)*256+254","(q%2)*512+4,(q//2)*512+4,(q%2)*512+508,(q//2)*512+508")]); Q['HD']=OUT
    for n in ('concrete','plaster','genteng','brick','gedek','kaca','pintu','warung','jendela','ruko2'): Q[n]()
def font(s): return ImageFont.truetype(glob.glob('/usr/share/fonts/**/Poppins-Bold.ttf',recursive=True)[0],s)
def papan():
    b=re.search(r"\nSG=(\{.*?\})\nimport",open(A+'/papan_baru.py').read(),re.S).group(1); SG=eval(b); g=re.search(r"\nSG=(\[\[.*?\]\])\nfor",open(A+'/gen_textures.py').read(),re.S).group(1)
    for k,S in enumerate(eval(g)): SG[k+1]=S
    for k,S in {6:["GOWES EKSPRES","TAMAN BACA GOWES","KAMPUNG RAWA","GRAN FONDO NUSANTARA","KOPI BU NINGSIH","WULAN JAHIT","SELAMAT DATANG","TERMINAL"],7:["KEBUN TEH LEMBAH HIJAU","HUTAN PINUS RIMBA","PANTAI NELAYAN","SAWAH BERUNDAK LUHUR","PANTAI SENJA BARAT","PELABUHAN SAMUDRA","TELAGA SUNYI","SABANA TIMUR"],8:["LAUTAN PASIR","LEMBAH KARST","JEMBATAN SAMUDRA","PANTAI TANJUNG FAJAR","PANTAI KARANG PUTIH","PANTAI LAWAS","BENTENG KOTA LAWAS","TUGU MERDEKA"]}.items(): # warnanya dibaca dari lembar 512
        a=np.asarray(Image.open(f'{TEX}papan{k}.webp').convert('RGB')).astype(float); SG[k]=[]
        for i,t in enumerate(S):
            r=a[i*64:i*64+64]; bg=np.median(np.r_[r[8:12,12:500].reshape(-1,3),r[52:56,12:500].reshape(-1,3)],0); gr=r[4:6,40:470].reshape(-1,3).mean(0); tx=r[14:50,20:492].reshape(-1,3); d=np.linalg.norm(tx-bg,axis=1); d2=(tx-bg)@(gr-bg); m=(d>np.percentile(d,60))&(d2>0); fg=np.percentile(tx[m],50,axis=0) if m.sum()>50 else gr; SG[k].append((t,tuple(bg),tuple(fg)))
    for k,S in SG.items():
        M=2; im=Image.new('RGB',(H*M,H*M)); d=ImageDraw.Draw(im); U=H*M/512; I=lambda c:tuple(int(round(v)) for v in c); lama=np.asarray(Image.open(f'{TEX}papan{k}.webp').convert('L')).astype(float)
        for i,(t,bg,fg) in enumerate(S):
            y=i*64; d.rectangle((0,y*U,512*U,(y+64)*U),fill=I(bg)); d.rectangle((4*U,(y+4)*U,508*U,(y+60)*U),outline=I(fg),width=int(2*U)); s=44*U; f=font(int(s))
            while d.textlength(t,font=f)>(470)*U: s-=1; f=font(int(s))
            if k in (7,8): d.text((257.5*U,(y+33.5)*U),t,font=f,fill=(16,18,20),anchor='mm')
            d.text((256*U,(y+32)*U),t,font=f,fill=I(fg),anchor='mm')
        a=np.asarray(im.resize((H,H),Image.LANCZOS)).astype(np.float32); r=np.random.default_rng(150+k); n=cv2.GaussianBlur(r.normal(0,1,(H,H)).astype(np.float32),(0,0),26); n/=n.std(); f=cv2.GaussianBlur(r.normal(0,1,(H,H)).astype(np.float32),(0,0),1.2); f/=f.std(); a*=(1-.05*np.clip(n,0,2)+.008*f)[...,None]; simpan(f'papan{k}',a,84)
def detail():
    s=open(A+'/kendaraan/tekstur.py').read(); s=s.replace("im.resize((512,512),Image.LANCZOS).save(OUT+'detail.webp',quality=92,method=6)","im.save(HD+'detail.webp',quality=90,method=6)"); assert 'HD+' in s; exec(compile(s,'tekstur','exec'),{'__name__':'resep','__file__':A+'/kendaraan/tekstur.py','HD':OUT}); print('detail')
def bungkus(im,f): p=24; b=cv2.copyMakeBorder(im,p,p,p,p,cv2.BORDER_WRAP); r=cv2.resize(b,None,fx=2,fy=2,interpolation=f); return r[2*p:-2*p,2*p:-2*p]
def besar(n,butir=.6,tajam=.5,q=84): # pembesaran halus: koreksi balik supaya tidak buram, lalu satu oktaf butiran dari pola halus tekstur itu sendiri
    a=np.asarray(Image.open(TEX+n+'.webp').convert('RGB')).astype(np.float32); u=bungkus(a,cv2.INTER_CUBIC)
    for _ in range(6): u+=bungkus(a-cv2.resize(u,(512,512),interpolation=cv2.INTER_AREA),cv2.INTER_CUBIC)
    s=cv2.bilateralFilter(np.clip(u,0,255).astype(np.uint8),5,18,1.6).astype(np.float32); u=s*.7+u*.3; u+=tajam*(u-cv2.GaussianBlur(u,(0,0),1.3))
    if butir:
        L=a@np.array([.3,.5,.2],np.float32); hf=L-cv2.GaussianBlur(L,(0,0),1.1,borderType=cv2.BORDER_REFLECT); t=np.tile(hf,(2,2)); t=np.roll(t,(173,311),(0,1)); v=bungkus(cv2.GaussianBlur(np.abs(hf),(0,0),7),cv2.INTER_LINEAR); u*=1+(butir*np.clip(t/(np.abs(hf).mean()+1e-3),-2.5,2.5)*v/np.maximum(bungkus(cv2.GaussianBlur(L,(0,0),5),cv2.INTER_LINEAR),20))[...,None]
    simpan(n,u,q)
def kain(): # tenunan benang: tiap benang melengkung naik-turun, tebalnya sedikit berbeda
    n=96; g=np.random.default_rng(4); y,x=np.mgrid[0:H,0:H]/H*n; i,j=np.floor(x).astype(int),np.floor(y).astype(int); fx,fy=x-i,y-j; at=(i+j)%2==0; tx,ty=g.normal(0,1,(n,)),g.normal(0,1,(n,)); u=np.where(at,fx,fy); v=np.where(at,fy,fx); prof=np.sqrt(np.clip(1-(2*u-1)**2*.92,0,1)); bow=np.sin(v*np.pi); L=.80+.20*prof*(.55+.45*bow)+.018*np.where(at,tx[i%n],ty[j%n])
    r=np.random.default_rng(5).normal(size=(H,H)).astype(np.float32); hl=cv2.GaussianBlur(r,(0,0),.8); hl/=hl.std(); bs=cv2.resize(np.asarray(Image.open(TEX+'kain.webp').convert('L')).astype(np.float32),(H,H),interpolation=cv2.INTER_CUBIC); bs=cv2.GaussianBlur(bs,(0,0),6); simpan('kain',(bs*(L/L.mean())*(1+.02*hl))[...,None].repeat(3,-1),84)
def sayur(): # tumpukan sayur: tiap buah bidang elips berbayang dengan kilau, daun bertulang
    g=np.random.default_rng(12); a=np.zeros((H,H,3),np.float32)+np.array([20,34,16.],np.float32); Ld=np.array([-.45,-.55,.70]); Ld/=np.linalg.norm(Ld); hv=np.array([Ld[0],Ld[1],Ld[2]+1]); hv/=np.linalg.norm(hv)
    J=[('daun',(62,122,40),.34),('kol',(158,190,110),.10),('tomat',(196,46,28),.13),('cabai',(190,30,24),.10),('cabaih',(70,132,38),.07),('wortel',(222,116,30),.09),('terong',(84,40,96),.07),('jeruk',(206,170,50),.05),('timun',(74,124,48),.05)]; pr=np.array([q[2] for q in J]); pr/=pr.sum()
    def tempel(x,y,rx,ry,th,c,jn):
        R=int(max(rx,ry)*1.25)+4; X=np.arange(int(x)-R,int(x)+R+1); Y=np.arange(int(y)-R,int(y)+R+1); dx=X[None]-x; dy=Y[:,None]-y; u=(dx*np.cos(th)+dy*np.sin(th))/rx; v=(-dx*np.sin(th)+dy*np.cos(th))/ry
        if jn=='daun': v=v+.18*np.sin(u*2.2); lb=np.clip(1-np.abs(u)**2.2,0,1)**.8+1e-3; d=np.where(np.abs(u)<1,np.abs(v)/lb,9.)
        elif jn in ('cabai','cabaih'): v=v+.55*u*u; lb=np.clip(1-((u+1)/2)**2.6,0,1)**.7+.02; d=np.where(np.abs(u)<1,np.abs(v)/lb,9.)
        elif jn=='wortel': lb=.32+.68*np.clip((1-u)/2,0,1); d=np.where(np.abs(u)<1,np.abs(v)/lb,9.); d=np.maximum(d,np.abs(u)**6)
        else: d=np.hypot(u,v)
        k=np.clip((1-d)*min(rx,ry)*.7+.5,0,1); I=np.ix_(Y%H,X%H); sh=np.clip(1.22-d,0,1)*.62; a[I]*=(1-sh*(1-k))[...,None]
        if not k.any(): return
        q=np.clip(d,0,1); nz=np.sqrt(np.clip(1-q*q*.93,0,1)); s=np.sqrt(1-nz*nz); nrm=np.hypot(u,v)+1e-6; nu,nv=(np.zeros_like(u),np.sign(v)) if jn in ('daun','cabai','cabaih','wortel') else (u/nrm,v/nrm); nu,nv=nu*s,nv*s
        if jn=='daun': nv=nv*.55+.35*np.cos((u*9-np.abs(v)*5)*3.14)*.5; nz=np.full_like(nz,.86)
        nx=nu*np.cos(th)-nv*np.sin(th); ny=nu*np.sin(th)+nv*np.cos(th); l=np.clip(nx*Ld[0]+ny*Ld[1]+nz*Ld[2],0,1); sp=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**(60 if jn not in ('daun','kol') else 14)*(.55 if jn not in ('daun','kol','wortel') else .10)
        col=np.array(c,float)*g.uniform(.82,1.16)*np.array([g.uniform(.93,1.07),1,g.uniform(.93,1.07)]); t=np.ones_like(u)
        if jn=='daun': t=1+.35*np.exp(-(v/.05)**2)-.10*np.cos((u*9-np.abs(v)*5)*6.28)
        if jn=='kol': an=np.arctan2(v,u); t=1+.16*np.cos(an*7+np.hypot(u,v)*5)*np.hypot(u,v)-.22*(np.abs((np.hypot(u,v)*3)%1-.5)<.07)
        if jn=='wortel': t=1-.16*(np.abs((u*7+.2*np.sin(v*3))%1-.5)<.06)
        if jn=='timun': t=1+.20*np.cos(v*14)
        w=col[None,None]*(t*(.30+.85*l))[...,None]+255*sp[...,None]
        if jn in ('tomat','cabai','cabaih','terong'): tk=np.clip((.17-np.hypot(u+(1 if jn!='tomat' else 0),v*(1 if jn=='tomat' else .25)))*14,0,1); w=w*(1-tk[...,None])+np.array([64,104,38])*tk[...,None]*(.4+.7*l)[...,None]
        a[I]=a[I]*(1-k[...,None])+w*k[...,None]
    UK=dict(daun=(74,30),kol=(80,76),tomat=(42,39),cabai=(66,11),cabaih=(62,12),wortel=(92,21),terong=(74,27),jeruk=(38,37),timun=(80,22))
    for lap in range(3):
        for _ in range((330,300,210)[lap]):
            n,c,_p=J[g.choice(len(J),p=pr)]; x,y=g.uniform(0,H,2); rx,ry=UK[n]; f=g.uniform(.78,1.16); m=1 if n=='kol' or n=='jeruk' else 1+(n in ('tomat',))*1+(n in ('cabai','cabaih'))*3+(n in ('daun','wortel'))*1; th=g.uniform(0,6.28)
            for i in range(m): tempel(x+g.normal()*rx*.5*(i>0),y+g.normal()*rx*.5*(i>0),rx*f,ry*f,th+g.normal()*.35,c,n)
    simpan('sayur',a*1.04,84); Image.fromarray(np.clip(a*1.04,0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(TEX+'sayur.webp',quality=86,method=6)
def daun(): s=open(A+'/daun.py').read().replace("C=512; SS=2","C=1024; SS=2").replace("im.save(OUT+'daun.webp',quality=88","im.save(HD+'daun.webp',quality=84"); assert 'C=1024' in s and 'HD+' in s; exec(compile(s,'daun','exec'),{'__name__':'__main__','__file__':A+'/daun.py','HD':OUT})
def lain():
    for n in ('wood','woodold','ubin','paving','karung','karat','kulit','batu','pasir','bulu','hide','jati','parket','rajut','rotan','sprei','ijuk'): besar(n,.55)
    for n in ('rolling','tower','office','baktruk','terpal','ban','sisik','tegel','batik','karpet','karpet2','benda1','benda2','daunrumah','seng','jrs'): besar(n,0,.7)
if __name__=='__main__':
    P=[f for f in (tanah,bangunan,papan,detail,kain,sayur,lain,daun) if len(sys.argv)<2 or f.__name__ in sys.argv]
    for f in P: f()
