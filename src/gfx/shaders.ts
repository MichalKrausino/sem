// All programs of the engine. Colours are counted in linear light and stored as square roots.
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision mediump sampler2DArray; precision highp sampler2DShadow; precision mediump sampler3D;
`;
/** Shadows on a cylinder around a light: angle and slope lead to the distance of whoever stands in the way. */
const CYL = `
uniform sampler2DShadow uCyl; uniform sampler2DShadow uCylG;
const float PI = 3.14159265, CM = .7;
vec2 cylUV(vec3 q){ float a = atan(q.x, -q.z), t = q.y / max(length(q.xz), .05); return vec2(a / (PI + CM), t / (abs(t) + .35) / .9) * .5 + .5; }
float cylE(vec2 u){ return (u.x - .5) * 2. * (PI + CM); }
float cylB(vec2 u, float z){ float s = texture(uCyl, vec3(u, z)), e = cylE(u); if (abs(e) > PI - CM) s = min(s, texture(uCyl, vec3(u.x - sign(e) * PI / (PI + CM), u.y, z))); return s; }
float cylG(vec2 u, float z){ float s = texture(uCylG, vec3(u, z)), e = cylE(u); if (abs(e) > PI - CM) s = min(s, texture(uCylG, vec3(u.x - sign(e) * PI / (PI + CM), u.y, z))); return s; }
`;
/** Shared by everything that receives light. */
const LIT = CYL + `
uniform vec4 uKey;      // x y z of the golem's heart, w reach
uniform vec3 uKeyC; uniform vec3 uSelf; uniform vec3 uAmb; uniform vec3 uFog; uniform vec3 uEye; uniform float uT;
uniform vec4 uLR;       // region of the light picture: x0 z0 1/w 1/h
uniform sampler2D uLM; uniform sampler2D uCave; uniform vec4 uCR; uniform vec2 uDz; uniform vec3 uHrt;
vec2 lmuv(vec2 p){ return (p - uLR.xy) * uLR.zw; }
/* many lamps in one place stay a colour, they never burn out to white */ vec4 lmap(vec2 p){ vec4 l = texture(uLM, lmuv(p)); float m = max(l.r, max(l.g, l.b)); l.rgb /= 1. + max(0., m - .7) * .75; return l; }
float cave(vec2 p){ return texture(uCave, (p - uCR.xy) * uCR.zw).r; }
float keyAtt(float d){ float k = clamp(1. - d / uKey.w, 0., 1.); return k * k * (.62 + 1.25 / (1. + d * d * .16)); }
vec3 tone(vec3 c){ c = max(c, 0.); c = 1. - exp(-c * 1.35); return sqrt(c); }
/* creatures and things between this place and the golem's light; softer further away */ float keySh(vec3 p, float b){ vec3 q = p - uKey.xyz; float d = length(q); if (d > 13.) return 1.; vec2 u = cylUV(q), r = vec2(.0014, .0034) * (1. + d * .42); float z = (d - b) / 14.; return (cylB(u, z) * 2. + cylB(u + r * vec2(1., .5), z) + cylB(u + r * vec2(-.5, 1.), z) + cylB(u + r * vec2(-1., -.5), z) + cylB(u + r * vec2(.5, -1.), z)) / 6.; }
/* his own arms, legs and loose pieces turn the heart into a lantern */ float lant(vec3 p){ vec3 q = p - uHrt; float d = length(q); if (d > 9.) return 1.; vec2 u = cylUV(q), r = vec2(.009, .02); float z = (d - .06) / 14., s = (cylG(u + r * vec2(1., .4), z) + cylG(u + r * vec2(-.4, 1.), z) + cylG(u + r * vec2(-1., -.4), z) + cylG(u + r * vec2(.4, -1.), z)) * .25; return mix(1., s, .62 * smoothstep(9., 4., d)); }
float zA(vec3 p){ return clamp((distance(uEye, p) - uDz.x) / uDz.y, 0., 1.); }
float ign(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5; }
vec4 done(vec3 c, vec3 p){ return vec4(tone(c) + ign() / 255., zA(p)); }
`;
/* ───────────── parts ───────────── */
const INST = `
uniform usampler2D uI; uniform int uB;
void inst(out mat3 M, out vec3 T, out uvec4 q){ int i = uB + gl_InstanceID; ivec2 c = ivec2((i & 127) * 4, i >> 7); vec4 a = uintBitsToFloat(texelFetch(uI, c, 0)), b = uintBitsToFloat(texelFetch(uI, c + ivec2(1, 0), 0)), d = uintBitsToFloat(texelFetch(uI, c + ivec2(2, 0), 0)); q = texelFetch(uI, c + ivec2(3, 0), 0); M = transpose(mat3(a.xyz, b.xyz, d.xyz)); T = vec3(a.w, b.w, d.w); }
vec4 rgba(uint v){ return vec4(float(v & 255u), float((v >> 8) & 255u), float((v >> 16) & 255u), float(v >> 24)) / 255.; }
`;
export const PART_VS = HEAD + INST + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aPg; layout(location=4) in float aK;
uniform mat4 uVP; uniform float uE;
out vec3 vP; out vec3 vN; out vec3 vO; out vec2 vU; flat out float vPg; flat out float vK; flat out vec4 vT; flat out vec4 vG; flat out vec4 vX; flat out float vS; flat out float vF;
void main(){ mat3 M; vec3 T; uvec4 q; inst(M, T, q); vec3 o = aP * uE; vec3 p = M * o + T; vP = p; vN = M * aN; vS = length(M[0]); vO = o * vS; vU = aU; vPg = aPg; vK = aK; vT = rgba(q.x); vG = rgba(q.y); vX = rgba(q.z); vF = float(q.w & 255u) / 255.; gl_Position = uVP * vec4(p, 1.); }`;
/** Cloak: knots in the world, look of a part. */
export const CLOAK_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; uniform mat4 uVP; uniform vec3 uEye; uniform vec4 uTn; uniform vec3 uGl; uniform float uPg; uniform vec3 uF0; uniform vec3 uF1; uniform float uFl;
out vec3 vP; out vec3 vN; out vec3 vO; out vec2 vU; flat out float vPg; flat out float vK; flat out vec4 vT; flat out vec4 vG; flat out vec4 vX; flat out float vS; flat out float vF;
void main(){ vP = aP; vN = dot(aN, uEye - aP) < 0. ? -aN : aN; vO = vec3(aU, 0.); vec3 q = vec3((aU.x - .5) * .84, (.5 - aU.y) * 1.2, 1.); vU = vec2(dot(q, uF0), dot(q, uF1)); vPg = uPg; vK = 2.; vT = vec4(uTn.rgb, 0.); vG = vec4(uGl, 1.); vX = vec4(uFl, 0., 0., 1.); vS = 1.; vF = 0.; gl_Position = uVP * vec4(aP, 1.); }`;
/** The same painter's part standing in a wall. */ export const zed = (fs: string): string => fs.replace('#version 300 es', '#version 300 es\n#define ZED');
export const PART_FS = HEAD + LIT + `
vec2 onfloor(vec2 p){
#ifdef ZED
  float d = cave(p); if (d < .45) { vec2 g = vec2(cave(p + vec2(.35, 0.)) - cave(p - vec2(.35, 0.)), cave(p + vec2(0., .35)) - cave(p - vec2(0., .35))); p += g / max(length(g), .05) * (.5 - d); }
#endif
  return p; }
