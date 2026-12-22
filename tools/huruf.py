# Bentuk huruf (segitiga) untuk tulisan cat di rangka & pelek sepeda pemain -> src/bike/huruf.js. Dibelah pita mendatar supaya bisa membungkus pipa.
import sys, os, json, numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'kendaraan'))
from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen; from shapely.geometry import Polygon, box; import mapbox_earcut as ec
GF='/usr/share/fonts/truetype/google-fonts/'
def poligon(f,h,n1=3):
    gs=f.getGlyphSet(); n=f.getBestCmap().get(ord(h),'space'); pen=DecomposingRecordingPen(gs); gs[n].draw(pen); kon=[]; cur=[]
    for op,a in pen.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='qCurveTo':
            p0=cur[-1]; pts=list(a)
            for i,p in enumerate(pts[:-1]):
                e=pts[i+1] if i==len(pts)-2 else ((p[0]+pts[i+1][0])/2,(p[1]+pts[i+1][1])/2)
                for k in np.arange(1,n1+1)/n1: cur.append(tuple((1-k)**2*p0[j]+2*k*(1-k)*p[j]+k*k*e[j] for j in (0,1)))
                p0=e
        elif op=='curveTo':
            p0=cur[-1]
            for k in np.arange(1,n1+2)/(n1+1): cur.append(tuple((1-k)**3*p0[j]+3*k*(1-k)**2*a[0][j]+3*k*k*(1-k)*a[1][j]+k**3*a[2][j] for j in (0,1)))
        elif len(cur)>2: kon.append(cur); cur=[]
    P=sorted((Polygon(k).buffer(0) for k in kon),key=lambda p:-p.area); G=None
    for p in P: G=p if G is None else (G.difference(p) if G.contains(p.representative_point()) else G.union(p))
    return G,gs[n].width
out={}
for kode,font,teks,pita in (('m','Poppins-BoldItalic.ttf','NUSABIRKELGDTPOF 0123456789CM',6),('k','Lora-Italic-Variable.ttf','Pusakantil ',6)):
    f=TTFont(GF+font); 
    if 'fvar' in f: from fontTools.varLib.instancer import instantiateVariableFont; f=instantiateVariableFont(f,{'wght':700})
    cap=f['OS/2'].sCapHeight; D={}
    for h in sorted(set(teks)):
        G,w=poligon(f,h)
        if G is None: D[h]=[round(w/cap*1000),[],[]]; continue
        G=G.simplify(cap*.008); V=[]; I=[]; y0,y1=G.bounds[1],G.bounds[3]; n=max(1,round((y1-y0)/cap*pita))
        for i in range(n):
            q=G.intersection(box(-1e5,y0+(y1-y0)*i/n,1e5,y0+(y1-y0)*(i+1)/n))
            for g in (q.geoms if hasattr(q,'geoms') else [q]):
                if g.geom_type!='Polygon' or g.area<1: continue
                rg=[np.array(r.coords)[:-1] for r in [g.exterior,*g.interiors]]; X=np.concatenate(rg); T=ec.triangulate_float64(X,np.cumsum([len(r) for r in rg]).astype(np.uint32)); I+=(T.astype(int)+len(V)//2).tolist(); V+=np.round(X/cap*1000).astype(int).reshape(-1).tolist()
        D[h]=[round(w/cap*1000),V,I]
    out[kode]=D; print(kode,{h:len(v[2])//3 for h,v in D.items()})
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/bike/huruf.js'); open(p,'w').write('// dibuat oleh tools/huruf.py: huruf -> [lebar, titik x,y (seperseribu tinggi huruf besar), segitiga]\nexport const HURUF = '+json.dumps(out,separators=(',',':'))+';\n'); print(os.path.getsize(p))
