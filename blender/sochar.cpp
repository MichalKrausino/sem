// The sculptor for Blender: soft shapes in, a dense mesh with chisel marks, tufts and folds out, and a light mesh for the game.
#include "sdf.h"
#include "/home/claude/lib/meshoptimizer/src/meshoptimizer.h"
struct Out { vector<V> p, n; vector<int> f, part; vector<V> lp, ln; vector<uint32_t> li; vector<int> lk; } O;
static float SZ_ = 1, BUMP = 1;
/** The field kept for looking around: hollows, contacts, edges. */ static struct Pole { vector<float> f; int X = 0, Y = 0, Z = 0; V org; float h = 1; float at(V p) const { V q = (p - org) * (1 / h); q.x = clampf(q.x, 0, X - 1.001f); q.y = clampf(q.y, 0, Y - 1.001f); q.z = clampf(q.z, 0, Z - 1.001f); int x = (int)q.x, y = (int)q.y, z = (int)q.z; float a = q.x - x, b = q.y - y, c = q.z - z; const float* r = &f[((size_t)z * Y + y) * X + x]; size_t k = (size_t)X * Y; auto l = [&](const float* s) { return (s[0] * (1 - a) + s[1] * a) * (1 - b) + (s[X] * (1 - a) + s[X + 1] * a) * b; }; return l(r) * (1 - c) + l(r + k) * c; } } POLE;
/** Marks of the tool on each material, in metres. Positive cuts in. */
static float mark(const Part& a, V p) {
  if (a.bump <= 0 || BUMP <= 0) return 0; float z = clampf(SZ_ / 0.7f, 0.45f, 2.2f), k = a.bump * BUMP; V q = p + V(a.seed * 37, a.seed * 11, a.seed * 5); V ax = a.axis; float r = 0;
  if (a.seg) { V l = localOf(a, p); float t = a.t == CYL || a.t == LAT || a.t == ELL || a.t == RC ? atan2f(l.x, l.z) / (2 * PI) * a.seg : l.x * a.seg; float u = fabsf(t - floorf(t) - 0.5f) * 2; r += a.segd * sstep(0.84f, 1.0f, u); }
  switch (a.kind) {
    case STONE: case BRICK: case ROOF: case ICE: { float s = (a.kind == BRICK ? 5.5f : 4.2f) / z; V w = q * s; int X = (int)floorf(w.x), Y = (int)floorf(w.y), Zz = (int)floorf(w.z); float b1 = 9, b2 = 9; V cp; int id = 0; for (int kk = -1; kk < 2; kk++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { V c(X + i + h1(X + i, Y + j, Zz + kk), Y + j + h1(X + i + 91, Y + j, Zz + kk), Zz + kk + h1(X + i, Y + j + 47, Zz + kk)); float d = len(w - c); if (d < b1) { b2 = b1; b1 = d; cp = c; id = (X + i) * 7 + (Y + j) * 157 + (Zz + kk) * 113; } else if (d < b2) b2 = d; }
      V t = norm(V(h1(id, 1) - 0.5f, h1(id, 2) - 0.5f, h1(id, 3) - 0.5f)); float f = dot(w - cp, t) * 0.5f + (h1(id, 4) - 0.5f) * 0.35f; /* struck planes */ r += f * 0.028f * z * a.chis; float big = fbm(q * (1.7f / z) + V(4, 9, 2), 2); /* cracks */ r += (1 - sstep(0.0f, 0.07f, b2 - b1)) * sstep(0.56f, 0.67f, big) * 0.018f * z; /* bitten places */ r += sstep(0.60f, 0.74f, fbm(q * (6.5f / z), 2)) * 0.016f * z; r += (fbm(q * (15 / z), 2) - 0.5f) * 0.006f * z; break; }
    case CLAY: case EARTH: r = r + (fbm(q * (4 / z), 3) - 0.5f) * 0.05f * z; { V c = cellular(q * (3.4f / z)); r += (1 - sstep(0.0f, 0.09f, c.y - c.x)) * sstep(0.48f, 0.6f, fbm(q * (2.2f / z), 2)) * 0.02f * z; } break;
    case WOOD: { float al = dot(q, ax); V pe = q - ax * al; float g = vnoise(pe * (34 / z) + ax * (al * 1.6f)), h = vnoise(pe * (12 / z) + ax * (al * 0.9f) + V(7)); r += (sstep(0.35f, 0.62f, g) - 0.5f) * 0.0075f * z + (1 - sstep(0.03f, 0.10f, fabsf(h - 0.5f))) * 0.007f * z; r += sstep(0.66f, 0.78f, fbm(q * (7 / z), 2)) * 0.010f * z; break; }
    case CLOTH: { V w(q.x * 9, q.y * 2.4f, q.z * 9); r += (fbm(w * (1 / z), 2) - 0.5f) * 0.030f * z; break; }
    case LEATHER: r += (fbm(q * (8 / z), 3) - 0.5f) * 0.012f * z; break;
    case FUR: { V w(q.x * 21, q.y * 12, q.z * 7); V c = cellular(w * (1 / z)); r += (c.x - 0.4f) * 0.034f * z; break; }
    case HAIR: { V w(q.x * 17, q.y * 3.2f, q.z * 17); r += (fabsf(vnoise(w * (1 / z)) - 0.5f) * 2 - 0.5f) * -0.028f * z + (vnoise(w * (2.3f / z)) - 0.5f) * 0.012f * z; break; }
    case METAL: r += (fbm(q * (5 / z), 2) - 0.5f) * 0.005f * z + sstep(0.70f, 0.78f, fbm(q * (11 / z), 2)) * 0.006f * z; break;
    case BONE: r += (fbm(q * (7 / z), 2) - 0.5f) * 0.012f * z; break;
    case SKIN: r += (fbm(q * (5 / z), 2) - 0.5f) * 0.008f * z; break;
    case LEAF: { V c = cellular(q * (9 / z)); r += (c.x - 0.45f) * 0.10f * z; break; }
    case ROPE: { V l = localOf(a, p); r += sinf(dot(q, ax) * 120 / z + atan2f(l.x, l.z) * 2) * 0.004f * z; break; }
    default: break; }
  return r * k;
}
static float CLIP = 0, CY0 = -.2f, CY1 = .2f; /** only a square around the middle, for floors */
static void dense(Model& M, int N) {
  M.G = CLIP > 0 ? 40 : 14; M.bounds(); if (CLIP > 0) { V a = M.lo, b = M.hi; (void)a; (void)b; } V lo_ = M.lo, hi_ = M.hi; if (CLIP > 0) { lo_.x = std::max(lo_.x, -CLIP); lo_.z = std::max(lo_.z, -CLIP); hi_.x = std::min(hi_.x, CLIP); hi_.z = std::min(hi_.z, CLIP); lo_.y = std::max(lo_.y, CY0); hi_.y = std::min(hi_.y, CY1); } V sz = hi_ - lo_; float big = std::max(sz.x, std::max(sz.y, sz.z)), h = big / N; SZ_ = big; for (auto& a : M.P) if (len(a.axis) < 0.5f) { a.axis = a.t == BOX ? (a.s.x > a.s.y && a.s.x > a.s.z ? a.R.x : a.s.z > a.s.y ? a.R.z : a.R.y) : a.t == BEZ ? norm(mul(a.R, a.b2)) : a.R.y; }
  int X = (int)ceilf(sz.x / h) + 3, Y = (int)ceilf(sz.y / h) + 3, Z = (int)ceilf(sz.z / h) + 3; V org = lo_ - V(h);
  auto D = [&](V p, int* q = nullptr) { Hit e = M.eval(p); if (q) *q = e.part; if (e.part < 0 || fabsf(e.d) > 0.10f * std::max(1.f, big)) return e.d; return e.d + mark(M.P[e.part], p); };
  vector<float> f((size_t)X * Y * Z); auto at = [&](int x, int y, int z) -> float& { return f[((size_t)z * Y + y) * X + x]; };
  { /* coarse look first, fine work only near the surface */ const int B = 4; int cx = (X - 1) / B + 2, cy = (Y - 1) / B + 2, cz = (Z - 1) / B + 2; vector<float> c((size_t)cx * cy * cz); auto C = [&](int x, int y, int z) -> float& { return c[((size_t)z * cy + y) * cx + x]; };
#pragma omp parallel for schedule(dynamic, 2)
    for (int z = 0; z < cz; z++) for (int y = 0; y < cy; y++) for (int x = 0; x < cx; x++) C(x, y, z) = D(org + V(x, y, z) * (h * B));
    const float lim = h * B * 2.1f + 0.05f * std::min(1.5f, big);
#pragma omp parallel for schedule(dynamic, 1)
    for (int bz = 0; bz < cz - 1; bz++) for (int by = 0; by < cy - 1; by++) for (int bx = 0; bx < cx - 1; bx++) { float m = 1e9f; bool pos = false, neg = false; for (int i = 0; i < 8; i++) { float v = C(bx + (i & 1), by + (i >> 1 & 1), bz + (i >> 2)); m = std::min(m, fabsf(v)); (v < 0 ? neg : pos) = true; } bool far = m > lim && !(pos && neg); for (int k = 0; k < B; k++) for (int j = 0; j < B; j++) for (int i = 0; i < B; i++) { int x = bx * B + i, y = by * B + j, z = bz * B + k; if (x >= X || y >= Y || z >= Z) continue; if (far) { float u = i / (float)B, v = j / (float)B, w = k / (float)B, r = 0; for (int q = 0; q < 8; q++) r += C(bx + (q & 1), by + (q >> 1 & 1), bz + (q >> 2)) * (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w); at(x, y, z) = r; } else at(x, y, z) = D(org + V(x, y, z) * h); } } }
  POLE.f = f; POLE.X = X; POLE.Y = Y; POLE.Z = Z; POLE.org = org; POLE.h = h;
  vector<int> id((size_t)X * Y * Z, -1); auto ID = [&](int x, int y, int z) -> int& { return id[((size_t)z * Y + y) * X + x]; };
  static const int E[12][2] = {{0, 1}, {2, 3}, {4, 5}, {6, 7}, {0, 2}, {1, 3}, {4, 6}, {5, 7}, {0, 4}, {1, 5}, {2, 6}, {3, 7}};
  auto G = [&](V p, float e) { return V(D(p + V(e, 0, 0)) - D(p - V(e, 0, 0)), D(p + V(0, e, 0)) - D(p - V(0, e, 0)), D(p + V(0, 0, e)) - D(p - V(0, 0, e))) * (0.5f / e); };
  /* every crossing edge is measured once, four cells use it */ vector<int> eid[3]; struct Ed { int x, y, z, a; }; vector<Ed> ED; for (int ax = 0; ax < 3; ax++) { eid[ax].assign((size_t)X * Y * Z, -1); for (int z = 0; z < Z - (ax == 2); z++) for (int y = 0; y < Y - (ax == 1); y++) for (int x = 0; x < X - (ax == 0); x++) if ((at(x, y, z) < 0) != (at(x + (ax == 0), y + (ax == 1), z + (ax == 2)) < 0)) { eid[ax][((size_t)z * Y + y) * X + x] = ED.size(); ED.push_back({x, y, z, ax}); } } vector<V> EP(ED.size()), EN(ED.size());
#pragma omp parallel for schedule(dynamic, 256)
  for (int q = 0; q < (int)ED.size(); q++) { auto [x, y, z, a] = ED[q]; float c0 = at(x, y, z), c1 = at(x + (a == 0), y + (a == 1), z + (a == 2)), t = c0 / (c0 - c1); EP[q] = org + V(x + (a == 0 ? t : 0), y + (a == 1 ? t : 0), z + (a == 2 ? t : 0)) * h; const float e = h * 0.12f; static const float K[4][3] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}}; V g; for (auto& k : K) { V d(k[0], k[1], k[2]); g += d * D(EP[q] + d * e); } EN[q] = norm(g); }
  struct Cell { int x, y, z; }; vector<Cell> C; for (int z = 0; z + 1 < Z; z++) for (int y = 0; y + 1 < Y; y++) for (int x = 0; x + 1 < X; x++) { int m = 0; for (int i = 0; i < 8; i++) if (at(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)) < 0) m |= 1 << i; if (m == 0 || m == 255) continue; ID(x, y, z) = C.size(); C.push_back({x, y, z}); } O = Out(); int n = C.size(); O.p.resize(n); O.n.resize(n); O.part.resize(n);
