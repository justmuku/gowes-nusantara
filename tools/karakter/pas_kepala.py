# Penutup kepala Sari dipaskan dari helm, helm aero, topi, dan tali milik Bagas: tiap titik dipindah menurut jaraknya dari kulit kepala, jadi letaknya terhadap mata, telinga, dan dagu sama.
# Kerudungnya dirapikan (kain merentang di depan dan belakang telinga), lalu dibuatkan tali yang melilit di luar kain dan tabel tebal kain utk menaikkan helm di atas kerudung.
# Pak Slamet memakai cara yang sama, tanpa kerudung. python3 pas_kepala.py wanita|bapak  (sekali jalan; masukannya <orang>.bin & pemain.bin di public/char)
import json, os, sys, numpy as np, trimesh
from scipy.ndimage import gaussian_filter, map_coordinates as mc
from trimesh.ray.ray_pyembree import RayMeshIntersector
from trimesh.proximity import ProximityQuery
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); S=dict(p=8,no=4,uv=4,ao=1,zn=1,ix=0,si=4,sw=4)
ORG=sys.argv[1]; JW=json.load(open(CH+ORG+'.json')); BW=open(CH+ORG+'.bin','rb').read(); JP=json.load(open(CH+'pemain.json')); BP=open(CH+'pemain.bin','rb').read()
if JW.get('pas'): sys.exit('sudah pernah dipaskan')
def titik(J,B,k): m=J['bagian'][k]; return np.frombuffer(B,'<u2',m['n']*4,m['p']).reshape(-1,4)[:,:3]/65535*m['sc']+m['lo']
def segi(J,B,k): m=J['bagian'][k]; return np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int)
def arah(P,I): # normal halus, dilas pada titik yang sama letaknya
    _,g=np.unique(np.round(P,5),axis=0,return_inverse=True); g=g.ravel(); t=P[I]; f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); N=np.zeros((g.max()+1,3)); [np.add.at(N,g[I[:,k]],f) for k in range(3)]; N=N[g]; return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
eP,eW=titik(JP,BP,'mata').mean(0),titik(JW,BW,'mata').mean(0); cP=np.array([0,1.688,.045]); cW=cP+(eW-eP)*[0,1,1]; NT,NP=96,48; PH0=-.75
def jari(P,I,c,telinga=True): # jarak permukaan terluar dari pusat kepala per arah
    ix=RayMeshIntersector(trimesh.Trimesh(P,I,process=False)); th=np.arange(NT)/NT*2*np.pi; ph=np.linspace(PH0,np.pi/2,NP); T,F=np.meshgrid(th,ph,indexing='ij'); d=np.stack([np.cos(F)*np.sin(T),np.sin(F),np.cos(F)*np.cos(T)],-1).reshape(-1,3); o=c+d*.4; loc,ir,_=ix.intersects_location(o,-d,multiple_hits=False); r=np.full(len(o),np.nan); r[ir]=np.linalg.norm(loc-c,axis=1); r=r.reshape(NT,NP); r[r>.2]=np.nan
    kup=np.abs(np.abs(T-np.pi)-np.pi/2)<.42
    for j in range(NP):
        b=np.isnan(r[:,j])|(kup[:,j]&(ph[j]<.05) if telinga else False); g=np.where(~b)[0]; r[:,j]=np.interp(np.arange(NT),np.r_[g-NT,g,g+NT],np.tile(r[g,j],3)) if len(g) else np.nan
    for j in range(NP-1,-1,-1):
        if np.isnan(r[0,j]): r[:,j]=r[:,j+1]
    r=.5*(r+r[(-np.arange(NT))%NT]); return gaussian_filter(r,(2.,1.4),mode=('wrap','nearest'))
def ambil(r,th,ph): return mc(r,[(th/(2*np.pi)*NT)%NT,np.clip((ph-PH0)/(np.pi/2-PH0),0,1)*(NP-1)],order=1,mode='grid-wrap')
def polar(P,c): d=P-c; r=np.linalg.norm(d,axis=1); return np.arctan2(d[:,0],d[:,2]),np.arcsin(np.clip(d[:,1]/r,-1,1)),r,d/r[:,None]
kP,kW=(titik(JP,BP,'kepala'),segi(JP,BP,'kepala')),(titik(JW,BW,'kepala'),segi(JW,BW,'kepala')); RP,RW=jari(*kP,cP),jari(*kW,cW); print('jari kepala',RP.mean().round(4),RW.mean().round(4),'pusat',cW.round(4))
baru={}
def catat(k,P,I,m0,B0,J0,extra=(),N=None): # tulis bagian k: titik & arah baru, sisanya disalin
    m=J0['bagian'][m0]; n=m['n']; A={a:B0[m[a]:m[a]+(m['ni']*2 if a=='ix' else n*S[a])] for a in S if a in m}; lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); q=np.round((P-lo)/sc*65535).astype('<u2'); A['p']=np.c_[q,np.zeros(n,'<u2')].astype('<u2').tobytes()
    if N is not None: A['no']=np.c_[np.round(N*127).astype('i1'),np.zeros(n,'i1')].tobytes()
    baru[k]=({**{a:m[a] for a in('n','ni','tl','ts')},'lo':lo.round(6).tolist(),'sc':sc.round(6).tolist()},A)
