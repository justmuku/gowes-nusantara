# Bahan untuk isi rumah: kayu jati, lantai kayu, tegel, tenun, sprei, anyaman rotan, batik, karpet, dan benda kecil bergambar.
# Semua digambar dari rumus. Pakai: python3 tekstur.py [nama...]
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc, distance_transform_edt as edt
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/tex/'); S=512
FD='/usr/share/fonts/truetype/google-fonts/'
def fon(n,s):
    import glob
    c=glob.glob(FD+'**/'+n+'*.ttf',recursive=True); return ImageFont.truetype(sorted(c)[0],s) if c else ImageFont.load_default(s)
def simpan(n,im,q=84):
    a=im if isinstance(im,Image.Image) else Image.fromarray(np.clip(im*255+.5,0,255).astype(np.uint8)); a.convert('RGB').save(OUT+n+'.webp',quality=q,method=6); print(n,os.path.getsize(OUT+n+'.webp'))
R=lambda s:np.random.default_rng(s)
def bising(s,fx,fy,H=S,W=S,p=1.6): # bising halus yang bersambung di semua tepi; fx, fy = banyak gelombang
    r=R(s); w=np.fft.fft2(r.standard_normal((H,W))); u=np.fft.fftfreq(W)*W; v=np.fft.fftfreq(H)*H; k=np.exp(-((np.abs(u)[None]/fx)**p+(np.abs(v)[:,None]/fy)**p)); k[0,0]=0; n=np.fft.ifft2(w*k).real; return n/n.std()
def oktaf(s,f,n=4,g=.5): return sum(bising(s+i,f*2**i,f*2**i)*g**i for i in range(n))/sum(g**(2*i) for i in range(n))**.5
warna=lambda *h:np.array([[int(x[i:i+2],16)/255 for i in (1,3,5)] for x in h])
def lereng(t,C,X=None): X=np.linspace(0,1,len(C)) if X is None else X; return np.stack([np.interp(t,X,C[:,i]) for i in range(3)],-1)
yy,xx=np.mgrid[0:S,0:S]/S
def serat(s,cincin=7,lekuk=1.5,H=S,W=S): # satu lembar kayu: serat tegak (sumbu y), 0 gelap .. 1 terang
    y,x=np.mgrid[0:H,0:W]; x=x/W; a=bising(s,1.6,1.3,H,W); b=bising(s+1,5,1.6,H,W); c=bising(s+2,70,3,H,W); f=cincin*x+lekuk*a+.22*b+.05*c; q=f-np.floor(f); garis=np.exp(-((1-q)/.16)**1.0)*.75+np.exp(-(q/.05)**1)*.35
    halus=bising(s+3,230,5,H,W)*.5+bising(s+4,120,9,H,W)*.35; pori=(bising(s+5,300,26,H,W)>2.05).astype(float); pori=gf(pori,(1.6,.35),mode='wrap'); return np.clip(.74-.36*garis+.075*halus+.05*a-.42*np.clip(pori*1.6,0,1),0,1)
