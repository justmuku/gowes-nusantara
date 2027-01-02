# Papan nama kantor, masjid, pasar, dan tenda acara di Kandangan: 72 baris di tekstur papankd4..12 (biasa dan HD).
# Baris: (baris besar, baris kecil, latar, huruf, bingkai). Jalankan: python3 tools/papan_kd3.py
import os, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter as G
D=os.path.dirname(os.path.abspath(__file__))+'/../public/'
B=glob.glob('/usr/share/fonts/**/Poppins-Bold.ttf',recursive=True)[0]; AR=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0]
L=[('MASJID AGUNG TAQWA','KANDANGAN 1906','#17644a','#ffffff',1),('KANTOR BUPATI','HULU SUNGAI SELATAN','#f2f2ec','#1f3f8c',0),('SEKRETARIAT DPRD','KABUPATEN HULU SUNGAI SELATAN','#e6efd8','#1b4a2a',1),('PENGADILAN NEGERI KANDANGAN','KELAS IB','#e9e1cd','#8a5a1c',0),
 ('KANTOR POS KANDANGAN','','#17181a','#ffffff',0),('PASAR LOS BATU KANDANGAN','','#2aa3bd','#ffe27a',0),('TERMINAL KOTA KANDANGAN','','#f0c92c','#1f4fa0',1),('RUTAN KELAS IIB KANDANGAN','','#5a3a22','#f4e6c4',1),
 ('GEDUNG JUANG','DIVISI IV PERTAHANAN KALIMANTAN','#b9b6ae','#3a3834',0),('MUSEUM RAKYAT','HULU SUNGAI SELATAN','#1f4fb0','#ffffff',1),('KEJAKSAAN NEGERI HULU SUNGAI SELATAN','JALAN JENDERAL SUDIRMAN KANDANGAN','#1c1f1e','#f0c84a',0),('PENGADILAN AGAMA KANDANGAN','JALAN JENDERAL SUDIRMAN','#1a1a1c','#e8c460',0),
 ('RSUD BRIGJEND H. HASAN BASRY','KANDANGAN','#6a55b0','#ffffff',0),('IGD 24 JAM','','#d0282c','#ffffff',0),('RUMAH SAKIT CERIA KANDANGAN','','#efe2dc','#5a4a52',1),('MARKAS KODIM 1003','HULU SUNGAI SELATAN','#2b4a2c','#f2d24a',1),
 ('PUSKESMAS KANDANGAN','','#f4f6f0','#1f7a44',1),('KANTOR KECAMATAN KANDANGAN','','#f2f2ec','#2a2a2a',1),('SMP NEGERI 1 KANDANGAN','','#1f4fa0','#ffffff',1),('SMP NEGERI 2 KANDANGAN','','#1f4fa0','#ffffff',1),
 ('BADAN PENGELOLAAN KEUANGAN','DAN PENDAPATAN DAERAH','#f2f4f0','#1a2f5a',1),('KAMPUNG KULINER','SETIAP MALAM MINGGU','#c8302a','#ffe27a',1),('EXPO HULU SUNGAI SELATAN','','#1f5fb8','#ffffff',1),('DIRGAHAYU HULU SUNGAI SELATAN','2 DESEMBER','#f0c02c','#8a1a1a',1),
 ('KETUPAT KANDANGAN','','#1f6a34','#ffe27a',0),('DODOL KANDANGAN','','#5a2414','#ffd97a',0),('SATE DAN SOTO BANJAR','','#c8441a','#fff2c8',0),('ES KELAPA DAN ES TEH','','#1f8a8a','#ffffff',0),
 ('PENTOL DAN BAKSO','','#b8282c','#ffffff',0),('NASI KUNING HARUAN','','#e8b020','#5a1c10',0),('WADAI BANJAR','','#8a2c5a','#ffe6b0',0),('JAGUNG BAKAR','','#3a6a24','#fff0a0',0),
 ('SPBU JALAN SUDIRMAN','BUKA 24 JAM','#d8342c','#ffffff',0),('BANK BANUA KANDANGAN','','#0f6a5a','#ffe27a',0),('SMA NEGERI 1 KANDANGAN','','#3a4a8c','#ffffff',1),('SMK NEGERI 1 KANDANGAN','','#2a6a4a','#ffffff',1),
 ('SMA NEGERI 2 KANDANGAN','','#3a4a8c','#ffffff',1),('PERPUSTAKAAN DAERAH','HULU SUNGAI SELATAN','#f0ead8','#5a3a1c',1),('DINAS KESEHATAN','HULU SUNGAI SELATAN','#f4f6f2','#1f7a5a',1),('KELURAHAN KANDANGAN KOTA','','#f2f2ec','#2a2a2a',1),
 ('PDAM HULU SUNGAI SELATAN','','#1f6ab0','#ffffff',1),('POLSEK KANDANGAN','','#2a2a2c','#f0c84a',1),('MAL PELAYANAN PUBLIK','HULU SUNGAI SELATAN','#1f8a52','#ffffff',0),('DINAS PENDIDIKAN','DAN KEBUDAYAAN','#f4f2e8','#1f4f90',1),
 ('KANTOR PERTANAHAN','HULU SUNGAI SELATAN','#7a5a1c','#fff4d0',1),('SMA NEGERI 3 KANDANGAN','','#3a4a8c','#ffffff',1),('SMK NEGERI 2 KANDANGAN','','#2a6a4a','#ffffff',1),('DINAS PEKERJAAN UMUM','DAN TATA RUANG','#f0c02c','#1c2a5a',1),
 ('LOKSADO  →','←  TERMINAL BUS KANDANGAN','#17644a','#ffffff',1),('BANJARMASIN  ↑','LOKSADO  ↑','#17644a','#ffffff',1),('DODOL KANDANGAN','OLEH-OLEH KHAS HULU SUNGAI SELATAN','#f0c02c','#8a1a1a',0),('AYO BERSEPEDA','SETIAP MINGGU PAGI KELILING KANDANGAN','#1f6fc0','#ffffff',0),
 ('WARUNG KOPI AL FALAH','','#5a2c1a','#ffe2a0',0),('KIOS PULSA MELATI','ISI ULANG DAN AKSESORI','#3a2a8a','#ffffff',0),('JAGA KEBERSIHAN KOTA','BUANG SAMPAH PADA TEMPATNYA','#1f8a52','#ffffff',1),('SELAMAT DATANG DI KANDANGAN','KOTA KETUPAT DAN DODOL','#c8302a','#ffe27a',1),
 ('BADAN NARKOTIKA NASIONAL','KABUPATEN HULU SUNGAI SELATAN','#f4f4f0','#16181c',1),('PALANG MERAH INDONESIA','KABUPATEN HULU SUNGAI SELATAN','#f4f4f0','#b01c20',1),('UDD 24 JAM','UNIT DONOR DARAH','#f6f6f2','#c0242a',0),('SUBDENZIBANG KANDANGAN','','#35382f','#d8b048',1),
 ('BNN KABUPATEN HULU SUNGAI SELATAN','','#7cc4e0','#14306a',0),('STOP NARKOBA','HIDUP SEHAT TANPA NARKOBA','#141a48','#ffd24a',0),('KANTOR BUPATI HULU SUNGAI SELATAN','JALAN PANGERAN ANTASARI KANDANGAN','#efe9da','#2c2c2c',0),('TAMAN SEJIWA KANDANGAN','','#17644a','#ffffff',1),
 ('@palidangan','','#a3a7ab','#f0b020',0),('TAMAN PALIDANGAN SEHATI','JAGA KEBERSIHAN DAN KEINDAHAN TAMAN','#f6f6f2','#1f3f8c',1),('RUANG BERMAIN RAMAH ANAK','TAMAN PALIDANGAN SEHATI','#f0c02c','#1f4f90',1),('KAWASAN TANPA ROKOK','','#f6f6f2','#c0242a',1),
 ('MUSALA','','#17644a','#ffffff',0),('TOILET','','#1f5fb8','#ffffff',0),('RUANG LAKTASI DAN P3K','','#c84a7a','#ffffff',0),('@sampah','','#2f9a52','#ffffff',0)]
