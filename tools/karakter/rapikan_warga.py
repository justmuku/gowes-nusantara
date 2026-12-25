# Merapikan kepala warga di warga.bin & warga2.bin (mutu biasa dan HD), dijalankan sesudah warga.py dan warga2.py: python3 rapikan_warga.py
#  - kulit kepala yang menembus rambut didorong masuk; rambut di bawah topi dan peci dirapatkan supaya tidak menembus
#  - sd: kelompok baru 'rambut2' (rambut di bawah topi). gowes: helm turun sedikit dan mendapat 'rambut'. mbak: kelompok 'helm' (dari pria) yang muat di atas kerudung
import json, os, sys, numpy as np, trimesh
from scipy.ndimage import gaussian_filter, map_coordinates as mc
from trimesh.ray.ray_pyembree import RayMeshIntersector
R0=os.environ.get('KE') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/'); S=dict(p=6,no=4,uv=4,a=4,si=4,sw=4); NT,NP,PH0=72,44,-1.3
TH=np.arange(NT)/NT*2*np.pi; PH=np.linspace(PH0,np.pi/2,NP); TT,FF=np.meshgrid(TH,PH,indexing='ij'); DR=np.stack([np.cos(FF)*np.sin(TT),np.sin(FF),np.cos(FF)*np.cos(TT)],-1).reshape(-1,3)
def polar(P,c): d=P-c; r=np.linalg.norm(d,axis=1)+1e-9; return np.arctan2(d[:,0],d[:,2]),np.arcsin(np.clip(d[:,1]/r,-1,1)),r,d/r[:,None]
def tabel(P,I,c,luar=True): # jarak permukaan per arah; nan = tidak ada
    ix=RayMeshIntersector(trimesh.Trimesh(P,I,process=False)); o=c+DR*.45 if luar else np.tile(c,(len(DR),1)); loc,ir,_=ix.intersects_location(o,-DR if luar else DR,multiple_hits=False); r=np.full(len(DR),np.nan); v=((loc-c)*DR[ir]).sum(1); ok=(v<.3)&(v>.02); r[ir[ok]]=v[ok]; return r.reshape(NT,NP)
def nilai(t,th,ph): # interpolasi; nan bila salah satu tetangganya kosong
    return mc(np.where(np.isnan(t),1e3,t),[(th/(2*np.pi)*NT)%NT,np.clip((ph-PH0)/(np.pi/2-PH0),0,1)*(NP-1)],order=1,mode='grid-wrap')
def isi(t): # tambal arah yang kosong dari tetangga terdekat
    from scipy.ndimage import distance_transform_edt as edt; z=np.concatenate([t,t,t]); i=edt(np.isnan(z),return_distances=False,return_indices=True); return z[tuple(i)][NT:2*NT]
