import pickle, numpy as np, math, json, heapq, warnings; warnings.filterwarnings('ignore')
from vektor import *
from skimage.graph import route_through_array
lons=[115.244,115.259,115.274,115.289]; lats=[-2.764,-2.7825,-2.801,-2.8195]
T=lambda j,i,x,y:(round(py(lats[j])-523.5-Y0)+y, round(px(lons[i])-380-X0)+x)
# ---- sungai ----
biaya=np.where(nd.binary_closing(air,disk(3)),1.0,14.0)
A=T(3,3,722,985);B=T(0,0,404,58); A=(min(A[0],C.shape[0]-1),min(A[1],C.shape[1]-1)); dta=nd.distance_transform_edt(air); biaya=biaya/(1+np.minimum(dta,6))
rt,_=route_through_array(biaya,A,B,fully_connected=True); sg=np.array(rt,float)
for _ in range(25): sg[1:-1]=(sg[:-2]+2*sg[1:-1]+sg[2:])/4
def rata(p,step):
    p=np.asarray(p,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(1,round(d[-1]/step)); s=np.linspace(0,d[-1],n+1); return np.c_[np.interp(s,d,p[:,0]),np.interp(s,d,p[:,1])]
m=lambda p:np.c_[(np.asarray(p)[:,1]+.5-ox)*S,(np.asarray(p)[:,0]+.5-oy)*S]
SG=m(rata(sg,40/S))
# ---- graf ----
NS,E0=pickle.load(open('graf.pkl','rb')); N={k:np.array(v) for k,v in NS.items()}; E={}
for i,(a,b,j,k,w) in enumerate(E0): E[i]=dict(a=a,b=b,p=np.array(j,float),k=k,w=w)
# tulisan nama tempat yang menempel: buang ruas 'biasa' yang seluruhnya di dalam kotak tulisan
KT=[(1,1,645,155,735,200),(1,1,275,328,365,368),(1,1,672,590,758,632),(1,1,205,470,312,510),(1,2,565,130,665,170),(1,0,440,543,500,562),(2,1,460,225,552,245),(1,2,0,590,60,632),(1,2,150,552,205,590),(0,0,100,640,205,660),(0,1,500,386,615,406),(0,1,670,706,760,726),(2,0,100,770,152,790),(2,1,375,702,442,722),(2,1,90,800,200,820),(2,2,510,182,590,202),(1,3,82,466,128,486),(1,3,330,884,420,904),(2,3,428,263,485,283),(2,3,355,925,475,945),(0,2,345,370,442,410),(2,2,78,458,124,478),(3,0,322,547,428,567),(3,2,562,446,648,466),(3,2,222,897,328,917),(3,1,50,812,142,850),(1,1,52,838,175,858),(1,0,336,737,438,757)]
bx=[(T(j,i,a,b),T(j,i,c,d)) for j,i,a,b,c,d in KT]
for i in list(E):
    e=E[i]
    if e['k']!='biasa' or e['w']>3.4: 
        if e['k']!='biasa': continue
    for (y0,x0),(y1,x1) in bx:
        if ((e['p'][:,0]>=y0-2)&(e['p'][:,0]<=y1+2)&(e['p'][:,1]>=x0-2)&(e['p'][:,1]<=x1+2)).mean()>.97 and len(e['p'])<60: E.pop(i); break
def der():
    d={}
    for i,e in E.items(): d.setdefault(e['a'],[]).append(i); d.setdefault(e['b'],[]).append(i)
    return d
plen=lambda p:float(np.hypot(*np.diff(p,axis=0).T).sum()*S)
def gabung(a,b):
    for e in E.values():
        for s in 'ab':
            if e[s]==b: e[s]=a
def kontrak(R):
    while 1:
        c=[(plen(e['p']),i) for i,e in E.items() if e['a']!=e['b'] and np.hypot(*(N[e['a']]-N[e['b']]))*S<R and plen(e['p'])<R*1.5]
        if not c: break
        _,i=min(c); e=E.pop(i); d=der(); ga,gb=(max([ord(E[q]['k'][0])%7 if E[q]['k']=='biasa' else 9 for q in d.get(e[s],[])]+[0]) for s in 'ab'); 
        if gb>ga: N[e['a']]=N[e['b']]
        elif gb==ga: N[e['a']]=(N[e['a']]+N[e['b']])/2
        gabung(e['a'],e['b'])
def pangkas(mn):
    while 1:
        d=der(); h=[i for i,e in E.items() if e['k']=='biasa' and e['w']<3.4 and plen(e['p'])<mn and (len(d[e['a']])==1 or len(d[e['b']])==1)]
        if not h: break
        for i in h: E.pop(i)
def lurus():
    ubah=1
    while ubah:
        ubah=0; d=der()
        for n,l in d.items():
            if len(l)!=2 or l[0]==l[1]: continue
            e,f=E[l[0]],E[l[1]]
            if e['k']!=f['k'] and not(plen(e['p'])<60 or plen(f['p'])<60): continue
            if e['a']==e['b'] or f['a']==f['b']: continue
            p=e['p'] if e['b']==n else e['p'][::-1]; q=f['p'] if f['a']==n else f['p'][::-1]; a=e['a'] if e['b']==n else e['b']; b=f['b'] if f['a']==n else f['a']
            if a==b: continue
            big=e if len(e['p'])>len(f['p']) else f; g=dict(a=a,b=b,p=np.r_[p,q],k=big['k'],w=big['w']); E.pop(l[0]);E.pop(l[1]); E[max(list(E)+[9999])+1]=g; ubah=1; break
def ganda():
    L={}
    for i,e in list(E.items()):
        l=plen(e['p'])
        if e['a']==e['b'] and l<160: E.pop(i); continue
        k=tuple(sorted((e['a'],e['b'])))
        if k in L and (l<90 or abs(l-plen(E[L[k]]['p']))<15): E.pop(i) if e['k']=='biasa' else None
        else: L[k]=i
# ujung jalan yang putus karena tulisan disambung ke jalan di depannya
def sambung(maks=95):
    d=der(); n_=0
    for n,l in list(d.items()):
        if len(l)!=1 or l[0] not in E: continue
        y,x=N[n]
        if not any(y0-14<=y<=y1+14 and x0-14<=x<=x1+14 for (y0,x0),(y1,x1) in bx): continue
        e=E[l[0]]; p=e['p'] if e['b']==n else e['p'][::-1]; q=p[max(0,len(p)-12)]; v=p[-1]-q; L=np.hypot(*v)
        if L<1: continue
        v=v/L; best=None
        for i,f in E.items():
            if i==l[0]: continue
            w=f['p']-p[-1]; r=np.hypot(*w.T); c=(w@v)/np.maximum(r,1e-6); ok=(r*S<maks)&(c>.72)
            if not ok.any(): continue
            k=int(np.where(ok,r*(1.6-c),1e9).argmin()); sk=r[k]*(1.6-c[k])
            if best is None or sk<best[0]: best=(sk,i,k)
        if not best: continue
        _,i,k=best; f=E[i]; lb=max(E)+1
        if k<8: t=f['a']
        elif k>len(f['p'])-9: t=f['b']
        else:
            t=max(N)+1; N[t]=f['p'][k].copy(); E.pop(i); E[lb]=dict(a=f['a'],b=t,p=f['p'][:k+1],k=f['k'],w=f['w']); E[lb+1]=dict(a=t,b=f['b'],p=f['p'][k:],k=f['k'],w=f['w']); lb+=2
        if t==n: continue
        E[lb]=dict(a=n,b=t,p=np.linspace(N[n],N[t],max(3,int(np.hypot(*(N[n]-N[t]))))),k=e['k'],w=e['w']); n_+=1
    print('sambung',n_)
pangkas(20); sambung(); kontrak(13); pangkas(38); ganda(); lurus(); kontrak(20); ganda(); pangkas(48); lurus(); ganda()
# hanya bagian yang tersambung
d=der(); mulai=max(d,key=lambda n:len(d[n])); lihat={mulai}; q=[mulai]
def komponen(s):
    d=der(); o={s}; q=[s]
    while q:
        for i in d[q.pop()]:
            for t in (E[i]['a'],E[i]['b']):
                if t not in o: o.add(t); q.append(t)
    return o
o=max((komponen(s) for s in [max(d,key=lambda n:len(d[n]))]+[E[i]['a'] for i in E if E[i]['k']=='trunk'][:3]),key=len)
for i in list(E):
    if E[i]['a'] not in o: E.pop(i)
print('simpul',len(der()),'ruas',len(E),'km',sum(plen(e['p']) for e in E.values())/1000)
pickle.dump((N,E,SG),open('rapi.pkl','wb'))
from PIL import Image,ImageDraw
im=Image.open('peta.png').convert('RGB'); im=Image.blend(im,Image.new('RGB',im.size,(0,0,0)),.45); D=ImageDraw.Draw(im)
K=dict(trunk=(255,80,60),prim=(255,170,40),sec=(240,240,60),biasa=(90,220,255))
for e in E.values():
    c=K[e['k']] if not(e['k']=='biasa' and e['w']>=3.4) else (120,255,120); D.line([(x,y) for y,x in e['p']],fill=c,width=3)
for n in der(): y,x=N[n]; D.ellipse((x-3,y-3,x+3,y+3),outline=(255,0,255))
D.line([((x/S+ox),(z/S+oy)) for x,z in SG],fill=(40,90,255),width=6)
im.save('cek2.png'); im.crop((1000,900,2200,1900)).save('cek1.png'); im.resize((im.width//2,im.height//2)).save('cek3.png')
