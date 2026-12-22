# Rakit semua hewan -> public/model/hewan.bin + .json, dan tekstur bulu & sisik. Jalankan: python3 tools/hewan/buat.py
import sys,os,json; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../karakter')); from badan import *; import ungulata,anatomi,lain; from busana import sederhana; from mesh import ao; import cv2; from PIL import Image
AK=os.path.join(D,'../../public'); URUT=[(anatomi,'kerbau',8000),(anatomi,'sapi',7600),(ungulata,'kambing',2200),(anatomi,'kuda',8000),(anatomi,'rusa',6600),(lain,'kucing',2000),(lain,'anjing',2200),(lain,'monyet',2400),(lain,'komodo',7000),(lain,'biawak',4200),(lain,'jago',1900),(lain,'ayamb',1500),(lain,'pitik',500),(lain,'bebek',1400),(lain,'kuntul',1200),(lain,'merpati',1000),(lain,'merak',2400)]
def tekstur():
    N=512; r=np.random.default_rng(5); w=lambda s,k:(lambda n:(n-n.mean())/n.std())(cv2.GaussianBlur(np.tile(r.normal(0,1,(N,N)).astype('f4'),(3,3)),(0,0),s[0],sigmaY=s[1])[N:2*N,N:2*N]*k)
    b=.90+.048*w((7,.9),1)+.030*w((18,2.2),1)+.03*w((40,40),1); Image.fromarray(np.clip(np.dstack([b,b,b*.995])*255,0,255).astype('u1')).save(AK+'/tex/bulu.webp',quality=84,method=6)
    from scipy.spatial import cKDTree; h=np.full((N,N),.90,'f4'); Yg,Xg=np.mgrid[0:N,0:N]+.5 # kulit kerbau: retakan halus + bulu jarang
    for g,am in ((26,.16),(11,.09)): m=N//g; q=(np.stack(np.meshgrid(np.arange(m),np.arange(m)),-1).reshape(-1,2)+r.uniform(.08,.92,(m*m,2)))*(N/m); q=np.concatenate([q+[i*N,j*N] for i in (-1,0,1) for j in (-1,0,1)]); dq,_=cKDTree(q).query(np.c_[(Xg+3*np.sin(Yg*2*np.pi*6/N)).ravel(),Yg.ravel()*1.0],k=2); e=(dq[:,1]-dq[:,0]).reshape(N,N)/(N/m); h-=am*np.exp(-(e/.10)**2)
    h=h+.022*w((14,14),1)+.020*w((1.2,1.2),1); im=cv2.cvtColor(np.clip(h*255,0,255).astype('u1'),cv2.COLOR_GRAY2BGR)
    for _ in range(900): x,y=r.uniform(0,N,2); L=r.uniform(12,30); a=r.normal(.25,.25); v=int(r.uniform(90,170)); [cv2.line(im,(int((x+ox)*16),int((y+oy)*16)),(int((x+ox-L*np.cos(a))*16),int((y+oy+L*np.sin(a))*16)),(v,v,v),1,cv2.LINE_AA,4) for ox in (0,N) for oy in (0,-N)]
    Image.fromarray(im).save(AK+'/tex/hide.webp',quality=84,method=6)
    g=16; S=N//g; y,x=np.mgrid[0:N,0:N].astype('f4'); a=np.full((N,N),9.,'f4'); hh=np.zeros((N,N),'f4')
    for j in range(-1,S+1):
        for i in range(-1,S+1): q=np.random.default_rng((j%S)*97+(i%S)); cx=(i+.5+(j%2)*.5+q.uniform(-.16,.16))*g; cy=(j+.5+q.uniform(-.16,.16))*g; x0,x1,y0,y1=[int(np.clip(v,0,N)) for v in (cx-g*1.6,cx+g*1.6,cy-g*1.6,cy+g*1.6)]; d=np.hypot((x[y0:y1,x0:x1]-cx)/1.05,(y[y0:y1,x0:x1]-cy)/.95)/g; m=d<a[y0:y1,x0:x1]; a[y0:y1,x0:x1][m]=d[m]; hh[y0:y1,x0:x1][m]=q.uniform(-.09,.09)
    c=np.clip(1.10-1.05*np.clip(a,0,1)**2.2,.42,1.)*.92+hh+.02*w((2,2),1); Image.fromarray(np.clip(np.dstack([c,c,c])*255,0,255).astype('u1')).save(AK+'/tex/sisik.webp',quality=84,method=6)