#pragma omp parallel for schedule(dynamic, 256)
  for (int q = 0; q < n; q++) { auto [x, y, z] = C[q]; float c[8]; for (int i = 0; i < 8; i++) c[i] = at(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2)); V m; int k = 0; V pt[12], nn[12]; for (auto& e : E) if ((c[e[0]] < 0) != (c[e[1]] < 0)) { int d = e[1] - e[0], ax = d == 1 ? 0 : d == 2 ? 1 : 2, u = x + (e[0] & 1), v = y + (e[0] >> 1 & 1), w = z + (e[0] >> 2), i = eid[ax][((size_t)w * Y + v) * X + u]; pt[k] = EP[i]; nn[k] = EN[i]; m += pt[k]; k++; } m = m * (1.f / k);
    V s = m; for (int it = 0; it < 14; it++) { V g; for (int i = 0; i < k; i++) g += nn[i] * dot(nn[i], pt[i] - s); s += g * (1.2f / k); } V lo = org + V(x, y, z) * h - V(h * 0.15f), hi = lo + V(h * 1.3f); O.p[q] = V(clampf(s.x, lo.x, hi.x), clampf(s.y, lo.y, hi.y), clampf(s.z, lo.z, hi.z)); V g = norm(G(O.p[q], h * 0.35f)); O.n[q] = g; int w = -1; D(O.p[q] - g * (h * 0.4f), &w); if (w < 0) D(m, &w); O.part[q] = w; }
  auto quad = [&](int a, int b, int c, int d, bool fl) { if (a < 0 || b < 0 || c < 0 || d < 0) return; int r[4] = {a, b, c, d}; if (!fl) std::swap(r[1], r[3]); for (int i : r) O.f.push_back(i); };
  for (int z = 1; z + 1 < Z; z++) for (int y = 1; y + 1 < Y; y++) for (int x = 1; x + 1 < X; x++) { bool s = at(x, y, z) < 0; if (s != (at(x + 1, y, z) < 0)) quad(ID(x, y - 1, z - 1), ID(x, y, z - 1), ID(x, y, z), ID(x, y - 1, z), s); if (s != (at(x, y + 1, z) < 0)) quad(ID(x - 1, y, z - 1), ID(x, y, z - 1), ID(x, y, z), ID(x - 1, y, z), !s); if (s != (at(x, y, z + 1) < 0)) quad(ID(x - 1, y - 1, z), ID(x, y - 1, z), ID(x, y, z), ID(x - 1, y, z), s); }
}
/** Few triangles, the silhouette and the bends stay. */
static void light(int tris, float nw) {
  int nv = O.p.size(); vector<uint32_t> I; for (size_t i = 0; i < O.f.size(); i += 4) { uint32_t a = O.f[i], b = O.f[i + 1], c = O.f[i + 2], d = O.f[i + 3]; V u = O.p[a] - O.p[c], w = O.p[b] - O.p[d]; if (dot(u, u) < dot(w, w)) { uint32_t q[6] = {a, b, c, a, c, d}; I.insert(I.end(), q, q + 6); } else { uint32_t q[6] = {a, b, d, b, c, d}; I.insert(I.end(), q, q + 6); } }
  vector<uint32_t> J(I.size()); float w[3] = {nw, nw, nw}; size_t want = (size_t)tris * 3, c = meshopt_simplifyWithAttributes(J.data(), I.data(), I.size(), &O.p[0].x, nv, sizeof(V), &O.n[0].x, sizeof(V), w, 3, nullptr, want, 0.5f, meshopt_SimplifyPrune, nullptr); J.resize(c); if (c > want * 1.5) { size_t c2 = meshopt_simplifySloppy(J.data(), I.data(), I.size(), &O.p[0].x, nv, sizeof(V), nullptr, want, 0.3f, nullptr); if (c2 > 60) J.resize(c2); }
  vector<uint32_t> R(nv); size_t uv = meshopt_optimizeVertexFetchRemap(R.data(), J.data(), J.size(), nv); O.lp.assign(uv, V()); O.ln.assign(uv, V()); O.lk.assign(uv, 0); for (int i = 0; i < nv; i++) if (R[i] != ~0u) { O.lp[R[i]] = O.p[i]; O.ln[R[i]] = O.n[i]; O.lk[R[i]] = O.part[i]; } for (auto& q : J) q = R[q]; O.li = J;
}
/** For every point of the dense mesh: small hollows, big hollows, sharp edge (+ ridge, - groove), broad bulge. `r1`, `r2` metres; `floor` = the ground under a standing thing. */
static void geo(float* out, float rs, float rl, float r1, float r2, float ground) {
  const int ND = 40; V dir[ND]; for (int i = 0; i < ND; i++) { float u = (i + 0.5f) / ND, r = sqrtf(u), t = i * 2.399963f; dir[i] = V(r * cosf(t), sqrtf(1 - u), r * sinf(t)); } const int NS = 26; V sp[NS]; for (int i = 0; i < NS; i++) { float y = 1 - 2 * (i + 0.5f) / NS, r = sqrtf(1 - y * y), t = i * 2.399963f; sp[i] = V(r * cosf(t), y, r * sinf(t)); }
  const float h = POLE.h; r1 = std::max(r1, h * 1.6f); r2 = std::max(r2, h * 2.5f); V hi = POLE.org + V(POLE.X - 1, POLE.Y - 1, POLE.Z - 1) * h; int n = O.p.size();
#pragma omp parallel for schedule(dynamic, 256)
  for (int q = 0; q < n; q++) { V p = O.p[q], nn = O.n[q]; M3 B = along(nn, fabsf(nn.z) < 0.9f ? V(0, 0, 1) : V(1, 0, 0)); float os = 0, ol = 0; for (int i = 0; i < ND; i++) { V d = mul(B, dir[i]); float t = h * 1.3f, hit = 1e9f; for (int k = 0; k < 40 && t < rl; k++) { V w = p + nn * (h * 0.6f) + d * t; if (w.y < ground) { hit = t; break; } if (w.x < POLE.org.x || w.y < POLE.org.y || w.z < POLE.org.z || w.x > hi.x || w.y > hi.y || w.z > hi.z) { if (ground < -1e8f || d.y >= 0) break; float g = (w.y - ground) / -d.y; if (t + g < rl) hit = t + g; break; } float e = POLE.at(w); if (e < h * 0.12f) { hit = t; break; } t += std::max(e * 0.9f, h * 0.6f); } if (hit < rl) ol += 1 - (hit / rl) * (hit / rl); if (hit < rs) os += 1 - (hit / rs) * (hit / rs); }
    float a = 0, b = 0; for (auto& s : sp) { a += POLE.at(p + s * r1); b += POLE.at(p + s * r2); } float* o = out + q * 4; o[0] = 1 - os / ND; o[1] = 1 - ol / ND; o[2] = a / (NS * r1); o[3] = b / (NS * r2); }
}
static Model CUR;
extern "C" {
void so_new() { CUR = Model(); }
/** 0 t, kind, op, grp, 4 k, 5 p, 8 R, 17 s, 20 r r2 h, 23 sc, 26 shell nc, 28 cn, 37 co, 40 b1 b2, 46 fn fa seed, 49 col, 52 var bump glow wear, 56 bx by seg segd, 60 axis, 63 chis */
void so_add(const float* a, const float* q, int nq) { Part o; o.t = (Shape)(int)a[0]; o.kind = (Kind)(int)a[1]; o.op = (uint8_t)a[2]; o.grp = (int)a[3]; o.k = a[4]; o.p = V(a[5], a[6], a[7]); o.R = {V(a[8], a[9], a[10]), V(a[11], a[12], a[13]), V(a[14], a[15], a[16])}; o.s = V(a[17], a[18], a[19]); o.r = a[20]; o.r2 = a[21]; o.h = a[22]; o.sc = V(a[23], a[24], a[25]); o.shell = a[26]; o.nc = (int)a[27]; for (int i = 0; i < 3; i++) { o.cn[i] = V(a[28 + i * 3], a[29 + i * 3], a[30 + i * 3]); o.co[i] = a[37 + i]; } o.b1 = V(a[40], a[41], a[42]); o.b2 = V(a[43], a[44], a[45]); o.fn = (int)a[46]; o.fa = a[47]; o.seed = a[48]; o.col = V(a[49], a[50], a[51]); o.var = a[52]; o.bump = a[53]; o.glow = a[54]; o.wear = a[55]; o.bx = a[56]; o.by = a[57]; o.seg = (int)a[58]; o.segd = a[59]; o.axis = V(a[60], a[61], a[62]); o.chis = a[63]; o.q.assign(q, q + nq); CUR.P.push_back(o); }
int so_build(int N, float bump) { BUMP = bump; dense(CUR, N); return O.p.size(); }
int so_faces() { return O.f.size() / 4; }
void so_get(float* p, float* n, int* part, int* f) { memcpy(p, O.p.data(), O.p.size() * 12); memcpy(n, O.n.data(), O.n.size() * 12); memcpy(part, O.part.data(), O.part.size() * 4); memcpy(f, O.f.data(), O.f.size() * 4); }
void so_clip(float r, float y0, float y1) { CLIP = r; CY0 = y0; CY1 = y1; }
void so_geo(float* out, float rs, float rl, float r1, float r2, float ground) { geo(out, rs, rl, r1, r2, ground); }
/** Triangles in an order in which neighbours follow each other. */ void so_order(int* idx, int ni, int nv) { vector<unsigned> t(ni); meshopt_optimizeVertexCache(t.data(), (const unsigned*)idx, ni, nv); memcpy(idx, t.data(), ni * 4); }
/** Another, still lighter mesh over the same points as the light one. */ int so_far(const float* p, int nv, const int* f, int nt, int want, int* out) { return meshopt_simplify((unsigned*)out, (const unsigned*)f, nt * 3, p, nv, 12, want * 3, 0.2f, meshopt_SimplifyPrune, nullptr) / 3; }
/** Picture of heights seen from above: n x n places from x0 z0. */ void so_height(float x0, float z0, float st, int n, float top, float bot, float* out) {
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) { float x = x0 + i * st, z = z0 + j * st, y = top; for (int k = 0; k < 90 && y > bot; k++) { float d = POLE.at(V(x, y, z)); if (d < POLE.h * 0.05f) break; y -= std::max(d * 0.8f, POLE.h * 0.2f); } out[j * n + i] = std::max(y, bot); } }
int so_low(int tris, float nw) { light(tris, nw); return O.lp.size(); }
void so_lowpart(int* k) { memcpy(k, O.lk.data(), O.lk.size() * 4); }
int so_lowtris() { return O.li.size() / 3; }
void so_lowget(float* p, float* n, int* f) { memcpy(p, O.lp.data(), O.lp.size() * 12); memcpy(n, O.ln.data(), O.ln.size() * 12); memcpy(f, O.li.data(), O.li.size() * 4); }
int so_parts() { return CUR.P.size(); }
/** r g b kind glow var wear seed axis chis */ void so_part(int i, float* o) { const Part& a = CUR.P[i]; o[0] = a.col.x; o[1] = a.col.y; o[2] = a.col.z; o[3] = a.kind; o[4] = a.glow; o[5] = a.var; o[6] = a.wear; o[7] = a.seed; o[8] = a.axis.x; o[9] = a.axis.y; o[10] = a.axis.z; }
}
