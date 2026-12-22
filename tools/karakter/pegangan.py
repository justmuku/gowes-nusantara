# Tambah pose "pegang hood" (dropbar) ke data tiap tubuh pemain tanpa membangun ulang modelnya.
# Batang hood lewat di antara jempol & telunjuk; kelingking & jari manis merangkul sisi luar, telunjuk & tengah di tuas rem.
import json, os, numpy as np
from scipy.spatial.transform import Rotation as Rt
from tubuh import *
from lemari import SPEK, OUT
def pose(T):
    H=Tangan(T); r=.0185; th=np.radians(9); A=H.m*np.cos(th)-H.k*np.sin(th); A/=np.linalg.norm(A); C=H.K[2][0]*.80+H.K[3][0]*.20-H.m*.030+H.p*(H.tp*.80+r)
    Z=A; n=-H.p-Z*(-H.p@Z); n/=np.linalg.norm(n); s=np.cross(n,Z); ro=np.radians(17); Y=n*np.cos(ro)-s*np.sin(ro); X=np.cross(Y,Z); F=np.stack([X,Y,Z],1)
    def jari(an,Q):
        for i,(a,sp) in an.items(): K=H.K[i]; ax=np.cross(K[1]-K[0],H.p); ax/=np.linalg.norm(ax); ad=H.rapat(i,.8); pu=Rt.from_rotvec(H.p*sp); Q[i]=[pu*Rt.from_rotvec(ad.apply(ax)*a[0])*ad]+[Rt.from_rotvec(ax*q) for q in a[1:]]
        return Q
    biasa={2:((.62,.62,.32),0.),3:((.78,.80,.40),0.),4:((1.02,1.10,.55),.06),5:((1.12,1.18,.6),.12)}; rem={2:((.55,.95,.5),0.),3:((.70,1.05,.55),0.),4:((1.02,1.10,.55),.06),5:((1.12,1.18,.6),.12)}
    G=[]
    for an in (biasa,rem):
        Q=jari(an,{}); K=H.K[1]; best=None
        # jempol: menempel di sisi dalam hood, ujung mengarah ke depan-bawah
        from scipy.optimize import minimize
        fl=np.cross(K[2]-K[1],K[3]-K[2]); fl/=np.linalg.norm(fl); rot=lambda x:[Rt.from_rotvec(x[:3]),Rt.from_rotvec(fl*x[3]),Rt.from_rotvec(fl*x[4])]
        def cost(x):
            pts,_=H.fk(1,rot(x)); u=np.linspace(0,1,8)[:,None]; c=0
            for j,w in ((0,.2),(1,1),(2,1.6)): q=pts[j]*(1-u)+pts[j+1]*u; h=dist_axis(q,C,A)-(r+H.f[1][j]*.95); c+=w*((h**2).mean() if j else (np.minimum(h,0)**2).mean())*1e4+(np.minimum(h,0)**2).mean()*4e4
            t=pts[3]-C; c+=((t@Y+.010)/.012)**2*.5+((t@Z-.030)/.014)**2*.5+(max(0,t@X)/.004)**2; return c+.10*(x[:3]@x[:3])+.05*(x[3]**2+x[4]**2)+4*(max(0,-.2-x[3])**2+max(0,x[3]-1.)**2+max(0,-.3-x[4])**2+max(0,x[4]-1.1)**2)
        best=min((minimize(cost,x0,method='Powell',options=dict(maxiter=6000,xtol=1e-4,ftol=1e-6)) for x0 in ([0,0,0,.2,.3],[.4,.2,0,.4,.4],[-.4,0,.3,.4,.4],[0,.5,-.3,.3,.5])),key=lambda q:q.fun); Q[1]=rot(best.x); pts,_=H.fk(1,Q[1]); print('  jempol',round(best.fun,2),'ujung',[round(float((pts[3]-C)@v)*1000) for v in (X,Y,Z)],'pangkal telunjuk',[round(float((H.K[2][0]-C)@v)*1000) for v in (X,Y,Z)])
        G.append({'q':[[round(float(v),5) for v in Q[i][j].as_quat()] for i in range(1,6) for j in range(3)],'f':F.T.round(6).tolist(),'c':C.round(6).tolist()})
    return G
if __name__=='__main__':
    for n,b in dict(pemain='pria',wanita='wanita',bapak='bapak').items():
        p=OUT+n+'.json'; j=json.load(open(p)); T=Tubuh(**SPEK[b]['t']); print(n,len(j['genggam'])); g,r=pose(T); j['genggam']=j['genggam'][:2]+[g]; j['rem']=j['rem'][:2]+[r]; json.dump(j,open(p,'w'),separators=(',',':'))
    # pegowes warga: tubuh yang sama, kaki dipendekkan; pose hood ditaruh di urutan kedua
    p=OUT+'warga.json'; j=json.load(open(p)); T=Tubuh(kaki=.87,sex='male',age={'young':1},race={'asian':.62,'african':.26,'caucasian':.12},muscle=.62,weight=.45); g,_=pose(T); j['v']['gowes']['genggam']=j['v']['gowes']['genggam'][:1]+[g]; json.dump(j,open(p,'w'),separators=(',',':'))
