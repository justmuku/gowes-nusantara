# Membuang bagian yang tidak dipakai lagi dari berkas karakter.  python3 ringkas.py
import json, os
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); S=dict(p=8,no=4,uv=4,ao=1,zn=1,si=4,sw=4); BUANG={'helm','aero','rbawah'}
for n in('pemain','wanita','bapak'):
    J=json.load(open(CH+n+'.json')); B=open(CH+n+'.bin','rb').read(); o=bytearray(); H={}
    for k,m in J['bagian'].items():
        if k in BUANG: continue
        m=dict(m)
        for a in('p','no','uv','ao','zn','ix','si','sw'):
            if a not in m: continue
            q=B[m[a]:m[a]+(m['ni']*2 if a=='ix' else m['n']*S[a])]
            while len(o)%4: o.append(0)
            m[a]=len(o); o+=q
        H[k]=m
    J['bagian']=H; print(n,len(B),'->',len(o)); open(CH+n+'.bin','wb').write(o); json.dump(J,open(CH+n+'.json','w'),separators=(',',':'))
