# Bahan bangunan: genteng, bata, anyaman, pintu, kaca & isi warung. Tinggi permukaan dihitung dulu, lalu dicahayai.
import numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFilter
from tanah import fr, relief, sela, G, simpan, N, OUT
M=1024
turun=lambda a:a.reshape(N,2,N,2,-1).mean((1,3))
yy,xx=np.mgrid[0:M,0:M]
def kayu(seed,c0,c1,w=M,h=M): # serat tegak
    a=fr(1.15,seed,M,ax=.06,ay=1.); b=fr(1.6,seed+1,M,ax=.10,ay=1.); t=np.clip(.5+.20*a+.16*b,0,1)[...,None]; return np.array(c0)*(1-t)+np.array(c1)*t, a
def genteng():
    g=np.random.default_rng(3); K=8;R=10; u=xx/M*K; v=(1-(yy+.5)/M)*R; j=np.floor(v).astype(int)%R; i=np.floor(u).astype(int)%K; fu=u-np.floor(u); fv=v-np.floor(v) # fv 0 = ujung bawah genteng
    ti=g.uniform(-1,1,(R,K)); s=fu+.0; prof=np.where(s<.62,.10+.10*np.cos((s/.62)*6.2832),.20+.34*np.clip(np.sin((s-.62)/.38*np.pi),0,1)**.9) # cekungan lebar + gelombang
    h=prof*74+(1-fv)*15+ti[j,i]*2.2*(fv-.5)+fr(1.4,5,M)*.5; h+=np.where(np.abs(s-.31)<.03,1.6,0)
    ton=1+.13*ti[j,i]+.07*g.uniform(-1,1,(R,K))[j,i]; base=np.array([164,88,62.])*ton[...,None]; hue=g.uniform(-1,1,(R,K))[j,i][...,None]; base=base*(1+hue*[.05,-.03,-.10]); tua=g.random((R,K))[j,i]<.12; base=np.where(tua[...,None],base*[.66,.66,.72],base)
    n1=fr(1.5,6,M); lumut=np.clip((n1-.55)*1.1,0,1)*np.clip(.35+(1-fv)*.9,0,1)*np.clip(1.25-prof*2.2,.2,1); base=base*(1-.55*lumut[...,None])+np.array([74,76,46.])*.55*lumut[...,None]; base*=(1+.07*fr(.9,7,M))[...,None]; deb=np.clip(fr(1.7,8,M)*.5,0,1)*.16; base=base*(1-deb[...,None])+np.array([150,128,108.])*deb[...,None]
    bay=np.clip(fv/.14,0,1); edge=np.where(fv>.90,1-(fv-.90)/.10*.68,1.) # bagian yg tertindih gelap
    a=base*relief(h,.40)[...,None]*sela(h,12,.032)[...,None]*edge[...,None]*(.86+.14*bay)[...,None]; simpan('genteng',turun(a)*1.05)
def brick():
    g=np.random.default_rng(4); R=16;K=8; v=(yy/M)*R; j=np.floor(v).astype(int); u=xx/M*K+(j%2)*.5; i=np.floor(u).astype(int)%K; w1=fr(1.2,21,M)*1.4; w2=fr(1.2,22,M)*1.4; dx=np.minimum(u-np.floor(u),np.ceil(u+1e-9)-u)*M/K+w1; dy=np.minimum(v-np.floor(v),np.floor(v)+1-v)*M/R+w2; d=np.minimum(dx,dy); k=np.clip((d-4.2)/4,0,1); id_=(j*K+i); t=g.uniform(-1,1,R*K); t2=g.uniform(-1,1,R*K); base=np.array([158,82,58.])*(1+.16*t[id_]+.05*fr(.8,23,M))[...,None]*(1+t2[id_][...,None]*[.02,-.06,-.10]); gosong=g.random(R*K)<.13; base=np.where(gosong[id_][...,None],base*[.62,.62,.72],base); mort=np.array([150,143,132.])*(1+.08*fr(.7,24,M))[...,None]; h=np.sqrt(k)*5+fr(1.0,25,M)*.7+t[id_]*k*1.0; a=(base*k[...,None]+mort*(1-k[...,None]))*relief(h,.42)[...,None]*sela(h,4,.10)[...,None]; simpan('brick',turun(a)*1.08)
