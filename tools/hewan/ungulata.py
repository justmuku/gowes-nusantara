# Hewan berkuku: kerbau, sapi bali, kambing kacang, kuda, rusa. Satuan meter, depan +z, kiri +x.
from badan import *
def ungulata(nama,h,zf,zh,wx,dada,perut,pinggul,leher,kepala,kaki,ekor,c,hh=None,**o):
    # h tinggi gumba; zf/zh letak kaki depan/belakang; wx jarak kaki dari tengah; dada/perut/pinggul = (jari-jari, y)
    H=Hewan(nama); hh=hh or h; rd,yd=dada; rp,yp=perut; rg,yg=pinggul; bd,mk,kk,hf=c['badan'],c['moncong'],c['kaki'],c['kuku']; pr=c.get('perut',bd)
    H.tulang('pinggul',(0,yg+rg*.35,zh+.02*h)); H.tulang('dada',(0,yd+rd*.35,(zf*.45+zh*.55)),'pinggul'); L=[np.array(q,float) for q in leher['j']]; H.tulang('leher1',L[0],'dada',L[1]); H.tulang('leher2',L[1],'leher1',L[2]); K0,K1=[np.array(q,float) for q in kepala['j']]; H.tulang('kepala',K0,'leher2',K1)
    E=[np.array(q,float) for q in ekor['j']]
    for i in range(3): H.tulang(f'ekor{i+1}',E[i],'pinggul' if i==0 else f'ekor{i}',E[i+1])
    T=lambda z,y,x=wx:(x,y*h,z); S=(wx*.86,.655*h,zf+.045*h); El=(wx*1.04,.50*h,zf-.055*h); Wr=(wx,.275*h,zf+.005*h); Fk=(wx,.075*h,zf-.012*h); To=(wx,.012*h,zf+.05*h); H.kakinya('dp','dada',S,El,Wr,Fk,To,(0,0,-1))
    Hp=(wx*.72,.80*hh,zh+.02*hh); Kn=(wx*1.10,.56*hh,zh+.135*hh); Hk=(wx,.345*hh,zh-.075*hh); Fh=(wx,.078*hh,zh-.035*hh); Th=(wx,.012*hh,zh+.03*hh); H.kakinya('bl','pinggul',Hp,Kn,Hk,Fh,Th,(0,0,1))
    fx=o.get('pipih',1.12); sp=('pinggul','dada',.12,.62)
    # batang tubuh
    H.kap(sp,(0,yg,zh+.02*h),(0,yd,zf-.06*h),rg*.97,rd,bd,k=.6*rg,f=fx); H.kap(('pinggul','dada',.2,.75),(0,yp,zh+.16*h),(0,yp-.01*h,zf-.16*h),rp,rp*.97,pr,k=.5*rp,f=fx*.96); H.kap('dada',(0,yd+rd*.42,zf-.09*h),(0,yd-rd*.25,zf+.09*h),rd*.70,rd*.62,bd,k=.5*rd,f=fx*1.15); H.kap('pinggul',(0,yg+rg*.38,zh+.08*h),(0,yg+rg*.16,zh-.14*h),rg*.66,rg*.55,c.get('pantat',bd),k=.5*rg)
    r1,r2,r3=leher['r']; ln=leher.get('pipih',1.35); H.kap(('dada','leher1',.0,.5),L[0]-(L[1]-L[0])*.35,L[1],r1,r2,bd,k=.6*r2,f=ln); H.kap(('leher1','leher2',.15,.75),L[1],L[2],r2,r3,bd,k=.55*r3,f=ln)
    # kepala
    q0,q1,q2=kepala['r']; d=K1-K0; H.kap(('leher2','kepala',-.2,.25),K0,K0+d*.46,q0,q1,c.get('muka',bd),k=.5*q1,f=1.12); H.kap('kepala',K0+d*.46,K1,q1,q2,c.get('muka',bd),k=.5*q2,f=1.05); n=A(0,d[2],-d[1])/np.linalg.norm(d); H.kap('kepala',K1-d/np.linalg.norm(d)*q2*.35-n*q2*.10,K1-d/np.linalg.norm(d)*q2*.02-n*q2*.16,q2*.98,q2*.80,c.get('muka',bd),k=.7*q2,f=c.get('lebarmoncong',.95)); H.kap('kepala',K1+d/np.linalg.norm(d)*q2*.30+n*q2*.10,K1+d/np.linalg.norm(d)*q2*.34-n*q2*.12,q2*.62,q2*.58,mk,k=.35*q2,f=.82); H.kap('kepala',K0+d*.12-n*q0*.55,K0+d*.50-n*q1*.75,q0*.62,q1*.42,c.get('muka',bd),k=.4*q1)
    H.bola('kepala',K0+d*.30+n*q0*.42+A(q0*.50,0,0),q0*.34,c.get('muka',bd),k=.3*q0) # tulang alis
    m=K0+d*.33+n*q0*.24; H.mata.append((m+A(q0*(.80/1.12),0,0),q0*.205,'kepala'))
    for x in (1,): dn=d/np.linalg.norm(d); H.kap('kepala',K1+dn*q2*.74+n*q2*.24+A(q2*.42,0,0),K1+dn*q2*.80+n*q2*.06+A(q2*.50,0,0),q2*.13,q2*.10,0x0c0a09,k=.02*q2) # lubang hidung
    e=kepala['kuping']; ep=K0+d*e.get('u',.06)+n*q0*.35+A(q0*.72,0,0); H.kap('kepala',ep,ep+np.array(e['a'])*.5,e['r']*.7,e['r'],c.get('kuping',bd),k=.3*e['r'],n=e.get('n',(0,.35,1)),f=2.6); H.kap('kepala',ep+np.array(e['a'])*.5,ep+np.array(e['a']),e['r'],e['r']*.25,c.get('kuping',bd),k=.3*e['r'],n=e.get('n',(0,.35,1)),f=2.6)
    # kaki
    a0,a1,a2,a3=kaki['dp']; V=lambda q:np.array(q,float); S,El,Wr,Fk,To,Hp,Kn,Hk,Fh,Th=map(V,(S,El,Wr,Fk,To,Hp,Kn,Hk,Fh,Th)); kb=c.get('kakibawah',kk)
    H.kap(('dada','dp0L',.1,.7),(wx*.62,yd+rd*.32,zf-.10*h),S-A(0,.02*h,0),a0*1.15,a0*1.2,bd,k=.8*a0,f=1.25); H.kap(('dp0L','dp1L',.5,1.),S,El,a0*1.12,a0,bd,k=.6*a0,f=1.2); H.kap(('dp1L','dp2L',.75,1.1),El,Wr,a0*.92,a1,kk,k=.4*a1); H.bola('dp2L',Wr+A(0,0,.004*h),a1*1.13,kk,k=.4*a1); H.kap(('dp2L','dp3L',.8,1.15),Wr,Fk,a1*.92,a2,kb,k=.35*a2); H.bola('dp3L',Fk,a2*1.16,kb,k=.3*a2); H.kap('dp3L',Fk,Fk*.45+To*.55,a2*.95,a3*.85,kb,k=.25*a2)
    b0,b1,b2,b3=kaki['bl']; H.kap(('pinggul','bl0L',.0,.6),Hp+A(-.02*h,.03*h,0),Kn+A(0,.03*h,-.03*h),b0*1.5,b0*1.02,bd,k=.8*b0,f=1.3); H.kap(('pinggul','bl0L',.1,.8),Hp+A(0,-.03*h,-.09*h),Kn*.5+Hk*.5+A(0,.05*h,-.015*h),b0*1.05,b1*1.15,c.get('pantat',bd),k=.7*b1,f=1.15); H.kap(('bl0L','bl1L',.5,1.),Kn+A(0,.05*h,-.03*h),Kn,b0*.95,b0*.72,bd,k=.6*b1,f=1.2); H.kap(('bl1L','bl2L',.75,1.05),Kn,Hk,b0*.72,b1,kk,k=.45*b1); H.kap('bl2L',Hk+A(0,.018*h,-.018*h),Hk,b1*.75,b1*1.02,kk,k=.4*b1); H.kap(('bl2L','bl3L',.8,1.15),Hk,Fh,b1*.94,b2,kb,k=.35*b2); H.bola('bl3L',Fh,b2*1.14,kb,k=.3*b2); H.kap('bl3L',Fh,Fh*.45+Th*.55,b2*.95,b3*.85,kb,k=.25*b2)
    for q,r,t in ((To,a3,'dp3L'),(Th,b3,'bl3L')):
        for x in (-1,1): H.kap(t,q+A(x*r*.42,r*.95,-r*.55),q+A(x*r*.46,r*.42,r*.10),r*.62,r*.55,hf,k=.12*r) if not o.get('soliped') else None
        if o.get('soliped'): H.kap(t,q+A(0,r*1.05,-r*.45),q+A(0,r*.40,r*.05),r*.86,r*1.02,hf,k=.12*r)
    # ekor
    er=ekor['r']
    for i in range(3): H.kap((f'ekor{i+1}',)*2+(0,0) if i==2 else (f'ekor{i+1}',f'ekor{i+2}',.6,1.1),E[i],E[i+1],er[i],er[i+1],c.get('ekor',bd) if i<2 else c.get('jumbai',bd),k=.4*er[i+1])
    H.uk=dict(mk=mk,h=h,zf=zf,zh=zh,wx=wx,K0=K0,K1=K1,d=d,n=n,q0=q0,q1=q1,q2=q2,L=L,E=E,yd=yd,rd=rd,yg=yg,rg=rg,yp=yp,rp=rp); return H
