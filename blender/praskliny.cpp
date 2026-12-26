// Picture of cracks for glowing clay, rings on the ground and sparks: R crack, G soft noise, B slow noise. Repeats without a seam.
//   g++ -O3 -march=native -ffast-math -std=c++17 -w -o /tmp/praskliny praskliny.cpp && /tmp/praskliny /tmp/c.ppm && python3 -c "from PIL import Image; Image.open('/tmp/c.ppm').save('../assets/cracks.webp', quality=82, method=5)"
#include "sdf.h"
static int P(int a, int n) { return ((a % n) + n) % n; }
/* repeating noise: x, y in 0..n cells */
static float pn(float x, float y, int n, int s) { int X = (int)floorf(x), Y = (int)floorf(y); float a = x - X, b = y - Y; a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); auto h = [&](int i, int j) { return h1(P(i, n), P(j, n), s); }; return mixf(mixf(h(X, Y), h(X + 1, Y), a), mixf(h(X, Y + 1), h(X + 1, Y + 1), a), b); }
static float pf(float u, float v, int n, int o, int s) { float a = 0.5f, r = 0, t = 0; for (int i = 0; i < o; i++) { r += a * pn(u * n, v * n, n, s + i * 17); t += a; a *= 0.52f; n *= 2; } return r / t; }
struct Vor { float a, b; int id; float cx, cy; };
static Vor vor(float x, float y, int nx, int ny, int s, float jit = 0.8f) { int X = (int)floorf(x), Y = (int)floorf(y); Vor r{9, 9, 0, 0, 0}; for (int j = -2; j < 3; j++) for (int i = -2; i < 3; i++) { int px = P(X + i, nx), py = P(Y + j, ny); float cx = X + i + 0.5f + (h1(px, py, s) - 0.5f) * jit, cy = Y + j + 0.5f + (h1(px, py, s + 5) - 0.5f) * jit, dx = x - cx, dy = y - cy, d = sqrtf(dx * dx + dy * dy); if (d < r.a) { r.b = r.a; r.a = d; r.id = py * 977 + px * 13; r.cx = cx; r.cy = cy; } else if (d < r.b) r.b = d; } return r; }
int main(int n, char** a) {
  const int S = 256; vector<uint8_t> b; for (int y = 0; y < S; y++) for (int x = 0; x < S; x++) { float u = (x + 0.5f) / S, v = (y + 0.5f) / S, wx = pf(u, v, 6, 3, 201) - 0.5f, wy = pf(u, v, 6, 3, 202) - 0.5f; Vor q = vor(u * 5 + wx * 1.2f, v * 5 + wy * 1.2f, 5, 5, 203, 0.95f); float p[3] = {1 - sstep(0.0f, 0.16f, q.b - q.a), pf(u, v, 8, 5, 204), pf(u, v, 3, 3, 205)}; for (float c : p) b.push_back((uint8_t)(clampf(c) * 255 + 0.5f)); }
  FILE* f = fopen(a[1], "wb"); fprintf(f, "P6\n%d %d\n255\n", S, S); fwrite(b.data(), 1, b.size(), f); fclose(f);
}
