"""Bentangan kain untuk desain baju pemain: tiap titik kaos/jersey/jaket mendapat letak di "lembar jahit" (meter), jadi motif tidak melar.
Panel: 0 depan, 1 belakang, 2 lengan kiri (x+), 3 lengan kanan (x-), 4 krah/lis. Bentangan memakai ARAP (as rigid as possible).
Hasil: public/char/pola.{json,bin}  (uint16 u,v di lembar + panel)
pakai: python3 pola.py [uji]"""
import json,sys,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
R='../../public/char/'
def baca(f,n):
    j=json.load(open(R+f+'.json')); b=open(R+f+'.bin','rb').read(); m=j['bagian'][n]; N=m['n']
    p=np.frombuffer(b,np.uint16,N*4,m['p']).reshape(-1,4)[:,:3]/65535*np.array(m['sc'])+np.array(m['lo']); uv=np.frombuffer(b,np.uint16,N*2,m['uv']).reshape(-1,2)/65535*np.array(m['ts'])+np.array(m['tl'])
    t=np.frombuffer(b,np.uint16 if N<65536 else np.uint32,m['ni'],m['ix']).reshape(-1,3).astype(int); return p,uv,t
def pulau(N,t):
    A=sp.coo_matrix((np.ones(len(t)*3),(t.ravel(),np.roll(t,1,1).ravel())),(N,N)); return sp.csgraph.connected_components(A,False)[1]
def satu(p): # titik yang sama posisinya digabung
    k=np.round(p*4e3).astype(np.int64); _,i,v=np.unique(k,axis=0,return_index=True,return_inverse=True); return i,v.ravel()
def arap(P,T,q0,n=60):
    T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; A,B,C=P[T[:,0]],P[T[:,1]],P[T[:,2]]; e1=B-A; l1=np.linalg.norm(e1,axis=1); nr=np.cross(e1,C-A); a2=np.linalg.norm(nr,axis=1); ok=a2>1e-10; T,A,B,C,e1,l1,nr,a2=[x[ok] for x in (T,A,B,C,e1,l1,nr,a2)]
    X=e1/l1[:,None]; Z=nr/a2[:,None]; Y=np.cross(Z,X); L=np.stack([np.zeros((len(T),2)),np.c_[l1,0*l1],np.c_[((C-A)*X).sum(1),((C-A)*Y).sum(1)]],1)
    W=[]; N=len(P); I=[];J=[];V=[]
    for k in range(3): # sisi berhadapan sudut k
        i,j=(k+1)%3,(k+2)%3; u=L[:,i]-L[:,k]; v=L[:,j]-L[:,k]; w=np.clip((u*v).sum(1)/np.abs(u[:,0]*v[:,1]-u[:,1]*v[:,0]),.02,20)*.5; W.append(w); a,b=T[:,i],T[:,j]; I+= [a,b,a,b]; J+=[b,a,a,b]; V+=[-w,-w,w,w]
    S=sp.coo_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),(N,N)).tocsr()+sp.eye(N)*1e-7; F=sl.factorized(S.tocsc()); q=q0.copy()
    # arah segitiga di bentangan harus sama dengan tebakan awal
    d=q0[T]; s=np.sign(((d[:,1,0]-d[:,0,0])*(d[:,2,1]-d[:,0,1])-(d[:,1,1]-d[:,0,1])*(d[:,2,0]-d[:,0,0])).sum()); L[:,:,1]*=s
    for _ in range(n):
        M=np.zeros((len(T),2,2)); 
        for k in range(3):
            i,j=(k+1)%3,(k+2)%3; M+=W[k][:,None,None]*np.einsum('ni,nj->nij',L[:,j]-L[:,i],q[T[:,j]]-q[T[:,i]])
        U,_,Vt=np.linalg.svd(M); D=np.sign(np.linalg.det(U@Vt)); Vt[:,1]*=D[:,None]; Rt=U@Vt; b=np.zeros((N,2))
        for k in range(3):
            i,j=(k+1)%3,(k+2)%3; g=W[k][:,None]*np.einsum('nj,njk->nk',L[:,j]-L[:,i],Rt); np.add.at(b,T[:,j],g); np.add.at(b,T[:,i],-g)
        b+=1e-7*q; q=np.stack([F(b[:,0]),F(b[:,1])],1)
    e=[]; 
    for k in range(3): i,j=(k+1)%3,(k+2)%3; e.append(np.linalg.norm(q[T[:,j]]-q[T[:,i]],axis=1)/np.maximum(np.linalg.norm(L[:,j]-L[:,i],axis=1),1e-6))
    return q,np.percentile(np.concatenate(e),[2,50,98])
