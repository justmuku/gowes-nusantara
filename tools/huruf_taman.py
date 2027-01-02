# Bentuk huruf kapital (garis tepi dan segitiga) untuk huruf timbul dan tulisan emas di taman -> src/world/huruf_kd.js. Tinggi huruf = 1.
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen; from shapely.geometry import Polygon; import numpy as np, mapbox_earcut as ec
GF = '/usr/share/fonts/truetype/google-fonts/ofl/'
def garis(f, h, n=3):
    gs = f.getGlyphSet(); nm = f.getBestCmap()[ord(h)]; pen = DecomposingRecordingPen(gs); gs[nm].draw(pen); K = []; c = []
    for op, a in pen.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'qCurveTo':
            p = c[-1]; P = list(a)
            for i, q in enumerate(P[:-1]):
                e = P[i + 1] if i == len(P) - 2 else ((q[0] + P[i + 1][0]) / 2, (q[1] + P[i + 1][1]) / 2)
                for k in np.arange(1, n + 1) / n: c.append(tuple((1 - k) ** 2 * p[j] + 2 * k * (1 - k) * q[j] + k * k * e[j] for j in (0, 1)))
                p = e
        elif len(c) > 2: K.append(c); c = []
    G = None
    for p in sorted((Polygon(k).buffer(0) for k in K), key=lambda p: -p.area): G = p if G is None else (G.difference(p) if G.contains(p.representative_point()) else G.union(p))
    return G, gs[nm].width
def buat(font, teks, tol):
    f = TTFont(GF + font); cap = f['OS/2'].sCapHeight or 1400; D = {}
    for h in sorted(set(teks)):
        G, w = garis(f, h); G = G.simplify(cap * tol); L = []; S = []; T = []; n = 0
        for p in (G.geoms if G.geom_type == 'MultiPolygon' else [G]):
            R = [list(p.exterior.coords)[:-1]] + [list(r.coords)[:-1] for r in p.interiors]; V = np.array([q for r in R for q in r], dtype=np.float32); E = np.cumsum([len(r) for r in R]).astype(np.uint32); I = ec.triangulate_float32(V, E); T += [int(i) + n for i in I]; n += len(V)
            for r in R: L += [round(v / cap * 1000) for q in r for v in q]; S.append(len(r))
        D[h] = [round(w / cap * 1000), L, S, T]
    return D
A = buat('archivoblack/ArchivoBlack-Regular.ttf', 'ABDEGHIJKLMNOPRSTUVYZF', 0.012)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'world', 'huruf_kd.js'), 'w').write('// Dibuat oleh tools/huruf_taman.py: [lebar, titik x y (per seribu tinggi huruf), banyak titik tiap garis tepi, segitiga]\nexport const HRF = ' + json.dumps(A, separators=(',', ':')) + ';\n')
print(sum(len(v[3]) // 3 for v in A.values()), 'segitiga')
