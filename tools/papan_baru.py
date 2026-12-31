# Papan nama tambahan (papan3, papan4, papan5, papan10), 8 per lembar 512x64. Gaya sama dengan tools/gen_textures.py. Jalankan: python3 tools/papan_baru.py
import numpy as np, cv2, glob
from PIL import Image, ImageDraw, ImageFont
N=512
def font(nama,s): return ImageFont.truetype(glob.glob('/usr/share/fonts/**/'+nama,recursive=True)[0],s)
SG={3:[("MASJID AGUNG",(18,92,62),(250,226,140)),("MASJID RAYA SAMUDRA",(18,92,62),(250,226,140)),("MUSALA AL-IKHLAS",(246,246,238),(18,110,70)),("MAJU JAYA SEPEDA",(250,200,20),(24,24,24)),("SEPEDA BARU & BEKAS",(26,28,32),(250,200,20)),("SERVIS & SUKU CADANG",(200,40,30),(255,255,255)),("MINIMARKET 24 JAM",(20,84,170),(255,255,255)),("PUSKESMAS",(248,248,244),(20,130,90))],
 4:[("SD NEGERI 01 SUKAMAJU",(180,30,30),(255,255,255)),("KANTOR POS",(236,110,30),(255,255,255)),("PASAR RAKYAT",(24,110,70),(255,240,120)),("TERMINAL",(24,60,130),(255,255,255)),("ALUN-ALUN MERDEKA",(28,96,66),(255,255,255)),("MENARA PANDANG PUNCAK",(104,62,28),(255,236,190)),("BIBIR KAWAH CANDRA",(22,104,112),(248,250,240)),("MENARA PANDANG TELAGA",(24,74,116),(255,240,196))],
 5:[("TAMBAL BAN",(200,36,28),(255,255,255)),("BENGKEL SEPEDA",(24,70,140),(255,220,60)),("TAKJIL SERBA 5.000",(18,110,74),(255,236,140)),("MARHABAN YA RAMADAN",(16,84,66),(250,226,140)),("SELAMAT IDUL FITRI",(20,120,72),(255,244,190)),("DIRGAHAYU INDONESIA",(200,24,24),(255,255,255)),("KOS BU RETNO",(246,240,224),(150,54,30)),("POSKO MUDIK",(28,80,160),(255,255,255))],
 10:[("SELAMAT TAHUN BARU",(16,22,74),(255,214,96)),("TEROMPET & TOPI PESTA",(206,34,72),(255,240,150)),("JAGUNG BAKAR",(24,84,44),(255,216,70)),("GOWES PAGI TAHUN BARU",(12,110,140),(255,255,255)),("START",(24,24,28),(255,255,255)),("PANGGUNG RAKYAT",(110,30,120),(255,226,140)),("SEHAT DIGOWES BERSAMA",(236,120,24),(255,255,255)),("TAHUN BARU, KAYUHAN BARU",(20,70,60),(255,226,120))]}
import sys
for k,S in SG.items():
    if len(sys.argv)>1 and str(k) not in sys.argv[1:]: continue
    im=Image.new('RGB',(N,N)); d=ImageDraw.Draw(im)
    for i,(t,bg,fg) in enumerate(S):
        d.rectangle((0,i*64,512,i*64+64),fill=bg); d.rectangle((4,i*64+4,507,i*64+59),outline=fg,width=2); s=44; f=font('Poppins-Bold.ttf',s)
        while d.textlength(t,font=f)>470: s-=2; f=font('Poppins-Bold.ttf',s)
        d.text((256,i*64+32),t,font=f,fill=fg,anchor='mm')
    a=np.asarray(im).astype(np.float32); r=np.random.default_rng(150+k); n=cv2.GaussianBlur(r.normal(0,1,(N,N)).astype(np.float32),(0,0),14); n=n/n.std(); a*=(1-.05*np.clip(n,0,2))[...,None]
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'public/tex/papan{k}.webp',quality=86,method=6)
