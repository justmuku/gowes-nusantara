# Membuat semua tekstur game (asli, tanpa aset pihak ketiga). Hasil: public/tex/*.webp
import numpy as np, cv2, os, glob
from PIL import Image, ImageDraw, ImageFont
N=512; OUT='public/tex'; os.makedirs(OUT,exist_ok=True)
GF='/usr/share/fonts/truetype/google-fonts/'
def font(p,s):
    for q in ([p] if p.startswith('/') else glob.glob(GF+'**/'+p,recursive=True))+['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        try: return ImageFont.truetype(q,s)
        except Exception: pass
def noise(beta=1.6,seed=0,n=N,ax=1.0,ay=1.0,lo=0):
    r=np.random.default_rng(seed); w=np.fft.fft2(r.standard_normal((n,n)))
    fy=np.fft.fftfreq(n)[:,None]*n*ax; fx=np.fft.fftfreq(n)[None,:]*n*ay
    f=np.sqrt(fx*fx+fy*fy); f[0,0]=1e9; g=1/np.maximum(f,1)**beta; g[f<lo]=0
    x=np.real(np.fft.ifft2(w*g)); x-=x.mean(); return x/x.std()
def lerp(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a,float)*(1-t)+np.array(b,float)*t
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def base(c,n1=.05,n2=.04,s=1):
    v=1+n1*noise(1.7,s)+n2*noise(.5,s+1); return np.array(c,float)[None,None]*v[...,None]
def save(name,a):
    if isinstance(a,Image.Image): im=a.convert('RGB')
    else: im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    im.save(f'{OUT}/{name}.webp',quality=84,method=4)
def pil(a): return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def arr(im): return np.asarray(im.convert('RGB')).astype(float)
Y,X=np.mgrid[0:N,0:N].astype(float)
def grime(a,s,k=.25,top=True):
    st=np.clip(noise(1.3,s,ax=1,ay=.12)*.5+.2,0,1)*(1-Y/N if top else Y/N); return a*(1-k*st)[...,None]

# --- bangunan ---
save('white',np.full((N,N,3),255.)*(1-.02*np.abs(noise(1,3)))[...,None])
save('plaster',grime(base((238,235,227),.025,.018,5),6,.085))
def genteng():
    rows,cols=10,12; h=N/rows; w=N/cols
    r=np.floor(Y/h); u=((X+(r%2)*w/2)%w)/w; v=(Y%h)/h; c=np.floor((X+(r%2)*w/2)/w)%cols
    rnd=np.random.default_rng(1).random((rows,cols)); t=rnd[r.astype(int)%rows,c.astype(int)]
    col=lerp((150,68,42),(196,98,60),t+.12*noise(1.4,9)); sh=.55+.55*np.sin(np.pi*np.clip(u,0,1))**.6
    sh*=.62+.42*sm(0,.25,v)*(1-.35*sm(.85,1,v)); moss=np.clip(noise(1.8,11)-.7,0,1)*.45
    return lerp(col*sh[...,None],(70,72,48),0*X+moss)
save('genteng',genteng())
def wood(c1,c2,planks=6,vert=True,s=20):
    a=noise(1.3,s,ax=1 if vert else .08,ay=.08 if vert else 1); P=X if vert else Y; k=P/(N/planks); i=np.floor(k).astype(int)%planks
    t=np.random.default_rng(s).random(planks)[i]; col=lerp(c1,c2,.5+.28*a+.5*(t-.5)); e=np.minimum(k%1,1-k%1)
    return col*(.45+.55*sm(0,.05,e))[...,None]
save('wood',wood((92,60,36),(150,106,68)))
save('woodold',wood((98,90,78),(150,138,118),8,True,31))
def gedek():
    s=N/16; i=np.floor(X/s)+np.floor(Y/s); u=(X%s)/s; v=(Y%s)/s; hor=(i%2==0)
    t=np.where(hor,.6+.4*np.sin(np.pi*v),.6+.4*np.sin(np.pi*u)); st=np.where(hor,noise(.9,41,ax=.1),noise(.9,42,ay=.1))
    return lerp((150,118,72),(206,176,120),.5+.25*st)*t[...,None]
save('gedek',gedek())
def brick():
    rows=16; cols=8; h=N/rows; w=N/cols; r=np.floor(Y/h); x=X+(r%2)*w/2; u=(x%w); v=Y%h
    e=np.minimum(np.minimum(u,w-u),np.minimum(v,h-v)); t=np.random.default_rng(4).random((rows,cols))[r.astype(int)%rows,(np.floor(x/w)%cols).astype(int)]
    return lerp((168,160,148),lerp((142,66,44),(186,96,66),t+.15*noise(1,8)),sm(2,4.5,e+noise(1,7)*.6))
save('brick',brick())
save('concrete',grime(base((168,165,158),.07,.05,51),52,.3))
def seng():
    k=np.sin(X/N*2*np.pi*20); a=base((158,164,168),.04,.02,61)*(.8+.24*k)[...,None]; r=np.clip(noise(1.6,62,ay=.4)-.35,0,1)
    a=lerp(a,np.array((134,72,38))*(.8+.2*k)[...,None],r*.9); return a*(.7+.3*sm(0,.03,(Y%(N/2))/(N/2)))[...,None]
save('seng',seng())
def ijuk():
    a=noise(1.1,71,ay=.06); return lerp((66,52,38),(142,118,84),.5+.3*a)*(.6+.4*((Y%(N/5))/(N/5)))[...,None]
save('ijuk',ijuk())
def tile():
    g=N/4; e=np.minimum(np.minimum(X%g,g-X%g),np.minimum(Y%g,g-Y%g)); return lerp((120,118,112),base((206,200,188),.04,.02,81),sm(1.5,3,e))
save('ubin',tile())
def paving():
    w=N/8;h=N/16; r=np.floor(Y/h); x=X+(r%2)*w/2; e=np.minimum(np.minimum(x%w,w-x%w),np.minimum(Y%h,h-Y%h))
    t=np.random.default_rng(14).random((16,8))[r.astype(int)%16,(np.floor(x/w)%8).astype(int)]
    return lerp((84,82,76),lerp((136,128,120),(168,152,142),t+.12*noise(1,83)),sm(1,3,e))
save('paving',paving())

# --- jendela, pintu, ruko ---
def windowed(bg,draw,s=0):
    im=pil(bg); d=ImageDraw.Draw(im); draw(d,im); return im
def glassgrad(d,box,c1,c2):
    x0,y0,x1,y1=box
    for y in range(int(y0),int(y1)):
        t=(y-y0)/(y1-y0); d.line((x0,y,x1,y),fill=tuple(int(a+(b-a)*t) for a,b in zip(c1,c2)))
def jendela(d,im):
    d.rectangle((92,96,420,420),fill=(70,44,26)); 
    for i in range(3):
        x=106+i*103; glassgrad(d,(x,150,x+94,404),(52,66,74),(110,124,124)); 
        for k in range(5): d.line((x,150+k*51,x+94,150+k*51),fill=(70,44,26),width=5)
        d.rectangle((x,108,x+94,142),fill=(40,48,52))
        d.polygon([(x+6,404),(x+6,190),(x+30,170),(x+34,404)],fill=(206,196,170))
    d.rectangle((78,418,434,438),fill=(196,190,178)); d.rectangle((78,438,434,446),fill=(120,116,108)); d.rectangle((86,86,426,96),fill=(205,200,188))
save('jendela',windowed(base((255,255,255),.02,.015,90),jendela))
def pintu(d,im):
    d.rectangle((130,40,382,512),fill=(66,40,22)); w=arr(pil(wood((112,68,36),(152,98,56),4,True,95)));
    im.paste(pil(w).crop((0,0,224,452)),(144,56)); d=ImageDraw.Draw(im)
    for x in (156,262):
        for y in (90,300): d.rectangle((x,y,x+94,y+170),outline=(70,40,20),width=5); d.rectangle((x+12,y+12,x+82,y+158),outline=(172,120,74),width=3)
    d.ellipse((338,300,352,314),fill=(210,190,110)); d.rectangle((100,500,412,512),fill=(150,140,130))
save('pintu',windowed(base((255,255,255),.02,.015,91),pintu))
def rolling():
    k=(Y%16)/16; a=base((176,182,186),.03,.02,101)*(.66+.4*np.sin(np.pi*k))[...,None]; a=grime(a,102,.3,False); im=pil(a); d=ImageDraw.Draw(im)
    d.rectangle((0,0,14,511),fill=(96,98,100)); d.rectangle((497,0,511,511),fill=(96,98,100)); d.rectangle((0,0,511,26),fill=(120,124,126)); d.rectangle((226,470,286,484),fill=(60,60,62)); return im
save('rolling',rolling())
def ruko2(d,im):
    d.rectangle((0,470,512,512),fill=(214,210,200)); d.rectangle((0,464,512,470),fill=(140,136,130))
    for x in (40,276):
        d.rectangle((x,96,x+196,400),fill=(228,228,226)); glassgrad(d,(x+10,106,x+94,390),(58,84,98),(126,150,156)); glassgrad(d,(x+102,106,x+186,390),(52,78,92),(118,142,150))
        d.line((x+10,190,x+186,190),fill=(228,228,226),width=7); d.rectangle((x-8,400,x+204,414),fill=(188,184,174))
    d.rectangle((330,424,420,462),fill=(214,214,210)); d.ellipse((338,428,370,460),fill=(80,82,84)); 
save('ruko2',windowed(grime(base((255,255,255),.02,.015,111),112,.09),ruko2))
def tower():
    im=pil(base((60,82,98),.02,.01,121)); d=ImageDraw.Draw(im); r=np.random.default_rng(5)
    for j in range(8):
        for i in range(8):
            t=r.random(); x=i*64;y=j*64; glassgrad(d,(x+3,y+3,x+61,y+46),(62+int(40*t),92+int(40*t),112+int(40*t)),(108+int(40*t),140+int(36*t),156+int(30*t))); d.rectangle((x+3,y+48,x+61,y+61),fill=(44,58,70))
            if t>.6: d.rectangle((x+3,y+3,x+61,y+int(8+26*r.random())),fill=(178,184,182))
    return im
save('tower',tower())
def office(d,im):
    r=np.random.default_rng(6)
    for j in range(4):
        d.rectangle((0,j*128+104,512,j*128+128),fill=(226,222,212)); d.rectangle((0,j*128+102,512,j*128+105),fill=(120,118,112))
        for i in range(6):
            x=i*85.3; glassgrad(d,(x+10,j*128+20,x+75,j*128+98),(58,72,82),(112,128,134))
            if r.random()>.5: d.rectangle((x+10,j*128+20,x+75,j*128+20+int(60*r.random())),fill=(196,190,176))
            d.line((x+42,j*128+20,x+42,j*128+98),fill=(210,208,202),width=3)
save('office',windowed(grime(base((236,232,224),.03,.02,131),132,.2),office))
def warung():
    im=pil(wood((70,48,32),(104,74,50),6,False,140)); d=ImageDraw.Draw(im); r=np.random.default_rng(8)
    for s in range(4):
        y=112+s*100; d.rectangle((0,y,512,y+9),fill=(150,112,72)); d.rectangle((0,y+9,512,y+20),fill=(40,28,20)); x=6
        while x<500:
            w=int(r.integers(14,42)); h=int(r.integers(34,82)); c=tuple(int(v) for v in r.integers(40,235,3)); d.rectangle((x,y-h,x+w,y),fill=c); d.rectangle((x+2,y-h*.65,x+w-2,y-h*.3),fill=(240,236,220)); d.line((x,y-h,x,y),fill=(20,20,20)); x+=w+int(r.integers(2,7))
    for i in range(17):
        x=4+i*30; c=tuple(int(v) for v in r.integers(60,245,3))
        for k in range(5): d.rectangle((x,k*19,x+24,k*19+16),fill=c); d.rectangle((x+6,k*19+4,x+18,k*19+11),fill=(250,245,230))
    return im
save('warung',warung())
# --- papan nama: 8 per lembar (512x64) ---
SG=[[("WARUNG BU TINI",(190,28,30),(255,238,90)),("BAKSO & MIE AYAM",(20,92,54),(255,255,255)),("TAMBAL BAN",(245,245,240),(200,20,20)),("RM PADANG SALERO",(140,20,24),(255,206,60)),("SEMBAKO BERKAH",(24,70,150),(255,255,255)),("WARUNG KOPI",(48,30,20),(240,214,160)),("TOKO SEPEDA",(250,200,20),(24,24,24)),("LAUNDRY KILOAN",(80,180,220),(255,255,255))],
    [("APOTEK SEHAT",(250,250,250),(10,130,70)),("PULSA & DATA",(230,60,20),(255,255,255)),("MARTABAK MANIS",(255,214,50),(170,20,20)),("BENGKEL PAK SLAMET",(30,30,34),(255,150,20)),("FOTOKOPI JAYA",(20,60,140),(255,230,60)),("SOTO AYAM LAMONGAN",(240,240,230),(20,110,50)),("PANGKAS RAMBUT",(20,20,80),(255,255,255)),("ES DAWET SEGAR",(20,140,90),(255,240,120))]]
for k,S in enumerate(SG):
    im=Image.new('RGB',(N,N)); d=ImageDraw.Draw(im)
    for i,(t,bg,fg) in enumerate(S):
        d.rectangle((0,i*64,512,i*64+64),fill=bg); d.rectangle((4,i*64+4,507,i*64+59),outline=fg,width=2); f=font('Poppins-Bold.ttf',44)
        while d.textlength(t,font=f)>470: f=font('Poppins-Bold.ttf',f.size-2)
        d.text((256,i*64+32),t,font=f,fill=fg,anchor='mm')
    save(f'papan{k+1}',grime(arr(im),150+k,.12))
# --- kendaraan ---
def baktruk():
    im=pil(wood((40,90,150),(56,120,180),5,False,161)); d=ImageDraw.Draw(im)
    glassgrad(d,(24,20,488,300),(250,170,70),(250,226,150)); d.ellipse((210,96,302,188),fill=(255,240,190))
    d.polygon([(24,240),(120,120),(200,220),(300,100),(400,210),(488,150),(488,300),(24,300)],fill=(50,86,110)); d.polygon([(24,270),(160,220),(330,262),(488,230),(488,300),(24,300)],fill=(50,120,60))
    d.rectangle((24,20,488,300),outline=(255,240,120),width=6)
    f=font('Lobster-Regular.ttf',60); d.text((256,350),'Pelan-pelan',font=f,fill=(255,236,80),anchor='mm',stroke_width=3,stroke_fill=(150,20,20)); d.text((256,420),'asal kelakon',font=f,fill=(255,255,255),anchor='mm',stroke_width=3,stroke_fill=(150,20,20))
    for i in range(16): d.rectangle((i*32,474,i*32+16,500),fill=(210,30,30)); d.rectangle((i*32+16,474,i*32+32,500),fill=(245,245,245))
    return im
save('baktruk',baktruk())
def sayur():
    im=Image.new('RGB',(N,N),(34,54,20)); d=ImageDraw.Draw(im); r=np.random.default_rng(9)
    P=[(76,140,40),(104,172,52),(52,110,34),(140,190,80),(60,128,40),(206,60,36),(232,130,30),(116,60,120),(226,220,190),(230,200,60)]
    for i in range(900):
        x,y=r.integers(-20,532,2); k=r.random(); c=P[int(r.integers(0,5))] if k<.8 else P[int(r.integers(5,10))]; a=r.integers(8,26); b=a*(.35+.6*r.random()); c2=tuple(int(v*(.65+.5*r.random())) for v in c)
        for ox in (-512,0,512):
            for oy in (-512,0,512): d.ellipse((x-a+ox,y-b+oy,x+a+ox,y+b+oy),fill=c2,outline=tuple(int(v*.55) for v in c2))
    return im
save('sayur',sayur())
def terpal():
    a=np.where(((X//64)%2==0)[...,None],np.array((34,84,170.)),np.array((236,236,230.))); f=1+.09*noise(2,171,ax=1,ay=.4); return grime(a*f[...,None],172,.2)
save('terpal',terpal())
save('karung',base((206,190,150),.06,.03,181)*(.86+.14*np.sin(X/N*2*np.pi*64)*np.sin(Y/N*2*np.pi*64))[...,None])
def rust():
    n=noise(1.5,191); a=lerp((104,52,28),(168,92,50),.5+.3*noise(1,192)); return lerp((190,190,186),a,sm(-.5,.5,n))
save('karat',rust())
save('ban',base((60,60,62),.05,.05,195)*(.7+.3*((np.floor(X/32)+np.floor(Y/16))%2))[...,None])
# --- alam ---
def grass():
    im=pil(lerp((72,84,34),(104,120,52),.5+.35*noise(1.5,201))); d=ImageDraw.Draw(im); r=np.random.default_rng(21)
    for i in range(9000):
        x,y=r.integers(0,512,2); l=r.integers(6,18); a=r.normal(-1.57,.6); t=r.random(); c=tuple(int(p+(q-p)*t) for p,q in zip((58,82,24),(152,168,78)))
        if r.random()<.08: c=(170,160,96)
        d.line((x,y,x+l*np.cos(a),y+l*np.sin(a)),fill=c,width=1 if t<.6 else 2)
    return arr(im)
save('rumput',grass())
def dirt():
    a=lerp((108,76,48),(156,118,80),.5+.3*noise(1.5,211)+.12*noise(.4,212)); p=noise(.9,213,lo=24); return a*(1+.14*np.clip(p-.9,0,2)-.12*np.clip(-p-.9,0,2))[...,None]
save('tanah',dirt())
def rock():
    n=noise(1.5,221)+.4*np.abs(noise(1.2,222,ay=2.5)); return lerp((74,72,64),(148,142,130),.45+.25*n)
save('batu',rock())
save('pasir',lerp((196,174,132),(228,210,170),.5+.2*noise(1.4,231)+.14*noise(.2,232)))
def forest():
    im=pil(lerp((58,42,26),(94,70,44),.5+.3*noise(1.4,241))); d=ImageDraw.Draw(im); r=np.random.default_rng(24)
    P=[(120,84,44),(146,104,56),(84,58,34),(72,92,40),(98,112,50)]
    for i in range(3200):
        x,y=r.integers(0,512,2); a=r.random()*3.14; l=r.integers(4,13); c=P[int(r.integers(0,5))]; q=np.array([(l,0),(0,l*.35),(-l,0),(0,-l*.35)]); R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); d.polygon([tuple(v) for v in (q@R.T+[x,y])],fill=tuple(int(v*(.6+.5*r.random())) for v in c))
    return arr(im)
save('hutan',forest())
def stones(seed,n,c1,c2,rmin,rmax,bg):
    im=pil(bg); d=ImageDraw.Draw(im); r=np.random.default_rng(seed)
    for i in range(n):
        x,y=r.integers(0,512,2); s=r.uniform(rmin,rmax); t=r.random(); c=[p+(q-p)*t for p,q in zip(c1,c2)]; an=np.sort(r.random(7)*6.28); k=[(x+s*np.cos(q)*r.uniform(.7,1),y+s*np.sin(q)*r.uniform(.6,1)) for q in an]
        d.polygon([(a+1.5,b+2) for a,b in k],fill=(50,46,42)); d.polygon(k,fill=tuple(int(v) for v in c)); d.line(k[4:]+k[:1],fill=tuple(int(min(255,v*1.2)) for v in c))
    return arr(im)
save('kerikil',stones(25,2600,(110,102,92),(186,176,162),4,11,lerp((92,80,66),(130,116,98),.5+.3*noise(1.4,251))))
def asphalt():
    a=lerp((66,66,68),(94,93,92),.5+.22*noise(1.6,261)+.1*noise(.1,262)); r=np.random.default_rng(26); s=(r.random((N,N))>.972).astype(float); s=cv2.GaussianBlur(s,(0,0),.8)*2; a=a+s[...,None]*70
    c=np.abs(noise(1.9,263)); return a*(1-.45*(1-sm(0,.018,c)))[...,None]
save('aspal',asphalt())
save('kulit',lerp((112,92,68),(166,142,108),.5+.3*noise(1.1,271,ax=1,ay=.15))*(.75+.25*np.abs(np.sin(Y/N*np.pi*7)))[...,None])
save('kain',base((236,236,236),.05,.015,281)*(.95+.05*np.sin(X*1.6)*np.sin(Y*1.6))[...,None])

# --- dedaunan (alpha), atlas 4x2 @256 -> 1024x512, supersample 2 ---
S=2; C=256*S; A=Image.new('RGBA',(C*4,C*2),(0,0,0,0)); r=np.random.default_rng(77)
def leaf(d,x,y,a,l,w,c,rib=True):
    u=np.array([np.cos(a),np.sin(a)]); v=np.array([-u[1],u[0]]); p=np.array([x,y]); T=np.linspace(0,1,9); W=np.sin(np.pi*T**.8)*w/2
    q=[tuple(p+u*l*t+v*k) for t,k in zip(T,W)]; q2=[tuple(p+u*l*t-v*k) for t,k in zip(T,W)][::-1]
    d.polygon(q+q2,fill=c); d.polygon(q+[tuple(p+u*l),tuple(p)],fill=tuple(int(k*.84) for k in c[:3])+(255,))
    if rib: d.line([tuple(p),tuple(p+u*l*.95)],fill=tuple(int(min(255,k*1.25)) for k in c[:3])+(255,),width=S)
def cell(i,j): 
    im=Image.new('RGBA',(C,C),(0,0,0,0)); return im,ImageDraw.Draw(im)
def mix(a,b,t): return tuple(int(p+(q-p)*t) for p,q in zip(a,b))+(255,)
def put(im,i,j): A.paste(im,(i*C,j*C))
# 0 daun rimbun
def rimbun(c1,c2,n,l0,l1,ratio,fl=None):
    im,d=cell(0,0)
    for k in range(n):
        t=k/n; R=C*.40*np.sqrt(r.random())*(1-.25*t); q=r.random()*6.28; x=C/2+R*np.cos(q); y=C/2+R*np.sin(q); a=q+r.normal(0,.9); l=r.uniform(l0,l1)*S; leaf(d,x,y,a,l,l*ratio,mix(c1,c2,.25*r.random()+.75*t))
        if fl and r.random()<fl[1]*t: 
            for z in range(4):
                fx,fy,fr=x+r.normal(0,6*S),y+r.normal(0,6*S),r.uniform(3,6)*S; d.ellipse((fx-fr,fy-fr,fx+fr,fy+fr),fill=mix(fl[0],(255,200,220),.4*r.random()))
    return im
put(rimbun((32,52,22),(104,130,56),520,20,40,.42),0,0)
put(rimbun((34,66,22),(110,146,56),420,16,30,.5,((214,40,110),.75)),1,0)
# 2 pelepah kelapa: horizontal, tulang di tengah
im,d=cell(0,0)
for k in range(64):
    t=k/63; x=C*(.02+.93*t)
    for s in (-1,1):
        l=C*.46*np.sin(np.pi*(.16+.8*t))**.7; a=s*(1.25-.75*t)+r.normal(0,.05); leaf(d,x,C/2,a,l,11*S,mix((52,84,24),(140,164,66),r.random()),False)
d.line((0,C/2,C*.97,C/2),fill=(150,150,80,255),width=5*S); put(im,2,0)
# 3 daun pisang
im,d=cell(0,0); T=np.linspace(0,1,60); W=C*.24*np.sin(np.pi*np.clip(T*.96+.02,0,1))**.5
d.polygon([(C*t,C/2-w) for t,w in zip(T,W)]+[(C*t,C/2+w) for t,w in zip(T,W)][::-1],fill=(104,150,52,255))
for k in range(150):
    x=C*r.random(); s=1 if r.random()<.5 else -1; d.line((x,C/2,x+C*.07,C/2+s*C*.25),fill=mix((78,124,38),(142,182,80),r.random()),width=S)
for k in range(20):
    x=C*r.uniform(.12,.92); s=1 if r.random()<.5 else -1; e=C*.3; o=C*r.uniform(.04,.18); d.polygon([(x,C/2+s*o),(x+C*.08,C/2+s*e),(x+C*.098,C/2+s*e)],fill=(0,0,0,0))
d.line((0,C/2,C,C/2),fill=(180,196,110,255),width=6*S); put(im,3,0)
# 4 pinus
im,d=cell(0,0)
for k in range(1500):
    t=r.random(); x=C*(.04+.9*t); s=1 if r.random()<.5 else -1; a=s*r.uniform(.5,1.1); y=C/2+r.normal(0,C*.03); l=C*r.uniform(.14,.36)*(1-.5*t)
    d.line((x,y,x+l*np.cos(a),y+l*np.sin(a)),fill=mix((24,48,26),(82,112,56),r.random()),width=S+1)
d.line((0,C/2,C*.95,C/2),fill=(84,62,42,255),width=5*S); put(im,0,1)
# 5 bambu
im,d=cell(0,0)
for k in range(260):
    x=C*r.uniform(.08,.8); y=C*r.uniform(.05,.8); leaf(d,x,y,r.normal(1.0,.6),r.uniform(26,56)*S,r.uniform(6,10)*S,mix((62,92,30),(170,186,88),r.random()),False)
put(im,1,1)
# 6 rumput tuft
im,d=cell(0,0)
for k in range(130):
    x=C*r.uniform(.12,.88); h=C*r.uniform(.45,.95)*(1-abs(x/C-.5)*.7); b=r.normal(0,C*.12); w=r.uniform(4,8)*S; c=mix((76,104,34),(178,190,92),r.random()); d.polygon([(x-w/2,C),(x+w/2,C),(x+b*.4+w/3,C-h*.55),(x+b,C-h),(x+b*.4-w/4,C-h*.55)],fill=c)
put(im,2,1)
# 7 padi
im,d=cell(0,0)
for k in range(120):
    x=C*r.uniform(.2,.8); h=C*r.uniform(.6,.97); b=(x-C/2)*r.uniform(.3,1.1); w=r.uniform(4,7)*S; c=mix((92,140,40),(170,196,84),r.random()); d.polygon([(x-w/2,C),(x+w/2,C),(x+b*.4+w/3,C-h*.6),(x+b,C-h),(x+b*.4-w/4,C-h*.6)],fill=c)
    if r.random()<.35:
        for z in range(9): q=x+b+z*3*S*np.sign(b); yy=C-h+z*z*1.0*S; d.ellipse((q-3*S,yy-3*S,q+3*S,yy+4*S),fill=(214,190,96,255))
put(im,3,1)
A=A.resize((1024,512),Image.LANCZOS); a=np.asarray(A).copy(); rgb=a[...,:3].astype(np.float32); m=(a[...,3:]/255.).astype(np.float32); acc=rgb*m; w=m.copy(); 
# dilasi warna ke area transparan (hindari tepi gelap)
for k in range(6):
    s=2**k; b=cv2.GaussianBlur(acc,(0,0),s); bw=cv2.GaussianBlur(w,(0,0),s)[...,None]; f=b/np.maximum(bw,1e-4); miss=(w<.02); acc=np.where(miss,f*np.minimum(bw*50,1),acc); w=np.where(miss,np.minimum(bw*50,1),w)
rgb=np.where(m>.5,rgb,np.clip(acc/np.maximum(w,1e-3),0,255)); a[...,:3]=np.clip(rgb,0,255); Image.fromarray(a).save(f'{OUT}/daun.png')
# noise RGBA utk awan/air/variasi
nz=np.stack([noise(1.9,301),noise(1.4,302),noise(1.0,303)],-1); Image.fromarray(np.clip(128+48*nz,0,255).astype(np.uint8)).save(f'{OUT}/noise.png')
h=noise(1.5,311); gx=np.roll(h,1,1)-np.roll(h,-1,1); gy=np.roll(h,1,0)-np.roll(h,-1,0); n=np.stack([gx*3,gy*3,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).save(f'{OUT}/air.png')