for f in('char/warga','char/warga2','hd/warga','hd/warga2','char/ranah','hd/ranah'):
    J=json.load(open(R0+f+'.json')); B=bytearray(open(R0+f+'.bin','rb').read())
    if J.get('rapi'): print(f,'sudah'); continue
    sl=J['slot']; print(f)
    def baca(m): n=m['n']; P=np.frombuffer(bytes(B[m['p']:m['p']+n*6]),'<u2').reshape(-1,3)/65535*m['sc']+m['lo']; I=np.frombuffer(bytes(B[m['ix']:m['ix']+m['ni']*2]),'<u2').reshape(-1,3).astype(int); A=np.frombuffer(bytes(B[m['a']:m['a']+n*4]),'u1').reshape(-1,4); return P,I,A
    def tulis(m,P): lo=P.min(0); sc=np.maximum(P.max(0)-lo,1e-6); m['lo']=lo.round(5).tolist(); m['sc']=sc.round(5).tolist(); q=np.clip(np.round((P-m['lo'])/m['sc']*65535),0,65535).astype('<u2'); B[m['p']:m['p']+len(P)*6]=q.tobytes()
    def salin(m,P): # kelompok baru: data lain disalin dari m
        q={k:v for k,v in m.items()}
        for k in(*S,'ix'):
            while len(B)%4: B.append(0)
            z=m['ni']*2 if k=='ix' else m['n']*S[k]; a=len(B); B.extend(B[m[k]:m[k]+z]); q[k]=a
        q['lo'],q['sc']=list(m['lo']),list(m['sc']); tulis(q,P); return q
    def ganti(m,P,I,**d): # data baru dengan jumlah titik berbeda; titik yang tidak dipakai dibuang
        I=np.asarray(I); u,b=np.unique(I,return_inverse=True); d={k:v[u] for k,v in d.items()}; d['ix']=b.reshape(-1).astype('<u2'); P=P[u]; d['p']=np.zeros(len(P)*3,'<u2'); m['n'],m['ni']=len(P),I.size
        for k,x in d.items():
            while len(B)%4: B.append(0)
            m[k]=len(B); B.extend(x.tobytes())
        tulis(m,P)
    def keliman(m,P,I,A,y): # celana di atas y menjadi kain blus; segitiga yang melintasi garis itu dibelah, titik potongnya digandakan supaya warnanya tidak bercampur
        n=m['n']; f=lambda k,t,d:np.frombuffer(bytes(B[m[k]:m[k]+n*S[k]]),t).reshape(-1,d); N,U,Si,Sw=f('no','i1',4),f('uv','<f2',2).astype(float),f('si','u1',4),f('sw','u1',4); A=A.copy(); U=U.copy(); b,cl=sl['baju'],sl['celana']; ce=A[:,2]==cl; at=ce&(P[:,1]>y)
        Ib=I[(A[I][:,:,2]==b).all(1)]; e=[(Ib[:,q],Ib[:,(q+1)%3]) for q in range(3)]; sk=np.median(np.concatenate([np.linalg.norm(U[a]-U[c],axis=1)/(np.linalg.norm(P[a]-P[c],axis=1)+1e-6) for a,c in e])); kain=A[A[:,2]==b][0] # kerapatan anyaman blus
        uk=lambda p:np.stack([np.arctan2(p[:,0],p[:,2])*.14*sk,p[:,1]*sk],1); baru=dict(P=[],N=[],U=[],A=[],Si=[],Sw=[]); ada={}
        def potong(a,c): # a di atas, c di bawah
            if (a,c) in ada: return ada[a,c]
            t=(P[a,1]-y)/(P[a,1]-P[c,1]); p=P[a]+(P[c]-P[a])*t; w=a if t<.5 else c; no=np.round(N[a]+(N[c].astype(float)-N[a])*t).astype('i1'); i=n+len(baru['P'])
            for z in(0,1): q=A[a].copy() if z else A[c].copy(); q[[1,2,3]]=kain[[1,2,3]] if z==0 else A[c][[1,2,3]]; q[0]=A[a][0]; baru['P'].append(p+(np.array([no[0],0,no[2]])/127*.0045 if z==0 else 0)); baru['N'].append(no); baru['U'].append(uk(p[None])[0] if z==0 else U[a]+(U[c]-U[a])*t); baru['A'].append(q); baru['Si'].append(Si[w]); baru['Sw'].append(Sw[w])
            ada[a,c]=i; return i
        T=[]
        for x in I:
            u=at[x]; h=int(u.sum())
            if not ce[x[0]] or h in(0,3): T.append(x); continue
            r=int(np.argmax(u)) if h==1 else int(np.argmin(u)); a,c,d=x[r],x[(r+1)%3],x[(r+2)%3]
            if h==1: i,j=potong(a,c),potong(a,d); T+=[[a,i,j],[i+1,c,d],[i+1,d,j+1]]
            else: i,j=potong(c,a),potong(d,a); T+=[[a,i+1,j+1],[i,c,d],[i,d,j]]
        A[at,1:]=kain[1:]; U[at]=uk(P[at]); P=P.copy(); P[at]+=N[at][:,:3]/127*.0045; g=lambda x,k,t:np.concatenate([x,np.array(baru[k]).reshape(-1,x.shape[1])]).astype(t); P=g(P,'P',float); T=np.array(T,'<u2'); m['n'],m['ni']=len(P),T.size
        ganti(m,P,T,no=g(N,'N','i1'),uv=g(U,'U','<f2'),a=g(A,'A','u1'),si=g(Si,'Si','u1'),sw=g(Sw,'Sw','u1')); return len(P)-n
    def bawah_blus(m,y0,l,y1=.925): # bagian bawah blus dibuat baru: tabung halus dari pinggang sampai keliman yang lurus, sebab aslinya bolong di pinggul
        P,I,A=baca(m); n=m['n']; f=lambda k,t,d:np.frombuffer(bytes(B[m[k]:m[k]+n*S[k]]),t).reshape(-1,d); N,U,Si,Sw=f('no','i1',4),f('uv','<f2',2),f('si','u1',4),f('sw','u1',4)
        L=((A[I][:,:,2]==sl['baju'])|(A[I][:,:,2]==sl['celana'])).all(1)&(np.abs(P[I][:,:,0]).max(1)<.24)&(P[I][:,:,1].min(1)>.5)&(P[I][:,:,1].max(1)<1.1); ns,nr=((40,8),(14,4))[l]; Q=I[L]; x0=RayMeshIntersector(trimesh.Trimesh(P,Q,process=False)); zc=.03; nt=180; tt=np.arange(nt)/nt*2*np.pi; d=np.stack([np.sin(tt),0*tt,np.cos(tt)],1)
        from scipy.spatial import ConvexHull,cKDTree
        def jari(y): # jari-jari luar tiap arah di ketinggian y, dan selubung cembungnya
            o=np.array([0,y,zc])+d*.5; loc,ir,_=x0.intersects_location(o,-d,multiple_hits=False); r=np.full(nt,np.nan); r[ir]=((loc-[0,y,zc])*d[ir]).sum(1); g=np.isnan(r); r[g]=np.interp(tt[g],tt[~g],r[~g],period=2*np.pi); X=np.stack([np.sin(tt)*r,np.cos(tt)*r],1); H=X[ConvexHull(X).vertices]; h=np.zeros(nt); a=H; b=np.roll(H,-1,0)
            for i in range(nt): u=np.array([np.sin(tt[i]),np.cos(tt[i])]); e=b-a; q=u[0]*e[:,1]-u[1]*e[:,0]; t=(a[:,0]*e[:,1]-a[:,1]*e[:,0])/np.where(np.abs(q)<1e-9,1e-9,q); w=((u*t[:,None]-a)*e).sum(1)/((e*e).sum(1)+1e-12); ok=(t>0)&(w>=-1e-6)&(w<=1+1e-6); h[i]=t[ok].max()
            return r,h
        Y=np.linspace(y1,y0-.004,nr); th=np.linspace(0,2*np.pi,ns+1); R=[]
        for y in Y: r,h=jari(max(y,y0+.002)); k=np.clip((y1-y)/.06,0,1); k=k*k*(3-2*k); q=(r+.0015)*(1-k)+(gaussian_filter(h,5,mode='wrap')+.012)*k; R.append(np.maximum(q,r+.0015))
        R=np.array(R); 
        for i in range(1,nr): # kain jatuh: tidak masuk lagi di bawah pinggul
            if Y[i]<.80: R[i]=np.maximum(R[i],R[i-1]*.985)
        X=np.array([[[np.sin(t)*q,y,zc+np.cos(t)*q] for t,q in zip(th,np.interp(th,tt,r,period=2*np.pi))] for y,r in zip(Y,R)]); a=np.arange(nr-1)[:,None]*(ns+1)+np.arange(ns); a=a.reshape(-1); F=np.concatenate([np.stack([a,a+ns+1,a+1],1),np.stack([a+1,a+ns+1,a+ns+2],1)]); X=X.reshape(-1,3); e=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]); o=np.zeros_like(X); [np.add.at(o,F[:,q],e) for q in range(3)]; o=o.reshape(nr,ns+1,3); o[:,0]+=o[:,-1]; o[:,-1]=o[:,0]; o=o.reshape(-1,3); o/=np.linalg.norm(o,axis=1,keepdims=True)
        if (o*(X-[0,0,zc])*[1,0,1]).sum()<0: o=-o; F=F[:,::-1]
        # bobot tulang dari permukaan di baliknya, dihaluskan sedikit melingkar
        w=np.unique(Q); T=cKDTree(P[w]); D,j=T.query(X,k=4); g=1/(D+.004); g/=g.sum(1,keepdims=True); M=np.zeros((len(X),256)); 
        for q in range(4):
            for z in range(4): np.add.at(M,(np.arange(len(X)),Si[w[j[:,q]],z]),Sw[w[j[:,q]],z]/255*g[:,q])
        M=M.reshape(nr,ns+1,256); M[:,-1]=M[:,0]; C=M[:,:-1]; C=.5*C+.25*np.roll(C,1,1)+.25*np.roll(C,-1,1); M=np.concatenate([C,C[:,:1]],1).reshape(-1,256); si=np.argsort(-M,1)[:,:4]; sw=np.take_along_axis(M,si,1); sw=np.round(sw/sw.sum(1,keepdims=True)*255); sw[:,0]+=255-sw.sum(1)
        bj=(A[I][:,:,2]==sl['baju']).all(1); kain=A[A[:,2]==sl['baju']][0].copy(); kain[0]=np.median(A[(A[:,2]==sl['baju'])&(np.abs(P[:,0])<.2),0]); Ib=I[bj]; e=[(Ib[:,q],Ib[:,(q+1)%3]) for q in range(3)]; sk=np.median(np.concatenate([np.linalg.norm(U[a].astype(float)-U[c],axis=1)/(np.linalg.norm(P[a]-P[c],axis=1)+1e-6) for a,c in e]))
        buang=bj&(P[I][:,:,1].max(1)<y1-.012)&(np.abs(P[I][:,:,0]).max(1)<.24); T=np.concatenate([I[~buang],F+n]); t2=np.tile(th,nr); no=np.zeros((len(X),4),'i1'); no[:,:3]=np.round(o*127)
        uv=np.stack([t2*.14*sk,X[:,1]*sk],1).astype('<f2'); ganti(m,np.concatenate([P,X]),T,no=np.concatenate([N,no]),uv=np.concatenate([U,uv]),a=np.concatenate([A,np.tile(kain,(len(X),1)).astype('u1')]),si=np.concatenate([Si,si.astype('u1')]),sw=np.concatenate([Sw,sw.astype('u1')])); return f'tabung {len(X)} titik, dibuang {int(buang.sum())} segitiga'
    def pusat(v): P,_,A=baca(v['g']['badan'][0]); e=P[A[:,2]==sl['mata']]; k=(e[:,0].max()-e[:,0].min())/.092; return e.mean(0)*[0,1,1]+np.array([0,.0318,-.0909])*k,k
    for n,v in J['v'].items():
        c,k=pusat(v); G=v['g']; t=[]
        for l in(0,1):
            for r in('rambut','rambut2'): # kulit kepala di bawah rambut
                if r not in G or (r=='rambut2' and n!='cewek'): continue
                H,Ih,_=baca(G[r][l]); T=tabel(H,Ih,c); P,I,A=baca(G['badan'][l]); th,ph,rr,d=polar(P,c); q=nilai(T,th,ph); tl=(np.abs(np.abs(th)-np.pi/2)<.5)&(ph<.12); m=(A[:,2]==sl['kulit'])&(rr<.2)&(q<.5)&(rr>q-.004)&(rr<q+.014)&~tl&(ph>-.55); P=P.copy(); P[m]=c+d[m]*(q[m]-.004)[:,None]; tulis(G['badan'][l],P); t.append(f'{r}{l}:{int(m.sum())}')
            if n=='mbak': # blusnya berlekuk di pinggul (bekas letak tangan): celana di dalam lekuk itu dijadikan blus, dipotong rata di garis kelimannya
                P,I,A=baca(G['badan'][l]); bj=(A[:,2]==sl['baju'])&(np.abs(P[:,0])<.13); hem=np.percentile(P[bj&(P[:,1]>.4)&(P[:,1]<1.)][:,1],4); t.append(f'blus{l}:{hem:.3f}m {bawah_blus(G["badan"][l],hem,l)}'); P,I,A=baca(G['badan'][l]); t.append(f'+{keliman(G["badan"][l],P,I,A,hem)}')
            if 'hijab' in G: # baju dan leher yang menembus kerudung: diukur sepanjang arah permukaannya
                H,Ih,_=baca(G['hijab'][l]); P,I,A=baca(G['badan'][l]); mb=G['badan'][l]; N=np.frombuffer(bytes(B[mb['no']:mb['no']+mb['n']*4]),'i1').reshape(-1,4)[:,:3]/127; N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9); ix=RayMeshIntersector(trimesh.Trimesh(H,Ih,process=False)); w=np.where(np.isin(A[:,2],[sl['kulit'],sl['baju']])&(P[:,1]>H[:,1].min()-.01)&(P[:,1]<c[1]-.05*k)&(np.abs(P[:,0])<.2))[0]; D=np.full((2,len(w)),9.)
                for q,z in((0,1),(1,-1)): loc,ir,_=ix.intersects_location(P[w]+N[w]*z*1e-5,N[w]*z,multiple_hits=False); D[q,ir]=np.linalg.norm(loc-P[w][ir],axis=1)
                aman=(.016 if 'ranah' in f else .006) if l==0 else .010; ds=np.where(D[0]<.035,np.maximum(0,aman-D[0]),np.where(D[1]<.014,D[1]+aman,0)); ds=np.minimum(ds,.028 if 'ranah' in f else .018); P=P.copy(); P[w]-=N[w]*ds[:,None]; tulis(mb,P); t.append(f'hijab{l}:{int((ds>0).sum())}')
                # tepi kerudung di sekeliling muka ditarik rapat ke pipi dan dagu, kerah di bawah dagu ikut masuk dan sewarna kerudung
                Tk=isi(tabel(P,I[(A[I][:,:,2]==sl['kulit']).all(1)],c)); T=tabel(H,Ih,c); from scipy.ndimage import distance_transform_edt as edt, binary_opening
                bk=np.isnan(T)&(np.abs((TT+np.pi)%(2*np.pi)-np.pi)<1.25)&(FF>-1.05)&(FF<.75); z=np.concatenate([bk]*3); jr=edt(~z,sampling=(2*np.pi/NT,PH[1]-PH[0]))[NT:2*NT]*.09
                th,ph,rr,d=polar(H,c); w=1-np.clip((nilai(jr,th,ph)-.010)/.024,0,1); w=w*w*(3-2*w); w=np.where((rr<.16*k+.02),w,0); tj=nilai(Tk,th,ph)+.0035; H2=c+d*(rr+(np.minimum(rr,tj)-rr)*w)[:,None]; tulis(G['hijab'][l],H2); th,ph,rr,d=polar(P,c); e=(A[:,2]==sl['baju'])&(np.abs(P[:,0])<.075)&(P[:,2]>c[2]-.02)&(rr<.215*k+.02)&(P[:,1]>c[1]-.215*k); P[e]+=[0,-.040,-.022]; A2=A.copy(); A2[(A[:,2]==sl['baju'])&(np.abs(P[:,0])<.09)&(P[:,2]>c[2]-.03)&(P[:,1]>c[1]-.31*k),2]=sl['kepala']; B[mb['a']:mb['a']+mb['n']*4]=A2.tobytes(); tulis(mb,P); t.append(f'tepi:{int((w>.5).sum())} kerah:{int(e.sum())}')
            tp=next((g for g in('topi','peci','deta') if g in G),None)
            if tp: # rambut di bawah penutup kepala
                H,Ih,_=baca(G[tp][l]); T=tabel(H,Ih,c,False); To=tabel(H,Ih,c); T=np.where(np.isnan(T),To,T); P,I,A=baca(G['rambut'][l]); th,ph,rr,d=polar(P,c); q=nilai(T,th,ph); m=(q<.5)&(rr>q-.004); P=P.copy(); P[m]=c+d[m]*np.minimum(rr[m],q[m]-.004)[:,None]; t.append(f'{tp}{l}:{int(m.sum())}')
                if n=='sd': G.setdefault('rambut2',[]).append(salin(G['rambut'][l],P))
                else: tulis(G['rambut'][l],P)
        print('  ',n,'skala',round(k,3),' '.join(t))
    if 'gowes' in J['v']:
        a,ka=pusat(J['v']['pria']); g=J['v']['gowes']['g']; c,k=pusat(J['v']['gowes']); g['rambut']=[]
        for l in(0,1):
            for b in('helm',): P,I,_=baca(g[b][l]); P=P-[0,.009*k,.002*k]; tulis(g[b][l],P)
            T=tabel(P,I,c,False); H,_,_=baca(J['v']['pria']['g']['rambut'][l]); H=c+(H-a)*k/ka; th,ph,rr,d=polar(H,c); q=nilai(T,th,ph); m=(q<.5)&(rr>q-.004); H[m]=c+d[m]*np.minimum(rr[m],q[m]-.004)[:,None]; Pk,Ik,Ak=baca(g['badan'][l]); Ks=isi(tabel(Pk,Ik,c)); w=np.clip((1.15-np.abs(th))/.25,0,1)*np.clip((.35-ph)/.1,0,1); rn=np.linalg.norm(H-c,axis=1); H=c+d*(rn+(np.minimum(rn,nilai(Ks,th,ph)-.006)-rn)*w)[:,None]; g['rambut'].append(salin(J['v']['pria']['g']['rambut'][l],H)); print('   gowes rambut',int(m.sum()))
        g=J['v']['mbak']['g']; c,k=pusat(J['v']['mbak']); g['helm']=[];
        for l in(0,1):
            H,I,_=baca(J['v']['pria']['g']['helm'][l]); s=k/ka*.965; H=c+(H-a)*s
            q=salin(J['v']['pria']['g']['helm'][l],H); W=np.frombuffer(bytes(B[q['a']:q['a']+q['n']*4]),'u1').reshape(-1,4).copy(); W[W[:,2]==sl['kepala'],2]=sl['rambut']; B[q['a']:q['a']+q['n']*4]=W.tobytes(); g['helm'].append(q); print('   mbak helm')
    K=bytearray(); ada={} # buang data lama yang sudah tidak dipakai
    for m in(m for v in J['v'].values() for L in v['g'].values() for m in L):
        for k in(*S,'ix'):
            z=(m[k],m['ni']*2 if k=='ix' else m['n']*S[k])
            if z not in ada:
                while len(K)%4: K.append(0)
                ada[z]=len(K); K.extend(B[z[0]:sum(z)])
            m[k]=ada[z]
    B=K; J['rapi']=1; open(R0+f+'.bin','wb').write(B); json.dump(J,open(R0+f+'.json','w'),separators=(',',':'))
