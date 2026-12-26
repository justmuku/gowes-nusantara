# Poni pendek (short02) untuk Bagas: dipindahkan dari kepala Pak Slamet memakai tabel jari-jari kepala (topi.json), lalu ditambahkan ke pria.{json,bin}
import json,numpy as np
R='../../public/char/'; T=json.load(open(R+'topi.json')); NT,NP,P0=T['nt'],T['np'],T['ph']
def jari(c,th,ph):
    d=np.array(T['kepala'][c]['r']).reshape(NT,NP)*1e-5; u=((th/(2*np.pi)+1)%1)*NT; v=np.clip((ph-P0)/(np.pi/2-P0)*(NP-1),0,NP-1.001); a=u.astype(int)%NT; b=(a+1)%NT; e=v.astype(int); fu=u-np.floor(u); fv=v-e
    return (d[a,e]*(1-fv)+d[a,e+1]*fv)*(1-fu)+(d[b,e]*(1-fv)+d[b,e+1]*fv)*fu
jb=json.load(open(R+'bapak.json')); bb=open(R+'bapak.bin','rb').read(); jp=json.load(open(R+'pria.json')); bp=open(R+'pria.bin','rb').read(); m=dict(jb['bagian']['rambut_short02']); N=m['n']
tl=json.load(open(R+'pemain.json'))['tulang']; nm=lambda L:[t['n'] if isinstance(t,dict) and 'n' in t else t[0] if isinstance(t,list) else t for t in L]; assert nm(tl)==nm(jb['tulang']),'urutan tulang beda'
q=np.frombuffer(bb,np.uint16,N*4,m['p']).reshape(-1,4); p=q[:,:3]/65535*np.array(m['sc'])+np.array(m['lo']); A=np.array(T['kepala']['bapak']['c']); C=np.array(T['kepala']['pria']['c']); d=p-A; r=np.linalg.norm(d,axis=1); th=np.arctan2(d[:,0],d[:,2]); ph=np.arcsin(d[:,1]/r); r2=jari('pria',th,ph)+(r-jari('bapak',th,ph)); P=C+d*(r2/r)[:,None]; print('geser mm',np.abs(r2-r).max()*1000)
lo=P.min(0); sc=P.max(0)-lo; Q=np.zeros((N,4),np.uint16); Q[:,:3]=np.round((P-lo)/sc*65535); Q[:,3]=q[:,3]; out=bytearray(bp); 
if 'rambut_short02' in jp['bagian']: raise SystemExit('sudah ada')
def tulis(x):
    while len(out)%4: out.append(0)
    o=len(out); out.extend(x); return o
M={k:m[k] for k in('n','ni','tl','ts')}; M['lo']=[round(float(x),6) for x in lo]; M['sc']=[round(float(x),6) for x in sc]; M['p']=tulis(Q.tobytes())
for k,b in (('no',4),('uv',4),('ao',1),('si',4),('sw',4)): M[k]=tulis(bb[m[k]:m[k]+N*b])
M['ix']=tulis(bb[m['ix']:m['ix']+m['ni']*2]); 
for k in m:
    if k not in M: print('tidak disalin',k)
jp['bagian']['rambut_short02']=M; open(R+'pria.bin','wb').write(out); json.dump(jp,open(R+'pria.json','w'),separators=(',',':')); print('tambah KB',(len(out)-len(bp))//1024)