def terang(P,N,C,c,y0,w=.8): # perut & sisi dalam kaki lebih terang
    a=np.clip(-N[:,1]*1.3-.15,0,1)*(P[:,1]>y0)*w; return C+(lin(c)-C)*a[:,None]
def bising(P,f,s=0): # derau halus berlapis
    r=np.random.default_rng(s); o=np.zeros(len(P))
    for i in range(6): w=r.normal(size=3); w*=f*(1+i*.5)/np.linalg.norm(w); o+=np.sin(P@w+r.random()*6.28)/(1+i*.35)
    return o/3.2
def kerbau():
    H=ungulata('kerbau',1.30,.56,-.52,.225,(.345,.93),(.352,.875),(.315,.955),dict(j=[(0,1.06,.62),(0,1.10,.84),(0,1.10,1.02)],r=(.27,.205,.165),pipih=1.3),dict(j=[(0,1.12,1.06),(0,.86,1.44)],r=(.150,.115,.092),kuping=dict(a=(.24,-.05,-.05),r=.062,u=.02)),dict(dp=(.112,.075,.055,.082),bl=(.118,.080,.057,.082)),dict(j=[(0,1.12,-.80),(0,.86,-.88),(0,.62,-.88),(0,.42,-.87)],r=(.045,.028,.022,.030)),dict(badan=0x7d766f,moncong=0x3a3431,kaki=0x7f7870,kakibawah=0xa59d93,kuku=0x23201e,jumbai=0x1c1917,kuping=0x6c655f,lebarmoncong=.80)); u=H.uk; K=u['K0']+u['d']*.02+u['n']*u['q0']*.62
    P=[K+A(.09,0,0),K+A(.30,-.03,-.10),K+A(.50,.05,-.26),K+A(.56,.20,-.40),K+A(.50,.33,-.46)]; r=(.062,.056,.044,.028,.007) # tanduk melengkung ke belakang
    for i in range(4): H.kap('kepala',P[i],P[i+1],r[i],r[i+1],0x3a3532 if i<3 else 0x2a2624,k=.012,n=(0,.8,.5),f=1.25)
    H.kap('leher1',(0,.80,.70),(0,.78,.88),.09,.07,0x7d766f,k=.12,f=1.5); f=lambda P,N,C:C*(1+.16*bising(P,7,1))[:,None]*np.where(P[:,1:2]<.5,1.0+.10*bising(P,16,3)[:,None],1.); H.cat=f; H.tex=('bulu',1.3); return H
