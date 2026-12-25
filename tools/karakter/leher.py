# Merapikan kulit leher pemain: bercak gelap dan garis sambungan pola kulit di bawah rahang diganti satu nada yang menyambung dari rahang ke dada. Wajah tidak disentuh.
# python3 leher.py  (sesudah pemain.py dan lemari.py; mengubah kepala.webp, kepala_wanita.webp, kepala_bapak.webp)
import json, os, sys, numpy as np, trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); ASAL=os.environ.get('ASAL') or CH; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for n,t in (('pemain','kepala'),('wanita','kepala_wanita'),('bapak','kepala_bapak')):
    J=json.load(open(CH+n+'.json')); B=open(CH+n+'.bin','rb').read(); m=J['bagian']['kepala']; c=m['n']; P=np.frombuffer(B,'<u2',c*4,m['p']).reshape(-1,4)[:,:3]/65535*m['sc']+m['lo']; U=np.frombuffer(B,'<u2',c*2,m['uv']).reshape(-1,2)/65535*m['ts']+m['tl']; I=np.frombuffer(B,'<u2',m['ni'],m['ix']).reshape(-1,3).astype(int)
    e=J['bagian']['mata']; E=(np.frombuffer(B,'<u2',e['n']*4,e['p']).reshape(-1,4)[:,:3]/65535*e['sc']+e['lo']).mean(0); im=Image.open(ASAL+t+'.webp').convert('RGB'); W,H=im.size; a=np.asarray(im).astype(np.float32)
    q=np.c_[U[:,0]*W,U[:,1]*H,np.zeros(c)]; ix=RayMeshIntersector(trimesh.Trimesh(q,I,process=False)); yy,xx=np.mgrid[0:H,0:W]; o=np.c_[(xx+.5).ravel(),H-(yy+.5).ravel(),np.full(W*H,5.)]; loc,ir,it=ix.intersects_location(o,np.tile([0,0,-1.],(W*H,1)),multiple_hits=False); b=trimesh.triangles.points_to_barycentric(q[I[it]],loc); X=np.zeros((W*H,3)); ada=np.zeros(W*H,bool); X[ir]=(P[I[it]]*b[...,None]).sum(1); ada[ir]=1; X=X.reshape(H,W,3); ada=ada.reshape(H,W); i=edt(~ada,return_distances=False,return_indices=True); X=X[i[0],i[1]]
    ax,y,z=np.abs(X[...,0]),X[...,1]-E[1],X[...,2]
    # garis rahang: dari bawah telinga turun ke dagu; w = 0 di wajah, 1 di leher
    rh=(-.058-.050*sm(.02,.115,z)) if n=='wanita' else (-.062-.058*sm(.02,.125,z)); w=sm(.010,-.022,y-rh); lum=a.mean(-1); kulit=ada&(lum>62)&(a[...,0]>a[...,2]*1.12)
    pipi=kulit&(w<.02)&(y<-.02)&(y>-.09)&(z>.04)&(ax>.03); nada=np.median(a[pipi],axis=0)*.35+np.array(J['rata'],np.float32)*.65; f=kulit.astype(np.float32); lo=np.stack([gf(a[...,j]*f,9) for j in range(3)],-1)/np.maximum(gf(f,9),1e-3)[...,None]; halus=np.clip(a-lo,-7,7)*kulit[...,None]
    # rambut di tengkuk (gelap) dibiarkan, tepinya dilebur
    rb=sm(.55,.25,gf(((lum<62)&ada&(z<.05)&(y>-.125)).astype(np.float32),5)); k=(w*rb)[...,None]; r=a*(1-k)+(nada+halus*.7)*k; r[~ada]=r[~ada]*.0+(np.where(w[~ada][...,None]>.5,nada,a[~ada])); Image.fromarray(np.clip(r,0,255).astype(np.uint8)).save(CH+t+'.webp',quality=90,method=6); print(n,'mata',E.round(3),'nada leher',nada.round(0),'bagian leher',round(float((w[ada]>.5).mean()),2))
