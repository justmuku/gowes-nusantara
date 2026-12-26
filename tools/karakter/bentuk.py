"""Bentuk wajah & badan yang bisa diatur pemain, dari target MakeHuman (CC0).
Keluar per karakter: public/char/bentuk_{pria,wanita,bapak}.{json,bin}
 - wajah: geseran tiap titik kepala/mata/bulu untuk tiap pengatur (int8, jarang). Tengkorak di atas alis tidak berubah, jadi topi, helm, dan rambut tetap pas
 - badan: medan geseran di titik-titik kendali kulit (gemuk, kurus, otot, lembek) + geseran sendi. Semua lapis pakaian mengikuti medan yang sama
pakai: python3 bentuk.py ; pakaian tambahan saja: python3 bentuk.py busana"""
import json,sys,struct,numpy as np,mh
from tubuh import *
from scipy.spatial import cKDTree
import trimesh
OUT='../../public/char/'; BUSANA='busana' in sys.argv
R2={'asian':.72,'african':.14,'caucasian':.14}
SPEK=dict(pria=dict(muscle=.62,weight=.45),wanita=dict(sex='female',age={'young':1},race=R2,muscle=.52,weight=.42,height=.75,prop=1.),bapak=dict(sex='male',age={'old':.42,'young':.58},race={'asian':.62,'african':.26,'caucasian':.12},muscle=.5,weight=.70,height=.5))
LR=lambda n,w=1:[('l-'+n,w),('r-'+n,w)]
# pengatur: nama -> (sisi minus, sisi plus)
ATUR=dict(
 tembam=([*LR('cheek-volume-decr',1),('head-fat-decr',.5)],[*LR('cheek-volume-incr',1),('head-fat-incr',.75)]),
 pipi=(LR('cheek-bones-decr'),LR('cheek-bones-incr')),
 rahang=([('chin-bones-decr',1),('chin-width-decr',.6)],[('chin-bones-incr',1),('chin-width-incr',.6)]),
 dagu=([('chin-height-decr',1)],[('chin-height-incr',1)]),
 maju=([('chin-prominent-decr',1)],[('chin-prominent-incr',1)]),
 mbesar=(LR('eye-scale-decr'),LR('eye-scale-incr')),
 mjarak=(LR('eye-trans-in'),LR('eye-trans-out')),
 mmiring=(LR('eye-corner2-down'),LR('eye-corner2-up')),
 mbuka=([*LR('eye-height2-decr'),*LR('eye-height1-decr',.6),*LR('eye-height3-decr',.6)],[*LR('eye-height2-incr'),*LR('eye-height1-incr',.6),*LR('eye-height3-incr',.6)]),
 atinggi=([('eyebrows-trans-down',1)],[('eyebrows-trans-up',1)]),
 asudut=([('eyebrows-angle-down',1)],[('eyebrows-angle-up',1)]),
 hlebar=([('nose-scale-horiz-decr',1),('nose-point-width-decr',.5)],[('nose-scale-horiz-incr',1),('nose-point-width-incr',.4)]),
 hpanjang=([('nose-scale-vert-decr',1)],[('nose-scale-vert-incr',1)]),
 hmancung=([('nose-scale-depth-decr',1)],[('nose-scale-depth-incr',1)]),
 hbatang=([('nose-hump-decr',1)],[('nose-hump-incr',1)]),
 hujung=([('nose-point-down',1)],[('nose-point-up',1)]),
 blebar=([('mouth-scale-horiz-decr',1)],[('mouth-scale-horiz-incr',1)]),
 btebal=([('mouth-upperlip-height-decr',1),('mouth-lowerlip-height-decr',1)],[('mouth-upperlip-height-incr',.8),('mouth-lowerlip-height-incr',.8),('mouth-upperlip-volume-incr',.6),('mouth-lowerlip-volume-incr',.6)]),
 bsudut=([('mouth-angles-down',1)],[('mouth-angles-up',1)]),
 btinggi=([('mouth-trans-down',1)],[('mouth-trans-up',1)]))
