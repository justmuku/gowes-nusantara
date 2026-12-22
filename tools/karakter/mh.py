# Pustaka kecil utk membaca aset MakeHuman (CC0): tubuh dasar, target bentuk, rangka, bobot, pakaian.
# Sumber: github.com/makehumancommunity/makehuman (base.obj, targets, rigs) & paket makehuman-data (tekstur, pakaian).
import os, json, numpy as np
EXT=os.environ.get('MH_EXT','/home/claude/ext'); DATA=EXT+'/deb/usr/share/makehuman/data/'
def load_obj(p):
    V,T,F,FT,G=[],[],[],[],[]; g=''
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': T.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            a=[q.split('/') for q in s[1:]]; v=[int(q[0])-1 for q in a]; t=[int(q[1])-1 if len(q)>1 and q[1] else 0 for q in a]
            if len(v)==3: v.append(v[2]); t.append(t[2])
            F.append(v); FT.append(t); G.append(g)
    return np.array(V),np.array(T),np.array(F),np.array(FT),np.array(G)
BV,BT,BF,BFT,BG=load_obj(EXT+'/base.obj')
def target(name):
    p=EXT+'/t/'+name+'.target'
    if not os.path.exists(p):
        import subprocess
        q=subprocess.run(['git','-C',EXT+'/mh','ls-tree','-r','--name-only','HEAD'],capture_output=True,text=True).stdout.split('\n'); f=[x for x in q if x.endswith('/'+name+'.target')]
        if not f: raise FileNotFoundError(name)
        open(p,'wb').write(subprocess.run(['git','-C',EXT+'/mh','show','HEAD:'+f[0]],capture_output=True).stdout)
    I,D=[],[]
    for l in open(p):
        s=l.split()
        if len(s)==4 and s[0][0]!='#': I.append(int(s[0])); D.append([float(x) for x in s[1:]])
    return np.array(I,int),np.array(D).reshape(-1,3)
def morph(sex='male',age={'young':1},race={'asian':.7,'african':.2,'caucasian':.1},muscle=.5,weight=.5,height=.5,prop=.6,extra={}):
    V=BV.copy()
    def ap(n,w):
        if abs(w)<1e-4: return
        i,d=target(n); V[i]+=d*w
    def tri(x,lo,mid,hi): return {lo:max(0,1-2*x),mid:1-abs(2*x-1),hi:max(0,2*x-1)}
    mu=tri(muscle,'minmuscle','averagemuscle','maxmuscle'); we=tri(weight,'minweight','averageweight','maxweight')
    for a,wa in age.items():
        for r,wr in race.items(): ap(f'{r}-{sex}-{a}',wa*wr)
        for m,wm in mu.items():
            for w,ww in we.items():
                if wa*wm*ww>0: ap(f'universal-{sex}-{a}-{m}-{w}',wa*wm*ww)
        if height!=.5: ap(f'{sex}-{a}-averagemuscle-averageweight-'+('maxheight' if height>.5 else 'minheight'),wa*abs(height-.5)*2)
        if prop!=.5: ap(f'{sex}-{a}-averagemuscle-averageweight-'+('idealproportions' if prop>.5 else 'uncommonproportions'),wa*abs(prop-.5)*2)
    for n,w in extra.items(): ap(n,w)
    return V
SK=json.load(open(EXT+'/default.mhskel')); WT=json.load(open(EXT+'/default_weights.mhw'))['weights']
def joints(V): return {k:V[i].mean(0) for k,i in SK['joints'].items()}
def bone_ht(V):
    J=joints(V); return {k:(J[b['head']],J[b['tail']]) for k,b in SK['bones'].items()}
class Proxy:
    def __init__(s,cat,name,obj=None):
        d=DATA+cat+'/'+name+'/'; f=obj or name; s.dir=d; R,W,O=[],[],[]; s.delete=[]; s.scale={}; mode=''
        for l in open(d+f+'.mhclo'):
            t=l.split()
            if not t or t[0][0]=='#': continue
            if t[0]=='verts': mode='v'; continue
            if t[0]=='delete_verts': mode='d'; continue
            if t[0].endswith('_scale'): s.scale[t[0][0]]=(int(t[1]),int(t[2]),float(t[3])); continue
            if mode=='v' and t[0].lstrip('-').isdigit():
                if len(t)==1: R.append([int(t[0])]*3); W.append([1,0,0]); O.append([0,0,0])
                else: R.append([int(x) for x in t[:3]]); W.append([float(x) for x in t[3:6]]); O.append([float(x) for x in t[6:9]] if len(t)>=9 else [0,0,0])
            elif mode=='d':
                k=0
                while k<len(t):
                    if k+2<len(t) and t[k+1]=='-': s.delete+=list(range(int(t[k]),int(t[k+2])+1)); k+=3
                    else: s.delete.append(int(t[k])); k+=1
        s.R=np.array(R); s.W=np.array(W); s.O=np.array(O); z=np.load(d+f+'.npz',allow_pickle=False); s.npz={k:z[k] for k in z.files}
        s.F=s.npz['fvert'].astype(int); s.T=s.npz['texco']; s.FT=s.npz['fuvs'].astype(int)
    def fit(s,V):
        sc=np.ones(3)
        for a,k in (('x',0),('y',1),('z',2)):
            if a in s.scale: i,j,q=s.scale[a]; sc[k]=abs(V[i,k]-V[j,k])/q
        return (V[s.R]*s.W[...,None]).sum(1)+s.O*sc
