# Tubuh dasar + rangka ringkas + penyelesai genggaman jari.
import numpy as np, mh
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Rt
JARI=[f'finger{i}-{j}' for i in range(1,6) for j in range(1,4)]
SISI=['clavicle','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist']+JARI+['upperleg01','upperleg02','lowerleg01','lowerleg02','foot']
TENGAH=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','jaw','orbicularis03.L','orbicularis03.R']
TULANG=TENGAH+[b+'.L' for b in SISI]+[b+'.R' for b in SISI]; IX={b:i for i,b in enumerate(TULANG)}
def induk(b):
    while b not in IX:
        if b.startswith('shoulder01'): return 'clavicle'+b[-2:]
        b=mh.SK['bones'][b]['parent']
    return b
def bobot(V):
    W=np.zeros((len(V),len(TULANG)))
    for b,l in mh.WT.items():
        a=np.array(l); i=a[:,0].astype(int); np.add.at(W[:,IX[induk(b)]],i,a[:,1])
    s=W.sum(1); bad=s<.5; good=np.where(~bad[:13380])[0]; t=cKDTree(V[good]); _,k=t.query(V[bad]); W[bad]=W[good[k]]; return W/W.sum(1,keepdims=True)
class Tubuh:
    def __init__(s,kaki=.87,**k):
        V=mh.morph(**k); J=mh.bone_ht(V); L=lambda a,b:np.linalg.norm(J[b][0]-J[a][0]); leg=L('upperleg01.L','lowerleg01.L')+L('lowerleg01.L','foot.L'); s.sk=(kaki/leg if kaki else .1); V=V*s.sk; y0=V[:13380,1].min(); V[:,1]-=y0; s.V=V; s.W=bobot(V); s.J=mh.bone_ht(V); s.y0=y0
        print('skala',round(s.sk,4),'tinggi',round(V[:13380,1].max(),3),'paha',L('upperleg01.L','lowerleg01.L')*s.sk,'betis',L('lowerleg01.L','foot.L')*s.sk,'lengan',L('upperarm01.L','lowerarm01.L')*s.sk,'hasta',L('lowerarm01.L','wrist.L')*s.sk)
    def sendi(s):
        J=s.J; o={b:J[b][0].round(5).tolist() for b in TULANG}
        for q in 'LR':
            for i in range(1,6): o[f'ujung{i}.{q}']=J[f'finger{i}-3.{q}'][1].round(5).tolist()
        o['puncak']=J['head'][1].round(5).tolist(); return o
