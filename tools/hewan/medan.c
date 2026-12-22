// Medan jarak bertanda dari kumpulan kapsul meruncing yang dilebur halus. Dipakai buat.py lewat ctypes.
#include <math.h>
typedef struct { float a[3], b[3], ra, rb, k, n[3], f, col[3], tA, tB, t0, t1, s; } Prim;
static inline float prim(const Prim *p, const float *x, float *tt) {
  float q[3], d[3]; for (int i = 0; i < 3; i++) { q[i] = x[i] - p->a[i]; d[i] = p->b[i] - p->a[i]; }
  if (p->f != 1.f) { float s = q[0]*p->n[0]+q[1]*p->n[1]+q[2]*p->n[2], e = d[0]*p->n[0]+d[1]*p->n[1]+d[2]*p->n[2]; for (int i = 0; i < 3; i++) { q[i] += p->n[i]*s*(p->f-1.f); d[i] += p->n[i]*e*(p->f-1.f); } }
  float L = d[0]*d[0]+d[1]*d[1]+d[2]*d[2], t = L > 1e-12f ? (q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L : 0.f; t = t < 0 ? 0 : t > 1 ? 1 : t; if (tt) *tt = t;
  float e0 = q[0]-t*d[0], e1 = q[1]-t*d[1], e2 = q[2]-t*d[2]; return sqrtf(e0*e0+e1*e1+e2*e2) - (p->ra + (p->rb-p->ra)*t);
}
static inline float lebur(float a, float b, float k) { float h = k - fabsf(a-b); if (h <= 0) return a < b ? a : b; return (a < b ? a : b) - h*h*0.25f/k; }
static float medan(const Prim *P, int n, const float *x) { float d = 1e9f; for (int i = 0; i < n; i++) d = lebur(d, prim(P+i, x, 0), P[i].k); return d; }
void kisi(const Prim *P, int n, const float *lo, float h, int nx, int ny, int nz, float *out) {
#pragma omp parallel for schedule(dynamic)
  for (int i = 0; i < nx; i++) for (int j = 0; j < ny; j++) for (int k = 0; k < nz; k++) { float x[3] = { lo[0]+i*h, lo[1]+j*h, lo[2]+k*h }; out[((long)i*ny+j)*nz+k] = medan(P, n, x); }
}
// proyeksi titik ke permukaan + normal + warna + bobot tulang (nb kolom)
void titik(const Prim *P, int n, float *X, float *N, float *C, float *W, int m, int nb, float e) {
#pragma omp parallel for
  for (int i = 0; i < m; i++) { float *x = X+i*3, g[3]; for (int it = 0; it < 4; it++) { float d = medan(P, n, x), l = 0; for (int k = 0; k < 3; k++) { float s = x[k]; x[k] = s+e; float u = medan(P, n, x); x[k] = s-e; float v = medan(P, n, x); x[k] = s; g[k] = (u-v)/(2*e); l += g[k]*g[k]; } if (l < 1e-9f) break; if (it < 3) for (int k = 0; k < 3; k++) x[k] -= d*g[k]/l*0.8f; else { l = sqrtf(l); for (int k = 0; k < 3; k++) N[i*3+k] = g[k]/l; } }
    float dm = 1e9f, sc = 0, sw = 0; for (int j = 0; j < n; j++) { float d = prim(P+j, x, 0); if (d < dm) dm = d; } for (int k = 0; k < 3; k++) C[i*3+k] = 0; for (int k = 0; k < nb; k++) W[i*nb+k] = 0;
    for (int j = 0; j < n; j++) { float t, d = prim(P+j, x, &t)-dm, wc = expf(-d/(P[j].s*0.35f)), ww = expf(-d/P[j].s); sc += wc; sw += ww; for (int k = 0; k < 3; k++) C[i*3+k] += wc*P[j].col[k]; float u = P[j].t1 > P[j].t0 ? (t-P[j].t0)/(P[j].t1-P[j].t0) : 0; u = u < 0 ? 0 : u > 1 ? 1 : u; u = u*u*(3-2*u); W[i*nb+(int)P[j].tA] += ww*(1-u); W[i*nb+(int)P[j].tB] += ww*u; }
    for (int k = 0; k < 3; k++) C[i*3+k] /= sc; for (int k = 0; k < nb; k++) W[i*nb+k] /= sw; }
}
