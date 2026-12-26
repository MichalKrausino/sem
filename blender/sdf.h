// Sculpting kit: a model is a list of soft shapes (signed distance fields), each with a material and a bone.
#pragma once
#include <algorithm>
#include <cfloat>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <string>
#include <vector>
using std::string; using std::vector;
const float PI = 3.14159265f;
struct V { float x, y, z; V(float a = 0) : x(a), y(a), z(a) {} V(float a, float b, float c) : x(a), y(b), z(c) {} };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
inline V operator*(V a, float k) { return {a.x * k, a.y * k, a.z * k}; }
inline V operator*(float k, V a) { return a * k; }
inline V operator/(V a, V b) { return {a.x / b.x, a.y / b.y, a.z / b.z}; }
inline V operator-(V a) { return {-a.x, -a.y, -a.z}; }
inline V& operator+=(V& a, V b) { a = a + b; return a; }
inline V& operator*=(V& a, V b) { a = a * b; return a; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline float len(V a) { return sqrtf(dot(a, a)); }
inline V norm(V a) { float l = len(a); return l > 1e-9f ? a * (1 / l) : V(0, 1, 0); }
inline V vabs(V a) { return {fabsf(a.x), fabsf(a.y), fabsf(a.z)}; }
inline V vmax(V a, float b) { return {std::max(a.x, b), std::max(a.y, b), std::max(a.z, b)}; }
inline float clampf(float x, float a = 0, float b = 1) { return x < a ? a : x > b ? b : x; }
inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
inline V mix(V a, V b, float t) { return a + (b - a) * t; }
inline float sstep(float a, float b, float x) { x = clampf((x - a) / (b - a)); return x * x * (3 - 2 * x); }
struct M3 { V x{1, 0, 0}, y{0, 1, 0}, z{0, 0, 1}; };
inline V mul(const M3& m, V v) { return m.x * v.x + m.y * v.y + m.z * v.z; }
inline V tmul(const M3& m, V v) { return {dot(m.x, v), dot(m.y, v), dot(m.z, v)}; }
inline M3 mul(const M3& a, const M3& b) { return {mul(a, b.x), mul(a, b.y), mul(a, b.z)}; }
inline M3 rotX(float a) { float c = cosf(a), s = sinf(a); return {{1, 0, 0}, {0, c, s}, {0, -s, c}}; }
inline M3 rotY(float a) { float c = cosf(a), s = sinf(a); return {{c, 0, -s}, {0, 1, 0}, {s, 0, c}}; }
inline M3 rotZ(float a) { float c = cosf(a), s = sinf(a); return {{c, s, 0}, {-s, c, 0}, {0, 0, 1}}; }
/** Euler in degrees: roll z, then pitch x, then yaw y. */
inline M3 eul(float x, float y, float z) { const float d = PI / 180; return mul(rotY(y * d), mul(rotX(x * d), rotZ(z * d))); }
/** Frame whose Y axis points along d; its Z stays as close to `f` as possible. */
inline M3 along(V d, V f = V(0, 0, 1)) { V y = norm(d); V x = cross(y, f); if (len(x) < 1e-3f) x = cross(y, V(1, 0, 0.001f)); x = norm(x); return {x, y, cross(x, y)}; }

/* ── noise ── */
inline uint32_t hsh(uint32_t x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
inline float h1(int a, int b = 0, int c = 0) { return (hsh((uint32_t)a * 73856093u ^ (uint32_t)b * 19349663u ^ (uint32_t)c * 83492791u) & 0xffffff) / 16777216.f; }
inline float vnoise(V p) {
  int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float x = p.x - X, y = p.y - Y, z = p.z - Z;
  x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); float r = 0;
  for (int i = 0; i < 8; i++) r += h1(X + (i & 1), Y + (i >> 1 & 1), Z + (i >> 2)) * (i & 1 ? x : 1 - x) * (i & 2 ? y : 1 - y) * (i & 4 ? z : 1 - z);
  return r;
}
inline float fbm(V p, int o = 3) { float a = 0.5f, s = 0, t = 0; for (int i = 0; i < o; i++) { s += a * vnoise(p); t += a; a *= 0.5f; p = p * 2.03f + V(7.1f, 3.3f, 5.7f); } return s / t; }
/** Distance to the nearest and second nearest scattered point. */
inline V cellular(V p) {
  int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float a = 9, b = 9; int id = 0;
  for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) {
    V q(X + i + h1(X + i, Y + j, Z + k), Y + j + h1(X + i + 91, Y + j, Z + k), Z + k + h1(X + i, Y + j + 47, Z + k)); float d = len(p - q);
    if (d < a) { b = a; a = d; id = (X + i) * 7 + (Y + j) * 157 + (Z + k) * 113; } else if (d < b) b = d; }
  return {a, b, h1(id, 5)};
}

