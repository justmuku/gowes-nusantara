# Lukis alis langsung ke tekstur kulit (proyeksi kartu alis) + iris cokelat gelap khas Nusantara.
import numpy as np, mh, glob, trimesh
from mesh import *
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
from trimesh.ray.ray_pyembree import RayMeshIntersector
def lukis_alis(m,badan,V,nama,warna=(30,23,19),kuat=.93): # m: tekstur SxSx3 (uv penuh)
    S=m.shape[0]; p=mh.Proxy('eyebrows',nama); q=Part.dari(p.fit(V),p.F,p.T,p.FT,np.zeros((len(p.R),1))); im=np.asarray(Image.open(glob.glob(p.dir+'*.png')[0]).convert('RGBA')).astype(float)[...,3]/255
    h=badan.cp(); lo,hi=q.P.min(0)-.01,q.P.max(0)+.01; k=((h.P>lo)&(h.P<hi+np.array([0,0,.02]))).all(1); h.I=h.I[k[h.I].any(1)]; h.rapikan(); t0=h.T.min(0); t1=h.T.max(0); x0,x1=int(t0[0]*S)-2,int(t1[0]*S)+3; y0,y1=int((1-t1[1])*S)-2,int((1-t0[1])*S)+3
    uv=np.c_[h.T*S,np.zeros(len(h.T))]; yy,xx=np.mgrid[y0:y1,x0:x1]; o=np.c_[xx.ravel()+.5,S-(yy.ravel()+.5),np.full(xx.size,5.)]; ix=RayMeshIntersector(trimesh.Trimesh(uv,h.I,process=False)); loc,ir,it=ix.intersects_location(o,np.tile([0,0,-1.],(len(o),1)),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(uv[h.I[it]],loc); P=(h.P[h.I[it]]*b[...,None]).sum(1); N=(h.N[h.I[it]]*b[...,None]).sum(1)
    ex=RayMeshIntersector(trimesh.Trimesh(q.P,q.I,process=False)); l2,i2,t2=ex.intersects_location(P-N*.004,N,multiple_hits=False); bb=trimesh.triangles.points_to_barycentric(q.P[q.I[t2]],l2); u=(q.T[q.I[t2]]*bb[...,None]).sum(1); H,W=im.shape; a=im[np.clip(((1-u[:,1])*H).astype(int),0,H-1),np.clip((u[:,0]*W).astype(int),0,W-1)]; A=np.zeros(xx.size); A[ir[i2]]=a; A=gf(A.reshape(xx.shape),.8); A=np.clip(A*1.1,0,1)[...,None]*kuat; m[y0:y1,x0:x1]=m[y0:y1,x0:x1]*(1-A)+np.array(warna,float)*A; return m
def iris(path,out,s=512):
    a=np.asarray(Image.open(path).convert('RGB').resize((s,s),Image.LANCZOS)).astype(float); mx=a.max(-1); mn=a.min(-1); sat=(mx-mn)/np.maximum(mx,1); w=np.clip((sat-.38)/.25,0,1)*np.clip((190-mx)/60,0,1); w=gf(w,1.2)[...,None]; L=a.mean(-1,keepdims=True); b=np.concatenate([L*.92,L*.60,L*.40],-1)*.85; a=a*(1-w)+b*w; a=a*(1-.06*(1-w)); Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(out,quality=90)
