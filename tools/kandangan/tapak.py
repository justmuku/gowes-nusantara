# jejak bangunan: [x,z,lebar,dalam,yaw(derajat)]
import numpy as np, json, warnings; warnings.filterwarnings('ignore')
from vektor import *
from skimage.measure import label, regionprops
import shapely.geometry as G
f=dekat((217,208,201),9); lb=label(f,connectivity=1); O=[]
for r in regionprops(lb):
    if r.area<3: continue
    p=r.coords; c=G.MultiPoint([(x+a,y+b) for y,x in p for a in(0,1) for b in(0,1)]).minimum_rotated_rectangle
    if c.geom_type!='Polygon': continue
    q=np.array(c.exterior.coords)[:4]; a,b=q[1]-q[0],q[2]-q[1]; la,lb_=np.hypot(*a),np.hypot(*b)
    if min(la,lb_)<1.3: continue
    isi=r.area/(la*lb_); w,d=(la+.7)*S,(lb_+.7)*S; an=np.degrees(np.arctan2(a[1],a[0])); cx,cy=q.mean(0)
    x,z=(cx-ox)*S,(cy-oy)*S
    if z>3700 or x>3360: continue
    O.append([round(x),round(z),round(w,1),round(d,1),round(float(-an))%180,round(isi,2)])
A=np.array(O); print(len(O)); print(np.percentile(A[:,2]*A[:,3],[5,25,50,75,95]))
json.dump([o[:5] for o in O],open('tapak.json','w'),separators=(',',':'))
