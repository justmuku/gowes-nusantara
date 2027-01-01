# Lapisan 'detail': plat nomor, lampu, gril, spidometer, stiker (gambar sendiri, tanpa merek nyata)
import numpy as np, os, sys
W=(sys.argv[1:2] or [''])[0]; SB=W in('sumbar','kandangan'); KD={'BA 2741 KZ':'DA 2741 KZ','BM 4095 RN':'KH 4095 RN','BA 7120 A':'DA 7120 DK','SINAR RANAH':'SINAR BANUA','MUARO – AMBUN':'KANDANGAN – BARABAI','detail_sb':'detail_kd'}; TL=(lambda a,b:KD.get(b,b) if W=='kandangan' else b) if SB else (lambda a,b:a) # python3 tekstur.py sumbar -> detail_sb.webp (plat BA); python3 tekstur.py kandangan -> detail_kd.webp (plat DA)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/tex/'); S=1024; k=2
im=Image.new('RGB',(S,S),(128,128,128)); d=ImageDraw.Draw(im); F=lambda s,b=1:ImageFont.truetype('/usr/share/fonts/truetype/'+('dejavu/DejaVuSansCondensed-Bold.ttf' if b else 'dejavu/DejaVuSansCondensed.ttf'),s)
def plat(x,y,t,bl,bg,fg): # 512x176
    d.rounded_rectangle([x+4,y+4,x+507,y+171],16,fill=bg,outline=fg,width=6); n=92
    while d.textlength(t,font=F(n))>448: n-=1 # nomor panjang tetap muat di dalam bingkai
    d.text((x+256,y+72),t,font=F(n),fill=fg,anchor='mm'); d.text((x+256,y+142),bl,font=F(34),fill=fg,anchor='mm')
plat(0,0,TL('DD 2741 KZ','BA 2741 KZ'),'08 · 28',(238,238,234),(20,20,22)); plat(512,0,'B 6318 WQ','03 · 29',(238,238,234),(20,20,22)); plat(0,176,TL('AB 4095 RN','BM 4095 RN'),'11 · 27',(238,238,234),(20,20,22)); plat(512,176,TL('DD 7120 A','BA 7120 A'),'05 · 28',(240,196,30),(20,20,22))
def grad(x,y,w,h,f): a=np.array(im); yy,xx=np.mgrid[0:h,0:w]; a[y:y+h,x:x+w]=np.clip(f((xx+.5)/w*2-1,1-(yy+.5)/h*2),0,255).astype(np.uint8); im.paste(Image.fromarray(a)); 
# lampu depan: reflektor + bohlam
def lamp(x,y):
    r=np.hypot(x,y); a=np.arctan2(y,x); f=200+34*np.sin(a*14)*(r>.3)+20*np.sin(r*26); f=np.where(r<.27,252,f); f=np.where((r>.27)&(r<.33),120,f); f=np.where(r>.92,90,f); return np.stack([f,f*1.0,f*.97],-1)
grad(0,352,256,256,lamp)
def rem(x,y): g=205+40*(np.sin(x*40)>0)*(np.sin(y*40)>0)-30*(np.abs(y)>.9)-60*((np.abs(x)<.03)); return np.stack([g,g*.95,g*.92],-1)
grad(256,352,256,256,rem)
def gril(x,y): u=x*9; v=y*9; row=np.floor(v); q=np.hypot((u+(row%2)*.5)%1-.5,v%1-.5); g=np.where(q<.36,14,64+30*(q>.44)); return np.stack([g,g,g*1.03],-1)
grad(512,352,256,256,gril)
def spid(x,y):
    r=np.hypot(x,y); a=np.degrees(np.arctan2(x,-y))%360; g=np.full(x.shape,22.); tick=(np.abs((a%27)-13.5)<2.2)&(r>.72)&(r<.88)&(a>40)&(a<320); g=np.where(tick,235,g); g=np.where(r>.95,120,g); R=g.copy(); nd=(np.abs(x*np.cos(.8)+y*np.sin(.8))<.025)&(-x*np.sin(.8)+y*np.cos(.8)>-.05)&(r<.7); R=np.where(nd,240,R); return np.stack([R,np.where(nd,60,g),np.where(nd,40,g)],-1)
grad(768,352,256,256,spid)
# kisi horizontal, radiator, jok berjahit, tapak kaki
def kisi(x,y): g=np.where((y*7)%1<.45,18,150+60*np.sin(((y*7)%1-.45)/.55*3.14)); return np.stack([g,g,g*1.02],-1)
grad(0,608,256,256,kisi)
def rad(x,y): g=60+50*((x*40)%1<.35)+35*((y*8)%1<.12); return np.stack([g,g,g],-1)
grad(256,608,256,256,rad)
def karet(x,y): g=48+26*(((x*8)%1<.5)^((y*8)%1<.5)); return np.stack([g,g,g],-1)
grad(512,608,256,256,karet)
def senja(x,y): g=228+20*np.sin(y*60); return np.stack([g,g*.98,g*.93],-1)
grad(768,608,256,256,senja)
# stiker jalur warna-warni & tulisan angkot
d=ImageDraw.Draw(im); d.rectangle([0,864,1023,1023],fill=(244,244,240)); d.text((250,944),TL('SINAR DESA','SINAR RANAH'),font=F(66 if W=='kandangan' else 74),fill=(190,40,30),anchor='mm'); _t=TL('PASAR – SUKAMAJU','MUARO – AMBUN'); _n=50
while d.textlength(_t,font=F(_n))>490: _n-=1
d.text((760,944),_t,font=F(_n),fill=(30,60,140),anchor='mm')
(im.save(OUT+'../hd/tex/'+TL('','detail_sb')+'.webp',quality=92,method=6) if SB else 0); im.resize((512,512),Image.LANCZOS).save(OUT+TL('detail','detail_sb')+'.webp',quality=92,method=6)
UV=lambda x,y,w,h:(x/1024,1-(y+h)/1024,(x+w)/1024,1-y/1024)
PLAT=[UV(0,0,512,176),UV(512,0,512,176),UV(0,176,512,176),UV(512,176,512,176)]; LAMPU=UV(4,356,248,248); REM=UV(260,356,248,248); GRIL=UV(516,356,248,248); SPID=UV(772,356,248,248); KISI=UV(4,612,248,248); RADI=UV(260,612,248,248); KARET=UV(516,612,248,248); STIKER=UV(4,868,490,152); TRAYEK=UV(512,868,508,152)