def putar(N0,d0,d1): return N0
for k in('helm','aero','topi'):
    P=titik(JP,BP,k); th,ph,r,d=polar(P,cP); k0=.965 if ORG=='wanita' else 1.; q=cW+d*(ambil(RW,th,ph)+(r-ambil(RP,th,ph))*k0)[:,None]; catat(k,q,None,k,BP,JP); print(k,'y',q[:,1].min().round(3),q[:,1].max().round(3),'lama',titik(JW,BW,k)[:,1].min().round(3))
# tali: pita dari sisi helm ke bawah telinga, lalu ke bawah dagu, menempel di permukaan
def tali(tm,naik,geser=(0,0,0),lebar=.0060):
    q=ProximityQuery(tm); pts=[]; g0=np.array(geser)
    f=lambda x,y,z:cW+(np.array([x,y,z])-cP)*([.965,1,.95] if ORG=='wanita' else [1,1,1])+g0
    dg=kW[0][(np.abs(kW[0][:,0])<.008)&(kW[0][:,1]>eW[1]-.14)&(kW[0][:,1]<eW[1]-.06)]; bd=dg[np.argmax(dg[:,2]-1.1*dg[:,1])] # titik di bawah dagu
    O=[]
    def pita(A):
        A=np.array(A,float); t=np.linspace(0,1,26); u=np.linspace(0,1,len(A)); C=np.stack([gaussian_filter(np.interp(t,u,A[:,i]),1.6,mode='nearest') for i in range(3)],1); C[0]=A[0]; C[-1]=A[-1]
        for _ in range(3):
            cp,ds,tr=q.on_surface(C); n=tm.face_normals[tr]; s=((C-cp)*n).sum(1); C=np.where((s<naik)[:,None],cp+n*naik,C); C[1:-1]=.25*C[:-2]+.5*C[1:-1]+.25*C[2:]
        cp,ds,tr=q.on_surface(C); n=tm.face_normals[tr]; s=((C-cp)*n).sum(1); C=np.where((s<naik)[:,None],cp+n*naik,C); n=gaussian_filter(n,(2,0),mode='nearest'); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); n-=T*(n*T).sum(1,keepdims=True); n/=np.linalg.norm(n,axis=1,keepdims=True); b=np.cross(T,n); O.append((C-b*lebar,C+b*lebar,n))
    for g in(1,-1):
        Y=f(g*.076,1.600,.058); pita([f(g*.082,1.712,.096),f(g*.080,1.655,.086),Y]); pita([f(g*.086,1.700,-.014),f(g*.082,1.640,.006),Y]); pita([Y,Y*[.80,0,0]+[0,(Y[1]+bd[1])/2-.006,Y[2]*.5+bd[2]*.5-.004],[g*.026,bd[1]-.001,bd[2]-.012],[0,bd[1]-.004,bd[2]-.010]])
    P=np.concatenate([np.r_[a,b] for a,b,_ in O]); N=np.concatenate([np.r_[n,n] for *_,n in O]); return P,N,bd
mT=JP['bagian']['tali']
def simpanTali(k,P,N): # susunan titik di berkas sudah diurutkan ulang, jadi segitiganya ditulis baru
    n=len(P); I=[]
    for s in range(6):
        for i in range(25): a=s*52+i; I+=[[a,a+1,a+26],[a+26,a+1,a+27]]
    I=np.array(I); lo=P.min(0); sc=P.max(0)-lo; q=np.round((P-lo)/sc*65535).astype('<u2'); A=dict(p=np.c_[q,np.zeros(n,'<u2')].astype('<u2').tobytes(),no=np.c_[np.round(N*127).astype('i1'),np.zeros(n,'i1')].tobytes(),uv=np.zeros((n,2),'<u2').tobytes(),ao=np.full(n,235,'u1').tobytes(),zn=np.full(n,3,'u1').tobytes(),ix=I.astype('<u2').tobytes())
    baru[k]=({'n':n,'ni':I.size,'lo':lo.round(6).tolist(),'sc':sc.round(6).tolist(),'tl':[0,0],'ts':[1e-6,1e-6]},A)
