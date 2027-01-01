# kepadatan bangunan dan pohon per petak 40 m, dibaca dari rupa foto udara (hanya kepadatannya yang dipakai, fotonya tidak)
import glob,os,math,json,numpy as np,warnings; warnings.filterwarnings('ignore')
from PIL import Image
from scipy import ndimage as nd
F={k:glob.glob('rujukan/*'+k+'*.png')[0] for k in('rocoeo','lm8r1b','n46m6a','bz9a5t')}
Q={k:np.asarray(Image.open(f).convert('RGB')).astype(float)[5:987,10:910] for k,f in F.items()}
I=np.vstack([np.hstack([Q['rocoeo'],Q['lm8r1b']]),np.hstack([Q['n46m6a'],Q['bz9a5t']])]); H,W=I.shape[:2]
R,G,B=I[...,0],I[...,1],I[...,2]; V=I.mean(2); g=lambda a,s:nd.uniform_filter(a,s); sd=np.sqrt(np.maximum(0,g(V*V,7)-g(V,7)**2))
atap=(V>104)&(R>G-14)&(sd>17)|(B>G+14)&(V>95)&(sd>13); atap&=~((G>R+6)&(G>B+12))
aw=nd.binary_opening(V>150,np.ones((22,22))); atap&=~nd.binary_dilation(aw,iterations=25)
phn=(V<72)&(G>=R-2)&(sd>6); phn=nd.median_filter(phn.astype(np.uint8),5)>0
LX0,LX1,LA0,LA1=115.2355,115.2965,-2.7537,-2.8203
K=math.cos(math.radians(2.7863))*111319.49
X=(LX0+(np.arange(W)+.5)/W*(LX1-LX0)-115.2659)*K; Z=(-(LA0+(np.arange(H)+.5)/H*(LA1-LA0))-2.7863)*111319.49
C=40;x0,z0,x1,z1=-3340,-3590,3360,3700; NX,NZ=math.ceil((x1-x0)/C),math.ceil((z1-z0)/C); BD=np.zeros((NX,NZ));TR=np.zeros((NX,NZ))
for i in range(NX):
    a=np.nonzero((X>=x0+i*C)&(X<x0+(i+1)*C))[0]; a=a if len(a) else np.array([np.abs(X-x0-(i+.5)*C).argmin()])
    for j in range(NZ):
        b=np.nonzero((Z>=z0+j*C)&(Z<z0+(j+1)*C))[0]; b=b if len(b) else np.array([np.abs(Z-z0-(j+.5)*C).argmin()])
        s=np.s_[b[0]:b[-1]+1,a[0]:a[-1]+1]; BD[i,j]=atap[s].mean(); TR[i,j]=phn[s].mean()
T=np.array(json.load(open('tapak.json'))); k=((T[:,0]-x0)//C).astype(int),((T[:,1]-z0)//C).astype(int); print('kepadatan di tapak OSM',BD[k].mean().round(3),'rata2',BD.mean().round(3),'persentil',np.percentile(BD,[50,75,90,97]).round(2))
s=lambda A,m:''.join(str(int(v)) for v in np.clip(np.round(A/m*9),0,9).ravel())
js='// kepadatan bangunan dan pohon per petak 40 m (0-9), x lalu z\nexport const PADAT_KDG = "'+s(BD,.5)+'";\nexport const POHON_KDG = "'+s(TR,.85)+'";\n'; open('udara.js','w').write(js); print(len(js),NX,NZ)
o=np.zeros((NZ,NX,3),np.uint8); o[...,0]=np.clip(BD.T/.5,0,1)*255; o[...,1]=np.clip(TR.T/.85,0,1)*170; im=Image.fromarray(o).resize((NX*5,NZ*5),0); im.save('lihat.png')