in vec3 vP; in vec3 vN; in vec3 vO; in vec2 vU; flat in float vPg; flat in float vK; flat in vec4 vT; flat in vec4 vG; flat in vec4 vX; flat in float vS; flat in float vF;
uniform sampler2DArray uAtl; uniform sampler2D uCr; uniform float uHub;
out vec4 o;
void main(){
  if (vF > .004) { /* ghosts: a net of holes */ ivec2 b = ivec2(gl_FragCoord.xy) & 3; int k = b.x ^ b.y; float t = (float(((k & 1) << 3) | ((b.y & 1) << 2) | (k & 2) | ((b.y & 2) >> 1)) + .5) / 16.; if (t < vF) discard; }
  /* the painting: colour with its own light, hollows and edges; the fourth channel is shine, and above a half glow */ vec4 tx = texture(uAtl, vec3(vU, vPg)); float al = tx.a * 255., em = max(0., (al - 128.) / 127.), sh = al > 127.5 ? .1 : al / 127.;
  vec3 N = normalize(vN), V = normalize(uEye - vP); float self = vG.a, metal = smoothstep(.42, .7, sh), rough = 1. - sh * .72, dv = dot(tx.rgb, vec3(.35, .45, .2)); bool gem = vK == 12. || vK == 22. || vK == 19.; if (gem) metal = 0.;
  vec3 base = tx.rgb * vT.rgb; if (vT.a > .5 && !gem) { /* a coloured piece is painted, not dyed: deep shade, its own colour, pale edges */ vec3 dk = vT.rgb * vT.rgb * .34, md = vT.rgb * .80, lt = mix(vT.rgb, vec3(1., .97, .9), vX.b > .5 ? .58 : .30); float t = clamp((dv - .34) / .38, 0., 1.), u = clamp((dv - .72) / .27, 0., 1.); base = mix(mix(dk, md, t), lt, u * u); } base *= base; if (vT.a > .5) { metal = max(metal, vX.b); rough = vX.b > .5 ? vX.a : rough; } const float ao = 1.;
  vec3 K = uKey.xyz - vP; float d = length(K); K /= max(d, 1e-3); /* lamps close by colour him, they never wash him out */ float lk = self > .5 ? .42 + metal * 1.1 : .14 + metal * .75; vec2 fl = onfloor(vP.xz + N.xz * .3); vec4 lm = lmap(fl); lm.rgb /= 1. + lk * max(lm.r, max(lm.g, lm.b)); vec3 lit = uAmb * (.75 + .35 * N.y + .5 * max(N.z, 0.)) * ao * 2.1; vec3 spec = vec3(0.); float vis = lm.a; if (self < .5) vis *= mix(.08, 1., keySh(vP + N * .1, .16));
  float gl = mix(28., 90., 1. - rough); vec3 F0 = mix(vec3(.04), base, metal);
  if (self > .5) { /* the golem is his own lamp: lit from the side of the viewer, burning between the pieces */
    vec3 A = normalize(vec3(-.45, .85, .55)); float nd = max(dot(N, A), 0.); lit += uSelf * (.56 * nd * nd + .16); vec3 H = normalize(A + V); spec += uSelf * pow(max(dot(N, H), 0.), gl) * (1.15 - rough) * .42; float in_ = max(dot(N, K), 0.) * exp(-d * 1.5) * 2.6; lit += vG.rgb * vG.rgb * in_ * (.3 + ao); float rim = pow(1. - max(dot(N, V), 0.), 3.); lit += vG.rgb * vG.rgb * rim * .35 * ao; vec3 B = normalize(vec3(.6, .35, -.7)); lit += uAmb * 9. * max(dot(N, B), 0.) * ao;
  } else {
    float nd = max(dot(N, K) * .86 + .14, 0.), at = keyAtt(d) * vis; lit += uKeyC * at * nd * (.3 + .7 * ao); vec3 H = normalize(K + V); spec += uKeyC * at * pow(max(dot(N, H), 0.), gl) * (1.2 - rough) * 1.6 * step(0., dot(N, K)); float rim = pow(1. - max(dot(N, V), 0.), 3.5); lit += (uKeyC * at * .22 + uAmb * 1.1) * rim * ao; }
  lit += lm.rgb * (.6 + .4 * N.y) * (.35 + .65 * ao); spec += lm.rgb * pow(max(N.y * .6 + dot(N, V) * .4, 0.), 6.) * (1.05 - rough) * .5;
  vec3 Rf = reflect(-V, N), en = uAmb * mix(.5, 3.4, smoothstep(-.1, .9, Rf.y)); vec3 far = lmap(onfloor(vP.xz + Rf.xz * 1.9)).rgb; en += far / (1. + lk * max(far.r, max(far.g, far.b))) * (1.25 - .5 * abs(Rf.y)); if (self < .5) en += uKeyC * keyAtt(d) * vis * pow(max(dot(Rf, K), 0.), mix(5., 26., 1. - rough)) * 1.7; float fre = .35 + .65 * pow(1. - max(dot(N, V), 0.), 4.); vec3 c = base * lit * (1. - metal * .12) + spec * mix(vec3(.16), F0 * 1.5, metal) + metal * en * base * (.22 + .5 * fre) * (1.25 - rough * .7);
  /* bright things stay a colour */ c /= 1. + max(0., max(c.r, max(c.g, c.b)) - .5) * .8;
  if (gem) { float f = pow(1. - max(dot(N, V), 0.), 2.); vec3 q = base * (lit * .7 + vG.rgb * (.35 + .5 * dv) * (.4 + .6 * self)) + vG.rgb * vG.rgb * f * .9 + spec * 1.4; c = q + base * pow(dv, 3.) * 1.6; }
  /* glowing cracks */ if (vX.g > .003 && em < .1 && !gem) { vec3 an = abs(N); vec2 uv = an.y > an.x && an.y > an.z ? vO.xz : an.x > an.z ? vO.zy : vO.xy; vec3 k = texture(uCr, uv * .5 + vT.r * .37).rgb; float cr = smoothstep(.45, .95, k.r) * vX.g * 1.35; c += vG.rgb * vG.rgb * cr * mix(1.05, 1.75, smoothstep(.55, 1., cr)) * (1. + .22 * sin(uT * 3. + k.b * 12.)); }
  if (em > .02) { vec3 e = tx.rgb * (self > .5 || vT.a > .5 ? vG.rgb : vec3(1.)); c = mix(c, e * e * (1.6 + .3 * sin(uT * 5. + vP.x * 3.)), smoothstep(.02, .5, em)); }
  /* a blow: creatures light up, on the knight only the edges burn, his armour stays readable */ c = mix(c, self > .5 ? mix(c * 1.12, vec3(1.25, .3, .07), min(.92, pow(1. - max(dot(N, V), 0.), 1.5) * 1.5)) : c * 1.6 + vec3(.62, .4, .24), vX.r); o = done(c, vP);
}`;
/** Everything around the golem seen from his light, rolled out on a cylinder. */
export const CYL_VS = HEAD + INST + `
layout(location=0) in vec3 aP; uniform float uE; uniform vec3 uL; out float vD;
void main(){ mat3 M; vec3 T; uvec4 q; inst(M, T, q); vec3 c = T - uL, p = M * (aP * uE) + c; float a0 = atan(c.x, -c.z), a = atan(p.x, -p.z); a = a0 + mod(a - a0 + 3.14159265, 6.2831853) - 3.14159265; float t = p.y / max(length(p.xz), .05), d = length(p); vD = d; if (float(q.w & 255u) > 120.) d = 99.; gl_Position = vec4(a / 3.84159265, t / (abs(t) + .35) / .9, d / 7. - 1., 1.); }`;
export const CYL_FS = HEAD + `in float vD; uniform float uNear; void main(){ if (vD < uNear) discard; }`;
/* ───────────── ground ───────────── */
export const GROUND_VS = HEAD + `layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uQ; out vec3 vP; void main(){ vec2 p = uQ.xy + aP * uQ.zw; vP = vec3(p.x, 0., p.y); gl_Position = uVP * vec4(vP, 1.); }`;
/* Four painted surfaces of a region in one array: 0 floor, 1 soil, 2 way, 3 rock; the fourth channel is shine, above a half glow. */
const GR = `
uniform highp sampler2DArray uGA; uniform highp sampler2DArray uGN; const float PZ = 8.;
/* rocks: every other tile is a mirror, so nothing repeats in sight */ vec2 mirr(vec2 u, out vec2 s){ vec2 f = floor(u), m = mod(f, 2.); s = 1. - 2. * m; return mix(u - f, 1. - (u - f), m); }
vec4 gA(vec2 u, float l, vec2 dx, vec2 dy){ return textureGrad(uGA, vec3(u, l), dx, dy); } vec3 gN(vec2 u, float l, vec2 dx, vec2 dy){ return textureGrad(uGN, vec3(u, l), dx, dy).rgb; }
`;
export const GROUND_FS = HEAD + LIT + GR + `
in vec3 vP; uniform sampler2D uCr, uRef, uHall; uniform vec4 uHR; uniform mat4 uVP2; uniform vec4 uPit[4]; uniform vec4 uPitC[4]; uniform float uWet; uniform vec3 uTint; uniform vec3 uDeep; out vec4 o;
void main(){
  vec2 p = vP.xz; float d = cave(p); vec3 V = normalize(uEye - vP); vec2 dx = dFdx(p) / PZ, dy = dFdy(p) / PZ;
  if (d < -.015) { /* over the edge: the cliff under the floor, and below it the deep */
    vec3 dir = -V; float sl = length(dir.xz) / -dir.y, dep = 0., e = d; vec2 w = p, hd = dir.xz / -dir.y; bool hit = false; for (int i = 0; i < 14; i++) { dep += max(.05, -e / sl * .85); w = p + hd * dep; e = cave(w); if (e > -.03) { hit = true; break; } if (dep > 12.) break; }
    float mist = 1. - exp(-dep * .22); vec3 mv = texture(uCr, w * .035 + vec2(uT * .006, -uT * .004)).rgb; vec3 deep = uFog * .35 + uDeep * uDeep * (.16 + .5 * smoothstep(.3, .75, mv.g * .6 + mv.b * .4)) * .55; vec3 c = deep;
    if (hit) { vec2 g = vec2(cave(w + vec2(.3, 0.)) - cave(w - vec2(.3, 0.)), cave(w + vec2(0., .3)) - cave(w - vec2(0., .3))); g = -g / max(length(g), .02); float u = abs(g.y) > abs(g.x) ? w.x : w.y; vec2 s, q = mirr(vec2(u, dep) / PZ + .13, s); vec3 A = textureLod(uGA, vec3(q, 3.), 1.).rgb, nn = textureLod(uGN, vec3(q, 3.), 1.).rgb; vec3 N = normalize(vec3(g.x, .12, g.y) + vec3(g.y, 0., -g.x) * (nn.x - .5) * 1.4 + vec3(0., -1., 0.) * (nn.y - .5) * 1.4); vec4 lm = lmap(w - g * .5); vec3 K = uKey.xyz - vec3(w.x, -dep, w.y); float kd = length(K); K /= kd; float rim = smoothstep(.34, .0, dep);
      vec3 lit = uAmb * (1.15 + .7 * N.y + .5 * max(N.z, 0.)) + (lm.rgb * .55 + uKeyC * keyAtt(kd) * lm.a * (.10 + .5 * max(dot(N, K), 0.))) * exp(-dep * .55) + uDeep * uDeep * .5 * smoothstep(0., 3.5, dep); A *= uTint; c = A * A * lit * 1.5 * (.45 + .75 * nn.z) * (1. + rim * .9); c = mix(c, deep, mist); }
    o = done(c, vP); return; }
  vec4 hm = texture(uHall, (p - uHR.xy) * uHR.zw); vec3 mac = texture(uCr, p * .021).rgb, mac2 = texture(uCr, p * .083 + .37).rgb; 
  /* the same stones laid twice, once turned around: patches of both meet along the joints, so no pattern shows */ vec2 uu = p / PZ; float pick = (mac.g * .55 + mac2.b * .45 - .5) * 5.; float h0; if (pick < 0.) h0 = gN(uu, 0., dx, dy).b; else h0 = gN(.5 - uu, 0., dx, dy).b; /* stones stand out of the plane */ vec2 pp = p + V.xz / max(V.y, .3) * (h0 - .6) * .07, u = pp / PZ, v = .5 - u;
  vec4 A; vec3 nn; float m0; /* both only where they meet */ if (pick < -.62) { A = gA(u, 0., dx, dy); nn = gN(u, 0., dx, dy); nn.xy -= .5; m0 = 0.; } else if (pick > .62) { A = gA(v, 0., dx, dy); nn = gN(v, 0., dx, dy); nn.xy = .5 - nn.xy; m0 = 1.; } else { A = gA(u, 0., dx, dy); nn = gN(u, 0., dx, dy); vec4 A2 = gA(v, 0., dx, dy); vec3 nm = gN(v, 0., dx, dy); nn.xy -= .5; nm.xy = .5 - nm.xy; m0 = smoothstep(-.06, .06, pick + (nm.z - nn.z) * .6); A = mix(A, A2, m0); nn = mix(nn, nm, m0); } float h = nn.z;
  if (hm.g > .1) { vec4 C = gA(u, 2., dx, dy); vec3 n2 = gN(u, 2., dx, dy); n2.xy -= .5; float m = smoothstep(-.10, .10, (hm.g * 2. - 1.) * .75 + (n2.z - h) * .5); A = mix(A, C, m); nn = mix(nn, n2, m); h = nn.z; }
  if (hm.r > .06) { vec2 ub = u + .27; vec4 B = gA(ub, 1., dx, dy); vec3 n1 = gN(ub, 1., dx, dy); n1.xy -= .5; float m = smoothstep(-.13, .13, (hm.r * 2. - 1.) * .8 + (n1.z - h) * .75 + .08); A = mix(A, B, m); nn = mix(nn, n1, m); h = nn.z; }
  float al = A.a * 255., em = max(0., (al - 128.) / 127.), sh = al > 127.5 ? 0. : al / 127.; vec3 alb = A.rgb * uTint; alb *= alb; alb *= .74 + .5 * mac2.g; alb = mix(alb, alb * vec3(1.12, 1.0, .84), (mac.r - .5) * 1.3); vec2 b = nn.xy * 2.;
  float wet = uWet * smoothstep(.45, .8, hm.a) * smoothstep(.64, .42, h) * (1. - hm.g); b *= 1. - wet * .92; vec3 N = normalize(vec3(b.x, 1.05, b.y)); alb *= 1. - wet * .45; float ao = (1. - hm.b * .74) * (.66 + .46 * h);
  vec3 K = uKey.xyz - vP; float kd = length(K); K /= kd; float dd = distance(p, uKey.xz); vec4 lm = lmap(p + N.xz * .7); float vis = lm.a * mix(.05, 1., keySh(vec3(p.x, .03, p.y), .05)) * lant(vec3(p.x, .03, p.y));
  /* small shadows between the stones, long where the light comes low */ vec2 kx = K.xz * .05 / max(K.y, .28); float hs = gN(m0 > .5 ? .5 - (pp + kx) / PZ : (pp + kx) / PZ, 0., dx, dy).b; float gr = 1. - clamp((hs - h) * 2.2 * (1. - K.y * .6), 0., .6) * (1. - wet) * (1. - max(hm.r, hm.g));
  float nd = max(dot(N, K), 0.) * .82 + .16 * max(K.y, 0.) + .06; vec3 key = uKeyC * keyAtt(dd) * vis * gr; vec3 lit = uAmb * ao * 1.15 + key * nd * ao * 1.08 + lm.rgb * ao * .92;
  vec3 H = normalize(K + V); float sp = pow(max(dot(N, H), 0.), mix(mix(20., 60., sh), 190., wet)) * mix(.04 + sh * 1.1, 1.6, wet); float fr = pow(1. - max(dot(N, V), 0.), 2.); float metal = smoothstep(.42, .7, sh); vec3 c = alb * lit * 1.02; c /= 1. + max(0., max(c.r, max(c.g, c.b)) - .42) * .75; c += key * sp * mix(vec3(1.), alb * 2.4, metal) + lm.rgb * (wet * fr * .7 + metal * alb * .5);
  /* puddles mirror flames and glowing things from the picture before */ if (wet > .05) { vec3 R = reflect(-V, normalize(vec3(b.x * .5, 1.4, b.y * .5))); vec3 q = vec3(0.); for (int i = 0; i < 3; i++) { vec3 w = vP + R * ((.5 + float(i) * .75) / max(R.y, .25)); vec4 s4 = uVP2 * vec4(w, 1.); vec2 uu = s4.xy / s4.w * .5 + .5; q += textureLod(uRef, uu, 0.).rgb * smoothstep(0., .06, min(min(uu.x, 1. - uu.x), min(uu.y, 1. - uu.y))) * (1. - float(i) * .25); } c += q * q * wet * (.35 + 1.3 * fr) * 1.5; }
  if (em > .02) c = mix(c, A.rgb * A.rgb * (1.25 + .35 * sin(uT * 1.7 + p.x * .8 + p.y * .6)), smoothstep(.02, .6, em));
  c *= mix(.5, 1., smoothstep(-.02, .4, d));
  for (int i = 0; i < 4; i++) { float r = uPit[i].z; if (r <= 0.) continue; vec2 e = p - uPit[i].xy; float a = atan(e.y, e.x), q = length(e) + (textureLod(uCr, vec2(a * .32, .2), 0.).g - .5) * .5 * r; if (q < r + .5) { float k = smoothstep(r + .5, r, q); c *= 1. - k * .55; if (q < r) { vec3 dir = normalize(vP - uEye); /* look down along the wall of the shaft */ vec2 w = e; float dep = 0.; for (int s = 0; s < 7; s++) { dep += .42; w = e + dir.xz / -dir.y * dep; if (length(w) > r) break; } float wall = step(r, length(w)); float g = exp(-dep * .55); vec3 sideC = textureLod(uGA, vec3(atan(w.y, w.x) * .5, dep * .2, 3.), 1.5).rgb; c = mix(vec3(.004), sideC * sideC * (key * .4 + lm.rgb * .8 + uPitC[i].rgb * .55) * g, wall) + uPitC[i].rgb * (1. - g) * .5 * smoothstep(r, r * .2, length(e)) * uPit[i].w; } } }
  o = done(c, vP);
}`;
export const WALL_VS = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aU; uniform mat4 uVP; uniform vec3 uG; uniform float uWH; uniform float uFr; out vec3 vP; out vec3 vN; out vec3 vU; out float vCut;
void main(){ vec3 p = aP; /* walls between the camera and the golem step aside */ vec2 e = p.xz - uG.xz; float k = smoothstep(6.2, 2.6, length(e * vec2(.62, .9) - vec2(0., 2.2))) * smoothstep(-.6, 1., e.y); k = max(k, smoothstep(uFr, uFr + .8, p.z)); vCut = k; p.y -= .84 * k * uWH; vP = p; vN = aN; vU = aU; gl_Position = uVP * vec4(p, 1.); }`;
export const WALL_FS = HEAD + LIT + GR + `
in vec3 vP; in vec3 vN; in vec3 vU; in float vCut; uniform sampler2D uCr; uniform float uWH; uniform vec3 uTint, uDeep; out vec4 o;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP); vec2 uw = vec2(vU.x, uWH + 1. - vU.y) / PZ, dx = dFdx(uw), dy = dFdy(uw), s, u = mirr(uw, s); vec3 T = normalize(vec3(N.z, 0., -N.x) + 1e-4), Bt = vec3(0., 1., 0.); vec3 A = gA(u, 3., dx, dy).rgb * uTint, nn = gN(u, 3., dx, dy); vec2 b = (nn.xy - .5) * 2. * s; N = normalize(N + T * b.x * .8 - Bt * b.y * .8); vec3 mac = texture(uCr, vU.xy * .05).rgb; vec3 alb = A * A * (.6 + .7 * mac.g);
  float h = vP.y / uWH + .84 * vCut, ao = (.3 + .7 * smoothstep(0., .6, vP.y)) * (.6 + .5 * nn.z), top = vU.z;
  vec2 q = vP.xz + normalize(vN.xz + 1e-4) * .75; vec4 lm = lmap(q + N.xz * .35); vec3 K = uKey.xyz - vP; float d = length(K); K /= d; vec3 sp3 = vP + normalize(vN + 1e-4) * .3; float vis = texture(uLM, lmuv(q)).a * mix(.05, 1., keySh(sp3, .1)) * lant(sp3), nd = max(dot(N, K), 0.) * .94 + .06; vec3 key = uKeyC * keyAtt(d * .92) * vis; vec3 lit = uAmb * ao * (1. + .6 * N.y) + key * nd * ao * 1.1 + lm.rgb * ao * (1.1 - .55 * h);
  vec3 c = alb * lit * 1.5; c *= mix(1., .36, smoothstep(.4, 1., h)); /* the rock above, dim under the open dark */ if (top > .01) { vec2 s2, u2 = mirr(vP.xz / PZ, s2); vec3 R = textureLod(uGA, vec3(u2, 3.), 1.).rgb * uTint, rn = textureLod(uGN, vec3(u2, 3.), 1.).rgb; vec3 cap = R * R * (uAmb * (.8 + 1.4 * rn.z) + texture(uLM, lmuv(vP.xz)).rgb * .05) + uFog * .3; /* its far edge melts into the deep behind it */ vec2 dw = vP.xz - V.xz / max(V.y, .1) * 12.; vec3 mv = texture(uCr, dw * .035 + vec2(uT * .006, -uT * .004)).rgb, deep = uFog * .35 + uDeep * uDeep * (.16 + .5 * smoothstep(.3, .75, mv.g * .6 + mv.b * .4)) * .55; c = mix(c, mix(cap, deep, smoothstep(.3, .95, top)), smoothstep(0., .3, top)); } o = done(c, vP);
}`;
/* ───────────── light picture ───────────── */
/** First layer: which places the golem's light can reach (walls in the way). */
export const REACH_VS = HEAD + `layout(location=0) in vec2 aP; out vec2 vU; void main(){ vU = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
export const REACH_FS = HEAD + `in vec2 vU; uniform vec4 uR; uniform vec2 uG; uniform sampler2D uCave; uniform vec4 uCR; out vec4 o;
float cave(vec2 p){ return texture(uCave, (p - uCR.xy) * uCR.zw).r; }
void main(){ vec2 p = uR.xy + vU * uR.zw, e = uG - p; float L = length(e), t = .15, v = 1.; vec2 d = e / max(L, 1e-3); float c0 = cave(p); if (c0 < .1) { p += normalize(vec2(cave(p + vec2(.2, 0.)) - cave(p - vec2(.2, 0.)), cave(p + vec2(0., .2)) - cave(p - vec2(0., .2))) + 1e-5) * (.35 - c0); e = uG - p; L = length(e); d = e / max(L, 1e-3); } for (int i = 0; i < 22; i++) { if (t > L - .3) break; float s = cave(p + d * t); v = min(v, .5 + s * 5. / (.35 + min(t, L - t) * .55)); if (v < .02) break; t += clamp(s * .85, .16, 2.4); } o = vec4(0., 0., 0., smoothstep(0., 1., clamp(v, 0., 1.))); }`;
export const LAMP_VS = HEAD + `layout(location=0) in vec2 aP; layout(location=1) in vec4 aL; layout(location=2) in vec4 aC; uniform vec4 uR; out vec2 vE; out vec2 vP; flat out vec4 vL; flat out vec4 vC; void main(){ vec2 q = aP * 2. - 1.; vE = q; vL = aL; vC = aC; vP = aL.xy + q * aL.z; gl_Position = vec4((vP - uR.xy) * uR.zw * 2. - 1., 0., 1.); }`;
export const DISCS = 28;
export const LAMP_FS = HEAD + `in vec2 vE; in vec2 vP; flat in vec4 vL; flat in vec4 vC; uniform sampler2D uCave; uniform vec4 uCR; uniform vec4 uDisc[${DISCS}]; uniform int uND; out vec4 o;
float cave(vec2 p){ return texture(uCave, (p - uCR.xy) * uCR.zw).r; }
void main(){ float r = dot(vE, vE); if (r > 1.) discard; float a = 1. - r; a = a * a * (1. + 1.4 / (1. + r * 14.)); float v = 1.; if (vC.a > .5) { vec2 e = vL.xy - vP; float L = length(e), t = .2; e /= max(L, 1e-3); for (int i = 0; i < 9; i++) { if (t > L - .35) break; float s = cave(vP + e * t); v = min(v, .55 + s * 4.); if (v < .03) break; t += clamp(s, .22, 2.); } v = clamp(v, 0., 1.); /* discs: x z radius height */ vec2 f = vP - vL.xy; float F = length(f); vec2 u = f / max(F, 1e-3); for (int i = 0; i < uND; i++) { vec4 D = uDisc[i]; vec2 q = D.xy - vL.xy; float a = dot(q, u); if (a < .25 || a > F) continue; float b = abs(q.x * u.y - q.y * u.x), w = .05 + (F - a) * .16, len = D.w < vL.w * .92 ? D.w / (vL.w - D.w) * a : 99.; v *= 1. - .85 * (1. - smoothstep(D.z * .75 - w * .5, D.z + w, b)) * smoothstep(len, len * .55, F - a) * smoothstep(0., D.z, F - a); } } o = vec4(vC.rgb * a * v, 0.); }`;
/* ───────────── marks on the ground ───────────── */
export const MARK_VS = HEAD + `layout(location=0) in vec2 aP; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec4 aC; uniform mat4 uVP; out vec2 vE; out vec2 vP; flat out vec4 vB; flat out vec4 vC; flat out vec2 vS;
void main(){ vec2 q = aP * 2. - 1.; float c = cos(aA.z), s = sin(aA.z); int k = int(aB.x + .5); vec2 z = vec2(aA.w, aB.y); vec2 l = k == 2 ? vec2((q.x * .5 + .5) * z.x, q.y * z.y) : q * z; vE = q; vS = z; vB = aB; vC = aC; vP = aA.xy + vec2(l.x * c - l.y * s, l.x * s + l.y * c); gl_Position = uVP * vec4(vP.x, .03, vP.y, 1.); }`;
export const MARK_FS = HEAD + `in vec2 vE; in vec2 vP; flat in vec4 vB; flat in vec4 vC; flat in vec2 vS; uniform float uT; uniform sampler2D uCr; uniform sampler2D uCave; uniform vec4 uCR; out vec4 o;
void main(){ int k = int(vB.x + .5); float u = vB.z, r = length(vE), a = 0., add = 1.; vec3 c = vC.rgb; float cave = texture(uCave, (vP - uCR.xy) * uCR.zw).r; if (cave < -.1) discard; vec3 n = texture(uCr, vP * .21 + vec2(0., -uT * .02)).rgb, n2 = texture(uCr, vP * .5 + vec2(uT * .13, uT * .05)).rgb;
  if (k == 0) { /* warning circle that fills up */ float e = fwidth(r) * 1.5; float ring = smoothstep(1., 1. - e, r) * smoothstep(.93 - e, .93, r); float fill = smoothstep(u, u - .04, r); a = ring * .95 + fill * .3 * (.7 + .3 * n.g) + smoothstep(.4, 1., r) * smoothstep(1., .98, r) * .14; }
  else if (k == 1) { /* cone */ float an = abs(atan(vE.y, vE.x)), w = vB.w; float e = fwidth(r) * 1.5; if (r > 1.) discard; float in_ = smoothstep(w, w - .03, an); a = in_ * (smoothstep(.94 - e, .94, r) * .9 + step(r, u) * .34 + .1 + smoothstep(w - .05, w - .02, an) * .7); }
  else if (k == 2) { /* lane */ float x = vE.x * .5 + .5, y = abs(vE.y); float ed = smoothstep(.82, .9, y); a = (ed * .85 + step(x, u) * .3 + .1) * smoothstep(0., .03, x) * smoothstep(1., .9, x); }
  else if (k == 3) { /* running ring */ float w = vB.w, q = abs(r - 1. + w * 1.4) / w; a = exp(-q * q * 2.) * 1.2 * (.7 + .6 * n.g); }
  else if (k == 4) { /* fire on the ground */ float q = r + (n2.g - .5) * .5; float f = smoothstep(1., .55, q), h = smoothstep(.25, .8, n.g * .6 + n2.r * .7 + (1. - q) * .35); a = f * (.35 + h); c = mix(vC.rgb, vec3(1., .85, .4), h * f); a *= smoothstep(0., .12, u); }
  else if (k == 5) { /* burnt or cracked spot, darkens */ float an = atan(vE.y, vE.x), q = r + (n.g - .5) * .4; float cr = smoothstep(.62, .95, n.r) * smoothstep(1., .2, r); a = smoothstep(1., .3, q) * .6 * u; o = vec4(vC.rgb * cr * vB.w * u, max(a, 0.)); return; }
  else if (k == 6) { /* soft disc: glow or shade */ a = (1. - r) * smoothstep(1., 0., r); if (vB.w > .5) { o = vec4(0., 0., 0., a * vC.a); return; } }
  else if (k == 7) { /* puddle */ float q = r + (n.g - .5) * .55; float f = smoothstep(1., .8, q); a = f * (.5 + .5 * n2.g) * smoothstep(0., .15, u); o = vec4(c * a * (.55 + .8 * smoothstep(.6, .9, n2.r)), a * .55) * vC.a; return; }
  else if (k == 8) { /* aim: landing place */ float e = fwidth(r) * 1.5, an = atan(vE.y, vE.x) + uT * 1.4; float dash = smoothstep(.1, .2, abs(fract(an * 8. / 6.2832) - .5)); a = smoothstep(1., 1. - e, r) * smoothstep(.9 - e, .9, r) * dash + smoothstep(1., .2, r) * .16; }
  else if (k == 9) { /* aim: way */ float x = vE.x * .5 + .5, y = abs(vE.y); a = smoothstep(1., .5, y) * (.16 + .5 * smoothstep(.35, .5, fract(x * vS.x * .8 - uT * 2.2)) * smoothstep(.65, .5, fract(x * vS.x * .8 - uT * 2.2)) * 4.) * smoothstep(0., .15, x) * .8; }
  if (a < .004) discard; a *= vC.a; o = vec4(c * a, min(.5 * a, 1.)); }`;
/* ───────────── sprites ───────────── */
export const SPRITE_VS = HEAD + `layout(location=0) in vec2 aP; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec4 aC; uniform mat4 uVP; uniform vec3 uRt; uniform vec3 uUp; uniform vec4 uMe; out vec2 vE; flat out vec4 vC; flat out vec2 vK;
void main(){ vec2 q = aP * 2. - 1.; vE = q; vC = aC; /* nothing may hide the golem himself */ vC.a *= mix(1., mix(.3, 1., smoothstep(.35, 1.5, distance(aA.xz, uMe.xz))), uMe.w); vK = aB.xw; vec3 p = aA.xyz; float s = aA.w; int k = int(aB.x + .5); if (k == 1) { /* streak along its way */ vec3 d = vec3(aB.y, aB.w, aB.z); float l = length(d); d /= max(l, 1e-4); vec3 F = cross(uRt, uUp), w = normalize(cross(d, F) + 1e-5); p += d * q.x * (s + l * .035) + w * q.y * s * .34; } else { float c = cos(aB.y), n = sin(aB.y); vec2 r = vec2(q.x * c - q.y * n, q.x * n + q.y * c) * s; p += uRt * r.x + uUp * r.y; } gl_Position = uVP * vec4(p, 1.); }`;
export const SPRITE_FS = HEAD + `in vec2 vE; flat in vec4 vC; flat in vec2 vK; uniform sampler2D uCr; uniform float uT; out vec4 o;
void main(){ int k = int(vK.x + .5); float r = length(vE), a; vec3 c = vC.rgb; if (r > 1. && k != 1) discard;
  if (k == 0) { a = exp(-r * r * 4.5) - .011; a = max(a, 0.) * vC.a; o = vec4(c * a, min(.45 * a, 1.)); }
  else if (k == 1) { a = smoothstep(1., .1, abs(vE.y)) * smoothstep(-1., .7, vE.x) * smoothstep(1., .8, vE.x); o = vec4(c * a * vC.a, 0.); }
  else if (k == 2) { /* smoke, dust */ float n = texture(uCr, vE * .22 + vK.y).g; a = smoothstep(1., .15, r + (n - .5) * .9) * vC.a; o = vec4(c * a, a); }
  else if (k == 3) { float w = .16; float q = (r - .82) / w; a = exp(-q * q * 3.) * vC.a; o = vec4(c * a, 0.); }
  else if (k == 4) { /* star of a hit */ float an = atan(vE.y, vE.x); float s = pow(abs(cos(an * 2.)), 18.) * .9 + pow(abs(cos(an * 2. + .785)), 30.) * .4; a = (exp(-r * r * 9.) + s * smoothstep(1., 0., r) * .9) * vC.a; o = vec4(c * a, min(.45 * a, 1.)); }
  else { /* flame */ float n = texture(uCr, vec2(vE.x * .2 + vK.y, vE.y * .22 - uT * .9)).g; float w = mix(.75, .12, smoothstep(-1., 1., vE.y)); a = smoothstep(w, 0., abs(vE.x + (n - .5) * .5 * (vE.y + 1.))) * smoothstep(1., .2, vE.y + (n - .5) * .9) * smoothstep(-1., -.6, vE.y); vec3 q = mix(c, vec3(1., .9, .55), a * a * .8); a *= vC.a; o = vec4(q * a, min(.75 * a, 1.)); } }`;
/* ───────────── numbers ───────────── */
export const GLYPH_VS = HEAD + `layout(location=0) in vec2 aP; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec4 aC; uniform mat4 uVP; uniform vec2 uPx; out vec2 vU; flat out vec4 vC; void main(){ vec4 c = uVP * vec4(aA.xyz, 1.); vec2 q = vec2(aP.x, 1. - aP.y); vU = vec2(aB.x + q.x * aB.y, q.y); vC = aC; c.xy += (vec2(aB.z, 0.) + (aP - vec2(0., .5)) * vec2(aB.w, aA.w)) * uPx * c.w; gl_Position = c; }`;
export const GLYPH_FS = HEAD + `in vec2 vU; flat in vec4 vC; uniform sampler2D uTx; out vec4 o; void main(){ vec4 t = texture(uTx, vU); float a = t.a * vC.a; if (a < .01) discard; o = vec4(vC.rgb * t.r * a, a); }`;
/* ───────────── air ───────────── */
/** Light that hangs in the mist: marched along the view, with the shadows of everybody who stands in it. */
export const AIR_FS = HEAD + LIT + `
in vec2 vU; uniform sampler2D uS; uniform sampler3D uNz; uniform vec3 uR0, uRx, uRy; uniform float uTop; uniform vec4 uMist; uniform vec3 uWind; uniform vec4 uPuff[6]; uniform vec4 uBeam[6]; uniform vec4 uBeamD; uniform vec3 uBeamC; uniform int uNB; uniform vec4 uMe; out vec4 o;
void main(){
  float dist = uDz.x + texture(uS, vU).a * uDz.y; vec3 dir = normalize(uR0 + vU.x * uRx + vU.y * uRy); float dy = min(dir.y, -.03), ta = max((uTop - uEye.y) / dy, 1.), tb = min(dist, -uEye.y / dy); ta = max(ta, tb - 10.);
  if (tb - ta < .03) { o = vec4(0., 0., 0., 1.); return; }
  ivec2 b = ivec2(gl_FragCoord.xy) & 3; int bx = b.x ^ b.y; float j = (float(((bx & 1) << 3) | ((b.y & 1) << 2) | (bx & 2) | ((b.y & 2) >> 1)) + .5) / 16.; const int N = 8; float st = (tb - ta) / float(N), T = 1.; vec3 L = vec3(0.);
  for (int i = 0; i < N; i++) {
    vec3 p = uEye + dir * (ta + (float(i) + j) * st); float n = texture(uNz, p * vec3(.085, .15, .085) + uWind).r, n2 = texture(uNz, p.zyx * vec3(.027, .06, .027) - uWind * .37).r, dg = distance(p.xz, uKey.xz);
    float w = smoothstep(.36, .74, n * .6 + n2 * .5), den = uMist.x * exp(-p.y * uMist.y) * (.1 + 1.7 * w * w) + uMist.z;
    for (int k = 0; k < 6; k++) { float s = uPuff[k].w; if (s <= 0.) continue; float q = distance(p.xz, uPuff[k].xy) - uPuff[k].z; den *= 1. - s * .92 * smoothstep(.5, -.6, q); den += s * uMist.x * .9 * exp(-q * q * 2.6 - p.y * .8); }
    den *= mix(1., .1 + .9 * smoothstep(uMe.z, uMe.z + 2., dg), uMe.w);
    vec3 q = p - uKey.xyz; float d = length(q), at = keyAtt(d), cv = cave(p.xz); vec4 lm = lmap(p.xz); float sh = lm.a; if (sh > .02 && d < 12.) { sh *= cylB(cylUV(q), (d - .08) / 14.); vec3 g = p - uHrt; float gd = length(g); if (gd < 8.) sh *= mix(1., cylG(cylUV(g), (gd - .05) / 14.), .6); }
    vec3 s = uKeyC * at * sh * .6 + lm.rgb * exp(-abs(p.y - .9) * .75) * .5 + uFog * uMist.w;
    for (int k = 0; k < uNB; k++) { vec2 a = p.xz - uBeam[k].xy - uBeamD.xy * p.y; float r = length(a) / uBeam[k].z; if (r > 1.) continue; float f = smoothstep(1., .35, r); if (uBeamD.z > 0.) f *= .3 + .7 * smoothstep(.16, .3, abs(fract(a.x * uBeamD.z) - .5)) * smoothstep(.16, .3, abs(fract(a.y * uBeamD.z * .6) - .5)); s += uBeamC * f * uBeam[k].w * 1.35; den += f * uBeam[k].w * .085 * (.4 + 1.2 * n); }
    den *= smoothstep(-.5, .35, cv) * smoothstep(uTop, uTop * .6, p.y); L += T * s * den * st; T *= exp(-den * st * .55); }
  o = vec4(L, T); }`;
/** Four taps that take the dither pattern away. */
export const SOFT_FS = HEAD + `in vec2 vU; uniform sampler2D uS; uniform vec2 uP; out vec4 o; void main(){ o = (texture(uS, vU + uP * vec2(-1.5, -1.5)) + texture(uS, vU + uP * vec2(.5, -1.5)) + texture(uS, vU + uP * vec2(-1.5, .5)) + texture(uS, vU + uP * vec2(.5, .5))) * .25; }`;
/* ───────────── finish ───────────── */
export const FULL_VS = HEAD + `layout(location=0) in vec2 aP; out vec2 vU; void main(){ vU = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
export const DOWN_FS = HEAD + `in vec2 vU; uniform sampler2D uS; uniform vec2 uP; uniform float uTh; out vec4 o; vec3 s(vec2 d){ vec3 c = texture(uS, vU + d * uP).rgb; if (uTh > 0.) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(uTh, 1., m); c *= c; } return c; } void main(){ o = vec4((s(vec2(0.)) * 4. + s(vec2(1., 1.)) + s(vec2(-1., 1.)) + s(vec2(1., -1.)) + s(vec2(-1., -1.))) / 8., 1.); }`;
export const UP_FS = HEAD + `in vec2 vU; uniform sampler2D uS; uniform vec2 uP; uniform float uK; out vec4 o; void main(){ vec3 c = texture(uS, vU + vec2(-1., 0.) * uP * 2.).rgb + texture(uS, vU + vec2(1., 0.) * uP * 2.).rgb + texture(uS, vU + vec2(0., 1.) * uP * 2.).rgb + texture(uS, vU + vec2(0., -1.) * uP * 2.).rgb + 2. * (texture(uS, vU + uP).rgb + texture(uS, vU - uP).rgb + texture(uS, vU + vec2(uP.x, -uP.y)).rgb + texture(uS, vU + vec2(-uP.x, uP.y)).rgb); o = vec4(c / 12. * uK, 1.); }`;
export const LAST_FS = HEAD + `in vec2 vU; uniform sampler2D uS, uB, uV; uniform vec4 uF; uniform vec4 uG; uniform float uT; uniform float uD; uniform vec3 uLo, uHi; out vec4 o; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec2 e = vU - .5; vec3 c; if (uG.x > .001) { vec2 q = e * uG.x * .02; c = vec3(texture(uS, vU + q).r, texture(uS, vU).g, texture(uS, vU - q).b); } else c = texture(uS, vU).rgb; vec4 v4 = texture(uV, vU); c = sqrt(1. - pow(1. - min(c * c, .996), vec3(v4.a)) * exp(-1.35 * v4.rgb)); vec3 b = texture(uB, vU).rgb; c += b * uG.y; float v = dot(e * vec2(1.05, 1.25), e * vec2(1.05, 1.25)); c *= 1. - smoothstep(.12, .62, v) * uG.z; float l = dot(c, vec3(.3, .55, .15)); c = mix(vec3(l), c, uG.w); c *= mix(uLo, uHi, smoothstep(.04, .62, l)); c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .45); c = mix(c, uF.rgb, uF.a * smoothstep(.02, .5, v)); c *= uD; c += (h(gl_FragCoord.xy + fract(uT) * 61.) - .5) / 160.; o = vec4(c, 1.); }`;
