import pickle, numpy as np, math, json, heapq, collections, warnings; warnings.filterwarnings('ignore')
from vektor import *
from rapi import N,E,SG,T,m,rata,der,plen,kontrak,pangkas,ganda,lurus
from shapely.geometry import LineString, Point, box
ZS,XT=3720,3360
# ---- potong di batas peta ----
yb=ZS/S+oy; xb=XT/S+ox; baru=max(N)+1
for i in list(E):
    e=E[i]; ok=(e['p'][:,0]<yb)&(e['p'][:,1]<xb)
    if ok.all(): continue
    idx=np.nonzero(ok)[0]
    e=E.pop(i)
    if len(idx)*S<80: continue
    for g in np.split(idx,np.nonzero(np.diff(idx)>1)[0]+1):
        if len(g)*S<80: continue
        p=e['p'][g]; a=e['a'] if g[0]==0 else baru; 
        if g[0]: N[baru]=p[0]; baru+=1
        b=e['b'] if g[-1]==len(ok)-1 else baru
        if g[-1]!=len(ok)-1: N[baru]=p[-1]; baru+=1
        E[max(E)+1]=dict(a=a,b=b,p=p,k=e['k'],w=e['w'])
# ---- bundaran Tugu Ketupat: cincin jalan sungguhan, ruas dipotong di tepinya ----
pk=lambda la,lo:np.array([py(la)-Y0-.5,px(lo)-X0-.5])
def belah(t):
    global baru
    t=np.array(t,float); i=min((i for i in E if E[i]['k']!='biasa'),key=lambda i:np.hypot(*(E[i]['p']-t).T).min()); e=E.pop(i); k=int(np.hypot(*(e['p']-t).T).argmin()); n=baru; baru+=1; N[n]=e['p'][k]
    E[max(E)+1]=dict(a=e['a'],b=n,p=e['p'][:k+1],k=e['k'],w=e['w']); E[max(E)+1]=dict(a=n,b=e['b'],p=e['p'][k:],k=e['k'],w=e['w']); return n
CB=pk(-2.8116621,115.2575146); RB=31.5/S; RC=50/S; cin=[]
for i in list(E):
    e=E[i]; d=np.hypot(*(e['p']-CB).T)
    if d.min()>=RC: continue
    E.pop(i); lu=np.nonzero(d>=RC)[0]
    if not len(lu): continue
    for g in np.split(lu,np.nonzero(np.diff(lu)>1)[0]+1):
        p=e['p'][g]
        if len(g)*S<40: continue
        a=e['a'] if g[0]==0 else None; b=e['b'] if g[-1]==len(d)-1 else None
        def tepi(q):
            global baru
            v=q-CB; an=math.atan2(*v)
            for n,a0 in cin:
                if abs((an-a0+math.pi)%(2*math.pi)-math.pi)<.35: return n
            n=baru; baru+=1; N[n]=CB+v/np.hypot(*v)*RB; cin.append((n,an)); return n
        if a is None: a=tepi(p[0]); p=np.r_[[N[a]],p]
        if b is None: b=tepi(p[-1]); p=np.r_[p,[N[b]]]
        E[max(E)+1]=dict(a=a,b=b,p=p,k=e['k'],w=e['w'])
d=der()
for n,l in list(d.items()):
    v=N[n]-CB; r_=np.hypot(*v)
    if len(l)==1 and E[l[0]]['k']!='biasa' and RC<r_<150/S:
        nn=baru; baru+=1; an=math.atan2(*v); N[nn]=CB+v/r_*RB; cin.append((nn,an)); E[max(E)+1]=dict(a=n,b=nn,p=np.linspace(N[n],N[nn],20),k='trunk',w=5)
cin.sort(key=lambda q:q[1]); print('bundaran',[round(math.degrees(a)) for _,a in cin]); BUND=set()
for (n,a),(m_,b) in zip(cin,cin[1:]+[(cin[0][0],cin[0][1]+2*math.pi)]):
    i=max(E)+1; BUND.add(i); E[i]=dict(a=n,b=m_,p=np.array([CB+RB*np.array([math.sin(t),math.cos(t)]) for t in np.linspace(a,b,max(6,int((b-a)*14)))]),k='trunk',w=5)
# ---- jalan masuk Islamic Center ----
ic=belah(T(3,1,283,228)); pu=np.array(T(3,1,283,228),float); ar=np.array([-11,-28])/np.hypot(11,28); ICN=[]
def simpul(p):
    global baru
    N[baru]=np.array(p,float); baru+=1; return baru-1
