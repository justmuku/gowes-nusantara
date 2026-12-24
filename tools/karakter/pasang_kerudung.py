# Mengganti kerudung pemain saja di wanita.bin (kerudung untuk kaos dan jersey, kerudung2 untuk kemeja dan jaket yang berkerah): python3 lemari.py wanita (dengan KR_OUT=<folder lain>), lalu python3 pasang_kerudung.py <folder itu>.
import json, os, sys, numpy as np
CH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/char/'); S=dict(p=8,no=4,uv=4,ao=1,zn=1,ix=0,si=4,sw=4)
J=json.load(open(CH+'wanita.json')); A=open(CH+'wanita.bin','rb').read(); K=json.load(open(sys.argv[1]+'/wanita.json')); B=open(sys.argv[1]+'/wanita.bin','rb').read(); out=bytearray()
for n,m in J['bagian'].items():
    q,D=(K['bagian'][n],B) if n.startswith('kerudung') else (m,A); q=dict(q)
    for k in [k for k in q if k in S]:
        while len(out)%4: out.append(0)
        z=q['ni']*2 if k=='ix' else q['n']*S[k]; a=q[k]; q[k]=len(out); out+=D[a:a+z]
    J['bagian'][n]=q
while len(out)%4: out.append(0)
open(CH+'wanita.bin','wb').write(out); json.dump(J,open(CH+'wanita.json','w'),separators=(',',':')); print('wanita.bin',len(A),'->',len(out))
