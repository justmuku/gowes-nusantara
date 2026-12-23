# Tekstur gedung Kopdes: panel batu abu-abu bertulisan + papan kecil (papan9) dan lembaran atap spandek bersih (spandek).
# python3 tools/kopdes.py -> public/tex (512) dan public/hd/tex (1024, mutu Ultra). Lambangnya rumah sederhana buatan sendiri, bukan logo resmi.
import numpy as np, cv2, glob, os
from PIL import Image, ImageDraw, ImageFont
AK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
F=lambda n,s: ImageFont.truetype(glob.glob('/usr/share/fonts/**/'+n,recursive=True)[0],s)
MR,PT,HT=(214,34,30),(250,249,245),(26,27,30)
def ulang(r,N,s): # derau yang menyambung di keempat tepi
    f=np.fft.rfft2(r.normal(0,1,(N,N))); k=np.hypot(np.fft.fftfreq(N)[:,None],np.fft.rfftfreq(N)[None])*N; x=np.fft.irfft2(f*np.exp(-(k*s/N)**2*18),(N,N)); return x/x.std()
def papan(N):
    U=N/512; r=np.random.default_rng(909); W=int(392*U); im=np.zeros((N,N,3),np.float32)
    # susunan bata batu tipis: tiap keping tinggi & terangnya berbeda, celah gelap, sisi atas sedikit terang
    h=np.zeros((N,W)); g=np.zeros((N,W)); y=0
    while y<N:
        t=int(r.integers(9,15)*U); x=-int(r.integers(0,40)*U)
        while x<W:
            l=int(r.integers(26,70)*U); a,b=max(0,x),min(W,x+l); v=r.normal(0,1); g[y:y+t,a:b]=v; h[y:y+t,a:b]=1; c=max(1,int(1.1*U)); h[y:y+c,a:b]=0; h[y:y+t,a:min(b,a+c)]=0; x+=l
        y+=t
    n=ulang(r,N,2)[:,:W]; n2=ulang(r,N,18)[:,:W]; at=np.roll(h,int(1.6*U),0)<.5; b=128+g*7+n*4.5+n2*4; b=np.where(h<.5,b*.62,b); b=np.where(at&(h>.5),b*1.10,b); im[:,:W]=b[...,None]*np.array([.985,1.0,1.03])
    S=3; pl=Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((N*S,N*S),Image.LANCZOS); hal=Image.new('L',pl.size,0); q=U*S
    def tulis(d,xy,t,f,w): d.text((xy[0]*q,xy[1]*q),t,font=f,fill=w,anchor='mm')
    fb=lambda s:F('Poppins-Bold.ttf',int(s*q)); 
    dh=ImageDraw.Draw(hal); tulis(dh,(196,316),'MERAH PUTIH',fb(44),255); hal=hal.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(7*q)); a=np.asarray(pl).astype(np.float32)+np.asarray(hal)[...,None].astype(np.float32)*np.array([.62,.50,.46]); pl=Image.fromarray(np.clip(a,0,255).astype(np.uint8)); d=ImageDraw.Draw(pl)
    # rumah: atap pelana, dua dinding, pintu
    P=lambda L:[(x*q,y*q) for x,y in L]; d.line(P([(134,206),(196,150),(258,206)]),fill=MR,width=int(13*q),joint='curve'); d.line(P([(148,204),(148,252),(244,252),(244,204)]),fill=MR,width=int(9*q),joint='curve'); d.rectangle(P([(222,152),(236,176)]),fill=MR); tulis(d,(196,226),'KOPDES',fb(19),MR)
    tulis(d,(196,279),'KOPERASI',fb(24),HT); f=fb(44); w1=d.textlength('MERAH ',font=f); w2=d.textlength('PUTIH',font=f); x0=196*q-(w1+w2)/2
    for o,c in ((1.6,(70,20,18)),(0,None)): d.text((x0+o*q,(316+o)*q),'MERAH ',font=f,fill=c or MR,anchor='lm'); d.text((x0+w1+o*q,(316+o)*q),'PUTIH',font=f,fill=c or PT,anchor='lm')
    d.rectangle(P([(393,0),(512,512)]),fill=(236,235,230))
    for i,(t,bg,fg) in enumerate([('SEMBAKO',MR,PT),('APOTEK DESA',(20,120,80),PT),('KLINIK DESA',PT,(20,120,80)),('GUDANG',(52,56,62),PT),('SIMPAN PINJAM',(24,70,140),PT),('PUPUK SUBSIDI',(40,120,54),PT),('HARGA ANGGOTA',(250,200,30),HT),('BUKA 07-21',PT,MR)]):
        y=i*64; d.rectangle(P([(396,y+2),(511,y+60)]),fill=bg); d.rectangle(P([(399,y+5),(508,y+57)]),outline=fg,width=int(1.6*q)); L=t.split(' '); s=30
        while max(d.textlength(k,font=fb(s)) for k in L)>98*q or len(L)*s>42: s-=1
        for j,k in enumerate(L): tulis(d,(453.5,y+31+(j-(len(L)-1)/2)*s*1.02),k,fb(s),fg)
    return np.asarray(pl.resize((N,N),Image.LANCZOS)).astype(np.float32)
def spandek(N): # 1 m per ulangan, lima gelombang trapesium; hampir putih supaya warnanya datang dari cat
    r=np.random.default_rng(77); x=(np.arange(N)+.5)/N*5%1; s=np.zeros(N); t=lambda a,b:np.clip((x-a)/(b-a),0,1); z=t(.30,.38)-t(.56,.64); dz=np.gradient(z); L=.90+.055*z+np.clip(dz/np.abs(dz).max(),-1,1)*-.17; L*=1-.10*np.exp(-((x-.285)/.03)**2)-.10*np.exp(-((x-.655)/.03)**2)
    a=np.repeat(L[None],N,0); a=a*(1-.018*np.abs(ulang(r,N,30)))+.006*ulang(r,N,1.2); g=np.cumsum(ulang(r,N,6),0); g=(g-g.min(0))/(np.ptp(g,0)+1e-6); a*=1-.035*g*np.clip(ulang(r,N,9),0,1.5); return np.clip(a*255,0,255)[...,None].repeat(3,2)
if __name__=='__main__':
    for N,d in ((512,'tex'),(1024,'hd/tex')):
        for n,f in (('papan9',papan),('spandek',spandek)): Image.fromarray(np.clip(f(N),0,255).astype(np.uint8)).save(f'{AK}/{d}/{n}.webp',quality=86,method=6)
    a=Image.open(AK+'/hd/tex/papan9.webp'); b=Image.open(AK+'/hd/tex/spandek.webp'); c=Image.new('RGB',(2048,1024)); c.paste(a,(0,0)); c.paste(b,(1024,0)); c.save('/tmp/g.png')