# huruf panah tidak ada di Poppins: digambar sebagai bentuk
def teks(d,x,y,s,q,fg):
    if not any(c in s for c in '→←↑'): d.text((x,y),s,font=q,fill=fg,anchor='mm'); return
    z=q.size; B2=[]; kata=''
    for c in s:
        if c in '→←↑': B2+=[kata,c]; kata=''
        else: kata+=c
    B2=[b for b in B2+[kata] if b]; L2=[z*.9 if b in '→←↑' else d.textlength(b,font=q) for b in B2]; X=x-sum(L2)/2
    for b,l in zip(B2,L2):
        if b in '→←↑':
            r=z*.38; cx=X+l/2; P=[(-r,-r*.28),(r*.1,-r*.28),(r*.1,-r*.8),(r,0),(r*.1,r*.8),(r*.1,r*.28),(-r,r*.28)]; P=[(u,v) if b=='→' else (-u,v) if b=='←' else (v,-u) for u,v in P]; d.polygon([(cx+u,y+v) for u,v in P],fill=fg)
        else: d.text((X,y),b,font=q,fill=fg,anchor='lm')
        X+=l
# baris yang digambar sendiri: huruf sambung di gapura Taman Palidangan (menyala di malam hari) dan kotak sampah pilah
def khusus(im,d,a,y,h,K):
    if a=='@sampah':
        d.rectangle((K//2,y,K,y+h-1),fill='#e07a24')
        for x,s in ((K*.25,'ORGANIK'),(K*.75,'ANORGANIK')): d.text((x,y+h*.5),s,font=ImageFont.truetype(B,int(h*.3)),fill='#ffffff',anchor='mm')
        return
    S=3; Y=os.path.dirname(os.path.abspath(__file__))+'/lib/yesteryear.ttf'; g=Image.new('RGB',(K*S,h*S),'#8f9397'); e=ImageDraw.Draw(g); H=h*S
    def tulis(s,x,z,by,w,tb):
        q=ImageFont.truetype(Y,int(z)); W=e.textlength(s,font=q)
        for k in range(int(H*.035),0,-1): e.text((x+k*.5,by+k),s,font=q,fill='#5a3410' if s[0]!='T' else '#5a1210',anchor='ls',stroke_width=int(tb),stroke_fill='#5a3410' if s[0]!='T' else '#5a1210')
        e.text((x,by),s,font=q,fill=w,anchor='ls',stroke_width=int(tb),stroke_fill=w); return x+W
    x=tulis('Taman',K*S*.03,H*.66,H*.64,'#e03030',H*.008); tulis('Palidangan Sehati',x+H*.12,H*.85,H*.72,'#f6b81c',H*.012)
    im.paste(g.resize((K,h),Image.LANCZOS),(0,y))
R=np.random.default_rng(5)
for hd in (0,1):
    K=1024 if hd else 512; h=K//8; k=K/512
    for t in range(len(L)//8):
        im=Image.new('RGB',(K,K)); d=ImageDraw.Draw(im)
        def pas(s,z,w):
            q=ImageFont.truetype(B,int(z*k))
            while d.textlength(s,font=q)>w*k: z-=1; q=ImageFont.truetype(B,int(z*k))
            return q
        for i in range(8):
            a,b,bg,fg,bk=L[t*8+i]; y=i*h; d.rectangle((0,y,K,y+h-1),fill=bg)
            if a[0]=='@': khusus(im,d,a,y,h,K); continue
            if bk: d.rectangle((4*k,y+4*k,K-4*k-1,y+h-4*k-1),outline=fg,width=int(2*k))
            x=K/2; w=474
            if 'TAQWA' in a: x=K*.37; w=340; d.text((K*.84,y+h*.47),'تقوى',font=ImageFont.truetype(AR,int(46*k)),fill=fg,anchor='mm')
            pn=any(c in a for c in '→←↑'); teks(d,x,y+h*(.31 if pn else .36 if b else .5),a,pas(a,25 if pn else 36 if b else 42,w),fg)
            if b: teks(d,x,y+h*(.69 if pn else .75),b,pas(b,25 if pn else 18,w*.9),fg)
        m=np.asarray(im).astype(float); n=G(R.standard_normal((K,K)),(18*k,3*k),mode='wrap'); n=n/n.std(); n[[y for i in range(8) if L[t*8+i][0]=='@palidangan' for y in range(i*h,i*h+h)]]=0; m*=(1+.04*n)[...,None]
        o=D+f'{"hd/" if hd else ""}tex/papankd{t+4}.webp'; Image.fromarray(np.clip(m,0,255).astype('uint8')).save(o,quality=88,method=6); print(o[-22:],os.path.getsize(o))
        if hd: im.save(f'/tmp/pk{t}.png')