P,N,bd=tali(trimesh.Trimesh(*kW,process=False),.0022); simpanTali('tali',P,N); print('bawah dagu',bd.round(3))
# kerudung: tiap irisan mendatar setinggi telinga dibungkus rentang cembung, kain tidak lagi mencetak bentuk telinga
from scipy.spatial import ConvexHull
def rentang(P,I):
    y0,y1=eW[1]-.075,eW[1]+.03; Q=P.copy(); ys=np.arange(y0-.03,y1+.04,.006); TH=np.linspace(-np.pi,np.pi,181)[:-1]; H=np.zeros((len(ys),180)); m=trimesh.Trimesh(P,I,process=False); cz=.040
    U=np.zeros_like(H)
    for a,y in enumerate(ys):
        p=trimesh.intersections.mesh_plane(m,[0,1,0],[0,y,0]).reshape(-1,3)[:,[0,2]]-[0,cz]; hv=p[ConvexHull(p).vertices]; d=np.c_[np.sin(TH),np.cos(TH)]; e1=np.roll(hv,-1,0); nn=np.c_[(e1-hv)[:,1],-(e1-hv)[:,0]]; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12; k=(nn*hv).sum(1); c=d@nn.T; H[a]=np.where(c>1e-6,k/np.maximum(c,1e-6),9).min(1); rr=np.linalg.norm(p,axis=1); aa=np.arctan2(p[:,0],p[:,1]); jj=((aa+np.pi)/(2*np.pi)*180).astype(int)%180; u=np.zeros(180); np.maximum.at(u,jj,rr); g=np.where(u>0)[0]; U[a]=np.interp(np.arange(180),np.r_[g-180,g,g+180],np.tile(u[g],3))
    D=np.maximum(0,H-U); D=gaussian_filter(np.minimum(D,.02),(1.5,2.5),mode=('nearest','wrap')); th=np.arctan2(P[:,0],P[:,2]-cz); dl=mc(D,[(P[:,1]-ys[0])/.006,((th+np.pi)/(2*np.pi)*180-.5)%180],order=1,mode='grid-wrap'); dl=np.where((P[:,1]<ys[0])|(P[:,1]>ys[-1]),0,dl); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); w=sm(y0-.03,y0+.01,P[:,1])*(1-sm(y1,y1+.035,P[:,1]))*sm(.75,1.05,np.abs(th)); r=np.linalg.norm(P[:,[0,2]]-[0,cz],axis=1); dl=dl*w*(r>.05); Q[:,0]+=np.sin(th)*dl; Q[:,2]+=np.cos(th)*dl; lh=eW[1]-.150; b=np.abs(np.arctan2(P[:,0],P[:,2]-.0)); gs=.008*np.exp(-((P[:,1]-lh)/.045)**2)*sm(1.2,2.,b); Q[:,0]+=np.sin(np.arctan2(P[:,0],P[:,2]))*gs; Q[:,2]+=np.cos(np.arctan2(P[:,0],P[:,2]))*gs; print('kain digeser paling jauh',(dl.max()*1000).round(1),'mm'); return Q
if ORG=='wanita':
    K={}
    for k in('kerudung','kerudung2'): P,I=titik(JW,BW,k),segi(JW,BW,k); Q=rentang(P,I); N0=arah(P,I); K[k]=(Q,I); catat(k,Q,None,k,BW,JW,N=arah(Q,I))
    Q,I=K['kerudung']; RK=jari(Q,I,cW,False); dK=np.clip(RK-RW,.002,.03); dK=gaussian_filter(dK,(2,1.5),mode=('wrap','nearest')); print('tebal kain di atas kulit',dK[:,NP//2:].min().round(4),dK[:,NP//2:].max().round(4))
    P,N,_=tali(trimesh.Trimesh(np.r_[Q,K['kerudung2'][0]],np.r_[I,K['kerudung2'][1]+len(Q)],process=False),.0026,(0,.004,0)); simpanTali('tali2',P,N)
    JW['tudung']={'c':cW.round(5).tolist(),'ph':PH0,'nt':NT//2,'np':NP//2,'d':np.round(dK[::2,::2]*1e4).astype(int).ravel().tolist()}
JW['pas']=1
out=bytearray(); H={}
for k in list(JW['bagian'])+[k for k in baru if k not in JW['bagian']]:
    m,A=baru[k] if k in baru else (JW['bagian'][k],None); m=dict(m)
    if A is None: A={a:BW[m[a]:m[a]+(m['ni']*2 if a=='ix' else m['n']*S[a])] for a in S if a in m}
    for a in A:
        while len(out)%4: out.append(0)
        m[a]=len(out); out+=A[a]
    H[k]=m
JW['bagian']=H
while len(out)%4: out.append(0)
open(CH+ORG+'.bin','wb').write(out); json.dump(JW,open(CH+ORG+'.json','w'),separators=(',',':')); print(ORG,len(BW),'->',len(out))