def sapi(): # sapi bali: cokelat bata, kaus kaki & pantat putih
    H=ungulata('sapi',1.22,.52,-.50,.19,(.300,.885),(.292,.845),(.268,.93),dict(j=[(0,1.04,.56),(0,1.12,.78),(0,1.20,.94)],r=(.235,.165,.125),pipih=1.45),dict(j=[(0,1.24,.98),(0,1.02,1.34)],r=(.122,.092,.072),kuping=dict(a=(.20,.0,-.03),r=.052)),dict(dp=(.090,.057,.042,.062),bl=(.100,.062,.044,.062)),dict(j=[(0,1.09,-.72),(0,.84,-.79),(0,.58,-.79),(0,.34,-.78)],r=(.036,.021,.017,.034)),dict(badan=0x9c5a30,moncong=0x3a2a24,kaki=0x9a5a32,kakibawah=0xe9e2d6,kuku=0x2a221e,jumbai=0x1e1512,pantat=0x9c5a30,kuping=0xa06a44)); u=H.uk; K=u['K0']+u['d']*-.02+u['n']*u['q0']*.60
    P=[K+A(.065,.0,0),K+A(.15,.05,-.01),K+A(.19,.15,.0)]; r=(.034,.026,.006)
    for i in range(2): H.kap('kepala',P[i],P[i+1],r[i],r[i+1],0x3a302a,k=.01)
    H.kap('leher1',(0,.80,.66),(0,.84,.84),.055,.035,0x9c5a30,k=.10,f=2.2)
    def f(P,N,C):
        W=lin(0xeee8dc); e=np.sqrt((P[:,0]/.19)**2+((P[:,1]-.80)/.24)**2)+np.clip(P[:,2]+.70,0,9)*7; w=1/(1+np.exp((e-1.)*9)); z=P[:,1]+.02*bising(P,18,2); kk=1/(1+np.exp((z-.335)*60)); garis=np.exp(-(P[:,0]/.022)**2)*(P[:,1]>.98)*(P[:,2]<.6)*(P[:,2]>-.7); C=C*(1-garis[:,None]*.72); C=C+(W-C)*np.maximum(w,kk*(P[:,1]>.055))[:,None]; return C*(1+.10*bising(P,9,1))[:,None]
    H.cat=f; H.tex=('bulu',1.6); return H
