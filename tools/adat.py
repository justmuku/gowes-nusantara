# Tekstur Rumah Adat Banjar di Kandangan: atap sirap ulin (sirap), dinding papan tegak bercat jingga yang mulai mengelupas (papanadat), dan empat jalur ukiran (ukirkd).
# Jalankan: python3 tools/adat.py   -> public/tex dan public/hd/tex
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G
from palidangan import simpan, warna, campur, halus
R=np.random.default_rng(23)
def bising(K,s,p=1,sx=None): n=G(R.standard_normal((K,K)),(s*K/512,(s if sx is None else sx)*K/512),mode='wrap'); return n/n.std()*p
# sirap: 10 x 7 keping per ubin, berselang-seling, ujung bawahnya tidak sama panjang dan menaungi baris di bawahnya
def sirap(K):
    nx,ny=10,7; u=(np.arange(K)+.5)/K; U,V=np.meshgrid(u*nx,u*ny); geser=R.random(ny)*.9; L=[]; dasar=np.zeros((K,K,3)); r0=np.floor(V).astype(int)%ny; turun=R.random((ny,nx))*.2
    im=np.zeros((K,K,3)); sel=np.full((K,K),-1); dv=np.zeros((K,K)); fx=np.zeros((K,K)); kol=np.zeros((K,K),int)
    for d in (1,0): # baris di atas menutupi baris di bawahnya sejauh ujungnya menjulur
        r=(r0-d)%ny; X=(U+geser[r])%nx; c=np.floor(X).astype(int)%nx; f=X-np.floor(X); v=V-np.floor(V)+d; m=v<1+turun[r,c]
        if d==0: m=sel<0
        im[m]=1; sel[m]=(r*nx+c)[m]; dv[m]=(v/(1+turun[r,c]))[m]; fx[m]=f[m]; kol[m]=c[m]
    a=warna('#62564c'); b=warna('#857769'); c=warna('#463c35'); t=R.random(nx*ny); q=R.random(nx*ny); o=campur(np.zeros((K,K,3))+a,b,t[sel]); o=campur(o,c,(q[sel]>.8)*.55)
    o*=(1+.11*bising(K,10,1,.7)+.04*bising(K,1))[...,None]; o=campur(o,warna('#a39a8c'),halus(.9,2.2,bising(K,26))*.28); o=campur(o,warna('#4d5340'),halus(1.1,2.4,bising(K,20))*.35)
    tepi=np.minimum(fx,1-fx); o*=(.42+.58*halus(.0,.085,tepi))[...,None]; o*=(.5+.5*halus(0,.24,dv))[...,None]; o*=(1-.35*halus(.955,1,dv))[...,None]; return o
# papan tegak: 12 bilah per ubin; cat jingga luntur ke putih kelabu di beberapa tempat, terutama di bagian atas bilah yang kena panas
def papan(K):
    n=12; u=(np.arange(K)+.5)/K; U,V=np.meshgrid(u*n,u); c=np.floor(U).astype(int); f=U-c; t=R.random(n); o=campur(np.zeros((K,K,3))+warna('#a66c52'),warna('#b27e67'),t[c]); o*=(1+.035*bising(K,40)+.03*bising(K,26,1,1)+.02*bising(K,1))[...,None]
    l=bising(K,34,1,5)+.5*bising(K,9,1,2.2)+(R.random(n)*1.1)[c]; kupas=halus(2.0,2.5,l); o=campur(o,warna('#aaa39c')*(1+.06*bising(K,14,1,.8))[...,None],kupas*.72); o=campur(o,warna('#cf9a7c'),halus(1.2,1.9,l)*(1-kupas)*.45)
    e=np.minimum(f,1-f)/n*K; o*=(.45+.55*halus(.2*K/512,2.1*K/512,e))[...,None]; return o
