import numpy as np, math, json, sys, warnings; warnings.filterwarnings('ignore')
from vektor import *
from skimage.measure import label, regionprops
jl=np.load('jl.npy'); lb=label(jl,connectivity=2); cnt=np.bincount(lb.ravel()); cnt[0]=0
keep=np.argsort(-cnt)[:1]; print('komponen',sorted(cnt)[-6:]); jl=lb==keep[0]
dt=nd.distance_transform_edt(jl); sk=skeletonize(jl)
P=set(zip(*np.nonzero(sk)))
nb=lambda p:[q for q in ((p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if a or b) if q in P]
# simpul = piksel bukan 2 tetangga, digabung per gugus
simpul={p for p in P if len(nb(p))!=2}; sm=np.zeros_like(jl); 
for p in simpul: sm[p]=1
sl=label(sm,connectivity=2); NS={}
for r in regionprops(sl): NS[r.label]=tuple(r.centroid)
E=[];seen=set()
for p in simpul:
    for q in nb(p):
        if q in simpul: continue
        if (p,q) in seen: continue
        jal=[p,q]; prev,cur=p,q
        while cur not in simpul:
            nx=[t for t in nb(cur) if t!=prev and t not in jal[-3:]]
            s=[t for t in nx if t in simpul]; n=(s or nx or [None])[0]
            if n is None: break
            jal.append(n); prev,cur=cur,n
        if cur in simpul: seen.add((p,q)); seen.add((cur,jal[-2])); E.append([int(sl[p]),int(sl[cur]),jal])
def kelas(j):
    k=np.zeros(4); w=[]
    for p in j[2:-2] or j:
        y,x=p; s=slice(max(0,y-2),y+3),slice(max(0,x-2),x+3)
        k+= [trunk[s].mean(),prim[s].mean(),sec[s].mean(),wh[s].mean()]; w.append(dt[p])
    k/=max(1,len(w)); m=float(np.median(w)) if w else 2
    if k[:3].max()>.25: return 'trunk prim sec'.split()[int(k[:3].argmax())],m
    return 'biasa',m
E=[(a,b,j,*kelas(j)) for a,b,j in E]
import pickle; pickle.dump((NS,E),open('graf.pkl','wb'))
L=[len(j)*S for _,_,j,_,_ in E]; print('simpul',len(NS),'ruas',len(E),'km',sum(L)/1000)
from collections import Counter; print(Counter(e[3] for e in E)); w=np.array([e[4] for e in E if e[3]=='biasa']); print(np.percentile(w,[5,25,50,75,90,95]))