def luruskan(q,x,y,w): # putar & geser: arah naik = y, tengah = x
    def f(a): c,s=np.cos(a),np.sin(a); return q@np.array([[c,-s],[s,c]]).T
    G=np.c_[q,np.ones(len(q))]; sw=np.sqrt(w)[:,None]; cx=np.linalg.lstsq(G*sw,np.c_[x,y]*sw,rcond=None)[0][:2]; a=np.arctan2(cx[0,1],cx[1,1])-0; r=f(a); G=np.c_[r,np.ones(len(r))]; cx=np.linalg.lstsq(G*sw,np.c_[x,y]*sw,rcond=None)[0]
    if cx[1,1]<0: r=-r
    r[:,0]+=np.average(x-r[:,0],weights=w); r[:,1]+=np.average(y-r[:,1],weights=w); return r
def bentang(p,t,n):
    N=len(p); L=pulau(N,t); D={}; sz=np.bincount(L); hasil=np.full((N,2),np.nan); panel=np.full(N,-1); info=[]
    K=[]
    for l in np.argsort(-sz):
        s=L==l; q=p[s]; lo,hi=q.min(0),q.max(0); w=hi-lo; 
        if lo[1]>(1.42 if n.startswith('kemeja') else 1.45) or (n=='jaket' and lo[1]>1.2 and w[0]<.15): jenis=4                       # krah, tudung
        elif abs(q[:,0].mean())>.2 and sz[l]>(60 if n.startswith('kemeja') else 90) and w[1]>.13: jenis=2 if q[:,0].mean()>0 else 3
        elif n=='jaket' and sz[l]<200: jenis=-1
        elif w[1]>.3 or (n=='jersey' and w[1]>.17 and abs(q[:,0].mean())<.15): jenis=0 if (q[:,2].mean()>.035 if n!='jersey' else hi[2]>.1 and w[0]>.3) else 1
        else: jenis=-1
        K.append((l,jenis)); info.append((int(sz[l]),jenis))
    ut=[l for l,k in K if k in(0,1)]
    def pasang(ls,k,las):
        s=np.isin(L,ls); id=np.nonzero(s)[0]; m=np.full(N,-1); T=t[s[t].all(1)]
        if las: i,v=satu(p[id]); P=p[id][i]; m[id]=v
        else: P=p[id]; m[id]=np.arange(len(id)); v=np.arange(len(id))
        T=m[T]; komp=pulau(len(P),T); Q=np.zeros((len(P),2))
        for c in np.unique(komp):
            h=komp==c; r=np.full(len(P),-1); r[h]=np.arange(h.sum()); Tc=r[T[h[T].all(1)]]; Pc=P[h]
            if k<2: q0=np.c_[Pc[:,0]*1.2,Pc[:,1]+(.12-np.abs(Pc[:,2]))*(Pc[:,1]>1.4)]; q,e=arap(Pc,Tc,q0); w=np.exp(-((Pc[:,1]-1.24)/.09)**2-(Pc[:,0]/.09)**2)+1e-6; q=luruskan(q,Pc[:,0],Pc[:,1],w); 
            else:
                sg=1 if k==2 else -1; ax=sumbu(Pc,sg); a0=ax[0]; d=ax[1]; al=(Pc-a0)@d; o=np.cross(d,[0,0,1.]); o/=np.linalg.norm(o); o*=np.sign(o[0]*sg) ; b=np.cross(d,o); b*=np.sign(b[2]); u,v2=(Pc-a0)@o,(Pc-a0)@b; an=np.arctan2(v2,u); rd=np.hypot(u,v2).mean()
                # sudut disambung sepanjang segitiga supaya tidak melompat di jahitan
                nb=[[] for _ in Pc]; [ (nb[a].append(b_),nb[b_].append(a)) for f in Tc for a,b_ in((f[0],f[1]),(f[1],f[2]),(f[2],f[0]))]; st=int(np.argmin(np.abs(an)+al*0)); A=np.full(len(Pc),np.nan); A[st]=an[st]; S=[st]
                while S:
                    z=S.pop(0)
                    for g in nb[z]:
                        if np.isnan(A[g]): A[g]=A[z]+(an[g]-A[z]+np.pi)%(2*np.pi)-np.pi; S.append(g)
                q0=np.c_[A*rd,-al]; q,e=arap(Pc,Tc,q0); w=np.exp(-(an/.6)**2)+1e-6; q=luruskan(q,A*rd,-al,w); e=np.r_[e,np.degrees([A.min(),A.max()])]
            Q[h]=q; info.append((k,int(h.sum()),np.round(e,2).tolist(),q.min(0).round(3).tolist(),q.max(0).round(3).tolist()))
        hasil[id]=Q[v]; panel[id]=k
    def sumbu(P,sg): # sumbu lengan: dari bahu ke ujung
        c=P.mean(0); U,S,V=np.linalg.svd(P-c,full_matrices=False); 
        o=np.argsort(sg*P[:,0]); a=P[o[:len(P)//5]].mean(0); b=P[o[-len(P)//5:]].mean(0); d=b-a; d/=np.linalg.norm(d); return c+d*((P-c)@d).min(),d
    for k in range(4):
        ls=[l for l,q in K if q==k]
        if ls: pasang(ls,k,k==1 or (k==0 and n!='jaket') or n.startswith('kemeja'))
    from scipy.spatial import cKDTree
    ada=np.nonzero(panel>=0)[0]; ks=cKDTree(p[ada])
    for l,k in K:
        id=np.nonzero(L==l)[0]
        if k==4: panel[id]=4; hasil[id]=0
        if k==-1:
            d,i=ks.query(p[id]); m=np.bincount(panel[ada[i]],minlength=4).argmax(); s=panel[ada]==m; k2=cKDTree(p[ada[s]]); _,i=k2.query(p[id]); hasil[id]=hasil[ada[s][i]]; panel[id]=m
            if k==-1 and n=='jaket' and m<2: # saku & lis: letak dihitung dari kemiringan kain di sekitarnya, supaya motifnya tidak tertarik
                J=ada[s]; c0=p[id].mean(0); r=max(.07,np.linalg.norm(p[id]-c0,axis=1).max()*1.1); w=np.exp(-(np.linalg.norm(p[J]-c0,axis=1)/r)**2)[:,None]
                G=np.c_[p[J][:,:2]-c0[:2],np.ones(len(J))]; A=np.linalg.solve((G*w).T@G+np.diag([1e-6,1e-6,0]),(G*w).T@hasil[J]); hasil[id]=np.c_[p[id][:,:2]-c0[:2],np.ones(len(id))]@A
    return hasil,panel,info
# letak panel di lembar (meter): [s0, s1, t0(bawah), t1(atas), x, y] ; tinggi lembar dihitung dari sini. Panel 4 = petak kecil untuk krah/lis
TATA={'pendek':dict(uk=[1.30,1.04],p=[[-.335,.335,.87,1.62,0,0],[-.300,.300,.87,1.62,.69,0],[-.21,.30,-.29,.015,.0,.735+.03],[-.21,.30,-.29,.015,.53,.735+.03],[0,.03,0,.03,1.20,.9]]),
 'panjang':dict(uk=[1.42,1.42],p=[[-.395,.395,.84,1.605,0,0],[-.300,.300,.84,1.605,.81,0],[-.225,.305,-.63,.01,.0,.775],[-.225,.305,-.63,.01,.55,.775],[0,.03,0,.03,1.2,1.2]])}
if __name__=='__main__':
    H={}; meta={'tata':TATA,'b':{}}; data=b''
    for c,F in dict(pria=dict(kaos='pemain',jersey='pemain',jaket='pria',kaospj='busana_pria',kemejapj='busana_pria',kemejapd='busana_pria'),wanita=dict(kaos='wanita',jersey='wanita',jaket='wanita',kaospj='busana_wanita',kemejapj='busana_wanita',kemejapd='busana_wanita'),bapak=dict(kaos='bapak',jersey='bapak',jaket='bapak',kaospj='busana_bapak',kemejapj='busana_bapak',kemejapd='busana_bapak')).items():
        meta['b'][c]={}
        for n,f in F.items():
            p,uv,t=baca(f,n); q,k,i=bentang(p,t,n); H[c,n]=(q,k,p,t); T=TATA['panjang' if n in('jaket','kaospj','kemejapj') else 'pendek']; W,Hh=T['uk']; o=np.zeros((len(p),2))
            for a in range(5):
                s=k==a; s0,s1,t0,t1,x,y=T['p'][a]
                if a==4: o[s]=[(x+.015)/W,(y+.015)/Hh]; continue
                w=q[s]; keluar=((w[:,0]<s0-.001)|(w[:,0]>s1+.001)|(w[:,1]<t0-.001)|(w[:,1]>t1+.001)).sum()
                if keluar: print('KELUAR',c,n,a,int(keluar),w.min(0).round(3),w.max(0).round(3))
                g=1 if a in(0,3) else -1 # dilihat dari luar: kanan layar
                sx=(w[:,0]-s0) if g>0 else (s1-w[:,0]); o[s]=np.c_[(x+np.clip(sx,0,s1-s0))/W,(y+np.clip(t1-w[:,1],0,t1-t0))/Hh]
            # jersey: sambungan badan-lengan di model aslinya bergerigi. Segitiga badan yang menancap ke lengan (dua sisi berbatasan dengan lengan) ikut lengan
            D=[]; TT=[]
            if n=='jersey':
                _,w=satu(p); ls={}
                for ti,f in enumerate(t):
                    if k[f[0]] in(2,3):
                        for a,b_ in((0,1),(1,2),(2,0)): ls[tuple(sorted((w[f[a]],w[f[b_]])))]=f
                for ti,f in enumerate(t):
                    if k[f[0]] not in(0,1): continue
                    e=[tuple(sorted((w[f[a]],w[f[b_]]))) for a,b_ in((0,1),(1,2),(2,0))]; tw=[ls[x] for x in e if x in ls]
                    if len(tw)<2: continue
                    kd=[[g for g in range(len(p)) if w[g]==w[v] and k[g] in(2,3)] for v in f]; mid=o[np.concatenate(tw)].mean(0); D0=len(D)
                    for v,z in zip(f,kd): D.append((int(v),o[min(z,key=lambda g:np.linalg.norm(o[g]-mid))]))
                    TT.append((ti,D0))
            meta['b'][c][n]=[len(data),len(p),len(D),len(TT)]; q2=np.round(np.clip(np.r_[o,np.array([x[1] for x in D]).reshape(-1,2)],0,1)*65535).astype('<u2'); data+=q2.tobytes()+np.array([x[0] for x in D],'<u2').tobytes()+np.array(TT,'<u2').reshape(-1,2).tobytes()
            if len(data)%4: data+=b'\0'*(4-len(data)%4)
            if D: print('gerigi',c,n,len(TT))
    json.dump(meta,open(R+'pola.json','w'),separators=(',',':')); open(R+'pola.bin','wb').write(data); import zlib; print('pola',len(data)//1024,'KB, padat',len(zlib.compress(data,9))//1024)
    import pickle; pickle.dump(H,open('/tmp/sb/pola.pkl','wb'))