def gedek():
    K=16; u=xx/M*K; v=yy/M*K; i=np.floor(u).astype(int); j=np.floor(v).astype(int); g=np.random.default_rng(5); hv=((i+j)//2)%2==0 # anyaman kepar 2-2
    fu=u-i; fv=v-j; s=np.where(hv,fv,fu); lon=np.where(hv,u,v); k=np.clip(np.minimum(s,1-s)/.07,0,1); lk=np.where(hv,((i+j)%2+fu)/2,((i+j)%2+fv)/2); bow=np.sin(np.clip(lk,0,1)*np.pi)**.6; ser1=fr(1.0,31,M,ax=1.,ay=.08); ser2=fr(1.0,32,M,ax=.08,ay=1.); ser=np.where(hv,ser1,ser2); tone=np.where(hv,g.uniform(-1,1,K)[j%K],g.uniform(-1,1,K)[i%K]); kulit=np.where(hv,g.random(K)[j%K],g.random(K)[i%K])<.38
    base=np.where(kulit[...,None],[176,146,88.],[196,170,118.])*(1+.09*tone+.055*ser)[...,None]; h=bow*9*np.sqrt(k)+ser*.35; a=base*relief(h,.26)[...,None]*sela(h,6,.10)[...,None]*(.45+.55*k)[...,None]; a*=(1+.05*fr(1.7,33,M))[...,None]; simpan('gedek',turun(a)*.94)
def pintu(): # daun pintu panel; tampilan jauh & dekat memakai bagian x .25-.75, v 0-.93
    old=np.asarray(Image.open(OUT+'plaster.webp').convert('RGB').resize((M,M))).astype(float)*1.0; W,A=kayu(41,(86,52,28),(140,90,50)); W=W*1.02; h=A*.35; x0,x1,y0=256,768,72; hh=np.zeros((M,M)); d=np.full((M,M),0.)
    def panel(a,b,c,e,dep):
        q=np.minimum(np.minimum(xx-a,b-xx),np.minimum(yy-c,e-yy)); hh[:]=np.where(q>0,hh-np.clip(q/9,0,1)*dep+np.clip((q-26)/14,0,1)*dep*.85,hh)
    for sx in (0,1):
        a=x0+34+sx*230; b=a+182; panel(a,b,y0+44,y0+330,11); panel(a,b,y0+372,y0+520,11); panel(a,b,y0+562,y0+880,11)
    cel=np.abs(xx-512)<2.2; hh=np.where(cel,-14,hh); a=W*relief(h+hh,.30)[...,None]*sela(h+hh,7,.05)[...,None]*(1-.5*cel)[...,None]; fr_=((xx<x0+18)|(xx>x1-18)|(yy<y0+20)); a=np.where(fr_[...,None],W*.62,a); ins=(xx>=x0)&(xx<=x1)&(yy>=y0); kot=np.clip((yy-880)/144,0,1)*.28; a=a*(1-kot[...,None]); a=np.where(ins[...,None],a,old); im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)); D=ImageDraw.Draw(im); 
    for r,c in ((13,(70,60,40)),(11,(196,172,104)),(6,(236,220,166))): D.ellipse([548-r,560-r,548+r,560+r],fill=c)
    D.rounded_rectangle([541,574,555,604],4,fill=(178,154,90)); simpan('pintu',turun(np.asarray(im).astype(float)))