/* ── shapes ── */
enum Shape : uint8_t { SPH, ELL, RC, BOX, CYL, TOR, CRY, GAB, BEZ, ROK, PRS, LAT, TUB };
enum Kind : uint8_t { PLAIN, SKIN, CLOTH, LEATHER, METAL, WOOD, STONE, ROOF, HAIR, FUR, BONE, GLOW, CRYSTAL, SCALE, CHAIN, THATCH, ROPE, LEAF, EARTH, ICE, CLAY, BRICK, GEM };

struct Part {
  Shape t = SPH; Kind kind = PLAIN; uint8_t op = 0; int grp = 0; int bone = 0; float k = 0;
  V p; M3 R; V s; float r = 0, r2 = 0, h = 0; V sc{1, 1, 1}; float shell = 0; int nc = 0; V cn[3]; float co[3] = {0, 0, 0};
  V b1, b2; V col{0.5f, 0.5f, 0.5f}; float var = 0.08f, bump = 1, glow = 0, wear = 1; float seed = 0; int fn = 0; float fa = 0;
  V bc; float br = 0; /** outline of a plate, profile of a turned thing, way of a tube */ vector<float> q; /** bend of a plate */ float bx = 0, by = 0; /** staves or planks around */ int seg = 0; float segd = 0; V axis; float chis = 1;
  Part& rot(float x, float y = 0, float z = 0) { R = mul(R, eul(x, y, z)); return *this; }
  Part& onion(float th) { shell = th; return *this; }
  Part& scale(float x, float y, float z) { sc = V(x, y, z); return *this; }
  /** Keep only the side where dot(q, n) <= o, in the shape's own frame. */
  Part& cut(V n, float o = 0) { if (nc < 3) { cn[nc] = norm(n); co[nc++] = o; } return *this; }
  Part& sub() { op = 1; return *this; }
  Part& inter() { op = 2; return *this; }
  Part& c(uint32_t rgb) { col = V((rgb >> 16 & 255) / 255.f, (rgb >> 8 & 255) / 255.f, (rgb & 255) / 255.f); return *this; }
  Part& m(Kind q, uint32_t rgb) { kind = q; return c(rgb); }
  Part& on(int b) { bone = b; return *this; }
  Part& soft(float q) { k = q; return *this; }
  Part& vary(float v) { var = v; return *this; }
  Part& lit(float g) { glow = g; return *this; }
  Part& flat(float b) { bump = b; return *this; }
  /** Cloth falling in n folds, deeper towards the hem. Only for tapered cylinders. */
  Part& folds(int n, float amp) { fn = n; fa = amp; return *this; }
};
inline float roundCone(V q, float r1, float r2, float h) {
  float b = (r1 - r2) / h, a = sqrtf(std::max(0.f, 1 - b * b)), qx = sqrtf(q.x * q.x + q.z * q.z), k = -qx * b + q.y * a;
  if (k < 0) return sqrtf(qx * qx + q.y * q.y) - r1;
  if (k > a * h) return sqrtf(qx * qx + (q.y - h) * (q.y - h)) - r2;
  return qx * a + q.y * b - r1;
}
/** Point of a shape in its own frame. */
inline V localOf(const Part& a, V p) { return tmul(a.R, p - a.p); }
/** Distance to a closed outline. */
inline float outline(const vector<float>& q, float x, float y) { int n = q.size() / 2; float d = 1e9f; bool in = false; for (int i = 0, j = n - 1; i < n; j = i++) { float ax = q[j * 2], ay = q[j * 2 + 1], bx = q[i * 2], by = q[i * 2 + 1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clampf((wx * ex + wy * ey) / std::max(1e-9f, ex * ex + ey * ey)); float dx = wx - ex * t, dy = wy - ey * t; d = std::min(d, dx * dx + dy * dy); if ((ay > y) != (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) in = !in; } return in ? -sqrtf(d) : sqrtf(d); }
inline float prim(const Part& a, V p) {
  V q = localOf(a, p), q0 = q; float k = 1;
  if (a.sc.x != 1 || a.sc.y != 1 || a.sc.z != 1) { q = q / a.sc; k = std::min(a.sc.x, std::min(a.sc.y, a.sc.z)); }
  float d = 0;
  switch (a.t) {
    case SPH: d = len(q) - a.r; break;
    case ELL: { float k0 = len(q / a.s), k1 = len(q / (a.s * a.s)); d = k0 < 1 ? (k0 - 1) * std::min(a.s.x, std::min(a.s.y, a.s.z)) : k0 * (k0 - 1) / k1; break; }
    case RC: d = roundCone(q, a.r, a.r2, a.h); break;
    case BOX: { V e = vabs(q) - (a.s - V(a.r)); d = len(vmax(e, 0)) + std::min(std::max(e.x, std::max(e.y, e.z)), 0.f) - a.r; break; }
    case CYL: { // tapered cylinder: bottom radius s.x, top radius s.z, half height s.y
      if (a.fn) { float th = atan2f(q.x, q.z), w = clampf(0.5f - q.y / (2 * a.s.y)); float f = 1 + a.fa * w * (cosf(th * a.fn + a.seed * 6) * 0.7f + cosf(th * (a.fn * 2 - 1) + 2) * 0.3f); q.x /= f; q.z /= f; k *= 0.92f; }
      float r1 = a.s.x - a.r, r2 = a.s.z - a.r, h = a.s.y - a.r, qx = sqrtf(q.x * q.x + q.z * q.z), k2y = 2 * h, k2x = r2 - r1;
      float cax = qx - std::min(qx, q.y < 0 ? r1 : r2), cay = fabsf(q.y) - h, t = clampf(((r2 - qx) * k2x + (h - q.y) * k2y) / (k2x * k2x + k2y * k2y));
      // measured from the top edge down to the bottom edge
      float bx = qx - r2 + k2x * t, by = q.y - h + k2y * t, s = (bx < 0 && cay < 0) ? -1.f : 1.f;
      d = s * sqrtf(std::min(cax * cax + cay * cay, bx * bx + by * by)) - a.r; break; }
    case TOR: { float x = sqrtf(q.x * q.x + q.z * q.z) - a.r; d = sqrtf(x * x + q.y * q.y) - a.r2; break; }
    case CRY: { // faceted crystal: n sides, radius r, height h, tip length r2
      int n = (int)a.s.x; float ang = atan2f(q.z, q.x), st = 2 * PI / n, w = ang - st * floorf(ang / st + 0.5f), rr = sqrtf(q.x * q.x + q.z * q.z) * cosf(w);
      float side = rr - a.r * (0.86f + 0.14f * clampf(q.y / a.h)), tl = a.r2, l = sqrtf(tl * tl + a.r * a.r), tip = (rr * tl + (q.y - a.h) * a.r) / l; d = std::max(std::max(side, tip), -q.y); break; }
    case GAB: { // gable: half width s.x, height s.y, half length s.z
      float x = fabsf(q.x), l = sqrtf(a.s.x * a.s.x + a.s.y * a.s.y); d = std::max(std::max((x * a.s.y + (q.y - a.s.y) * a.s.x) / l, -q.y), fabsf(q.z) - a.s.z) - a.r; break; }
    case BEZ: { // quadratic curve 0 -> b1 -> b2, radius r -> r2
      float bt = 0, bd = 1e9f; for (int i = 0; i <= 8; i++) { float t = i / 8.f; V c = a.b1 * (2 * t * (1 - t)) + a.b2 * (t * t); float e = dot(q - c, q - c); if (e < bd) { bd = e; bt = t; } }
      float w = 0.0625f; for (int i = 0; i < 5; i++) { for (int s = -1; s < 2; s += 2) { float t = clampf(bt + s * w); V c = a.b1 * (2 * t * (1 - t)) + a.b2 * (t * t); float e = dot(q - c, q - c); if (e < bd) { bd = e; bt = t; } } w *= 0.5f; }
      d = sqrtf(bd) - mixf(a.r, a.r2, bt); break; }
  }
  if (a.t == PRS) { /* plate: outline in x y, half thickness h, round edge r, rim of width r2 */ float gx = 2 * a.bx * q.x, gy = 2 * a.by * q.y, z = q.z - a.bx * q.x * q.x - a.by * q.y * q.y; float o = outline(a.q, q.x, q.y); if (a.r2 > 0) o = std::max(o, -(o + a.r2)); float u = o + a.r, w = (fabsf(z) / sqrtf(1 + gx * gx + gy * gy)) - a.h + a.r; d = std::min(std::max(u, w), 0.f) + sqrtf(std::max(u, 0.f) * std::max(u, 0.f) + std::max(w, 0.f) * std::max(w, 0.f)) - a.r; }
  if (a.t == LAT) { /* turned on a lathe: outline in radius and height */ float rr = sqrtf(q.x * q.x + q.z * q.z); if (a.fn) { float th = atan2f(q.x, q.z); rr /= 1 + a.fa * cosf(th * a.fn + a.seed * 6); } d = outline(a.q, rr, q.y) - a.r; if (a.fn) d *= 0.9f; }
  if (a.t == TUB) { int n = a.q.size() / 4; float b = 1e9f; for (int i = 0; i + 1 < n; i++) { const float* A = &a.q[i * 4]; V u(A[0], A[1], A[2]), e = V(A[4], A[5], A[6]) - u, w = q - u; float t = clampf(dot(w, e) / std::max(1e-9f, dot(e, e))); b = std::min(b, len(w - e * t) - mixf(A[3], A[7], t)); } d = b; }
  if (a.t == ROK) { int n = (int)a.s.x; float m = -1e9f; const float kk = a.r * a.s.y; for (int i = 0; i < n; i++) { float y = 1 - 2 * (i + 0.5f) / n, rr = sqrtf(1 - y * y), th = i * 2.399963f + h1(a.nc + (int)(a.h * 7919), i) * 1.3f; V nn = norm(V(rr * cosf(th), y + (h1(i, (int)(a.h * 7919), 3) - 0.5f) * 0.5f, rr * sinf(th))); float e = dot(q, nn) - a.r * (0.74f + 0.26f * h1((int)(a.h * 7919), i, 9)); float h = std::max(kk - fabsf(m - e), 0.f) / kk; m = std::max(m, e) + h * h * kk * 0.25f; } d = m; }
  d *= k;
  if (a.shell > 0) d = fabsf(d) - a.shell;
  for (int i = 0; i < a.nc; i++) d = std::max(d, dot(q0, a.cn[i]) - a.co[i]);
  return d;
}
inline float smin(float a, float b, float k) { if (k <= 0) return std::min(a, b); float h = std::max(k - fabsf(a - b), 0.f) / k; return std::min(a, b) - h * h * k * 0.25f; }

struct Joint { string name; int parent; V p; };
struct Hit { float d; int part; };

struct Model {
  string name; vector<Part> P; vector<Joint> J; int tile = 256, tris = 2000; bool skin = false, foliage = false, ground = false; float texel = 1, detail = 192; float gradLo = 0.8f, gradHi = 1.08f; V tint{1, 1, 1};
  /* current brush */
  int grp = 0, bone = 0; float k = 0; Kind kind = PLAIN; V col{0.5f, 0.5f, 0.5f}; float var = 0.08f, bump = 1, wear = 1; bool mir = false; std::function<int(int)> mirBone;
  M3 F; V O; // frame for everything added from now on
  /* foliage goes in directly as triangles */
  struct LV { V p, n, c; float sway; }; vector<LV> lv; vector<uint32_t> li;
  void rgb(uint32_t c) { col = V((c >> 16 & 255) / 255.f, (c >> 8 & 255) / 255.f, (c & 255) / 255.f); }
  Model& mat(Kind q, uint32_t c) { kind = q; rgb(c); return *this; }
  /** Start a new group: shapes inside one group melt together by `soft`, groups meet with a sharp edge. */
  Model& group(float soft = 0) { grp++; k = soft; return *this; }
  void frame(V o, M3 r = M3()) { O = o; F = r; }
  void unframe() { O = V(); F = M3(); }
  Part& add(Part a) {
    a.grp = grp; a.bone = bone; if (a.k == 0) a.k = k; a.kind = kind; a.col = col; a.var = var; a.bump = bump; a.wear = wear; a.seed = h1((int)P.size() + 1, (int)(grp * 17), (int)name.size());
    a.p = O + mul(F, a.p); a.R = mul(F, a.R); P.push_back(a);
    return P.back();
  }
  Part& sph(V p, float r) { Part a; a.t = SPH; a.p = p; a.r = r; return add(a); }
  Part& ell(V p, float x, float y, float z) { Part a; a.t = ELL; a.p = p; a.s = V(x, y, z); return add(a); }
  Part& cap(V a, V b, float r, float r2 = -1) { Part q; q.t = RC; q.p = a; q.h = std::max(1e-3f, len(b - a)); q.R = along(b - a); q.r = r; q.r2 = r2 < 0 ? r : r2; return add(q); }
  Part& box(V p, float x, float y, float z, float r = 0.01f) { Part a; a.t = BOX; a.p = p; a.s = V(x, y, z); a.r = std::min(r, std::min(x, std::min(y, z)) * 0.95f); return add(a); }
  Part& cyl(V a, V b, float r, float r2 = -1, float round = 0.01f) { Part q; q.t = CYL; q.p = (a + b) * 0.5f; float h = len(b - a) / 2; q.R = along(b - a); if (r2 < 0) r2 = r; q.r = std::min(round, std::min(h, std::max(0.002f, std::min(r, r2))) * 0.9f); q.s = V(r, h, r2); return add(q); }
  Part& tor(V p, float R, float r) { Part a; a.t = TOR; a.p = p; a.r = R; a.r2 = r; return add(a); }
  Part& cry(V p, float r, float h, float tip, int n = 6) { Part a; a.t = CRY; a.p = p; a.r = r; a.h = h; a.r2 = tip; a.s = V(n, 0, 0); return add(a); }
  Part& gab(V p, float x, float y, float z, float r = 0.01f) { Part a; a.t = GAB; a.p = p; a.s = V(x, y, z); a.r = r; return add(a); }
  /** Angular boulder: radius, number of faces, softness of its edges, which one. */
  Part& rok(V p, float r, int n = 14, float soft = 0.18f, float which = 0.1f) { Part a; a.t = ROK; a.p = p; a.r = r; a.s = V(n, soft, 0); a.h = which; return add(a); }
  Part& bez(V a, V b, V c, float r, float r2) { Part q; q.t = BEZ; q.p = a; q.b1 = b - a; q.b2 = c - a; q.r = r; q.r2 = r2; return add(q); }

  /* ── evaluation, sped up by a grid of candidate lists ── */
  V lo, hi; int G = 20; vector<vector<int>> cand; vector<int> all; float kmax = 0;
  void bounds() {
    lo = V(1e9f); hi = V(-1e9f); kmax = 0; all.clear();
    for (int i = 0; i < (int)P.size(); i++) { Part& a = P[i]; float r = 0; V c = a.p; V S = a.sc; float ms = std::max(S.x, std::max(S.y, S.z));
      switch (a.t) { case SPH: r = a.r * ms; break; case ROK: r = a.r * ms * 1.45f; break; case ELL: r = std::max(a.s.x * S.x, std::max(a.s.y * S.y, a.s.z * S.z)); break; case RC: c = a.p + a.R.y * (a.h * S.y / 2); r = a.h * S.y / 2 + std::max(a.r, a.r2) * ms; break;
        case BOX: r = len(a.s * S); break; case CYL: r = len(V(std::max(a.s.x, a.s.z) * std::max(S.x, S.z), a.s.y * S.y, 0)); break; case TOR: r = (a.r + a.r2) * ms; break;
        case CRY: c = a.p + a.R.y * ((a.h + a.r2) * S.y / 2); r = ((a.h + a.r2) / 2 + a.r) * ms; break; case GAB: c = a.p + a.R.y * (a.s.y / 2); r = len(V(a.s.x, a.s.y / 2, a.s.z)) + a.r; break;
        case PRS: { float X = 0, Y = 0; for (size_t i = 0; i < a.q.size(); i += 2) { X = std::max(X, fabsf(a.q[i])); Y = std::max(Y, fabsf(a.q[i + 1])); } r = len(V(X, Y, a.h + fabsf(a.bx) * X * X + fabsf(a.by) * Y * Y) * S) + 0.01f; break; }
        case LAT: { float X = 0, lo_ = 1e9f, hi_ = -1e9f; for (size_t i = 0; i < a.q.size(); i += 2) { X = std::max(X, a.q[i] * (1 + fabsf(a.fa))); lo_ = std::min(lo_, a.q[i + 1]); hi_ = std::max(hi_, a.q[i + 1]); } c = a.p + a.R.y * ((lo_ + hi_) / 2 * S.y); r = len(V(X * std::max(S.x, S.z), (hi_ - lo_) / 2 * S.y, 0)) + a.r + 0.01f; break; }
        case TUB: { V l_(1e9f), h_(-1e9f); float R_ = 0; for (size_t i = 0; i < a.q.size(); i += 4) { V u(a.q[i], a.q[i + 1], a.q[i + 2]); l_ = V(std::min(l_.x, u.x), std::min(l_.y, u.y), std::min(l_.z, u.z)); h_ = V(std::max(h_.x, u.x), std::max(h_.y, u.y), std::max(h_.z, u.z)); R_ = std::max(R_, a.q[i + 3]); } c = a.p + mul(a.R, (l_ + h_) * 0.5f * S); r = len((h_ - l_) * 0.5f * S) + R_ * ms + 0.01f; break; }
        case BEZ: { V m = mul(a.R, a.b1 * S), e = mul(a.R, a.b2 * S); c = a.p + (m + e) * 0.3f; r = std::max(len(c - a.p), std::max(len(a.p + m - c) * 0.75f, len(a.p + e - c))) + std::max(a.r, a.r2) * ms; break; } }
      a.bc = c; a.br = r + a.shell; kmax = std::max(kmax, a.k); all.push_back(i);
      if (a.op == 0) for (int ax = 0; ax < 3; ax++) { // tight box by probing the shape along the axes
        for (int s = -1; s < 2; s += 2) { V d(ax == 0 ? s : 0, ax == 1 ? s : 0, ax == 2 ? s : 0); float t = -r * 1.01f, best = a.nc || a.t == BOX || a.t == GAB || a.t == CYL || a.t == BEZ || a.t == CRY ? r : r; (void)t; float v = dot(c, d) + best; if (s > 0) (&hi.x)[ax] = std::max((&hi.x)[ax], v); else (&lo.x)[ax] = std::min((&lo.x)[ax], -v); } } }
    V e = (hi - lo) * 0.02f + V(0.03f); lo = lo - e; hi = hi + e;
    cand.assign(G * G * G, {}); V cs = (hi - lo) * (1.f / G); float hd = len(cs) / 2;
#pragma omp parallel for schedule(dynamic, 4)
    for (int z = 0; z < G; z++) for (int y = 0; y < G; y++) for (int x = 0; x < G; x++) { V c = lo + cs * V(x + 0.5f, y + 0.5f, z + 0.5f); float U = 1e9f; vector<float> L(P.size());
      for (int i = 0; i < (int)P.size(); i++) { L[i] = len(c - P[i].bc) - P[i].br - hd; if (P[i].op == 0 && L[i] < U) U = std::min(U, prim(P[i], c) + hd); }
      auto& q = cand[(z * G + y) * G + x]; for (int i = 0; i < (int)P.size(); i++) if (L[i] <= U + kmax + 0.02f) q.push_back(i); }
  }
  const vector<int>& near(V p) const { V g = (p - lo) / (hi - lo) * (float)G; int x = (int)floorf(g.x), y = (int)floorf(g.y), z = (int)floorf(g.z); if (x < 0 || y < 0 || z < 0 || x >= G || y >= G || z >= G) return all; return cand[(z * G + y) * G + x]; }
  /** Distance to the surface and the shape that forms it. */
  Hit eval(V p) const {
    const vector<int>& q = near(p); float best = 1e9f, gd = 1e9f, gb = 1e9f; int bp = -1, gp = -1, g = -1;
    auto close = [&]() { if (gp >= 0 && gd < best) { best = gd; bp = gp; } };
    for (int i : q) { const Part& a = P[i]; if (a.grp != g) { close(); g = a.grp; gd = 1e9f; gb = 1e9f; gp = -1; }
      if (a.op == 0) { float lb = len(p - a.bc) - a.br; if (lb > std::min(gd, best) + a.k) continue; float d = prim(a, p); if (d < gb) { gb = d; gp = i; } gd = smin(gd, d, a.k); }
      else if (a.op == 1) { float d = -prim(a, p); /* glow poured into the groove */ if (a.kind == GLOW && d >= gd) gp = i; gd = -smin(-gd, -d, a.k); } else { float d = prim(a, p); gd = -smin(-gd, -d, a.k); } }
    close(); return {best, bp};
  }
  float d(V p) const { return eval(p).d; }
  V grad(V p, float e) const { return V(d(p + V(e, 0, 0)) - d(p - V(e, 0, 0)), d(p + V(0, e, 0)) - d(p - V(0, e, 0)), d(p + V(0, 0, e)) - d(p - V(0, 0, e))) * (0.5f / e); }
};
