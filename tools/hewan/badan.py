# Kerangka + daging hewan: tulang, kaki, dan kapsul yang dilebur jadi satu kulit.
import numpy as np, ctypes, os, subprocess
D=os.path.dirname(os.path.abspath(__file__)); SO='/tmp/medan.so'
subprocess.run(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC','-o',SO,D+'/medan.c','-lm'],check=True); LIB=ctypes.CDLL(SO); F=ctypes.POINTER(ctypes.c_float); fp=lambda a:a.ctypes.data_as(F)
A=lambda *v:np.array(v,float)
def lin(c): c=np.array([(c>>16)&255,(c>>8)&255,c&255])/255.; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
class Hewan:
    def __init__(s,nama): s.nama=nama; s.T=[]; s.ix={}; s.P=[]; s.kaki=[]; s.mata=[]; s.cat=None; s.tambah=[]
    def tulang(s,n,o,induk=None,e=None): s.ix[n]=len(s.T); s.T.append(dict(n=n,p=-1 if induk is None else s.ix[induk],o=[float(x) for x in o],e=[float(x) for x in (e if e is not None else o)])); return n
    # kapsul a->b. t = (tulang A, tulang B, dari, sampai) bila bobotnya berpindah sepanjang kapsul
    def kap(s,t,a,b,ra,rb=None,col=0xffffff,k=None,n=None,f=1.,cermin=None,s_=None):
        rb=ra if rb is None else rb; k=.45*min(ra,rb) if k is None else k; tt=(t,t,0,0) if isinstance(t,str) else t; n=A(1,0,0) if n is None else np.array(n,float)/np.linalg.norm(n)
        def add(a,b,n,tt): s.P.append(np.concatenate([a,b,[ra,rb,max(k,1e-4)],n,[f],lin(col),[s.ix[tt[0]],s.ix[tt[1]],tt[2],tt[3],s_ or .30*min(ra,rb)+.10*max(ra,rb)]]))
        a=np.array(a,float); b=np.array(b,float); add(a,b,n,tt)
        if cermin if cermin is not None else (abs(a[0])>1e-6 or abs(b[0])>1e-6): m=A(-1,1,1); g=lambda q:q[:-1]+'R' if q.endswith('L') else q; add(a*m,b*m,n*m,(g(tt[0]),g(tt[1]),tt[2],tt[3]))
        return s
    def bola(s,t,c,r,col=0xffffff,k=None,**o): return s.kap(t,c,np.array(c,float)+A(0,0,1e-4),r,r,col,k,**o)
    def kakinya(s,nama,akar,S,K,T,Fp,Tp,kutub): # S pangkal, K lutut, T pergelangan, Fp mata kaki, Tp ujung; dibuat kiri & kanan
        for sd,m in (('L',A(1,1,1)),('R',A(-1,1,1))):
            q=[np.array(v,float)*m for v in (S,K,T,Fp,Tp)]; n=[s.tulang(f'{nama}{i}{sd}',q[i],akar if i==0 else f'{nama}{i-1}{sd}',q[i+1]) for i in range(4)]; s.kaki.append(dict(b=[s.ix[x] for x in n],akar=s.ix[akar],J=[v.round(5).tolist() for v in q],k=(np.array(kutub,float)*m).tolist()))
    def kulit(s,h):
        P=np.array(s.P,'<f4'); R=np.maximum(P[:,6],P[:,7])[:,None]; lo=np.minimum(P[:,0:3],P[:,3:6]).__sub__(R).min(0)-3*h; hi=(np.maximum(P[:,0:3],P[:,3:6])+R).max(0)+3*h; n=np.ceil((hi-lo)/h).astype(int)+1; G=np.zeros(n,'<f4'); lo=lo.astype('<f4'); LIB.kisi(fp(P),len(P),fp(lo),ctypes.c_float(h),*[int(x) for x in n],fp(G))
        from skimage.measure import marching_cubes; V,I,_,_=marching_cubes(G,0.,spacing=(h,)*3,gradient_direction='ascent'); V=(V+lo).astype('<f4').copy(order='C'); nb=len(s.T); N=np.zeros_like(V); C=np.zeros_like(V); W=np.zeros((len(V),nb),'<f4'); LIB.titik(fp(P),len(P),fp(V),fp(N),fp(C),fp(W),len(V),nb,ctypes.c_float(h*.35)); return V.astype(float),N.astype(float),np.clip(C.astype(float),0,1),W.astype(float),I.astype(int)
def lihat(Ps,path,W=520,H=380,sudut=((90,8),(35,12),(0,5))): # pratinjau cepat: sinar sejajar
    import trimesh; from trimesh.ray.ray_pyembree import RayMeshIntersector; from PIL import Image
    rows=[]
    for V,N,C,I in Ps:
        ix=RayMeshIntersector(trimesh.Trimesh(V,I,process=False)); lo,hi=V.min(0),V.max(0); c=(lo+hi)/2; sz=max(hi-lo)*1.12; row=[]
        for yw,pt in sudut:
            y,p=np.radians(yw),np.radians(pt); d=-A(np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)); r=np.cross(d,A(0,1,0)); r/=np.linalg.norm(r); u=np.cross(r,d); g=sz/H; X,Y=np.meshgrid((np.arange(W)-W/2)*g,(H/2-np.arange(H))*g); O=c+X.reshape(-1,1)*r+Y.reshape(-1,1)*u-d*sz*2; loc,ir,it=ix.intersects_location(O,np.tile(d,(len(O),1)),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(V[I[it]],loc); n=(N[I[it]]*b[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); col=(C[I[it]]*b[...,None]).sum(1); L=A(.5,.75,.45); L/=np.linalg.norm(L); sh=.38+.30*np.clip(n[:,1:2]*.5+.5,0,1)+.75*np.clip((n@L)[:,None],0,1); im=np.full((W*H,3),.62); im[ir]=np.clip(col*sh,0,1)**(1/2.2); row.append(im.reshape(H,W,3))
        rows.append(np.concatenate(row,1))
    Image.fromarray((np.concatenate(rows,0)*255).astype(np.uint8)).save(path)