def kaca(): # 2x2: gorden kiri-kanan, vitrase, tirai lipat, kamar gelap. Warna kebiruan = kaca utk pantulan & lampu malam.
    a=np.zeros((M,M,3)); H=M//2; g=np.random.default_rng(6); Y,X=np.mgrid[0:H,0:H]/float(H)
    def dalam(k): b=np.zeros((H,H,3)); b+=np.array([30,42,52.])*(1.25-.65*Y)[...,None]; b+=np.exp(-(((X-.7)/.22)**2+((Y-.25)/.2)**2))[...,None]*[16,20,22.]; b[int(H*.62):,int(H*(.1+.3*(k%2))):int(H*(.55+.3*(k%2)))]*=.62; return b
    def kain(b,l,r,c,f,al,s,bawah=1.): # gorden berlipat
        t=(X-l)/(r-l); m=(t>=0)&(t<=1)&(Y<bawah); w=.5+.5*np.sin(t*f*6.283+.9*np.sin(Y*3+s)+s); w=w*.75+.25*(.5+.5*np.sin(t*f*2.3*6.283+s)); sh=(.42+.58*w)*(1.02-.30*Y); q=np.array(c)[None,None]*sh[...,None]; return np.where(m[...,None],b*(1-al)+q*al,b)
    c1=dalam(0); c1=kain(c1,-.02,.30,(150,176,196),4.5,1,.3); c1=kain(c1,.70,1.02,(150,176,196),4.5,1,1.7); c2=dalam(1); c2=kain(c2,0,1,(168,196,216),12,.62,.5); c2=kain(c2,-.02,.16,(120,96,150),2.6,1,.2); c2=kain(c2,.84,1.02,(120,96,150),2.6,1,2.); c3=dalam(0); lam=(Y*22)%1; q=np.array([160,184,202.])*(.55+.45*lam)[...,None]*(1.02-.25*Y)[...,None]; c3=np.where((Y<.66)[...,None],np.where((lam<.10)[...,None],q*.35,q),c3); c4=dalam(1); c4=kain(c4,.0,.42,(142,170,184),6,1,.9)
    for k,c in enumerate((c1,c2,c3,c4)): y,x=(k//2)*H,(k%2)*H; a[y:y+H,x:x+H]=c
    a=a*(1+.03*fr(1.8,61,M))[...,None]; a[...,2]=np.maximum(a[...,2],a[...,0]*1.36); simpan('kaca',turun(a))
def warung(): # rak isi dagangan, dilukis per barang dgn pencahayaan tabung/kotak
    S=2; W=1024*S//1; im=Image.new('RGB',(W,W),(46,34,26)); D=ImageDraw.Draw(im,'RGBA'); g=np.random.default_rng(7); w,_=kayu(71,(84,58,38),(120,86,56)); im.paste(Image.fromarray(np.clip(w*.42,0,255).astype(np.uint8)).resize((W,W)),(0,0)); D=ImageDraw.Draw(im,'RGBA')
    P=[(176,40,34),(206,150,42),(38,96,60),(40,72,140),(214,208,196),(150,86,44),(112,46,92),(70,132,150),(196,96,40),(228,196,96),(60,52,48)]; mix=lambda c,k:tuple(int(min(255,max(0,v*k))) for v in c)
    def tabung(x,y,w,h,c,tutup=None,lab=None,al=255):
        n=max(6,int(w//5)); 
        for i in range(n): t=(i+.5)/n; k=.38+.78*np.sin(np.pi*(t*.86+.10))**1.2+(.35 if abs(t-.30)<.06 else 0); D.rectangle([x+w*i/n,y-h,x+w*(i+1)/n,y],fill=mix(c,k)+(al,)); 
        if lab: 
            for i in range(n): t=(i+.5)/n; k=.45+.62*np.sin(np.pi*(t*.86+.10)); D.rectangle([x+w*i/n,y-h*.66,x+w*(i+1)/n,y-h*.24],fill=mix(lab,k)+(255,))
        if tutup: D.rounded_rectangle([x-w*.03,y-h-w*.22,x+w*1.03,y-h+3],3,fill=mix(tutup,.8)+(255,))
    def botol(x,y,w,h,c,lab): tabung(x,y,w,h*.62,c,None,lab,225); D.polygon([(x,y-h*.62),(x+w,y-h*.62),(x+w*.66,y-h*.80),(x+w*.34,y-h*.80)],fill=mix(c,.8)+(225,)); D.rectangle([x+w*.36,y-h*.94,x+w*.64,y-h*.79],fill=mix(c,.95)+(225,)); D.rounded_rectangle([x+w*.32,y-h,x+w*.68,y-h*.92],2,fill=mix(lab,.8)+(255,))
    def kotak(x,y,w,h,c,c2): 
        for i in range(10): D.rectangle([x,y-h+h*i/10,x+w,y-h+h*(i+1)/10],fill=mix(c,1.06-.035*i)+(255,))
        D.rectangle([x+w*.08,y-h*.72,x+w*.92,y-h*.34],fill=mix(c2,.92)+(255,)); D.ellipse([x+w*.30,y-h*.68,x+w*.70,y-h*.38],fill=mix(c,.7)+(255,)); D.rectangle([x+w*.16,y-h*.22,x+w*.84,y-h*.17],fill=mix(c2,.8)+(255,)); D.line([x,y-h,x,y],fill=(0,0,0,130),width=4); D.line([x+w,y-h,x+w,y],fill=(0,0,0,150),width=4)
    rak=[(.50,.215),(.735,.205),(.965,.20)]
    for yb,hh in rak:
        y=yb*W; x=8.
        while x<W-20:
            r=g.random(); c=P[g.integers(len(P))]; c2=P[g.integers(len(P))]; n=g.integers(2,5); 
            if r<.30: w_=g.uniform(46,66); h=g.uniform(.55,.80)*hh*W; [botol(x+i*w_*1.08,y,w_,h,c,c2) for i in range(n)]; x+=n*w_*1.08+8
            elif r<.52: w_=g.uniform(64,92); h=g.uniform(.30,.44)*hh*W; [tabung(x+i*w_*1.05,y-(h*1.06)*q,w_,h,mix(c,.9),(200,200,204),c2) for i in range(n) for q in (0,1)]; x+=n*w_*1.05+8
            elif r<.80: w_=g.uniform(74,128); h=g.uniform(.38,.78)*hh*W; [kotak(x+i*w_*1.02,y,w_,h,c,c2) for i in range(n)]; x+=n*w_*1.02+8
            else: w_=g.uniform(120,150); h=g.uniform(.55,.7)*hh*W; [(tabung(x+i*w_*1.06,y,w_,h,(150,160,150),P[g.integers(3)],None,120),[D.ellipse([x+i*w_*1.06+g.uniform(6,w_-26),y-g.uniform(18,h*.8),x+i*w_*1.06+g.uniform(6,w_-26)+22,y-g.uniform(18,h*.8)+22],fill=mix(c2,g.uniform(.6,1.1))+(210,)) if False else None for _ in range(1)]) for i in range(2)]; x+=2*w_*1.06+8
        D.rectangle([0,y,W,y+30],fill=(112,82,54,255)); D.rectangle([0,y+24,W,y+32],fill=(52,36,24,255)); [D.rectangle([0,y+32+i*6,W,y+38+i*6],fill=(0,0,0,150-i*14)) for i in range(10)]; [D.rectangle([0,y-hh*W-6+i*7,W,y-hh*W+1+i*7],fill=(0,0,0,110-i*10)) for i in range(10)]
    x=10. # renteng sachet tergantung
    while x<W: 
        c=P[g.integers(len(P))]; c2=P[g.integers(len(P))]; w_=g.uniform(58,76); L=g.integers(4,8); 
        for k in range(L): y0=14+k*66+g.uniform(-2,2); sx=x+np.sin(k*.6+x)*3; D.rectangle([sx,y0,sx+w_,y0+62],fill=mix(c,.95-.02*k)+(255,)); D.rectangle([sx,y0,sx+w_*.26,y0+62],fill=(255,255,255,46)); D.rectangle([sx+6,y0+18,sx+w_-6,y0+42],fill=mix(c2,.95)+(255,)); D.rectangle([sx,y0,sx+w_,y0+6],fill=(255,255,255,70)); D.line([sx,y0+63,sx+w_,y0+63],fill=(0,0,0,140),width=4); D.rectangle([sx+w_*.8,y0,sx+w_,y0+62],fill=(0,0,0,56))
        x+=w_+g.uniform(6,22)
    a=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float); a*=(.80+.20*np.linspace(1,0,N))[:,None,None]; simpan('warung',a)
def concrete(): # beton/acian: bisa diulang, noda diatur shader
    a=np.array([158,155,148.])*(1+.055*fr(1.7,91,M)+.045*fr(.8,92,M))[...,None]; h=fr(1.1,93,M)*.8; g=np.random.default_rng(9); po=np.zeros((M,M)); 
    for i in range(260): x,y=g.integers(0,M,2); r=g.integers(1,4); yy2,xx2=np.ogrid[-r:r+1,-r:r+1]; po[np.ix_((np.arange(y-r,y+r+1))%M,(np.arange(x-r,x+r+1))%M)]+=(xx2*xx2+yy2*yy2<=r*r)
    h=h-np.clip(po,0,1)*3; rt=np.abs(fr(1.6,94,M)); w=np.clip(1-rt/.010,0,1)*(G(fr(1.9,95,M),8)>.9); simpan('concrete',turun(a*relief(h,.22)[...,None]*sela(h,3,.10)[...,None]*(1-.4*G(w,.8))[...,None])*1.02)
def plaster(): # tembok cat: jejak rol & retak rambut tipis, hampir putih supaya warna cat keluar
    a=np.full((M,M,3),232.)*(1+.018*fr(1.8,81,M)+.012*fr(.9,82,M))[...,None]; h=fr(.75,83,M)*.55; rt=np.abs(fr(1.7,84,M)); w=np.clip(1-rt/.007,0,1)*(G(fr(1.9,85,M),8)>1.1); simpan('plaster',turun(a*relief(h,.16)[...,None]*(1-.3*G(w,.7))[...,None])*1.03)
def petak(nama,js,kus,n,boven,ambang=True,ter=False): # petak fasad jauh: dinding + jendela (sama letaknya dgn bentuk 3D-nya)
    S=1024; im=Image.open(OUT+'plaster.webp').convert('RGB').resize((S,S)); K=Image.open(OUT+'kaca.webp').convert('RGB'); D=ImageDraw.Draw(im); mk=lambda k:tuple(int(c*k) for c in kus)
    for i,(x,y,w,h) in enumerate(js):
        a,b,c,e=int(x*S),int((1-y-h)*S),int((x+w)*S),int((1-y)*S); q=(i*3)%4; im.paste(K.crop(((q%2)*256+2,(q//2)*256+2,(q%2)*256+254,(q//2)*256+254)).resize((c-a,e-b)),(a,b)); sh=Image.new('L',(c-a,e-b),0); ds=ImageDraw.Draw(sh); [ds.line([0,j,c-a,j],fill=int(150*(1-j/46))) for j in range(46)]; im.paste((8,12,16),(a,b),sh); t=max(7,int(w*S*.034)); D.rectangle([a,b,c,e],outline=mk(1),width=t); yb=b+int(boven*(e-b)); D.rectangle([a,yb,c,yb+t],fill=mk(.95)); [D.rectangle([a+(c-a)*j//n-t//2,b,a+(c-a)*j//n+t//2,e],fill=mk(.92)) for j in range(1,n)]; D.rectangle([a,b,c,b+3],fill=mk(.45))
        if ter: [D.line([a+(c-a)*j//14,yb,a+(c-a)*j//14,e],fill=(40,42,46),width=3) for j in range(1,14)]
        D.rectangle([a-26,e,c+26,e+16],fill=(214,208,196)); D.rectangle([a-26,e+16,c+26,e+30],fill=(120,116,108)); D.rectangle([a-20,b-14,c+20,b-3],fill=(208,202,190))
    simpan(nama,np.asarray(im.resize((N,N),Image.LANCZOS)).astype(float))
def jendela(): petak('jendela',[(.18,.25,.64,.55)],(96,62,34),3,.22,ter=True)
def ruko2(): petak('ruko2',[(.075,.25,.39,.55),(.54,.25,.39,.55)],(222,222,216),2,.25)
if __name__=='__main__':
    n=[f for f in (concrete,plaster,genteng,brick,gedek,pintu,kaca,warung,jendela,ruko2)]
    for f in n:
        if len(sys.argv)<2 or f.__name__ in sys.argv: f(); print(f.__name__)
    S=Image.new('RGB',(512*10,512)); [S.paste(Image.open(OUT+f.__name__+'.webp').convert('RGB'),(i*512,0)) for i,f in enumerate(n)]; S.save('/tmp/bg.jpg')