def dist_axis(p,C,A): d=p-C; d=d-A*(d@A)[...,None]; return np.linalg.norm(d,axis=-1)
class Tangan: # tangan kiri; hasil dalam ruang istirahat tangan
    def __init__(s,T):
        J=T.J; s.T=T; s.w=J['wrist.L'][0]; s.K={i:[J[f'finger{i}-{j}.L'][0] for j in (1,2,3)]+[J[f'finger{i}-3.L'][1]] for i in range(1,6)}
        V=T.V[:13380]; W=T.W[:13380]
        k2,k5=s.K[2][0],s.K[5][0]; mc=(s.K[2][0]+s.K[3][0]+s.K[4][0]+k5)/4; s.m=(mc-s.w)/np.linalg.norm(mc-s.w); k=k5-k2; s.k=(k-s.m*(k@s.m)); s.k/=np.linalg.norm(s.k); n=np.cross(s.m,s.k); curl=(s.K[3][3]-s.K[3][2])/np.linalg.norm(s.K[3][3]-s.K[3][2])-(s.K[3][1]-s.K[3][0])/np.linalg.norm(s.K[3][1]-s.K[3][0]); s.p=n*np.sign(n@curl); s.mc=mc; s.pp=s.p
        # radius tiap ruas dari kulit
        s.f={}; 
        for i in range(1,6):
            r=[]
            for j in (1,2,3): # jarak tulang ke kulit sisi telapak, di tengah ruas
                m=W[:,IX[f'finger{i}-{j}.L']]>.6; a=s.K[i][j-1]; b=s.K[i][j]; L=np.linalg.norm(b-a); u=(b-a)/L; n=s.pp-u*(s.pp@u); n/=np.linalg.norm(n); q=V[m]-a; t=q@u/L; g=(t>.25)&(t<.8); x=(q@n)[g]; w=np.linalg.norm(q-np.outer(q@u,u),axis=1)[g]; r.append(float(x.max()) if i>1 else float(np.median(w)))
            s.f[i]=r
        d=V[W[:,IX['wrist.L']]>.8]; pr=(d-mc)@s.p; near=(np.abs((d-mc)@s.m+.010)<.010)&((d-mc)@s.k>-.012); s.tp=np.percentile(pr[near],92); print('ruas jari',{i:[round(x*1e3,1) for x in r] for i,r in s.f.items()},'tebal telapak',round(s.tp*1e3,1),'mm')
    def fk(s,i,R): # R: 3 rotasi lokal (ruang istirahat) -> titik & matriks
        K=s.K[i]; M=np.eye(4); out=[]; pts=[K[0]]
        for j in range(3):
            X=np.eye(4); X[:3,:3]=R[j].as_matrix(); X[:3,3]=K[j]-X[:3,:3]@K[j]; M=M@X; out.append(M.copy()); pts.append((M@np.r_[K[j+1],1])[:3])
        return np.array(pts),out
    def rapat(s,i,k): # rapatkan jari ke arah jari tengah
        fl=lambda q:(lambda d:(lambda e:e/np.linalg.norm(e))(d-s.p*(d@s.p)))(s.K[q][2]-s.K[q][0]); a,b=fl(i),fl(3)*.7+fl(4)*.3; b/=np.linalg.norm(b); return Rt.from_rotvec(s.p*(np.arctan2(np.cross(a,b)@s.p,a@b)*k))
    def genggam(s,C,A,r,longgar={},tk=None,rapat=.8,tekan=.78):
        A=A/np.linalg.norm(A); P={}; 
        for i in (2,3,4,5):
            K=s.K[i]; d=(K[1]-K[0])/np.linalg.norm(K[1]-K[0]); ad=s.rapat(i,rapat); ax=np.cross(d,s.p); ax/=np.linalg.norm(ax); ax1=ad.apply(ax); th=[0,0,0]; lim=[1.65,1.9,1.35]; lo=[-.35,-.1,-.05]
            for j in range(3):
                D=r+s.f[i][j]*tekan+longgar.get(i,0); best=lim[j]
                for a in np.arange(lo[j],lim[j],.01):
                    t=th[:j]+[a]+[0]*(2-j); pts,_=s.fk(i,[Rt.from_rotvec(ax1*t[0])*ad,Rt.from_rotvec(ax*t[1]),Rt.from_rotvec(ax*t[2])]); u=np.linspace(0,1,14)[:,None]; seg=np.concatenate([pts[q]*(1-u)+pts[q+1]*u for q in range(j,3)])[2:]
                    if dist_axis(seg,C,A).min()<D: best=a; break
                th[j]=max(lo[j],best-.0)
            P[i]=(ax,th,[Rt.from_rotvec(ax1*th[0])*ad,Rt.from_rotvec(ax*th[1]),Rt.from_rotvec(ax*th[2])])
        # jempol: cari 5 sudut agar ruas menempel batang di sisi berlawanan
        K=s.K[1]; d=(K[1]-K[0])/np.linalg.norm(K[1]-K[0]); b1=np.cross(d,s.p); b1/=np.linalg.norm(b1); e=(K[3]-K[2]); fl=np.cross(K[2]-K[1],K[3]-K[2]); fl/=np.linalg.norm(fl); f=s.f[1]; ref=s.mc-C; ref-=A*(ref@A); ref/=np.linalg.norm(ref); side=np.cross(A,ref) # sudut diukur dari punggung batang
        fd=[s.fk(i,P[i][2])[0] for i in (2,3)]
        def rot(x): return [Rt.from_rotvec(x[:3]),Rt.from_rotvec(fl*x[3]),Rt.from_rotvec(fl*x[4])]
        def cost(x):
            pts,_=s.fk(1,rot(x)); u=np.linspace(0,1,8)[:,None]; c=0
            for j,w in ((0,.3),(1,1),(2,1.4)):
                q=pts[j]*(1-u)+pts[j+1]*u; h=dist_axis(q,C,A)-(r+f[j]*.95); c+=w*((h**2).mean() if j else (np.minimum(h,0)**2).mean())*1e4+((np.minimum(h,0))**2).mean()*4e4
            t=pts[3]-C; an=np.arctan2(t@side,t@ref); al=t@A; c+=tk['w']*(np.angle(np.exp(1j*(an-tk['a'])))**2)+((al-tk['z'])/.012)**2*.35
            for F in fd: # jangan menembus jari
                for q in range(2,4):
                    g=np.linalg.norm((pts[2]*(1-u)+pts[3]*u)[:,None]-(F[q-1]*(1-u)+F[q]*u)[None],axis=-1).min(); c+=max(0,.0145-g)**2*3e4
            return c+.12*(x[:3]@x[:3])+.05*(x[3]**2+x[4]**2)+4*(max(0,-.25-x[3])**2+max(0,x[3]-1.1)**2+max(0,-.3-x[4])**2+max(0,x[4]-1.3)**2)
        best=min((minimize(cost,x0,method='Powell',options=dict(maxiter=6000,xtol=1e-4,ftol=1e-6)) for x0 in ([0,0,0,.2,.3],[.4,.2,0,.4,.4],[-.4,0,.3,.4,.4],[0,.5,-.3,.3,.5])),key=lambda q:q.fun); print('  jempol',round(best.fun,3),best.x.round(2),{i:np.round(P[i][1],2).tolist() for i in P})
        Q={1:rot(best.x)}
        for i in (2,3,4,5): Q[i]=P[i][2]
        return Q
    def pose(s,Q,F): # F: matriks 3x3 kolom = sumbu bingkai batang dlm ruang tangan; C pusat
        return {'q':[[round(float(v),5) for v in Q[i][j].as_quat()] for i in range(1,6) for j in range(3)]}
