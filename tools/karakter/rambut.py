# Rambut pemain: dari tekstur rambut MakeHuman (CC0) dibuat peta helai untuk bahanRambut di src/bike/karakter.js, dan arah permukaannya dilembutkan.
#  R = terang gelap tiap helai (tanpa kilap bawaan), G B = arah helai di ruang uv (cos 2a, sin 2a), A = tepi yang pecah menjadi ujung-ujung helai
# python3 rambut.py  (sesudah lemari.py)
import glob, json, os, sys, numpy as np, cv2, mh
from PIL import Image
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); S=1024; G=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
def helai(n):
    f=[p for p in glob.glob(mh.DATA+f'hair/{n}/*.png') if not any(z in p for z in('thumb','normal','_ao'))][0]; im=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); a0=im[...,3]/255; L0=im[...,:3].mean(-1); L0=np.where(a0>.02,L0,0); r=lambda x:cv2.resize(x,(S,S),interpolation=cv2.INTER_AREA); A=r(a0); L=r(L0*a0)/np.maximum(r(a0),1e-3)
    ada=(A>.05).astype(np.float32); isi=G(L*ada,14)/np.maximum(G(ada,14),1e-3); X=np.where(ada>0,L,isi)
    gx=cv2.Sobel(G(X,1.),cv2.CV_32F,1,0); gy=cv2.Sobel(G(X,1.),cv2.CV_32F,0,1); w=np.clip(G(ada,2),0,1)**2; gx*=w; gy*=w; Jx,Jy,Jp=G(gx*gx,6),G(gy*gy,6),G(gx*gy,6); c,s=Jy-Jx,-2*Jp; m=np.hypot(c,s)+1e-6; koh=m/(Jx+Jy+1e-6); c,s=c/m*koh,s/m*koh; wt=ada+1e-3; c,s=G(c*wt,7),G(s*wt,7); m=np.hypot(c,s)+1e-6; c,s=c/m,s/m; th=.5*np.arctan2(s,c); dx,dy=np.cos(th).astype(np.float32),np.sin(th).astype(np.float32) # arah helai di gambar (y ke bawah)
    # serat halus: derau yang dirata-ratakan sepanjang arah helai
    rng=np.random.default_rng(5); nz=G(rng.normal(size=(S,S)),.75); nz/=nz.std(); kasar=G(rng.normal(size=(S,S)),2.2); kasar/=kasar.std(); yy,xx=np.mgrid[0:S,0:S].astype(np.float32); T=np.zeros((S,S),np.float32); K=np.zeros((S,S),np.float32); N=0
    for sg in(1,-1):
        px,py=xx.copy(),yy.copy(); vx,vy=dx*sg,dy*sg
        for k in range(26):
            T+=cv2.remap(nz,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); K+=cv2.remap(kasar,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); N+=1; ux=cv2.remap(dx,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); uy=cv2.remap(dy,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); t=np.sign(ux*vx+uy*vy); t[t==0]=1; vx,vy=ux*t,uy*t; px+=vx*1.3; py+=vy*1.3
    T/=T.std(); K/=K.std(); lo=G(X*ada,20)/np.maximum(G(ada,20),1e-3); hp=np.clip(X/np.maximum(lo,8),.35,1.9)-1; hp/=hp[ada>0].std(); q=.62*hp+.58*T+.42*K; q=(q-q[ada>0].mean())/q[ada>0].std(); lum=np.clip(.5+.165*q+.03*np.clip(q,0,3)**2,.06,1)
    # tepi: di daerah pudar, helai yang terang bertahan lebih jauh daripada celahnya
    ujung=np.clip(.55*T+.65*K,-2,2); band=np.clip(1-np.abs(A-.45)/.45,0,1); A2=np.clip(A+.20*ujung*band,0,1); lum=np.where(ada>0,lum,G(lum*ada,5)/np.maximum(G(ada,5),1e-3)); c2,s2=np.cos(-2*th),np.sin(-2*th)
    o=np.stack([lum*255,(c2*.5+.5)*255,(s2*.5+.5)*255,A2*255],-1); Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(CH+f'rambut_{n}.webp',quality=78,method=6,exact=True); print(n,os.path.getsize(CH+f'rambut_{n}.webp')//1024,'KB'); return o
SM=('short01','short02','short03','short04','ponytail01','bob01','long01','bob02','afro01','braid01'); PL=[n for n in SM if n in sys.argv]; P=[helai(n) for n in PL or SM] # sebut nama untuk membuat ulang sebagian saja
if PL: sys.exit()
if len(sys.argv)>1: Image.fromarray(np.vstack([np.hstack([cv2.resize(np.repeat(p[...,:1],3,-1)*(p[...,3:]/255),(480,480),interpolation=cv2.INTER_AREA) for p in P[k:k+4]]+[np.zeros((480,480,3))]*(4-len(P[k:k+4]))) for k in(0,4)]).astype(np.uint8)).save(sys.argv[1])
# arah permukaan: kartu-kartu kecil mengikuti lengkung kepala, supaya kilapnya menyambung
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for n in('pemain','pria','wanita','bapak'):
    J=json.load(open(CH+n+'.json')); B=bytearray(open(CH+n+'.bin','rb').read())
    if J.get('helai'): continue
    J0=J if 'sendi' in J else json.load(open(CH+'pemain.json')); c=np.array(J0['sendi']['head'])+[0,.075,0]
    for k,m in J['bagian'].items():
        if not(k.startswith('rambut') or k=='rbawah'): continue
        q=m['n']; P=np.frombuffer(bytes(B[m['p']:m['p']+q*8]),'<u2').reshape(-1,4)[:,:3]/65535*m['sc']+m['lo']; N=np.frombuffer(bytes(B[m['no']:m['no']+q*4]),'i1').reshape(-1,4)[:,:3]/127; r=P-c; d=np.linalg.norm(r,axis=1,keepdims=True); r=r/(d+1e-9); w=.72*((1-sm(.112,.132,d[:,0]))*sm(-.102,-.084,P[:,2]-c[2]))[:,None]; s=np.where((N*r).sum(1,keepdims=True)<0,-1,1); N=N*np.where(w>.36,s,1)*(1-w)+r*w; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; B[m['no']:m['no']+q*4]=np.c_[np.round(N*127).astype('i1'),np.zeros(q,'i1')].tobytes()
    J['helai']=1; open(CH+n+'.bin','wb').write(B); json.dump(J,open(CH+n+'.json','w'),separators=(',',':'))