def jati(): t=serat(11,7,1.35); simpan('jati',lereng(t,warna('#7d5330','#a8754a','#c99a68','#dcb486'),[0,.35,.7,1]))
def parket():
    n=8; w=S//n; im=np.zeros((S,S,3)); r=R(4); T=serat(31,16,1.2); T2=serat(57,10,1.6)
    for i in range(n):
        j=int(r.integers(40,S-40)) if i else 256; ks=[(j,(j+S)//1)]; o=[int(q) for q in r.integers(0,S,2)]
        for k in range(2): # dua papan per kolom
            y0,y1=(j,j+int(S*(.42+.16*((i*37)%5)/4))) if k==0 else (j+int(S*(.42+.16*((i*37)%5)/4)),j+S); src=np.roll((T if (i+k)%2 else T2),(o[k],i*71+k*190),(0,1)); ys=np.arange(y0,y1)%S; b=lereng(np.clip(src[ys][:,:w]*(.86+.22*r.random())+.05*r.standard_normal(),0,1),warna('#5f3c20','#8f6038','#b58454','#caa070'),[0,.35,.7,1]); d=np.ones((len(ys),w)); e=np.minimum(np.arange(w),np.arange(w)[::-1]); d*=.42+.58*np.clip((e+.4)/2.2,0,1)[None]; e=np.minimum(np.arange(len(ys)),np.arange(len(ys))[::-1]); d*=.42+.58*np.clip((e+.4)/2.2,0,1)[:,None]; im[ys,i*w:(i+1)*w]=b*d[...,None]
    simpan('parket',im)
def tegel(): # tegel kunci: 2x2 ubin 20 cm
    N=S//2; K=N*4; im=Image.new('RGB',(K,K),'#e9e0cc'); d=ImageDraw.Draw(im); H,M,G='#6f8a78','#a4553e','#d9b46a'; c=K/2
    def poly(P,f): d.polygon([(c+x*c,c+y*c) for x,y in P],fill=f)
    th=np.linspace(0,2*np.pi,361); 
    for q in range(4):
        a=q*np.pi/2; cs,sn=np.cos(a),np.sin(a); rot=lambda P:[(x*cs-y*sn,x*sn+y*cs) for x,y in P]
        t=np.linspace(0,1,60); L=.78; bent=[(L*u,.24*np.sin(np.pi*u)**.8*(1-.35*u)) for u in t]+[(L*u,-.24*np.sin(np.pi*u)**.8*(1-.35*u)) for u in t[::-1]]; poly(rot(bent),H); bent=[(.12+.56*u,.11*np.sin(np.pi*u)) for u in t]+[(.12+.56*u,-.11*np.sin(np.pi*u)) for u in t[::-1]]; poly(rot(bent),'#e9e0cc'); e=np.pi/4; k=[(x*np.cos(e)-y*np.sin(e),x*np.sin(e)+y*np.cos(e)) for x,y in [(.95*u*.62+.05,.13*np.sin(np.pi*u)) for u in t]+[(.95*u*.62+.05,-.13*np.sin(np.pi*u)) for u in t[::-1]]]; poly(rot(k),M)
        d.pieslice([(-1 if q in(0,3) else 1)*c+c-.42*c,(-1 if q in(0,1) else 1)*c+c-.42*c,(-1 if q in(0,3) else 1)*c+c+.42*c,(-1 if q in(0,1) else 1)*c+c+.42*c],0,360,fill=H)
        X=0 if q in(0,3) else K; Y=0 if q in(0,1) else K
        for rr,f in ((.33,'#e9e0cc'),(.24,G),(.12,M)): d.ellipse([X-rr*c,Y-rr*c,X+rr*c,Y+rr*c],fill=f)
    for rr,f in ((.13,G),(.07,M)): d.ellipse([c-rr*c,c-rr*c,c+rr*c,c+rr*c],fill=f)
    a=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float)/255; a=np.tile(a,(2,2,1)); e=np.minimum(np.arange(N),np.arange(N)[::-1]); g=np.clip((e+.2)/2.0,0,1); g=np.tile(np.minimum.outer(g,g),(2,2)); r=R(3); v=np.repeat(np.repeat(.94+.08*r.random((2,2)),N,0),N,1); n=oktaf(20,6,5)*.022+bising(29,120,120)*.012; a=a*(v+n)[...,None]; pudar=np.clip(oktaf(40,3,4)*.5+.35,0,1)[...,None]*.16; a=a*(1-pudar)+np.array([.86,.82,.74])*pudar; simpan('tegel',a*g[...,None]+np.array([.55,.52,.46])*(1-g[...,None]))
def rajut(): # tenun polos benang tebal
    n=48; u=xx*n; v=yy*n; iu,iv=np.floor(u).astype(int),np.floor(v).astype(int); fu,fv=u-iu,v-iv; r=R(6); atas=(iu+iv)%2==0; du,dv=np.abs(fu-.5)*2,np.abs(fv-.5)*2; h1=np.sqrt(np.clip(1-du**2*.95,0,1))*(.62+.38*np.cos(dv*np.pi/2)); h2=np.sqrt(np.clip(1-dv**2*.95,0,1))*(.62+.38*np.cos(du*np.pi/2)); h=np.where(atas,h1,h2); bu,bv=1+.06*r.standard_normal(n),1+.06*r.standard_normal(n); t=np.where(atas,bu[iu%n],bv[iv%n]); plint=np.where(atas,np.sin((fv*3+fu*1.2)*2*np.pi*1.0),np.sin((fu*3+fv*1.2)*2*np.pi)); z=(.52+.42*h+.03*plint*h)*t*(1+.03*oktaf(8,3,3)); z/=z.mean()/.80; simpan('rajut',np.repeat(np.clip(z,0,1)[...,None],3,2)*np.array([1,.995,.98]),82)
def sprei(): # katun: lipatan lembut yang bersilangan
    h=0
    for i in range(9): # kerut: punggung bukit pada bising yang diputar arahnya
        a=bising(70+i*3,3+i*.8,1.2+i*.35); a=a.T if i%2 else a; b=bising(71+i*3,6,6)*.35; h=h+np.exp(-np.abs(a+b)/.16)*(.55 if i<4 else .34)
    h=gf(h,2.2,mode='wrap'); gx=(np.roll(h,1,1)-np.roll(h,-1,1)); gy=(np.roll(h,1,0)-np.roll(h,-1,0)); t=.93+.55*(gx*.6+gy*.8)+.018*(h-h.mean())+.006*bising(99,200,200); simpan('sprei',np.repeat(np.clip(t,0,1)[...,None],3,2)*np.array([1,.99,.97]),88)
def rotan(): # anyaman rotan berlubang segi delapan, seperti sandaran kursi & pintu bufet
    n=8; u,v=xx*n,yy*n; im=np.zeros((S,S,3))+np.array([.16,.10,.06]); z=np.zeros((S,S)); C=warna('#b98a52','#d8ae74','#ecca94')
    def pita(d,w,naik): # jarak ke garis tengah
        nonlocal im,z; m=np.abs(d)<w; h=np.sqrt(np.clip(1-(d/w)**2,0,1)); t=.35+.6*h+.03*bising(int(naik*10)+3,60,60); m2=m&(naik+h*.3>z); im=np.where(m2[...,None],lereng(np.clip(t,0,1),C),im); z=np.where(m2,naik+h*.3,z)
    f=lambda q:q-np.round(q)
    for o in (-.13,.13): sil=(np.floor(v+.5).astype(int)%2==0); pita(f(u+o-.0),.085,1.0); pita(f(v+o),.085,1.02)
    for q,k in ((u+v,1.2),(u-v,1.25)): pita(f(q-.0)/1.414,.082,k)
    simpan('rotan',im,86)
def batik(): # kawung dengan isen titik
    K=2048; im=Image.new('RGB',(K,K),'#3a2016'); d=ImageDraw.Draw(im); n=4; s=K/n; kr,sg='#ead9b0','#a8642c'
    for i in range(-1,n+1):
        for j in range(-1,n+1):
            for ox,oy in ((0,0),(.5,.5)):
                cx,cy=(i+ox)*s,(j+oy)*s
                for a in range(4):
                    t=a*np.pi/2+np.pi/4; ux,uy=np.cos(t),np.sin(t); L=.235*s; ex,ey=cx+ux*L,cy+uy*L
                    def bulir(k,f): th=np.linspace(0,2*np.pi,60); P=[(ex+(np.cos(q)*.205*k*ux-np.sin(q)*.125*k*uy)*s,ey+(np.cos(q)*.205*k*uy+np.sin(q)*.125*k*ux)*s) for q in th]; d.polygon(P,fill=f)
                    bulir(1,kr); bulir(.80,sg); bulir(.66,kr)
                    for w in (-.055,.055): d.ellipse([ex+ux*w*s-8,ey+uy*w*s-8,ex+ux*w*s+8,ey+uy*w*s+8],fill='#3a2016')
                rr=.045*s; d.polygon([(cx,cy-rr),(cx+rr,cy),(cx,cy+rr),(cx-rr,cy)],fill=kr)
                for a in range(4): t=a*np.pi/2; px,py=cx+np.cos(t)*.25*s,cy+np.sin(t)*.25*s; d.ellipse([px-9,py-9,px+9,py+9],fill=kr); px,py=cx+np.cos(t)*.17*s,cy+np.sin(t)*.17*s; d.ellipse([px-6,py-6,px+6,py+6],fill=sg)
    a=np.asarray(im.resize((S,S),Image.LANCZOS)).astype(float)/255; w=.97+.03*np.sin(xx*2*np.pi*128)*np.sin(yy*2*np.pi*128); simpan('batik',a*(w*(1+.05*oktaf(5,4,4)))[...,None],82)
def simpul(a,n=170): # permukaan karpet: baris simpul wol
    H,W=a.shape[:2]; y,x=np.mgrid[0:H,0:W]; r=R(2); k=(1+.05*r.standard_normal((H//2+1,W//2+1)))[y//2,x//2]; return a*(k*(.93+.07*np.sin(y*np.pi)))[...,None]
def karpet(): # atas: seperempat karpet Persia (dicerminkan di model); bawah: pita tepi untuk selendang ranjang
    W,H=1536,1140; im=Image.new('RGB',(W,H),'#6d1f1a'); d=ImageDraw.Draw(im); kr,bi,em,mr,hj='#e6d3ae','#1f2f4a','#c9973f','#8f2a20','#4c6248'; X=lambda m:W-m; # tengah karpet di kanan-bawah gambar? -> pusat (W,H), sudut luar (0,0)
    def kot(m,f): d.rectangle([m,m,W,H],fill=f)
    for m,f in ((0,bi),(26,kr),(40,bi),(52,mr),(176,kr),(190,bi),(236,em),(246,mr)): kot(m,f)
    def bunga(x,y,r,f1,f2,n=8,a0=0):
        for i in range(n): t=a0+i*2*np.pi/n; px,py=x+np.cos(t)*r*.62,y+np.sin(t)*r*.62; q=r*.36; d.ellipse([px-q,py-q,px+q,py+q],fill=f1)
        d.ellipse([x-r*.42,y-r*.42,x+r*.42,y+r*.42],fill=f2); d.ellipse([x-r*.18,y-r*.18,x+r*.18,y+r*.18],fill=f1)
    def sulur(P,w,f): d.line(P,fill=f,width=w,joint='curve')
    p=124 # pita utama: bunga berselang belah ketupat
    for k in range(1+W//p):
        x=114+p*(k+.5)
        for (u,v) in ((x,114),(114,x)):
            if (u,v)==(114,x) and x>H: continue
            bunga(u,v,44,kr if k%2 else em,bi,8); s=1 if k%2 else -1
        for hor in (0,1):
            if hor and x>H: continue
            t=np.linspace(-1,1,24); L=[(x+p/2+(q*p*.34),114+np.sin(q*np.pi)*34) for q in t]; sulur(L if not hor else [(b,a) for a,b in L],7,hj); 
            for e in (0,-1): q=L[e]; q=q if not hor else q[::-1]; d.ellipse([q[0]-10,q[1]-10,q[0]+10,q[1]+10],fill=em)
    d.rectangle([52,52,176,176],fill=bi); bunga(114,114,52,em,mr,10)
    for k in range(80): # pita kecil bertitik
        x=213+k*34
        for (u,v) in ((x,213),(213,x)): d.polygon([(u,v-11),(u+11,v),(u,v+11),(u-11,v)],fill=kr if k%2 else em)
    r=R(9); th=np.linspace(0,np.pi/2,200) # sudut dalam & medali tengah
    def lengkung(cx,cy,rx,ry,n,am,f,sx,sy): P=[(cx,cy)]+[(cx+sx*rx*np.cos(t)*(1+am*np.cos(n*t)),cy+sy*ry*np.sin(t)*(1+am*np.cos(n*t))) for t in th]; d.polygon(P,fill=f)
    for k,f in ((1,kr),(.965,bi),(.80,em),(.775,mr),(.5,kr),(.475,hj)): lengkung(256,256,520*k,400*k,12,.05,f,1,1)
    for k,f in ((1,kr),(.97,bi),(.86,em),(.84,kr),(.80,mr),(.56,em),(.53,bi),(.30,kr),(.26,mr)): lengkung(W,H,640*k,470*k,16,.045,f,-1,-1)
    for t in np.linspace(.12,np.pi/2-.12,5): bunga(W-430*np.cos(t),H-318*np.sin(t),46,kr,bi,8); bunga(256+340*np.cos(t),256+262*np.sin(t),34,em,mr,8)
    for t in np.linspace(.2,np.pi/2-.2,3): bunga(W-265*np.cos(t),H-196*np.sin(t),34,em,mr,7)
    for i in range(3): # medan: ranting berbunga
        x0,y0=(860+i*0,360+i*150) if i<2 else (560,790); 
    for (x,y) in ((930,350),(1160,420),(1400,360),(760,500),(420,760),(330,960),(560,900),(620,690)):
        a=r.random()*6; t=np.linspace(0,1,30); 
        for sg in (1,-1): sulur([(x+sg*70*q*np.cos(a+q*1.5),y+sg*70*q*np.sin(a+q*1.5)) for q in t],6,hj); e=(x+sg*70*np.cos(a+1.5),y+sg*70*np.sin(a+1.5)); bunga(*e,17,em,mr,6)
        bunga(x,y,30,kr,bi,8)
    a=np.asarray(im.resize((512,380),Image.LANCZOS)).astype(float)/255; a=simpul(a); out=np.zeros((S,S,3)); out[:380]=a
    im=Image.new('RGB',(2048,512),'#7a2a1e'); d=ImageDraw.Draw(im)
    for y,h,f in ((0,28,em),(28,12,bi),(472,12,bi),(484,28,em)): d.rectangle([0,y,2048,y+h],fill=f)
    for k in range(9):
        x=k*256
        for s2,f in ((1,em),(.86,'#7a2a1e'),(.7,kr),(.55,bi),(.3,em)): d.polygon([(x,256-190*s2),(x+118*s2,256),(x,256+190*s2),(x-118*s2,256)],fill=f)
        for sg in (-1,1): bunga(x+128,256+sg*110,46,kr,bi,8); 
        bunga(x+128,256,30,em,mr,6)
    b=np.asarray(im.resize((512,128),Image.LANCZOS)).astype(float)/255; out[384:512]=simpul(b); out[380:384]=out[379:380]; a=out*(1+.035*oktaf(12,5,4))[...,None]; simpan('karpet',a,88)
def karpet2(): # karpet bulat dibuka jadi lajur: x = seperdelapan putaran, y = jari-jari (bawah tengah); dan tikar pandan
    H,W=1024,1024; bi,kr,ku,tr='#28596a','#ece2cc','#d8a744','#b4573a'; im=Image.new('RGB',(W,H),kr); d=ImageDraw.Draw(im); Y=lambda r:H-r*H
    for a,b,f in ((0,.10,tr),(.10,.13,kr),(.13,.36,bi),(.36,.385,ku),(.385,.62,kr),(.62,.645,ku),(.645,.90,bi),(.90,.925,kr),(.925,1,tr)): d.rectangle([0,Y(b),W,Y(a)],fill=f)
    n=2
    for i in range(n+1):
        x=W*i/n
        for (r0,r1,w,f) in ((.15,.345,.20,kr),(.19,.31,.12,ku),(.40,.605,.21,bi),(.45,.56,.12,ku),(.665,.88,.21,kr),(.72,.83,.12,tr)): m=(r0+r1)/2; xo=x+(W/n/2 if .39<r0<.6 else 0); d.polygon([(xo,Y(r1)),(xo+w*W,Y(m)),(xo,Y(r0)),(xo-w*W,Y(m))],fill=f)
    a=np.asarray(im.resize((256,512),Image.LANCZOS)).astype(float)/255; out=np.zeros((S,S,3)); y,x=np.mgrid[0:512,0:256]; kep=.86+.14*np.abs(np.sin(y*np.pi/5.2))**.6*(1-.12*np.cos(x*np.pi/2.5+(y//5)*2)); out[:,:256]=a*kep[...,None]*(1+.03*R(1).standard_normal((512,256,1)))
    r=R(14); w=16; y,x=np.mgrid[0:512,0:256]; iu,iv=x//8,y//8; at=((iu+iv)//2)%2==0; fu,fv=(x%8)/7*2-1,(y%8)/7*2-1; h=np.where(at,np.sqrt(np.clip(1-fu**2*.8,0,1)),np.sqrt(np.clip(1-fv**2*.8,0,1))); C=warna('#a88a50','#d0b374','#e6cf98'); cu,cv=r.random(64),r.random(64); t=np.where(at,cu[iu%64],cv[iv%64]); base=lereng(np.clip(.25*t+.75*h*(.75+.25*t),0,1),C); wr=warna('#8a2f3a','#2f6a4a'); mk=np.zeros((512,256),int); 
    pola=((iu%8)-4)**2+(((iv)%8)-4)**2; mk[(np.abs((iu%8)-3.5)+np.abs((iv%8)-3.5)<2.6)]=1; mk[(np.abs((iu%8)-3.5)+np.abs((iv%8)-3.5)<1.1)]=2; 
    c2=np.where((mk==1)[...,None],wr[0],np.where((mk==2)[...,None],wr[1],0)); berwarna=(mk>0)&(iv<32); tik=np.where(berwarna[...,None],c2*(.55+.6*h[...,None]),base); out[:,256:]=tik; simpan('karpet2',out,86)
def benda1(): # punggung buku, muka jam, kalender, papan ketik
    im=Image.new('RGB',(2048,2048),'#888'); d=ImageDraw.Draw(im); r=R(5); W=['#7a241c','#1f3a5c','#c9a24a','#2f5a3c','#e2d8c2','#4a2a4e','#1f6a6a','#b85a2a','#22262b','#8a8f94','#d8cfa8','#5c1f2c']; x=0; J=['Gunung Rinjani','Tanah Air','Resep Ibu','Peta Jalan','Rantai & Gir','Laut Selatan','Hujan Pagi','Kota Lama','Sepeda Tua','Kebun Teh','Pasar Malam','Jejak Roda','Kopi Pagi','Bahasa Daun','Pulau Kecil','Ilmu Alam','Lagu Desa','Sejarah Nusantara','Matematika 7','Atlas Dunia','Cerita Rakyat','Senja','Kamus','Roda Dunia']; F=['Lora-Bold','Oswald','PlayfairDisplay','Barlow-Bold','Merriweather','BebasNeue']
    for i in range(24): # 24 punggung buku, masing-masing 2048/24 x 640
        w=2048/24; x0,x1=int(i*w),int((i+1)*w); c=W[(i*5+i//7)%12]; d.rectangle([x0,0,x1,640],fill=c); L=sum(int(c[k:k+2],16) for k in (1,3,5)); ink='#f2e6c8' if L<380 else '#2a2018'
        for y in ((36,44,590,598) if i%3 else (60,66,72,560)): d.rectangle([x0,y,x1,y+4],fill=ink if i%2 else '#c9a24a')
        t=Image.new('L',(470,int(w)),0); f=fon(F[i%6],46 if i%4 else 38); td=ImageDraw.Draw(t); td.text((235,w/2),J[i],font=f,fill=255,anchor='mm'); t=t.rotate(90,expand=True); im.paste(Image.new('RGB',t.size,ink),(x0,86),t)
    a=np.asarray(im).astype(float); xs=(np.arange(2048)%(2048/24))/(2048/24)*2-1; a[:640]*=(.62+.38*np.sqrt(np.clip(1-xs**2*.92,0,1)))[None,:,None]; im=Image.fromarray(a.astype(np.uint8)); d=ImageDraw.Draw(im)
    # jam dinding 640x640 di (0,672)
    ox,oy=0,672; d.rectangle([ox,oy,ox+640,oy+640],fill='#f3efe4'); c=(ox+320,oy+320)
    for i in range(60):
        t=i*np.pi/30; a0=300 if i%5 else 284; d.line([c[0]+np.sin(t)*a0,c[1]-np.cos(t)*a0,c[0]+np.sin(t)*308,c[1]-np.cos(t)*308],fill='#23262a',width=5 if i%5 else 12)
    f=fon('Barlow-SemiBold',74)
    for i in range(1,13): t=i*np.pi/6; d.text((c[0]+np.sin(t)*232,c[1]-np.cos(t)*232),str(i),font=f,fill='#23262a',anchor='mm')
    d.text((c[0],c[1]+96),'SINAR',font=fon('Barlow-SemiBold',34),fill='#8a2a20',anchor='mm')
    # kalender 480x672 di (672,672)
    ox,oy=672,672; d.rectangle([ox,oy,ox+480,oy+672],fill='#fbf9f2'); lk=Image.new('RGB',(480,300)); ld=ImageDraw.Draw(lk)
    for y in range(300): t=y/300; ld.line([0,y,480,y],fill=tuple(int(a*(1-t)+b*t) for a,b in zip((86,148,196),(250,214,160))))
    for k,(h,co) in enumerate(((120,(120,140,160)),(170,(84,116,110)),(225,(52,92,62)))): P=[(x,h+int(46*np.sin(x/70+k*2)+18*np.sin(x/23+k))) for x in range(0,481,6)]; ld.polygon(P+[(480,300),(0,300)],fill=co)
    im.paste(lk,(ox,oy)); d.text((ox+24,oy+308),'DESEMBER',font=fon('Barlow-Bold',58),fill='#a02a20'); f=fon('Barlow-Medium',38)
    for i,h in enumerate('M S S R K J S'.split()): d.text((ox+48+i*64,oy+400),h,font=f,fill='#a02a20' if i==0 else '#444',anchor='mm')
    for q in range(1,32): k=q+1; d.text((ox+48+(k%7)*64,oy+446+(k//7)*42),str(q),font=f,fill='#a02a20' if k%7==0 else '#2a2c30',anchor='mm')
    # papan ketik 896x300 di (1152,672)
    ox,oy=1152,672; d.rectangle([ox,oy,2048,oy+300],fill='#c9ccce'); 
    for b,(n,w0) in enumerate(((15,1),(14,1.35),(13,1.7),(12,2.1),(8,1))):
        x=ox+14; W0=896-28; 
        if b<4: ws=[1]*(n-1)+[w0] if b==0 else [w0]+[1]*(n-2)+[w0*.9]
        else: ws=[1.2,1.2,1.2,5.6,1.2,1.2,1.2,1.2]
        s=W0/sum(ws)
        for q in ws: d.rounded_rectangle([x+3,oy+12+b*56,x+q*s-3,oy+12+b*56+50],7,fill='#f5f5f3',outline='#a9adb0',width=2); d.rectangle([x+q*s*.36,oy+30+b*56,x+q*s*.52,oy+36+b*56],fill='#8a8e92'); x+=q*s
    # sampul majalah, catatan, stiker
    ox,oy=1152,988; d.rectangle([ox,oy,ox+280,oy+356],fill='#d8432a'); d.text((ox+140,oy+44),'GOWES',font=fon('Anton',84),fill='#fff',anchor='mm'); d.ellipse([ox+34,oy+150,ox+134,oy+250],outline='#fff',width=9); d.ellipse([ox+150,oy+150,ox+250,oy+250],outline='#fff',width=9); d.line([ox+84,oy+200,ox+118,oy+136,ox+184,oy+136,ox+200,oy+200],fill='#f6c21a',width=10); d.line([ox+118,oy+136,ox+146,oy+200,ox+184,oy+136],fill='#f6c21a',width=10); d.text((ox+140,oy+310),'Edisi tanjakan',font=fon('Barlow-SemiBold',34),fill='#fff',anchor='mm')
    ox=1456; d.rectangle([ox,oy,ox+260,oy+300],fill='#f7e98a'); f=fon('Caveat',62)
    for i,t in enumerate(('beli beras','gas 3 kg','pompa ban','telepon Ibu')): d.text((ox+22,oy+16+i*66),t,font=f,fill='#2f3f7a')
    ox=1740; d.rectangle([ox,oy,ox+290,oy+300],fill='#fbf9f2'); d.rectangle([ox+14,oy+14,ox+276,oy+236],fill='#8fc0dc'); d.polygon([(ox+14,oy+236),(ox+100,oy+110),(ox+160,oy+180),(ox+210,oy+130),(ox+276,oy+236)],fill='#4a7a5a'); d.ellipse([ox+206,oy+36,ox+250,oy+80],fill='#fff3b0')
    # ukiran panel 2048x640 di (0,1392)
    N=(656,2048); y,x=np.mgrid[0:N[0],0:N[1]]; X=np.abs(x-1024)/328; Yv=(328-y)/328; h=np.zeros(N)
    def spiral(cx,cy,r0,put,w,sg,a0): # punggung sulur berpilin
        nonlocal h; dx,dy=(X-cx),(Yv-cy); rr=np.hypot(dx,dy)+1e-6; an=np.arctan2(dy*sg,dx)+a0
        for k in range(-1,int(put)+2): rk=r0*np.exp(-.30*(an+2*np.pi*k)); m=(an+2*np.pi*k>0)&(an+2*np.pi*k<2*np.pi*put); wk=w*rk/r0+.012; h=np.maximum(h,np.where(m,np.sqrt(np.clip(1-((rr-rk)/wk)**2,0,1))*(.45+.55*rk/r0),0))
    def kelopak(cx,cy,a,L,w): nonlocal h; dx,dy=X-cx,Yv-cy; u=(dx*np.cos(a)+dy*np.sin(a))/L; v=(-dx*np.sin(a)+dy*np.cos(a)); ww=w*np.sin(np.pi*np.clip(u,0,1))**.7*(1-.35*u)+1e-6; q=np.where((u>0)&(u<1),np.sqrt(np.clip(1-(v/ww)**2,0,1)),0); h=np.maximum(h,q*(.75-.25*np.exp(-(v/(ww*.16))**2)))
    for cx,cy,r0,sg,a0 in ((.72,.12,.52,1,.4),(1.62,-.12,.52,-1,2.2),(2.5,.10,.48,1,.8)): spiral(cx,cy,r0,1.7,.085,sg,a0); [kelopak(cx+np.cos(t)*r0*.86,cy+np.sin(t)*r0*.86*1,t+.7*sg,.34,.10) for t in np.linspace(.3,5.4,7)]
    for t in np.linspace(0,2*np.pi,9)[:-1]: kelopak(0,0,t,.44,.13)
    for t in np.linspace(0,2*np.pi,9)[:-1]+.39: kelopak(0,0,t,.26,.09)
    h=np.maximum(h,np.clip(1-np.hypot(X,Yv)/.11,0,1)**.5); e=np.minimum(np.minimum(x,2047-x),np.minimum(y,655-y)); h=np.maximum(h,np.sqrt(np.clip(1-((e-14)/14)**2,0,1))*.9); h=gf(h,2.5); gy,gx=np.gradient(h*42); n=1/np.sqrt(gx**2+gy**2+1); li=np.clip(( -gx*.35+gy*-.55*-1*-1+1.0*1)*n,0,1.5) if 0 else np.clip((gx*-.30+gy*.55+1)*n,0,1.6); od=np.clip(1-(gf(h,14)-h)*1.5,.35,1); t=serat(80,5,1.1,656,2048) if 0 else np.tile(np.asarray(Image.fromarray((serat(80)*255).astype(np.uint8)).rotate(90)).astype(float)/255,(2,4))[:656,:2048]
    w=lereng(np.clip(.30+.45*t,0,1),warna('#7d5330','#a8754a','#c99a68','#dcb486'),[0,.35,.7,1])*(li*od*(.55+.45*h))[...,None]; a=np.asarray(im).astype(float)/255; a[1392:2048]=w; simpan('benda1',Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).resize((S,S),Image.LANCZOS),90)
def benda2(): # layar komputer, piringan radio, kompor, label
    im=Image.new('RGB',(2048,2048),'#2a2c30'); d=ImageDraw.Draw(im) # layar 2048x1152 di (0,0)
    g=np.zeros((1152,2048,3)); y,x=np.mgrid[0:1152,0:2048]; t=y/1152; sky=np.array([.98,.72,.45])*t[...,None]+np.array([.22,.42,.66])*(1-t[...,None]); g[:]=sky
    for k,(h,c) in enumerate(((560,(.42,.42,.55)),(700,(.26,.34,.42)),(860,(.12,.22,.24)))): m=y>h+90*np.sin(x/310+k*1.7)+34*np.sin(x/97+k); g[m]=np.array(c)
    im.paste(Image.fromarray((g*255).astype(np.uint8)),(0,0)); d=ImageDraw.Draw(im); d.rectangle([0,1084,2048,1152],fill='#15181c')
    for i in range(7): d.rounded_rectangle([700+i*92,1096,756+i*92,1140],10,fill=['#4a8ad8','#e8b93a','#3aa864','#d8493a','#8a6ad8','#d8d8d8','#2ab0b0'][i])
    d.rounded_rectangle([260,150,1330,900],16,fill='#f7f7f5'); d.rounded_rectangle([260,150,1330,214],16,fill='#dfe2e4'); d.text((300,182),'Peta rute mingguan',font=fon('Barlow-Medium',40),fill='#333',anchor='lm'); d.rectangle([296,246,1294,700],fill='#cfe0c4'); r=R(3)
    for i in range(14): d.line([296+i*76,246,260+i*84,700],fill='#fff',width=7); 
    for i in range(6): d.line([296,290+i*78,1294,262+i*88],fill='#fff',width=7)
    q=np.linspace(0,1,60); d.line([(360+860*u,620-260*u+90*np.sin(u*9)) for u in q],fill='#e0402c',width=14,joint='curve'); 
    for i in range(3): d.rounded_rectangle([296+i*336,728,610+i*336,868],12,fill='#eceeec'); d.text((320+i*336,770),('Jarak','Elevasi','Waktu')[i],font=fon('Barlow-Medium',36),fill='#777',anchor='lm'); d.text((320+i*336,824),('42,6 km','615 m','1:54')[i],font=fon('Barlow-Bold',58),fill='#1d5a44',anchor='lm')
    d.rounded_rectangle([1410,260,1890,760],16,fill='#20252b'); 
    for i in range(9): h=60+int(250*r.random()); d.rounded_rectangle([1440+i*50,700-h,1474+i*50,700],6,fill='#f6c21a' if i==6 else '#4ab890')
    # muka radio 1000x260 di (0,1180)
    ox,oy=0,1180; d.rectangle([ox,oy,ox+1000,oy+260],fill='#f0dca4'); f=fon('Barlow-SemiBold',52)
    for i,t in enumerate((88,92,96,100,104,108)): d.text((90+i*164,oy+62),str(t),font=f,fill='#3a2a18',anchor='mm')
    for i in range(51): d.line([90+i*16.4,oy+106,90+i*16.4,oy+(150 if i%5==0 else 130)],fill='#3a2a18',width=5)
    for i,t in enumerate((54,60,70,90,120,160)): d.text((90+i*164,oy+206),str(t),font=fon('Barlow-Medium',44),fill='#8a3a20',anchor='mm')
    d.rectangle([560,oy+10,570,oy+250],fill='#d8301c')
    # granit 1000x560 di (1024,1180)
    n=oktaf(33,24,4)[:560,:].repeat(2,1)[:,:1000] if 0 else np.random.default_rng(8).standard_normal((560,1000)); n=gf(n,1.6); n/=n.std(); n2=gf(np.random.default_rng(9).standard_normal((560,1000)),5); n2/=n2.std(); a=np.stack([.30+.05*n2]*3,-1); a[n>1.35]=(.72,.70,.68); a[n<-1.5]=(.10,.10,.11); a[(n2>1.6)&(n>0)]=(.55,.44,.36); im.paste(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)),(1024,1180))
    # speaker anyam 480x480 di (0,1470), kipas angin/kisi 480x480 di (512,1470)
    y,x=np.mgrid[0:560,0:480]; z=.62+.22*np.sin(x*np.pi/5)*np.sin(y*np.pi/5)+.10*np.sin((x+y)*np.pi/40); im.paste(Image.fromarray((np.clip(np.stack([z*.92,z*.76,z*.5],-1),0,1)*255).astype(np.uint8)),(0,1470)); hx=((x+(y//16%2)*8)%16-8)**2+((y%16)-8)**2<26; z=np.where(hx,.03,.20); im.paste(Image.fromarray((np.stack([z,z,z*1.05],-1)*255).astype(np.uint8)),(512,1470))
    # label botol & kotak 4 buah di (1024,1760)
    for i,(c,t,u) in enumerate((('#1c1a18','KECAP','#e8b93a'),('#c02a20','SAMBAL','#fff'),('#2f7a4a','TEH','#f4ecc8'),('#e8dcc0','GULA','#8a3a20'))): ox=1024+i*256; d.rectangle([ox,1760,ox+256,2048],fill=c); d.ellipse([ox+48,1800,ox+208,1960],outline=u,width=10); d.text((ox+128,1880),t[:2],font=fon('Anton',84),fill=u,anchor='mm'); d.text((ox+128,2004),t,font=fon('Anton',56),fill=u,anchor='mm')
    simpan('benda2',im.resize((S,S),Image.LANCZOS),90)
def daunrumah(): # kiri: daun monstera (uv daun), kanan atas: lidah mertua, kanan bawah: sirih gading & daun panjang
    out=np.zeros((S,S,3)); N=1024; y,x=np.mgrid[0:N,0:N]/N; u=(x-.5)*2; v=1-y; r=R(1); n=oktaf(3,6,4,.55)[:512,:512]; n=np.kron(n,np.ones((2,2)))
    side=np.abs(u); f=(v*1.0-side*.62)*7.5; q=f-np.round(f); tl=np.exp(-(q/.075)**2)*np.clip(side*8,0,1); md=np.exp(-(u/.022)**2); t=.42+.10*n+.10*np.sin(np.clip(np.abs(q)*2,0,1)*np.pi/2)-.03; c=lereng(np.clip(t,0,1),warna('#0f3a1c','#1f5f2c','#3a8240','#62a052')); c=c*(1-(tl*.45)[...,None])+np.array([.62,.76,.42])*(tl*.45)[...,None]; c=c*(1-(md*.75)[...,None])+np.array([.68,.80,.46])*(md*.75)[...,None]; out[:512,:256]=np.asarray(Image.fromarray((c*255).astype(np.uint8)).resize((256,512),Image.LANCZOS))/255.
    H,W=1024,256; y,x=np.mgrid[0:H,0:W]; s=np.abs(x/W-.5)*2; b=gf(R(7).standard_normal((H,W)),(5,34)); b/=b.std(); b2=gf(R(8).standard_normal((H,W)),(16,60)); b2/=b2.std(); t=np.clip(.45+.22*b+.16*b2,0,1); c=lereng(t,warna('#1c3a26','#2f5c3a','#5f8a5c','#94b088')); tp=np.clip((s-.76)/.07,0,1)[...,None]; c=c*(1-tp)+np.array([.86,.80,.42])*tp; out[:,256:384]=np.asarray(Image.fromarray((c*255).astype(np.uint8)).resize((128,512),Image.LANCZOS))/255.
    N=512; y,x=np.mgrid[0:N,0:N]/N; u=(x-.5)*2; v=1-y; side=np.abs(u); f=(v-side*.5)*6; q=f-np.round(f); tl=np.exp(-(q/.09)**2)*np.clip(side*6,0,1)*.35; md=np.exp(-(u/.03)**2)*.6; w=oktaf(50,5,4); c=lereng(np.clip(.55+.14*w,0,1),warna('#1f5a2a','#3a8038','#6aa648','#a8c860')); bl=np.clip((oktaf(60,3,4)-.9)*2,0,1)[...,None]; c=c*(1-bl)+np.array([.90,.88,.58])*bl; k=(tl+md)[...,None]; c=c*(1-k)+np.array([.72,.82,.5])*k; out[:256,384:]=np.asarray(Image.fromarray((c*255).astype(np.uint8)).resize((128,256),Image.LANCZOS))/255.
    t=np.clip(.5+.12*oktaf(70,8,3),0,1); s=np.abs(xx-.5)*2; g=.92+.08*np.cos(xx*2*np.pi*14); c=lereng(t,warna('#1f4a24','#2f6a30','#4a8a40'))*g[...,None]; m=np.exp(-(s/.05)**2)[...,None]*.5; c=c*(1-m)+np.array([.62,.75,.42])*m; out[256:,384:]=np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).resize((128,256),Image.LANCZOS))/255.; simpan('daunrumah',out,88)
D=dict(jati=jati,parket=parket,tegel=tegel,rajut=rajut,sprei=sprei,rotan=rotan,batik=batik,karpet=karpet,karpet2=karpet2,benda1=benda1,benda2=benda2,daunrumah=daunrumah)
if __name__=='__main__':
    for n in sys.argv[1:] or D: D[n]()