def kambing(): # kambing kacang
    H=ungulata('kambing',.62,.26,-.24,.085,(.132,.455),(.140,.43),(.120,.465),dict(j=[(0,.52,.28),(0,.62,.37),(0,.70,.44)],r=(.092,.064,.052),pipih=1.4),dict(j=[(0,.735,.455),(0,.655,.615)],r=(.056,.043,.031),kuping=dict(a=(.115,-.035,.0),r=.026)),dict(dp=(.040,.025,.018,.025),bl=(.046,.027,.019,.025)),dict(j=[(0,.555,-.355),(0,.60,-.405),(0,.625,-.43),(0,.635,-.455)],r=(.022,.020,.014,.006)),dict(badan=0xb08a5e,moncong=0x5a463a,kaki=0x8a6844,kakibawah=0x3a2c24,kuku=0x231c18,jumbai=0x5a4030,kuping=0x9c7850)); u=H.uk; K=u['K0']+u['n']*u['q0']*.62
    P=[K+A(.022,0,-.005),K+A(.032,.055,-.035),K+A(.042,.085,-.085)]; r=(.015,.012,.003)
    for i in range(2): H.kap('kepala',P[i],P[i+1],r[i],r[i+1],0x4a4038,k=.004)
    H.kap('kepala',u['K1']-A(0,.035,.018),u['K1']-A(0,.095,.030),.012,.004,0x4a382c,k=.01)
    def f(P,N,C): C=terang(P,N,C,0xe4d4b4,.2); b=bising(P,16,5); W=lin(0xf0e8da); w=1/(1+np.exp(-(b-.42)*14)); g=np.exp(-(P[:,0]/.012)**2)*(P[:,1]>.50)*(P[:,2]<.35); C=C*(1-g[:,None]*.75); return (C+(W-C)*(w*(P[:,1]>.2))[:,None])*(1+.10*bising(P,40,1))[:,None]
    H.cat=f; H.tex=('bulu',3.); return H