class Bg: pass
def main():
    tekstur(); tg=[]; X=[]
    for mod,n,T in URUT:
        H=getattr(mod,n)(); P=np.array(H.P); hg=max((np.maximum(P[:,1],P[:,4])).max(),.45*np.ptp(np.r_[P[:,2],P[:,5]])); V,N,C,W,I=H.kulit(hg/(150 if mod is anatomi else 120 if H.LS else 105)); C=np.clip(H.cat(V,N,C),0,1) if H.cat else C; u=H.uk; C=C+(lin(u['mk'])-C)*np.clip(((V-u['K1'])@(u['d']/np.linalg.norm(u['d']))+u['q2']*.10)/(u['q2']*.45),0,1)[:,None] if 'mk' in u else C; p=Bg(); p.P,p.N,p.C,p.W,p.I=V,N,C,W,I; p.K=None; sk=1/max(np.ptp(V,axis=0)); q=np.c_[N,C]; X.append((H,p)); tg.append((p,q,[.35]*3+[.7]*3,[T,max(T//4,900) if T>4000 else T//4,T//14],.08))
    L=sederhana(tg,'kasar'); b=bytearray(); J={}
    def put(x):
        while len(b)%4: b.append(0)
        k=len(b); b.extend(x.tobytes()); return k
    for (H,p),LL in zip(X,L):
        M=J[H.nama]=dict(t=[dict(n=t['n'],p=t['p'],o=[round(v,4) for v in t['o']],e=[round(v,4) for v in t['e']]) for t in H.T],k=[dict(b=k['b'],a=k['akar'],J=[[round(v,4) for v in q] for q in k['J']],q=k['k']) for k in H.kaki],tex=H.tex[0],l=[])
        import trimesh
        for li,I in enumerate(LL):
            u,inv=np.unique(I.reshape(-1),return_inverse=True); I=inv.reshape(-1,3); P,N,C,W=p.P[u],p.N[u],p.C[u],p.W[u]; e=Bg(); e.P,e.N,e.I=P,N,I; e.A=np.zeros((len(P),1)); gt=Bg(); g=4.; gt.P=np.array([[-g,0,-g],[g,0,-g],[g,0,g],[-g,0,g]],float); gt.I=np.array([[0,2,1],[0,3,2]]); s=np.ptp(P[:,1]); ao([e],[e,gt],ray=28,jarak=s*.4,eps=s*.004); C=C*(.42+.58*e.A[:,:1]); Rg=np.full(len(P),.82)
            for c,r,t in (H.mata if li<2 else []):
                for sd in (1,-1): ic=trimesh.creation.icosphere(1 if li==0 else 0,r); k=len(P); m=len(ic.vertices); P=np.r_[P,ic.vertices+np.array(c)*[sd,1,1]]; N=np.r_[N,ic.vertices/r]; C=np.r_[C,np.tile(lin(0x15100c),(m,1))]; w=np.zeros((m,W.shape[1])); w[:,H.ix[t]]=1; W=np.r_[W,w]; I=np.r_[I,ic.faces+k]; Rg=np.r_[Rg,np.full(m,.12)]
            o=np.argsort(-W,1)[:,:4]; ww=np.take_along_axis(W,o,1); ww/=ww.sum(1,keepdims=True); wq=np.round(ww*255).astype(int); wq[:,0]+=255-wq.sum(1); lo=P.min(0); sc=np.maximum(np.ptp(P,axis=0),1e-6); s=H.tex[1]
            M['l'].append(dict(n=len(P),ni=int(I.size),lo=lo.round(5).tolist(),sc=sc.round(5).tolist(),p=put(np.round((P-lo)/sc*65535).astype('<u2')),no=put(np.c_[np.round(N*127),np.zeros(len(P))].astype('i1')),uv=put(np.c_[(P[:,2]-.8*np.abs(P[:,0]))*s,(P[:,1]+.5*np.abs(P[:,0]))*s].astype('<f2')),c=put(np.c_[np.round(np.sqrt(np.clip(C,0,1))*255),np.round(Rg*255)].astype('u1')),bi=put(o.astype('u1')),bw=put(wq.astype('u1')),ix=put(I.astype('<u2'))))
        print(H.nama,[(x['ni']//3,x['n']) for x in M['l']],len(H.T),'tulang')
    open(AK+'/model/hewan.bin','wb').write(b); json.dump(J,open(AK+'/model/hewan.json','w'),separators=(',',':')); print(len(b))
main()