# empat jalur ukiran, masing-masing seperempat tinggi: 0 papilis tosca berbunga, 1 papilis kuning bersulur tosca, 2 lis atap kuning, 3 palang atas pagar
def ukir(K):
    S=4; W=K*S; H=W//4; im=Image.new('RGB',(W,W)); D=ImageDraw.Draw(im); TS='#2b8f7a'; TG='#1d6a5b'; KN='#d9a62c'; KT='#8f6714'; MR='#a8483a'; SL='#d98a6a'
    def sulur(y0,h,warna_,tebal,n,fase,amp,daun=None):
        for k in range(-1,n+1):
            x=(k+.5)*W/n; s=1 if k%2==0 else -1; cy=y0+h/2; P=[(x-W/n/2+W/n*t,cy+math.sin(math.pi*t)*amp*h*s*fase) for t in np.linspace(0,1,26)]; D.line(P,fill=warna_,width=int(tebal*h),joint='curve')
            for q,r in ((.28,1),(.72,1)): # ikal kecil di dalam lengkung
                px,py=x-W/n/2+W/n*q,cy+math.sin(math.pi*q)*amp*h*s*fase*.15; rr=h*.11; D.arc((px-rr,py-rr,px+rr,py+rr),0,300,fill=daun or warna_,width=int(tebal*h*.75))
    def isi(y,c,w): D.rectangle((0,y,W,y+w),fill=c)
    def bunga(x,y,r,c,pusat):
        for k in range(4): a=k*math.pi/2; D.ellipse((x+math.cos(a)*r*.62-r*.5,y+math.sin(a)*r*.62-r*.5,x+math.cos(a)*r*.62+r*.5,y+math.sin(a)*r*.62+r*.5),fill=c)
        D.ellipse((x-r*.3,y-r*.3,x+r*.3,y+r*.3),fill=pusat)
    # 0: tosca, sulur gelap, bunga merah bata, tepi kuning
    isi(0,TG,H); isi(int(H*.14),TS,int(H*.72)); sulur(0,H,TG,.06,8,1,.3,TG); [bunga((k+.5)*W/8,H*(.5+(.17 if k%2 else -.17)*-1),H*.125,MR,KN) for k in range(8)]; isi(0,KN,int(H*.13)); isi(int(H*.87),KN,int(H*.13)); isi(int(H*.12),KT,int(H*.02)); isi(int(H*.86),KT,int(H*.02))
    # 1: kuning, dua sulur tosca berjalin, belah ketupat merah muda di tiap mata
    y=H; isi(y,KN,H); isi(y+int(H*.2),'#8a7a3a',int(H*.6)); [D.polygon([((k+.5)*W/6-H*.3,y+H*.5),((k+.5)*W/6,y+H*.3),((k+.5)*W/6+H*.3,y+H*.5),((k+.5)*W/6,y+H*.7)],fill=SL) for k in range(6)]
    for s in (1,-1): P=[(x,y+H*.5+math.sin(x/W*6*math.pi)*s*H*.25) for x in np.linspace(0,W,360)]; D.line(P,fill=TG,width=int(H*.13),joint='curve'); D.line(P,fill='#4fae98',width=int(H*.075),joint='curve')
    [bunga(k*W/6,y+H*.5,H*.12,'#4fae98',KN) for k in range(7)]; isi(y+int(H*.18),KT,int(H*.025)); isi(y+int(H*.795),KT,int(H*.025))
    # 2: kuning polos berukir timbul
    y=2*H; isi(y,'#cfa03a',H); sulur(y,H,'#a87c22',.07,10,1,.28,'#a87c22'); sulur(y-int(H*.02),H,'#e6bf5c',.035,10,1,.28,'#e6bf5c'); isi(y,'#dcb04a',int(H*.1)); isi(y+int(H*.9),'#dcb04a',int(H*.1)); isi(y+int(H*.1),'#98701c',int(H*.02)); isi(y+int(H*.88),'#98701c',int(H*.02))
    # 3: tosca dengan jalinan kuning bertitik merah
    y=3*H; isi(y,TS,H)
    for s in (1,-1): P=[(x,y+H*.5+math.sin(x/W*10*math.pi)*s*H*.22) for x in np.linspace(0,W,500)]; D.line(P,fill='#e0ae34',width=int(H*.15),joint='curve')
    [D.ellipse(((k+.5)*W/10-H*.1,y+H*.4,(k+.5)*W/10+H*.1,y+H*.6),fill=MR if k%2 else TG) for k in range(10)]; isi(y,MR,int(H*.06)); isi(y+int(H*.94),MR,int(H*.06))
    o=np.asarray(im.resize((K,K),Image.LANCZOS)).astype(float); t=G(o.mean(2),(0.8*K/512,0.8*K/512),mode='wrap'); o*=(1+.0035*(t-np.roll(t,max(1,K//512),0)))[...,None]; l=bising(K,7)+.5*bising(K,2); return campur(o,warna('#8d8676'),halus(1.9,2.6,l)*.5)*(1+.05*bising(K,16)+.03*bising(K,1))[...,None]
if __name__=='__main__':
    for hd in (0,1):
        R=np.random.default_rng(23); K=1024 if hd else 512
        for n,f in (('sirap',sirap),('papanadat',papan),('ukirkd',ukir)): simpan(f(K),n,hd)