def kuda(): # kuda sandel
    H=ungulata('kuda',1.32,.50,-.50,.155,(.262,1.005),(.245,.985),(.255,1.06),dict(j=[(0,1.17,.52),(0,1.42,.74),(0,1.60,.88)],r=(.205,.135,.098),pipih=1.6),dict(j=[(0,1.645,.90),(0,1.31,1.20)],r=(.102,.080,.058),kuping=dict(a=(.012,.135,.0),r=.030,n=(.2,0,1))),dict(dp=(.078,.050,.034,.056),bl=(.094,.053,.036,.056)),dict(j=[(0,1.20,-.70),(0,1.02,-.81),(0,.74,-.83),(0,.46,-.80)],r=(.045,.075,.080,.030)),dict(badan=0x7a4322,moncong=0x3a2620,kaki=0x5a3420,kakibawah=0x1c1614,kuku=0x2a2420,ekor=0x14100e,jumbai=0x14100e,kuping=0x5a3220),soliped=1,pipih=1.18); u=H.uk; L=u['L']
    Q=[(0,1.30,.46),(0,1.49,.62),(0,1.68,.80),(0,1.735,.90),(0,1.68,.975)]
    for i in range(4): H.kap(('leher1','leher2')[min(i,1)] if i<3 else 'kepala',Q[i],Q[i+1],.045 if i<3 else .03,.045 if i<2 else .025,0x14100e,k=.02,f=2.) # surai
    f=lambda P,N,C:C*(1+.10*bising(P,8,1)+.10*np.clip(N[:,1],0,1))[:,None]; H.cat=f; H.tex=('bulu',1.6); return H
def rusa(): # rusa timor jantan
    H=ungulata('rusa',.92,.36,-.35,.105,(.170,.69),(.165,.68),(.155,.715),dict(j=[(0,.80,.38),(0,.96,.50),(0,1.08,.58)],r=(.115,.078,.060),pipih=1.4),dict(j=[(0,1.115,.595),(0,1.01,.80)],r=(.064,.046,.032),kuping=dict(a=(.105,.055,-.02),r=.034)),dict(dp=(.047,.029,.020,.028),bl=(.060,.031,.021,.028)),dict(j=[(0,.80,-.49),(0,.73,-.545),(0,.68,-.56),(0,.63,-.56)],r=(.026,.028,.024,.008)),dict(badan=0x8f6238,moncong=0x2a201c,kaki=0x86603c,kakibawah=0x7a5a3c,kuku=0x201a16,jumbai=0x2a1c14,kuping=0x94704c)); u=H.uk; K=u['K0']+u['n']*u['q0']*.62
    B=[K+A(.026,0,-.005),K+A(.085,.14,-.075),K+A(.165,.30,-.10),K+A(.155,.46,-.045)]; r=(.017,.013,.011,.003)
    for i in range(3): H.kap('kepala',B[i],B[i+1],r[i],r[i+1],0x6a5440,k=.005)
    H.kap('kepala',B[0]*.8+B[1]*.2,B[0]+A(.035,.085,.075),.011,.003,0x7a6248,k=.005); H.kap('kepala',B[2],B[2]+A(.03,.12,-.09),.010,.003,0x7a6248,k=.005)
    H.kap('leher1',(0,.70,.42),(0,.88,.56),.05,.03,0x6a4428,k=.05,f=1.3)
    def f(P,N,C): C=terang(P,N,C,0xd8c4a0,.35); t=np.exp(-(P[:,0]/.05)**2)*(P[:,1]>.7)*(P[:,2]<.4); return C*(1-.22*t+.09*bising(P,20,1))[:,None]
    H.cat=f; H.tex=('bulu',2.4); return H
