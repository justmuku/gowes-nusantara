// Medan jarak bertanda dari kumpulan kapsul meruncing yang dilebur halus. Dipakai buat.py lewat ctypes.
#include <math.h>
typedef struct { float a[3], b[3], ra, rb, k, n[3], f, col[3], tA, tB, t0, t1, s; } Prim;
static inline float prim(const Prim *p, const float *x, float *tt) {
  float q[3], d[3]; for (int i = 0; i < 3; i++) { q[i] = x[i] - p->a[i]; d[i] = p->b[i] - p->a[i]; }
  if (p->f != 1.f) { float s = q[0]*p->n[0]+q[1]*p->n[1]+q[2]*p->n[2], e = d[0]*p->n[0]+d[1]*p->n[1]+d[2]*p->n[2]; for (int i = 0; i < 3; i++) { q[i] += p->n[i]*s*(p->f-1.f); d[i] += p->n[i]*e*(p->f-1.f); } }
  float L = d[0]*d[0]+d[1]*d[1]+d[2]*d[2], t = L > 1e-12f ? (q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L : 0.f; t = t < 0 ? 0 : t > 1 ? 1 : t; if (tt) *tt = t;
  float e0 = q[0]-t*d[0], e1 = q[1]-t*d[1], e2 = q[2]-t*d[2]; return sqrtf(e0*e0+e1*e1+e2*e2) - (p->ra + (p->rb-p->ra)*t);
}
// badan / leher / kepala: penampang lonjong yang berubah sepanjang poros di bidang yz. S = baris (y,z,lebar,atas,bawah,pangkat atas,pangkat bawah,t)
typedef struct { float i0, m, k, col[3], tA, tB, t0, t1, s; } Lof;
static const Lof *LF = 0; static const float *LS = 0; static int NL = 0; static float DASAR = -1e9f;
void lof(const Lof *l, const float *s, int n, float dasar) { LF = l; LS = s; NL = n; DASAR = dasar; }
static inline float loft(const Lof *l, const float *x, float *tt) {
  const float *S = LS+(int)l->i0*8; int m = (int)l->m, b = 0; float bd = 1e9f, bu = 0;
  for (int i = 0; i < m-1; i++) { const float *p = S+i*8, *q = p+8; float dy = q[0]-p[0], dz = q[1]-p[1], u = ((x[1]-p[0])*dy+(x[2]-p[1])*dz)/(dy*dy+dz*dz+1e-12f); u = u < 0 ? 0 : u > 1 ? 1 : u; float ey = x[1]-p[0]-u*dy, ez = x[2]-p[1]-u*dz, e = ey*ey+ez*ez; if (e < bd) { bd = e; b = i; bu = u; } }
  const float *p = S+b*8, *q = p+8; float K[8]; for (int i = 0; i < 8; i++) K[i] = p[i]+(q[i]-p[i])*bu; if (tt) *tt = K[7];
  float dy = q[0]-p[0], dz = q[1]-p[1]; { const float *a = b > 0 ? p-8 : p, *c = b < m-2 ? q+8 : q; float ay = q[0]-a[0], az = q[1]-a[1], cy = c[0]-p[0], cz = c[1]-p[1], la = 1/sqrtf(ay*ay+az*az), lc = 1/sqrtf(cy*cy+cz*cz); dy = ay*la*(1-bu)+cy*lc*bu; dz = az*la*(1-bu)+cz*lc*bu; } float L = 1/sqrtf(dy*dy+dz*dz); dy *= L; dz *= L;
  float ey = x[1]-K[0], ez = x[2]-K[1], v = ey*dz-ez*dy, r = ey*dy+ez*dz, h = v > 0 ? K[3] : K[4], n = v > 0 ? K[5] : K[6], X = fabsf(x[0]), R = sqrtf(X*X+v*v), d; if (R < 1e-5f) d = -(K[2] < h ? K[2] : h); else { float rho = powf(powf(X/K[2], n)+powf(fabsf(v)/h, n), 1/n); d = R*(1-1/rho); float lim = -(K[2] < h ? K[2] : h); if (d < lim) d = lim; }
  if ((b == 0 && bu <= 0) || (b == m-2 && bu >= 1)) { r = fabsf(r); d = d > 0 ? sqrtf(d*d+r*r) : (r > 1e-5f ? r : d); } return d;
}
static inline float lebur(float a, float b, float k) { float h = k - fabsf(a-b); if (h <= 0) return a < b ? a : b; return (a < b ? a : b) - h*h*0.25f/k; }
static float medan(const Prim *P, int n, const float *x) { float d = 1e9f; for (int i = 0; i < NL; i++) d = lebur(d, loft(LF+i, x, 0), LF[i].k); for (int i = 0; i < n; i++) d = lebur(d, prim(P+i, x, 0), P[i].k); return d < DASAR-x[1] ? DASAR-x[1] : d; }
void kisi(const Prim *P, int n, const float *lo, float h, int nx, int ny, int nz, float *out) {
#pragma omp parallel for schedule(dynamic)
  for (int i = 0; i < nx; i++) for (int j = 0; j < ny; j++) for (int k = 0; k < nz; k++) { float x[3] = { lo[0]+i*h, lo[1]+j*h, lo[2]+k*h }; out[((long)i*ny+j)*nz+k] = medan(P, n, x); }
}
// proyeksi titik ke permukaan + normal + warna + bobot tulang (nb kolom)
void titik(const Prim *P, int n, float *X, float *N, float *C, float *W, int m, int nb, float e) {
#pragma omp parallel for
  for (int i = 0; i < m; i++) { float *x = X+i*3, g[3]; for (int it = 0; it < 4; it++) { float d = medan(P, n, x), l = 0; for (int k = 0; k < 3; k++) { float s = x[k]; x[k] = s+e; float u = medan(P, n, x); x[k] = s-e; float v = medan(P, n, x); x[k] = s; g[k] = (u-v)/(2*e); l += g[k]*g[k]; } if (l < 1e-9f) break; if (it < 3) for (int k = 0; k < 3; k++) x[k] -= d*g[k]/l*0.8f; else { l = sqrtf(l); for (int k = 0; k < 3; k++) N[i*3+k] = g[k]/l; } }
    float dm = 1e9f, sc = 0, sw = 0, dl[16], tl[16]; for (int j = 0; j < NL; j++) { dl[j] = loft(LF+j, x, tl+j); if (dl[j] < dm) dm = dl[j]; } for (int j = 0; j < n; j++) { float d = prim(P+j, x, 0); if (d < dm) dm = d; } for (int k = 0; k < 3; k++) C[i*3+k] = 0; for (int k = 0; k < nb; k++) W[i*nb+k] = 0;
    for (int j = 0; j < NL; j++) { const Lof *l = LF+j; float t = tl[j], d = dl[j]-dm, wc = expf(-d/(l->s*0.35f)), ww = expf(-d/l->s); sc += wc; sw += ww; for (int k = 0; k < 3; k++) C[i*3+k] += wc*l->col[k]; float u = l->t1 > l->t0 ? (t-l->t0)/(l->t1-l->t0) : 0; u = u < 0 ? 0 : u > 1 ? 1 : u; u = u*u*(3-2*u); W[i*nb+(int)l->tA] += ww*(1-u); W[i*nb+(int)l->tB] += ww*u; }
    for (int j = 0; j < n; j++) { float t, d = prim(P+j, x, &t)-dm, wc = expf(-d/(P[j].s*0.35f)), ww = expf(-d/P[j].s); sc += wc; sw += ww; for (int k = 0; k < 3; k++) C[i*3+k] += wc*P[j].col[k]; float u = P[j].t1 > P[j].t0 ? (t-P[j].t0)/(P[j].t1-P[j].t0) : 0; u = u < 0 ? 0 : u > 1 ? 1 : u; u = u*u*(3-2*u); W[i*nb+(int)P[j].tA] += ww*(1-u); W[i*nb+(int)P[j].tB] += ww*u; }
    for (int k = 0; k < 3; k++) C[i*3+k] /= sc; for (int k = 0; k < nb; k++) W[i*nb+k] /= sw; }
}