q0=simpul(pu+ar*64/S); E[max(E)+1]=dict(a=ic,b=q0,p=np.linspace(N[ic],N[q0],20),k='biasa',w=4); ICN.append(max(E)); kn=np.array([-ar[1],ar[0]])
KEL=[q0,*[simpul(pu+ar*u/S+kn*v/S) for u,v in((66,46),(126,46),(126,-46),(66,-46))]]
for a,b in zip(KEL,KEL[1:]+[KEL[0]]): i=max(E)+1; ICN.append(i); E[i]=dict(a=a,b=b,p=np.linspace(N[a],N[b],24),k='biasa',w=3)
TETAP=BUND|set(ICN)
print('tugu',m([CB])[0]); print('masjid',m([pu+ar*200/S])[0],'yaw',math.atan2(-ar[1],-ar[0]))
# ---- kelas kota/desa ----
xy=lambda n:m([N[n]])[0]
pusat=lambda x,z: (-1250<x<900 and -1350<z<750)
# buang gang buntu di luar kota yang pendek
simpan={i:E.pop(i) for i in list(TETAP)}; jaga={E_['a'] for E_ in simpan.values()}|{E_['b'] for E_ in simpan.values()}
import rapi
pangkas(48)
for _ in range(3):
    d=der()
    for i,e in list(E.items()):
        if i in E and e['k']=='biasa' and e['w']<3.4:
            c=m([e['p'][len(e['p'])//2]])[0]; buntu=len(d[e['a']])==1 or len(d[e['b']])==1
            if buntu and plen(e['p'])<(70 if pusat(*c) else 150): E.pop(i)
    ganda()
E.update(simpan)
adj=collections.defaultdict(list)
def bangun():
    adj.clear()
    for i,e in E.items(): l=plen(e['p'])*(1 if e['k']!='biasa' else 1.25 if e['w']>=3.4 else 1.8); adj[e['a']].append((e['b'],l,i)); adj[e['b']].append((e['a'],l,i))
bangun(); ids=list(adj); XY=np.array([N[n] for n in ids])
def dekatN(p,pref=None): return ids[int(np.hypot(*(XY-np.array(p)).T).argmin())]
def jalur(a,b):
    D={a:0};P={};q=[(0,a)]
    while q:
        d,u=heapq.heappop(q)
        if u==b: break
        if d>D[u]: continue
        for v,l,i in adj[u]:
            if d+l<D.get(v,1e18): D[v]=d+l;P[v]=(u,i);heapq.heappush(q,(d+l,v))
    o=[];v=b
    while v!=a:
        if v not in P: return []
        v,i=P[v]; o.append(i)
    return o
Nm={}
def nama(n,*t):
    t=[dekatN(T(*q)) for q in t]
    for a,b in zip(t,t[1:]):
        for i in jalur(a,b): Nm.setdefault(i,n)
AY='Jl. Jenderal Achmad Yani'
nama('Jl. Pangeran Antasari',(1,1,697,697),(1,2,68,782)); nama('Jl. Letjen Sutoyo S.',(1,2,68,782),(1,2,110,740),(1,2,228,640)); nama('Jl. Aluh Idut',(1,1,605,180),(1,2,90,435),(1,2,178,580),(1,2,228,640)); nama('Jl. Melati',(1,1,697,697),(1,2,178,580),(1,2,280,490))
nama(AY,(0,2,606,60),(0,2,498,262),(0,2,75,640),(1,1,605,180),(1,1,540,450),(1,1,697,697)); nama(AY,(1,1,697,697),(1,1,598,877),(2,1,500,365),(2,1,410,660),(3,1,318,130)); nama(AY,(3,1,305,175),(3,1,262,300),(3,1,105,812))
nama('Jl. Brigjend H.M. Yusi',(0,2,490,290),(0,2,330,780),(1,2,288,488)); nama('Jl. Al-Falah',(1,2,288,488),(1,2,660,795)); nama('Jl. Lingkar Kandangan',(1,2,660,795),(2,2,632,185)); nama('Jl. By Pass Kandangan',(2,2,632,185),(2,2,172,690),(2,2,205,950),(3,1,500,218),(3,1,325,165))
nama('Jl. Brigjend Hasan Basri',(1,2,228,640),(1,2,575,805),(1,2,660,797),(1,3,180,775),(1,3,335,912),(2,3,462,310),(2,3,400,580),(2,3,395,820),(2,3,440,945))
nama('Jl. Nusa Indah',(1,2,172,375),(1,2,252,470)); nama('Jl. K.S. Tubun',(1,1,655,60),(1,2,100,240),(1,2,172,375)); nama('Jl. Mawar',(1,2,172,375),(1,2,90,435)); nama('Jl. Parindra',(1,2,90,435),(1,1,690,490)); nama('Jl. Musyawarah',(1,1,690,490),(1,1,595,598)); nama('Jl. Pahlawan',(1,1,565,332),(1,1,690,490)); nama('Jl. Panglima Batur',(1,1,690,490),(1,2,110,695)); nama('Jl. H.M. Rusli',(1,2,212,602),(1,2,32,722))
nama('Jl. H.A.W. Syahrani',(1,1,375,440),(1,1,570,640),(1,1,690,590)); nama('Jl. Singakarsa',(0,1,70,365),(1,1,250,220),(1,1,302,350),(1,1,375,440)); nama('Jl. Katamso',(1,1,400,465),(1,1,535,430)); nama('Jl. Kolonel Sugiono',(1,1,375,590),(1,1,435,505),(1,1,490,440)); nama('Jl. Harapan',(1,1,305,282),(1,1,565,332)); nama('Jl. Budi Bakti',(0,0,560,885),(1,1,215,330),(1,1,375,600),(1,1,440,815))
nama('Jl. Bukhari',(1,1,598,877),(1,1,440,818)); nama('Jl. Raya Marabahan',(1,1,440,818),(1,0,480,760),(1,0,200,635),(1,0,10,725)); nama('Jl. Kapten Piere Tendean',(1,1,598,877),(1,2,65,918),(1,2,345,828),(2,2,632,185),(2,3,175,375),(2,3,370,915)); nama('Jl. Muara Banta',(1,2,530,800),(1,3,40,980)); nama('Jl. Kerja Bakti',(1,2,62,925),(2,2,15,210),(2,2,125,500),(2,2,172,690)); nama('Jl. Padang Rasau',(2,2,172,690),(2,2,570,865),(2,2,622,975),(3,2,715,265))
nama('Jl. Tanah Bangkang',(2,3,370,915),(3,3,10,285),(3,2,560,450)); nama('Jl. Ganda Teluk Pinang',(2,2,205,960),(2,2,570,867),(2,3,340,830),(2,3,395,815)); nama('Jl. Tabihi',(0,2,690,60),(0,2,660,560),(1,3,40,175),(1,3,8,280),(1,3,100,490),(1,3,178,770)); nama('Jl. Gerilya',(0,2,555,165),(0,2,605,800),(1,2,685,370),(1,3,75,590),(1,3,125,775)); nama('Jl. Ambarai',(1,3,335,912),(1,3,735,725)); nama('Jl. Raya Negara',(0,1,425,60),(0,1,485,300),(0,2,75,640)); nama('Jl. Bina Warga',(2,0,10,850),(2,0,115,805),(2,0,640,690),(2,1,70,750),(2,1,330,945)); nama('Jl. Murni',(2,1,200,630),(2,1,405,665)); nama('Jl. Batuah',(2,1,180,105),(2,1,300,175),(2,1,530,270)); nama('Jl. Kartawidana',(1,3,178,780),(2,3,160,65),(1,3,0,950))
KP=[('Amawang Kiri',0,0,150,650),('Gambah Dalam',0,1,558,396),('Gambah Luar',0,1,720,716),('Gambah Luar Muka',0,2,393,390),('Karang Jawa Muka',1,2,615,150),('Kandangan Utara',1,1,691,177),('Kandangan Barat',1,1,320,347),('Amawang Kiri Muka',1,1,260,490),('Kandangan Kota',1,1,716,610),('Amawang Kanan',1,1,113,847),('Bariang',1,0,470,552),('Sungai Paring',1,0,387,747),('Tabihi',1,3,105,475),('Karang Jawa',1,3,375,894),('Kapuh',2,0,127,778),('Tibung Raya',2,1,506,234),('Hamalau',2,1,409,711),('Telaga Bidadari',2,1,145,810),('Baluti',2,2,101,467),('Jambu Hilir',2,2,549,191),('Kaliring',2,3,456,272),('Jembatan Merah',2,3,415,934),('Karasikan',3,1,225,352),('Sarang Halang',3,0,375,557),('Jambu Hulu',3,2,605,455),('Sungai Raya Utara',3,1,96,830)]
kp=np.array([m([T(j,i,x,y)])[0] for _,j,i,x,y in KP]); 
KOTAK={'Jl. Pangeran Antasari','Jl. Letjen Sutoyo S.','Jl. Melati'}
R=[];tipe={}
for i,e in E.items():
    c=m([e['p'][len(e['p'])//2]])[0]; n=Nm.get(i); dlm=pusat(*c)
    if e['k']!='biasa' or n and e['w']>=3.0 or e['w']>=3.4: t=('raya' if n and (n.startswith('Jl. Brigjend H.M. Yusi') or n==AY and -1200<c[1]<20 or n=='Jl. Pangeran Antasari') else 'kota' if dlm or e['k']=='trunk' else 'desa')
    else: t='gang'
    if i in BUND: t,n='kota','Bundaran Hamalau'
    if i in ICN: t,n=('desa' if i==ICN[0] else 'gang'),'Islamic Center'
    if t!='gang' and i not in TETAP and dlm and e['k']=='biasa' and not n: t='desa'
    R.append(dict(a=e['a'],b=e['b'],t=t,n=n or KP[int(np.hypot(*(kp-c).T).argmin())][0],p=m(e['p'])))
# ---- haluskan, jembatan ----
sgl=LineString(SG); XYm={n:xy(n) for n in der()}; HB={'kota':'jbtkota','raya':'jbtkota','desa':'jbtdesa','gang':'jbtgang'}; LW=17
O=[];nid=max(XYm)+1;jb=[]
for r in R:
    p=r['p'].copy(); p[0]=XYm[r['a']]; p[-1]=XYm[r['b']]
    p=np.array([q for q,k in zip(p,np.r_[1,np.hypot(*np.diff(p,axis=0).T)]) if k>0.01]) if len(p)>2 else p
    p=rata(p,5)
    for _ in range(0 if r['n']=='Bundaran Hamalau' or r['n']=='Islamic Center' else 14 if r['t']=='gang' else 44): p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4
    l=LineString(p); X=l.intersection(sgl); xs=[] if X.is_empty else sorted(l.project(g) for g in (getattr(X,'geoms',None) or [X]))
    if xs and l.length>12:
        # gabung potongan yang berdekatan
        gr=[[xs[0],xs[0]]]
        for s in xs[1:]: 
            if s-gr[-1][1]<70: gr[-1][1]=s
            else: gr.append([s,s])
        cur=0;a=r['a']
        for s0,s1 in gr:
            u,v=max(cur,s0-LW-6),min(l.length,s1+LW+6)
            if u-cur<14: n1=a; u=cur
            else: n1=nid;nid+=1;XYm[n1]=np.array(l.interpolate(u).coords[0]); O.append((a,n1,r['t'],r['n'],[l.interpolate(s).coords[0] for s in np.linspace(cur,u,max(2,int((u-cur)/5)))]))
            if l.length-v<14: n2=r['b'];v=l.length
            else: n2=nid;nid+=1;XYm[n2]=np.array(l.interpolate(v).coords[0])
            O.append((n1,n2,HB[r['t']],r['n'],[XYm[n1],XYm[n2]])); jb.append((r['n'],r['t'],round(v-u))); cur=v;a=n2
        if a!=r['b']: O.append((a,r['b'],r['t'],r['n'],[l.interpolate(s).coords[0] for s in np.linspace(cur,l.length,max(2,int((l.length-cur)/5)))]))
    else: O.append((r['a'],r['b'],r['t'],r['n'],p))
print('jembatan',jb)
nm=sorted({o[3] for o in O}); TP=['raya','kota','desa','gang','jbtkota','jbtdesa','jbtgang']; used=sorted({o[0] for o in O}|{o[1] for o in O}); ix={n:i for i,n in enumerate(used)}
rows=[]
for a,b,t,n,p in O:
    L=plen(np.asarray(p))/S; q=rata(p,7 if n=='Bundaran Hamalau' else 30 if t!='gang' else 34) if L>45 else np.asarray([p[0],p[-1]])
    rows.append([ix[a],ix[b],TP.index(t),nm.index(n),*[int(round(v)) for v in q[1:-1].ravel()]])
km=collections.Counter()
for a,b,t,n,p in O: km[t]+=plen(np.asarray(p))/S/1000
print('simpul',len(used),'ruas',len(rows),{k:round(v,1) for k,v in km.items()}, 'total',round(sum(km.values())))
js='// Kandangan: jaringan jalan, sungai, dan jejak bangunan. Dihitung dari data © OpenStreetMap contributors (ODbL). Meter dari Simpang Tugu Dodol; +x timur, +z selatan.\n'
js+='export const TP_KDG = '+json.dumps(TP)+';\nexport const NM_KDG = '+json.dumps(nm)+';\nexport const SP_KDG = '+json.dumps([[round(float(v),1) for v in XYm[n]] for n in used],separators=(',',':'))+';\nexport const RS_KDG = '+json.dumps(rows,separators=(',',':'))+';\nexport const SG_KDG = '+json.dumps([[round(float(v)) for v in q] for q in SG],separators=(',',':'))+';\nexport const KP_KDG = '+json.dumps([[k[0],round(float(c[0])),round(float(c[1]))] for k,c in zip(KP,kp)],separators=(',',':'),ensure_ascii=False)+';\n'
js+='// jejak bangunan asli: x, z, lebar, dalam, arah (derajat)\nexport const TAPAK_KDG = '+open('tapak.json').read()[1:-1].replace('],[',',').replace('[','[').join(['',''])+';\n' if 0 else 'export const TAPAK_KDG = ['+','.join(','.join(str(v) for v in q) for q in json.load(open('tapak.json')))+'];\n'
js+=open('udara.js').read()
open('data.js','w').write(js); print(len(js)); pickle.dump((used,XYm,O,SG),open('akhir.pkl','wb'))
