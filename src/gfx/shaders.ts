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
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM;
uniform mat4 uVP; uniform float uE;
out vec3 vP; out vec3 vN; out vec3 vO; out vec3 vON; out vec4 vC; out vec4 vM; flat out vec4 vT; flat out vec4 vG; flat out vec4 vX; flat out float vS; flat out float vF;
void main(){ mat3 M; vec3 T; uvec4 q; inst(M, T, q); vec3 o = aP * uE; vec3 p = M * o + T; vP = p; vN = M * aN; vS = length(M[0]); vO = o * vS; vON = aN; vC = aC; vM = aM; vT = rgba(q.x); vG = rgba(q.y); vX = rgba(q.z); vF = float(q.w & 255u) / 255.; gl_Position = uVP * vec4(p, 1.); }`;
export const PART_FS = HEAD + LIT + `
in vec3 vP; in vec3 vN; in vec3 vO; in vec3 vON; in vec4 vC; in vec4 vM; flat in vec4 vT; flat in vec4 vG; flat in vec4 vX; flat in float vS; flat in float vF;
uniform sampler2DArray uDet; uniform sampler2D uCr; uniform float uHub;
out vec4 o;
void main(){
  if (vF > .004) { /* ghosts: a net of holes */ ivec2 b = ivec2(gl_FragCoord.xy) & 3; int k = b.x ^ b.y; float t = (float(((k & 1) << 3) | ((b.y & 1) << 2) | (k & 2) | ((b.y & 2) >> 1)) + .5) / 16.; if (t < vF) discard; }
  vec3 N = normalize(vN), V = normalize(uEye - vP); int L = int(vM.a * 255.) >> 4; vec3 an = abs(vON); vec2 uv = an.y > an.x && an.y > an.z ? vO.xz : an.x > an.z ? vO.zy : vO.xy; uv *= .9;
  float rough = vM.r, metal = vM.g, em = vM.b; float dv = .5; float self = vG.a;
  if (L > 0) { vec3 t = texture(uDet, vec3(uv, float(L))).rgb; dv = t.r; vec2 b = (t.gb - .5) * (L == 1 || L == 7 ? 1.5 : 1.); vec3 up = abs(N.y) > .9 ? vec3(1,0,0) : vec3(0,1,0), tx = normalize(cross(up, N)), ty = cross(N, tx); N = normalize(N + (tx * b.x + ty * b.y)); }
  vec3 base = vC.rgb * vT.rgb; base *= base; if (vT.a > .5) { metal = max(metal, vX.b); rough = vX.b > .5 ? vX.a : rough; } base *= .5 + dv * 1.05; float ao = vC.a; bool gem = L == 8;
  vec3 K = uKey.xyz - vP; float d = length(K); K /= max(d, 1e-3); /* lamps close by colour him, they never wash him out */ float lk = self > .5 ? .42 + metal * 1.1 : .14 + metal * .75; vec4 lm = lmap(vP.xz + N.xz * .45); lm.rgb /= 1. + lk * max(lm.r, max(lm.g, lm.b)); vec3 lit = uAmb * (.75 + .35 * N.y + .5 * max(N.z, 0.)) * ao * 2.1; vec3 spec = vec3(0.); float vis = lm.a; if (self < .5) vis *= mix(.08, 1., keySh(vP + N * .1, .16));
  float gl = mix(28., 90., 1. - rough); vec3 F0 = mix(vec3(.04), base, metal);
  if (self > .5) { /* the golem is his own lamp: lit from the side of the viewer, burning between the pieces */
    vec3 A = normalize(vec3(-.45, .85, .55)); float nd = max(dot(N, A), 0.); lit += uSelf * (.92 * nd * nd + .1) * (.25 + .75 * ao); vec3 H = normalize(A + V); spec += uSelf * pow(max(dot(N, H), 0.), gl) * (1.15 - rough) * .9; float in_ = max(dot(N, K), 0.) * exp(-d * 1.5) * 2.6; lit += vG.rgb * vG.rgb * in_ * (.3 + ao); float rim = pow(1. - max(dot(N, V), 0.), 3.); lit += vG.rgb * vG.rgb * rim * .35 * ao; vec3 B = normalize(vec3(.6, .35, -.7)); lit += uAmb * 9. * max(dot(N, B), 0.) * ao;
  } else {
    float nd = max(dot(N, K) * .86 + .14, 0.), at = keyAtt(d) * vis; lit += uKeyC * at * nd * (.3 + .7 * ao); vec3 H = normalize(K + V); spec += uKeyC * at * pow(max(dot(N, H), 0.), gl) * (1.2 - rough) * 1.6 * step(0., dot(N, K)); float rim = pow(1. - max(dot(N, V), 0.), 3.5); lit += (uKeyC * at * .22 + uAmb * 1.1) * rim * ao; }
  lit += lm.rgb * (.6 + .4 * N.y) * (.35 + .65 * ao); spec += lm.rgb * pow(max(N.y * .6 + dot(N, V) * .4, 0.), 6.) * (1.05 - rough) * .5;
  vec3 Rf = reflect(-V, N), en = uAmb * mix(.5, 3.4, smoothstep(-.1, .9, Rf.y)); vec3 far = lmap(vP.xz + Rf.xz * 1.9).rgb; en += far / (1. + lk * max(far.r, max(far.g, far.b))) * (1.25 - .5 * abs(Rf.y)); if (self < .5) en += uKeyC * keyAtt(d) * vis * pow(max(dot(Rf, K), 0.), mix(5., 26., 1. - rough)) * 1.7; float fre = .35 + .65 * pow(1. - max(dot(N, V), 0.), 4.); vec3 c = base * lit * (1. - metal * .72) + spec * mix(vec3(.25), F0 * 2.4, metal) + metal * en * mix(base, vec3(dot(base, vec3(.4))), .25) * (.55 + .75 * fre) * (1.25 - rough * .7) * (.35 + .65 * ao) + base * metal * lit * .22;
  if (gem) { float f = pow(1. - max(dot(N, V), 0.), 2.); vec3 q = base * (lit * .7 + vG.rgb * (.35 + .5 * dv) * (.4 + .6 * self)) + vG.rgb * vG.rgb * f * .9 + spec * 1.4; c = q + base * pow(dv, 3.) * 1.6; }
  /* glowing cracks */ if (vX.g > .003 && em < .1 && !gem) { vec3 k = texture(uCr, uv * .55 + vT.r * .37).rgb; float cr = smoothstep(.45, .95, k.r) * vX.g * 1.35; c += vG.rgb * vG.rgb * cr * mix(1.05, 1.75, smoothstep(.55, 1., cr)) * (1. + .22 * sin(uT * 3. + k.b * 12.)); }
  if (em > .02) { vec3 e = vC.rgb * (self > .5 || vT.a > .5 ? vG.rgb : vec3(1.)); c = mix(c, e * e * (1.6 + .3 * sin(uT * 5. + vP.x * 3.)), smoothstep(.02, .5, em)); }
  c = mix(c, c * 1.6 + vec3(.62, .4, .24), vX.r); o = done(c, vP);
}`;
/** Everything around the golem seen from his light, rolled out on a cylinder. */
export const CYL_VS = HEAD + INST + `
layout(location=0) in vec3 aP; uniform float uE; uniform vec3 uL; out float vD;
void main(){ mat3 M; vec3 T; uvec4 q; inst(M, T, q); vec3 c = T - uL, p = M * (aP * uE) + c; float a0 = atan(c.x, -c.z), a = atan(p.x, -p.z); a = a0 + mod(a - a0 + 3.14159265, 6.2831853) - 3.14159265; float t = p.y / max(length(p.xz), .05), d = length(p); vD = d; if (float(q.w & 255u) > 120.) d = 99.; gl_Position = vec4(a / 3.84159265, t / (abs(t) + .35) / .9, d / 7. - 1., 1.); }`;
export const CYL_FS = HEAD + `in float vD; uniform float uNear; void main(){ if (vD < uNear) discard; }`;
/* ───────────── ground ───────────── */
export const GROUND_VS = HEAD + `layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uQ; out vec3 vP; void main(){ vec2 p = uQ.xy + aP * uQ.zw; vP = vec3(p.x, 0., p.y); gl_Position = uVP * vec4(vP, 1.); }`;
export const GROUND_FS = HEAD + LIT + `
in vec3 vP; uniform sampler2D uA, uAn, uBt, uBn, uCr, uRef; uniform mat4 uVP2; uniform vec4 uPit[4]; uniform vec4 uPitC[4]; uniform float uWet; uniform vec3 uTint; out vec4 o;
void main(){
  vec2 p = vP.xz; float d = cave(p); if (d < -.75) { vec3 R = textureLod(uBt, p / 5.2, 1.).rgb; o = done((R * R * uAmb * 1.6 + uFog * .3) * .3 * smoothstep(-6., -.9, d), vP); return; }
  vec3 V = normalize(uEye - vP); vec3 mac = texture(uCr, p * .021).rgb, mac2 = texture(uCr, p * .083 + .37).rgb;
  vec2 ua = p / 6.2, ub = p / 3.4; float m = smoothstep(.40, .56, mac.b * .55 + mac2.g * .5 + (1. - smoothstep(.2, 1.5, d)) * .24); /* stones stand out of the plane */ float h0 = mix(texture(uAn, ua).b, texture(uBn, ub).b, m); vec2 px = V.xz / max(V.y, .3) * (h0 - .55) * .085; vec2 pp = p + px; ua = pp / 6.2; ub = pp / 3.4;
  vec3 A = texture(uA, ua).rgb, An = texture(uAn, ua).rgb, B = texture(uBt, ub).rgb, Bn = texture(uBn, ub).rgb; m = smoothstep(.40, .56, mac.b * .55 + mac2.g * .5 + (Bn.b - An.b) * .35 + (1. - smoothstep(.2, 1.5, d)) * .24); vec3 alb = mix(A, B, m), nn = mix(An, Bn, m); alb *= uTint; alb *= alb; alb *= .72 + .6 * mac2.g;
  vec2 b = (nn.xy - .5) * 2.; float hgt = nn.z; float wet = uWet * smoothstep(.50, .60, mac2.b * .5 + mac.g * .5) * smoothstep(.62, .40, hgt + (1. - m) * .06); b *= 1. - wet * .92; vec3 N = normalize(vec3(b.x, 1.05, b.y)); alb *= 1. - wet * .5;
  float edge = smoothstep(-.1, 1.9, d), ao = (.26 + .74 * edge) * (.38 + .82 * hgt);
  vec3 K = uKey.xyz - vP; float kd = length(K); K /= kd; float dd = distance(p, uKey.xz); vec4 lm = lmap(p + N.xz * .7); float vis = lm.a * mix(.05, 1., keySh(vec3(p.x, .03, p.y), .05)) * lant(vec3(p.x, .03, p.y));
  /* small shadows between the stones, long where the light comes low */ vec2 kx = K.xz * .055 / max(K.y, .28); float hs = mix(texture(uAn, ua + kx / 6.2).b, texture(uBn, ub + kx / 3.4).b, m); float gr = 1. - clamp((hs - hgt) * 2.6 * (1. - K.y * .6), 0., .8) * (1. - wet);
  float nd = max(dot(N, K), 0.) * .86 + .14 * max(K.y, 0.) + .06; vec3 key = uKeyC * keyAtt(dd) * vis * gr; vec3 lit = uAmb * ao * 1.05 + key * nd * ao * 1.12 + lm.rgb * ao * (.5 + .5 * smoothstep(.2, .7, hgt));
  vec3 H = normalize(K + V); float sp = pow(max(dot(N, H), 0.), mix(22., 190., wet)) * mix(.07, 1.6, wet); float fr = pow(1. - max(dot(N, V), 0.), 2.); vec3 c = alb * lit * 1.4 + key * sp + lm.rgb * wet * fr * .7;
  /* puddles mirror flames and glowing things from the picture before */ if (wet > .05) { vec3 R = reflect(-V, normalize(vec3(b.x * .5, 1.4, b.y * .5))); vec3 q = vec3(0.); for (int i = 0; i < 3; i++) { vec3 w = vP + R * ((.5 + float(i) * .75) / max(R.y, .25)); vec4 s = uVP2 * vec4(w, 1.); vec2 u = s.xy / s.w * .5 + .5; q += textureLod(uRef, u, 0.).rgb * smoothstep(0., .06, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y))) * (1. - float(i) * .25); } c += q * q * wet * (.35 + 1.3 * fr) * 1.5; }
  c *= mix(.32, 1., smoothstep(-.35, .55, d));
  for (int i = 0; i < 4; i++) { float r = uPit[i].z; if (r <= 0.) continue; vec2 e = p - uPit[i].xy; float a = atan(e.y, e.x), q = length(e) + (textureLod(uCr, vec2(a * .32, .2), 0.).g - .5) * .5 * r; if (q < r + .5) { float k = smoothstep(r + .5, r, q); c *= 1. - k * .55; if (q < r) { vec3 dir = normalize(vP - uEye); /* look down along the wall of the shaft */ float t = 0.; vec2 w = e; float dep = 0.; for (int s = 0; s < 7; s++) { dep += .42; w = e + dir.xz / -dir.y * dep; if (length(w) > r) break; } float wall = step(r, length(w)); float g = exp(-dep * .55); vec3 sideC = textureLod(uBt, vec2(atan(w.y, w.x) * 1.2, dep * .5), 1.5).rgb; c = mix(vec3(.004), sideC * sideC * (key * .4 + lm.rgb * .8 + uPitC[i].rgb * .55) * g, wall) + uPitC[i].rgb * (1. - g) * .5 * smoothstep(r, r * .2, length(e)) * uPit[i].w; } } }
  c = mix(uFog * .6, c, smoothstep(-.75, -.2, d)); o = done(c, vP);
}`;
/* ───────────── walls ───────────── */
export const WALL_VS = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aU; uniform mat4 uVP; uniform vec3 uG; uniform float uWH; uniform float uFr; out vec3 vP; out vec3 vN; out vec3 vU; out float vCut;
void main(){ vec3 p = aP; /* walls between the camera and the golem step aside */ vec2 e = p.xz - uG.xz; float k = smoothstep(6.2, 2.6, length(e * vec2(.62, .9) - vec2(0., 2.2))) * smoothstep(-.6, 1., e.y); k = max(k, smoothstep(uFr, uFr + .8, p.z)); vCut = k; p.y *= mix(1., .16, k); vP = p; vN = aN; vU = aU; gl_Position = uVP * vec4(p, 1.); }`;
export const WALL_FS = HEAD + LIT + `
in vec3 vP; in vec3 vN; in vec3 vU; in float vCut; uniform sampler2D uA, uAn, uCr; uniform float uWH; uniform vec3 uTint; out vec4 o;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP); vec2 uv = vU.xy / 3.6; vec3 T = normalize(vec3(N.z, 0., -N.x) + 1e-4), Bt = vec3(0., 1., 0.); float h0 = texture(uAn, uv).b; uv += vec2(dot(V, T), V.y) / max(dot(V, N), .35) * (h0 - .55) * .022; vec3 A = texture(uA, uv).rgb * uTint, nn = texture(uAn, uv).rgb; vec2 b = (nn.xy - .5) * 2.; N = normalize(N + T * b.x * .9 - Bt * b.y * .9); vec3 mac = texture(uCr, vU.xy * .05).rgb; vec3 alb = A * A * (.6 + .8 * mac.g);
  float h = vP.y / max(uWH * mix(1., .16, vCut), .1), ao = (.35 + .65 * smoothstep(0., .5, vP.y)) * (.5 + .7 * nn.z), top = vU.z;
  vec2 q = vP.xz + normalize(vN.xz + 1e-4) * .55; vec4 lm = lmap(q + N.xz * .35); vec3 K = uKey.xyz - vP; float d = length(K); K /= d; vec3 sp3 = vP + normalize(vN + 1e-4) * .16; float vis = texture(uLM, lmuv(q)).a * mix(.05, 1., keySh(sp3, .1)) * lant(sp3), nd = max(dot(N, K), 0.) * .94 + .06; vec2 kx = vec2(dot(K, T), K.y) * .02 / max(dot(K, normalize(vN + 1e-4)), .25); float gr = 1. - clamp((texture(uAn, uv + kx).b - nn.z) * 2.2, 0., .75); vec3 key = uKeyC * keyAtt(d * .92) * vis * gr; vec3 lit = uAmb * ao * (1. + .6 * N.y) + key * nd * ao * 1.1 + lm.rgb * ao * (1.1 - .55 * h);
  vec3 H = normalize(K + V); vec3 c = alb * lit * 1.6 + key * pow(max(dot(N, H), 0.), 26.) * .1; c *= mix(1., .36, smoothstep(.4, 1., h)); /* the rock above, dim under the open dark */ if (top > .01) { vec3 R = textureLod(uA, vP.xz / 3.6, 1.).rgb * uTint, rn = textureLod(uAn, vP.xz / 3.6, 1.).rgb; vec3 cap = R * R * (uAmb * (1.1 + 1.6 * rn.z) + texture(uLM, lmuv(vP.xz)).rgb * .05) + uFog * .3; c = mix(c, cap * mix(1., .3, smoothstep(.4, 1., top)), smoothstep(0., .3, top)); } o = done(c, vP);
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
  ivec2 b = ivec2(gl_FragCoord.xy) & 3; int bx = b.x ^ b.y; float j = (float(((bx & 1) << 3) | ((b.y & 1) << 2) | (bx & 2) | ((b.y & 2) >> 1)) + .5) / 16.; const int N = 11; float st = (tb - ta) / float(N), T = 1.; vec3 L = vec3(0.);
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