MUKA=dict(bulat='head-round',kotak='head-square',lonjong='head-oval',lancip='head-invertedtriangular',panjang='head-rectangular',wajik='head-diamond')
def baca(f):
    j=json.load(open(OUT+f+'.json')); b=open(OUT+f+'.bin','rb').read(); o={}
    for n,m in j['bagian'].items():
        N=m['n']; o[n]=np.frombuffer(b,np.uint16,N*4,m['p']).reshape(-1,4)[:,:3]/65535*np.array(m['sc'])+np.array(m['lo'])
    return j,o
halus=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TULANG_ANGGOTA=[b for b in ('upperarm01','upperarm02','lowerarm01','lowerarm02','upperleg01','upperleg02','lowerleg01','lowerleg02') if b+'.L' in TULANG]
def segitiga(mask): F=mh.BF[mask]; return np.r_[F[:,[0,1,2]],F[:,[0,2,3]]]
def kerja(c):
    T=Tubuh(**SPEK[c]); V0=T.V; sk=T.sk; j,G=baca('pemain' if c=='pria' else c); J0=T.J; hd=J0['head'][0]
    # titik permainan -> permukaan tubuh dasar (barisentrik)
    B=segitiga(mh.BG=='body'); M=trimesh.Trimesh(V0,B,process=False)
    mata=segitiga(np.isin(mh.BG,['helper-l-eye','helper-r-eye'])); bulu=segitiga(np.array(['eyelashes' in g for g in mh.BG]))
    def ikat(P,F):
        mm=trimesh.Trimesh(V0,F,process=False); q,d,t=trimesh.proximity.closest_point(mm,P); b=trimesh.triangles.points_to_barycentric(V0[F[t]],q); b=np.clip(b,0,1); b/=b.sum(1,keepdims=True); return F[t],b,d
    P=[G['kepala'],G['mata'],G['bulu']]; I=[ikat(P[0],B),ikat(P[1],mata),ikat(P[2],bulu if len(bulu) else B)]; print(c,'jarak ke kulit dasar mm',[(np.percentile(x[2],[50,95,100])*1000).round(2).tolist() for x in I])
    # tengkorak dijaga: di atas alis dan di belakang telinga tidak bergeser
    mt=G['mata']; ym=mt[:,1].mean(); zm=mt[:,2].max()
    def jaga(Q): return (1-halus(ym+.018,ym+.052,Q[:,1]))*halus(zm-.118,zm-.07,Q[:,2]+np.maximum(0,ym-.045-Q[:,1])*1.1)
    k0=[jaga(P[0]),np.ones(len(P[1])),np.ones(len(P[2]))]
    def geser(L): # target -> geseran (m) tiap titik kepala, mata, bulu
        D=np.zeros_like(V0)
        for n,w in L: i,d=mh.target(n); D[i]+=d*w*sk
        return [(D[f]*b[...,None]).sum(1)*k[:,None] for (f,b,_),k in zip(I,k0)]
    S={}
    for n,(a,b) in ATUR.items(): S[n+'-']=geser(a); S[n+'+']=geser(b)
    for n,t in MUKA.items(): S['m_'+n]=geser([(t,1)])
    # batas leher dan wajah: dagu bawah. y + 0,45 z supaya kerah di tengkuk tetap termasuk leher
    q=V0[np.unique(B)]; dp=q[(np.abs(q[:,0])<.012)&(q[:,1]>hd[1]-.09)&(q[:,1]<hd[1]+.02)&(q[:,2]>zm-.055)]; tk=float((dp[:,1]+.45*dp[:,2]).min())+.004; print('dagu',dp[:,1].min().round(3),'tk',round(tk,3),'kepala',hd.round(3))
    # penghalus geseran di permukaan kulit
    import scipy.sparse as sps
    E=np.r_[B[:,[0,1]],B[:,[1,2]],B[:,[2,0]]]; Ad=sps.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(V0),)*2).tocsr(); Ad.data[:]=1; dg=np.maximum(np.asarray(Ad.sum(1)).ravel(),1)[:,None]
    def haluskan(D,n):
        for _ in range(n): D=np.where(dg>1,.5*D+.5*(Ad@D)/dg,D)
        return D
    # badan: tubuh dengan berat/otot lain, skala & letak telapak sama
    sp=SPEK[c]; W=T.W; y0=(mh.morph(**sp)*sk)[:13380,1].min(); lab=W.argmax(1); BJ={}; JD={}
    def varian(**u): V=mh.morph(**{**sp,**u})*sk; Vj=V/sk; J=mh.bone_ht(Vj); V=V.copy(); V[:,1]-=y0; return V,{b:np.array([J[b][0]*sk-[0,y0,0],J[b][1]*sk-[0,y0,0]]) for b in TULANG}
    Va,Ja=varian(); assert np.abs(Va-V0).max()<1e-6
    # kadar: perubahan target dikalikan supaya jelas terlihat di layar HP; tambahan: perut, dagu ganda, dada bidang
    pr=sp.get('sex')=='female'
    RES=dict(gemuk=(dict(weight=1.),(1.5 if pr else 1.7),[('stomach-pregnant-incr',.34),('stomach-tone-decr',.5),('neck-double-incr',.9),('buttocks-volume-incr',.3)]),
        kurus=(dict(weight=0.),(1.25 if pr else 1.5),[('stomach-tone-incr',.3)]),
        otot=(dict(muscle=1.),(.95 if pr else 1.1),[('torso-vshape-incr',.3 if pr else .5),('torso-muscle-pectoral-incr',.12 if pr else .38),('torso-muscle-dorsi-incr',.4),('neck-scale-horiz-incr',.25 if pr else .6),('neck-scale-depth-incr',.2 if pr else .5),('measure-wrist-circ-incr',.25 if pr else .5),
            *LR('upperarm-muscle-incr',.6 if pr else .95),*LR('upperarm-shoulder-muscle-incr',.25 if pr else .4),*LR('lowerarm-muscle-incr',.7 if pr else 1.15),*LR('lowerarm-scale-horiz-incr',.1 if pr else .3),*LR('lowerarm-scale-depth-incr',.1 if pr else .3),*LR('upperleg-muscle-incr',.5 if pr else .7),*LR('lowerleg-muscle-incr',.6 if pr else .9)]),
        lembek=(dict(muscle=0.),1.2,[('stomach-tone-decr',.4)]))
    for n,(u,kd,ex) in RES.items():
        rs=.5/max(.12,abs(list(u.values())[0]-sp[list(u)[0]])); kd=kd*min(rs,2.2); Vb,Jb=varian(**u); D=(Vb-V0)*kd; Dj={b:(Jb[b]-Ja[b])*kd for b in TULANG}
        for t,w in ex:
            i,d=mh.target(t); D[i]+=d*w*sk
        # anggota badan yang ramping hanya dihaluskan sedikit: penghalusan panjang menghapus tebalnya otot
        ang=np.array([IX[b+'.'+q] for q in 'LR' for b in TULANG_ANGGOTA]); ma=halus(.35,.8,W[:,ang].sum(1))[:,None]; D=haluskan(D,2)*ma+haluskan(D,10)*(1-ma); D=haluskan(D,1)
        # kaki berdiri di tempat yang sama; kepala, tangan, dan telapak kaki hanya ikut bergeser, bentuknya tetap
        dh=Dj['head'][0].copy(); ys=J0['spine05'][0][1]; yk=hd[1]
        def lepas(Y): return halus(ys+.12,yk-.02,Y)[...,None]*dh # leher & kepala kembali ke tempat semula
        D=D-lepas(V0[:,1])
        for b in TULANG: Dj[b]=Dj[b]-lepas(J0[b][0][1:2])
        for s in 'LR':
            w=Dj['wrist.'+s][0]; f=Dj['foot.'+s][0]
            for b in TULANG:
                if b.endswith('.'+s) and (b.startswith('finger') or b.startswith('wrist')): Dj[b]=np.array([w,w])
                if b=='foot.'+s: Dj[b]=np.array([f,f])
            hh=np.array([IX[b+'.'+s] for b in ['wrist']+JARI]); mw=halus(.15,.85,W[:,hh].sum(1))[:,None]; D=D*(1-mw)+w*mw; mf=halus(.15,.85,W[:,IX['foot.'+s]])[:,None]; D=D*(1-mf)+f*mf
            if n=='otot': jr_=halus(.2,.8,W[:,np.array([IX[b+'.'+s] for b in JARI])].sum(1)); D=D+np.asarray(trimesh.Trimesh(V0,B,process=False).vertex_normals)*(mw[:,0]*((.0015 if pr else .0032)*(1-jr_)+(.0006 if pr else .0014)*jr_))[:,None] # telapak dan jari ikut tebal
        BJ[n]=D; JD[n]=np.array([Dj[b][0] for b in TULANG]+[Dj[f'finger{i}-3.{q}'][1] for q in 'LR' for i in range(1,6)])
        S['b_'+n]=[(D[f]*b[...,None]).sum(1)*(jaga(p)[:,None] if q==0 else 0) for q,((f,b,_),p) in enumerate(zip(I,P))]
    # ---- pakaian: geseran kulit terdekat, dihaluskan di permukaan pakaiannya, lalu dijaga supaya tetap di luar kulit ----
    G2=dict(G) if not BUSANA else {}; idx={}
    for f in (['busana_'+c] if BUSANA else ['pemain','pria'] if c=='pria' else [c]):
        jj=json.load(open(OUT+f+'.json')); bb=open(OUT+f+'.bin','rb').read(); G2.update(baca(f)[1])
        for n,m in jj['bagian'].items(): idx[n]=np.frombuffer(bb,np.uint16 if m['n']<65536 else np.uint32,m['ni'],m['ix']).reshape(-1,3).astype(int)
    kecuali=('mata','bulu','topi','kacamata','tali','tali2','kepala'); BD={}
    MB=trimesh.Trimesh(V0,B,process=False); vn=MB.vertex_normals; tl=np.array([TULANG[k] for k in lab]); sisi=np.array([1 if t.endswith('.L') else -1 if t.endswith('.R') else 0 for t in tl]); kaki_=np.array([t.startswith(('upperleg','lowerleg','foot')) for t in tl]); lgn=np.array([t.startswith(('upperarm','lowerarm','wrist','finger')) for t in tl])
    Vs={n:V0+BJ[n] for n in BJ}; Ns={n:trimesh.Trimesh(Vs[n],B,process=False).vertex_normals for n in BJ}; bdv=np.unique(B)
    for n,Pn in G2.items():
        if n in kecuali or n.startswith('rambut'): continue
        k=np.round(Pn*2e4).astype(np.int64); _,w1,w=np.unique(k,axis=0,return_index=True,return_inverse=True); w=w.ravel(); Q=Pn[w1]; T3=w[idx[n]]
        # sisi kiri dan kanan kaki tidak bercampur
        Fk=segitiga(mh.BG=='body'); hasil=np.zeros((len(Q),3),int); br=np.zeros((len(Q),3)); jr=np.full(len(Q),9.)
        for sg in (1,-1):
            pil=(kaki_[Fk]&(sisi[Fk]==-sg)).any(1); FF=Fk[~pil]; z=Q[:,0]*sg>=0
            if not z.any(): continue
            q,d,t=trimesh.proximity.closest_point(trimesh.Trimesh(V0,FF,process=False),Q[z]); bc=np.clip(trimesh.triangles.points_to_barycentric(V0[FF[t]],q),0,1); bc/=bc.sum(1,keepdims=True); hasil[z]=FF[t]; br[z]=bc; jr[z]=d
        E2=np.r_[T3[:,[0,1]],T3[:,[1,2]],T3[:,[2,0]]]; pr2=cKDTree(Q).query_pairs(.007,output_type='ndarray'); pr2=pr2[np.linalg.norm(Q[pr2[:,0]]-Q[pr2[:,1]],axis=1)<.007] if len(pr2) else np.zeros((0,2),int); E3=np.r_[E2,pr2] if len(pr2)<4e5 else E2
        A3=sps.coo_matrix((np.ones(len(E3)*2),(np.r_[E3[:,0],E3[:,1]],np.r_[E3[:,1],E3[:,0]])),(len(Q),)*2).tocsr(); A3.data[:]=1; d3=np.maximum(np.asarray(A3.sum(1)).ravel(),1)[:,None]
        kulit=n in('lengan','kaki','tangan','telapak'); o=[]
        for b_ in ('gemuk','kurus','otot','lembek'):
            D=(BJ[b_][hasil]*br[...,None]).sum(1)
            if not kulit:
                for _ in range(14): D=.45*D+.55*(A3@D)/d3
                # tetap di luar kulit: jarak bertanda ke kulit yang sudah berubah tidak boleh lebih kecil dari semula
                nz=(vn[hasil]*br[...,None]).sum(1); s0=((Q-(V0[hasil]*br[...,None]).sum(1))*nz).sum(1)
                for _ in range(3):
                    p1=(Vs[b_][hasil]*br[...,None]).sum(1); n1=(Ns[b_][hasil]*br[...,None]).sum(1); n1/=np.maximum(np.linalg.norm(n1,axis=1,keepdims=True),1e-6); s1=((Q+D-p1)*n1).sum(1); ku=np.clip(s0-s1,0,.03)*(jr<.05); D=D+n1*ku[:,None]; D=.7*D+.3*(A3@D)/d3
            o.append(D[w])
        BD[n]=o
    print(c,'geseran terbesar mm',{n:[round(float(np.abs(x).max())*1000) for x in o] for n,o in BD.items()})
    if BUSANA: # geseran badan untuk pakaian tambahan (busana2.py), disimpan di berkasnya sendiri
        bf=bytearray(); mb={}
        for n,o in BD.items():
            r=[]
            for x in o: sc=float(np.abs(x).max()) or 1; r.append([len(bf),round(sc/127,9)]); bf.extend(np.round(x/sc*127).astype(np.int8).T.tobytes())
            mb[n]=[len(o[0]),r]
        f=OUT+f'busana_{c}'; j=json.load(open(f+'.json')); j['b']=mb; json.dump(j,open(f+'.json','w'),separators=(',',':')); open(f'{f}_badan.bin','wb').write(bf); print(c,'KB',len(bf)//1024); return
    # ---- simpan ----
    buf=bytearray(); isi=lambda a:(lambda o:(buf.extend(a.tobytes()),buf.extend(b'\0'*(-len(buf)%4)),o)[2])(len(buf)); meta={'n':[len(p) for p in P],'set':{},'j':{}}
    for n,L in S.items():
        L=[np.broadcast_to(l,(len(p),3)) for l,p in zip(L,P)]; A=np.concatenate(L); m=np.abs(A).max(1)>6e-5; ix=np.nonzero(m)[0].astype('<u2'); sc=float(np.abs(A).max()) or 1; meta['set'][n]=[isi(ix),isi(np.round(A[m]/sc*127).astype(np.int8)),len(ix),round(sc/127,9)]
    for n in BJ: meta['j'][n]=np.round(JD[n]*1e4).astype(int).ravel().tolist()
    bf=bytearray(); mb={}
    for n,o in BD.items():
        r=[]
        for x in o: sc=float(np.abs(x).max()) or 1; r.append([len(bf),round(sc/127,9)]); bf.extend(np.round(x/sc*127).astype(np.int8).T.tobytes()) # per sumbu, lebih padat
        mb[n]=[len(o[0]),r]
    meta['b']=mb; open(OUT+f'badan_{c}.bin','wb').write(bf); import zlib as zl; print(c,'badan KB',len(bf)//1024,'padat',len(zl.compress(bytes(bf),9))//1024)
    json.dump(meta,open(OUT+f'bentuk_{c}.json','w'),separators=(',',':')); open(OUT+f'bentuk_{c}.bin','wb').write(buf); import zlib; print(c,'KB',len(buf)//1024,'padat',len(zlib.compress(bytes(buf),9))//1024,{n:(round(float(np.abs(np.concatenate([np.broadcast_to(l,(len(p),3)) for l,p in zip(S[n],P)])).max())*1000,1)) for n in S})
if __name__=='__main__':
    for c in ([a for a in sys.argv[1:] if a in SPEK] or SPEK): kerja(c)
