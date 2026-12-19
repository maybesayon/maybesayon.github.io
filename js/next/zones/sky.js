// The road above the clouds, between home and Texas. The light turns white by itself at both ends (t -350..-340 and -262..-252); this is what lies between.
import * as THREE from 'three';
import { L, rng } from '../kit.js';
import { at, fwd, right, height, half, lerp, sm, clamp } from '../route.js';
import { shader, KEEP, SKY, LIGHT } from '../engine.js';
export const TEXT = 'शुभ यात्रा Have a good journey';
export const SOFT = { ...KEEP, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false, side: THREE.DoubleSide }; // a cloud also covers the ink lines of what is behind it
export const SEE = [-400, -256.4], ramp = (a, b, x) => sm(clamp((x - a) / (b - a), 0, 1));
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Smooth noise, 0 to 1. */
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = sm(x - i), g = sm(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
/** A strip along the road between two lines; a(t) and b(t) give [metres right, metres above the road]. */
export const band = (k, t0, t1, a, b, l, o = {}) => { const n = Math.max(1, Math.round((t1 - t0) / (o.step || 2))), z = o.s || 3; for (let i = 0; i < n; i++) { const p = lerp(t0, t1, i / n), q = lerp(t0, t1, (i + 1) / n), A = a(p), B = a(q), C = b(q), D = b(p); k.quad(at(p, ...A), at(q, ...B), at(q, ...C), at(p, ...D), l, [p / z, 0, q / z, o.v || Math.hypot(A[0] - D[0], A[1] - D[1]) / z]); } };

// ---------- painted clouds ----------
const RECT = [[0, 0, 512, 256], [512, 0, 512, 256], [1024, 0, 512, 256], [1536, 0, 512, 256], [0, 256, 1024, 256], [1024, 256, 1024, 256], [0, 512, 680, 512], [680, 512, 680, 512], [1360, 512, 688, 256], [1360, 768, 688, 256]]; // four puffs, two long banks, two towers, two wisps
function blur(A, w, h, r) {
  const B = new Float32Array(A.length), o = new Float32Array(A.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; const q = y * w; for (let x = -r; x <= r; x++) s += A[q + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { B[q + x] = s / n; s += A[q + Math.min(w - 1, x + r + 1)] - A[q + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += B[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } } return o;
}
/** Lumps on lumps, lit from above, then pushed about like wet paint, with feet that fade. Red = light, blue = bright rim, alpha = cover. */
function paint(small) {
  const q = small ? .5 : 1, W = 2048 * q, H = 1024 * q, D = new Uint8Array(W * H * 4), R = rng(23), LX = .38, LY = .86, LZ = .34, KIDS = [13, 8, 5];
  const cloud = (rect, lobes) => {
    const [X, Y, w, h] = rect.map(v => v * q | 0), n = w * h, zb = new Float32Array(n).fill(-1e6), T = new Float32Array(n), M = new Float32Array(n);
    const ball = (x, y, z, r, up) => {
      const lv = up.length, A = [...up, [x, y, z, r]], g = A.map((_, i) => !lv ? 1 : i === 0 ? .56 : .44 / lv), x0 = Math.max(0, Math.ceil(x - r)), x1 = Math.min(w - 1, Math.floor(x + r)), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(h - 1, Math.floor(y + r));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const a = i - x, b = j - y, s = r * r - a * a - b * b; if (s <= 0) continue; const zz = z + Math.sqrt(s), m = j * w + i; if (zz <= zb[m]) continue; zb[m] = zz; M[m] = 1; let t = 0; for (let c = 0; c <= lv; c++) { const u = A[c]; t += g[c] * ((i - u[0]) * LX + (j - u[1]) * LY + (zz - u[2]) * LZ) / u[3]; } T[m] = t; }
      if (lv < 3 && r > 3) for (let c = 0, N = KIDS[lv]; c < N; c++) { const an = (-40 + 260 * (c + R()) / N) * Math.PI / 180, s = R() * 1.1 - .2, e = Math.sqrt(1 - s * s), rr = r * (.30 + .22 * R()); ball(x + Math.cos(an) * e * r * .8, y + Math.sin(an) * e * r * .8, z + s * r * .8, rr, A); }
    };
    for (const l of lobes) ball(l[0] * w, l[1] * h, l[3] * h, l[2] * h, []);
    const br = Math.max(2, h * .035 | 0), zm = zb.map((z, i) => M[i] ? z : 0), bm = blur(M, w, h, br), bz = blur(zm, w, h, br), m1 = blur(M, w, h, 1), t1 = blur(T, w, h, Math.round(2 * q)), m2 = blur(M, w, h, Math.round(2 * q)), N = (x, y, f, s) => vn(x / (h * f) + s, y / (h * f) + s * 1.7) - .5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sx = clamp(Math.round(x + N(x, y, .16, 3) * h * .11 + N(x, y, .045, 9) * h * .035), 0, w - 1), sy = clamp(Math.round(y + N(x, y, .16, 31) * h * .11 + N(x, y, .045, 47) * h * .035), 0, h - 1), m = sy * w + sx, yy = y / h, n1 = N(x, 0, .30, 5);
      const foot = ramp(.04 + .10 * n1, .34 + .16 * n1, yy), win = ramp(0, .05, Math.min(x, w - 1 - x) / w) * ramp(0, .04, (h - 1 - y) / h), a = lerp(ramp(.12, .9, bm[m]), m1[m], ramp(.16, .46, yy)) * foot * win;
      const deep = M[m] ? (bz[m] / Math.max(.05, bm[m]) - zb[m]) / (h * .09) : 0, t = ramp(-.22, .98, .14 + .66 * t1[m] / Math.max(.3, m2[m]) + .40 * (yy - .40) - clamp(deep, -.3, 1) * .22), o = ((Y + y) * W + X + x) * 4;
      D[o] = 255 * t; D[o + 1] = 255 * bm[m]; D[o + 2] = 255 * clamp((.80 - bm[m]) * 2, 0, 1) * ramp(.3, .6, yy); D[o + 3] = 255 * a;
    }
  };
  for (let i = 0; i < 4; i++) cloud(RECT[i], Array.from({ length: 7 }, (_, j) => { const u = j / 3 - 1, r = .12 + .115 * (1 - u * u) * (.7 + .6 * R()); return [.5 + u * .31 + (R() - .5) * .04, .20 + r * (.5 + .5 * R()), r, R() * .25]; }));
  for (const i of [4, 5]) cloud(RECT[i], Array.from({ length: 16 }, (_, j) => { const u = j / 7.5 - 1, r = (.11 + .14 * R()) * (1 - .55 * u ** 4); return [.5 + u * .42, .17 + r * .7, r, R() * .25]; }));
  for (const i of [6, 7]) { const P = [], lean = (R() - .5) * .16; [[5, .17, .145], [4, .31, .145], [4, .45, .125], [3, .58, .115], [2, .70, .105], [1, .80, .085]].forEach(([c, y, r], j) => { for (let a = 0; a < c; a++) P.push([.5 + lean * y + (c > 1 ? a / (c - 1) - .5 : 0) * (.52 - .075 * j) + (R() - .5) * .05, y + (R() - .5) * .05, r * (.8 + .4 * R()), R() * .2]); }); cloud(RECT[i], P); }
  for (const i of [8, 9]) { const [X, Y, w, h] = RECT[i].map(v => v * q | 0); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 2 - 1, v = y / h * 2 - 1, f = vn(x / h * 1.5 + i * 9, y / h * 5) * .55 + vn(x / h * 4, y / h * 11 + i) * .3 + vn(x / h * 11, y / h * 22) * .15, o = ((Y + y) * W + X + x) * 4; D[o] = 205 + 50 * f; D[o + 1] = D[o + 2] = 0; D[o + 3] = 255 * ramp(.36, .78, f) * Math.max(0, 1 - u * u) ** 1.3 * Math.max(0, 1 - v * v) ** 1.6; } }
  const t = new THREE.DataTexture(D, W, H); Object.assign(t, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }); t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; return t;
}
const CARD_V = `attribute vec4 iP,iQ; varying vec3 vP; varying vec2 vU,vQ; varying float vA,vT,vD; uniform vec4 uRc[10]; uniform float uT,uA;
void main(){ vec3 P=iP.xyz; float w=1.; if(iQ.y>7.5){ float k=fract(iP.y*.37+iP.z*.113+uT*.011); P.x+=(k-.5)*64.; w=smoothstep(0.,.22,k)*smoothstep(1.,.78,k)*.62; } else P.x+=sin(uT*.06+iP.z)*.7;
  vec3 v=P-cameraPosition; float d=length(v.xz); P+=vec3(-v.z,0.,v.x)/max(d,.001)*position.x*iP.w; P.y+=(position.y+.5)*iQ.x; vec4 c=uRc[int(iQ.y+.5)]; vQ=position.xy+.5; vU=c.xy+vec2(position.x*sign(iQ.w)+.5,vQ.y)*c.zw; vD=abs(iQ.w)>1.5?abs(iQ.w):-99.; vP=P; vT=iQ.z; vA=uA*w*smoothstep(.10,.50,d/iP.w); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); if(vA<.004) gl_Position=vec4(2.,2.,2.,1.); }`;
const CARD_F = `varying vec3 vP; varying vec2 vU,vQ; varying float vA,vT,vD; uniform sampler2D tP; ${SKY}${LIGHT}
void main(){ vec4 s=texture2D(tP,vU); float a=s.a*vA*smoothstep(.1,4.5,vP.y-vD); if(a<.004) discard; vec3 v=vP-cameraPosition; float q=dot(normalize(v.xz),normalize(uSun.xz)); float t=s.r+vT-.07*q+(texture2D(tN,vU*11.).r-.5)*.10; t=clamp(t*mix(.70,1.,smoothstep(.05,.60,vQ.y)),0.,1.);
  vec3 c=t<.5?mix(uCS,uCM,t*2.):mix(uCM,uCL,t*2.-1.); c=mix(c,uCR,s.b*(.25+.6*pow(max(q,0.),3.))); gl_FragColor=vec4(air(c,vP,0.)*.97,a); }`;
/** Painted clouds that always face you, drawn from the farthest to the nearest. list: [x, y, z, width, height, tile, tone, flip]; a flip of more than 1.5 is the height of the road the card stands on */
export function cards(Z, list, tP, uA) {
  const n = list.length, S = new Float32Array(n * 8), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); list.forEach((l, i) => S.set(l, i * 8)); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('iP', A); g.setAttribute('iQ', B); g.instanceCount = n;
  const m = new THREE.Mesh(g, shader(CARD_V, CARD_F, { tP, uA, uRc: { value: RECT.map(r => new THREE.Vector4(r[0] / 2048, r[1] / 1024, r[2] / 2048, r[3] / 1024)) } }, SOFT)), ord = Array.from({ length: n }, (_, i) => i), key = new Float32Array(n); let px = 1e9, pz = 0; m.frustumCulled = false; m.renderOrder = 7; m.layers.set(1);
  // put in order just before drawing, whenever the eye has moved
  m.updateMatrixWorld = function (f) { const e = Z.eng.cam.matrixWorld.elements, x = e[12], z = e[14]; if ((x - px) ** 2 + (z - pz) ** 2 > 2) { px = x; pz = z; for (let i = 0; i < n; i++) key[i] = (S[i * 8] - x) ** 2 + (S[i * 8 + 2] - z) ** 2; ord.sort((a, b) => key[b] - key[a]); for (let i = 0; i < n; i++) { const j = ord[i] * 8; for (let c = 0; c < 4; c++) { A.array[i * 4 + c] = S[j + c]; B.array[i * 4 + c] = S[j + 4 + c]; } } A.needsUpdate = B.needsUpdate = true; } THREE.Mesh.prototype.updateMatrixWorld.call(this, f); };
  Z.scene.add(m); return m;
}

// ---------- the white floor ----------
const lump = (x, z) => Math.abs(vn(x, z) * 2 - 1), OUT = at(-246);
/** Height of the cloud floor at a world point. */
export const bed = (x, z, r = 0) => { const a = x + (vn(x / 37, z / 37) - .5) * 28, b = z + (vn(x / 41 + 9, z / 41) - .5) * 28, f = 1 - ramp(120, 380, r); return 11 + 5 * lump(a / 54, b / 54) + f * (2.4 * lump(a / 22 + 5, b / 22) + .9 * lump(a / 9, b / 9 + 3)) + 3.2 * vn(x / 170 + 3, z / 170) + 11 * Math.exp(-((x - OUT[0]) ** 2 + (z - OUT[2]) ** 2) / 620); };
const BED_V = `attribute float aB; varying vec3 vP,vN; varying float vB; void main(){ vP=position; vN=normal; vB=aB; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const BED_F = `varying vec3 vP,vN; varying float vB; uniform float uA; ${SKY}${LIGHT}
void main(){ vec3 n=normalize(vN),v=vP-cameraPosition; float d=length(v); vec2 p=vP.xz+vec2(uT*.2,0.); float a=texture2D(tN,p*.0105).g,b=texture2D(tN,p*.031+.3).g,e=texture2D(tN,p*.085).r; float t=.16+.62*vB+(dot(n,uKey)-uKey.y)*.95+(a-.5)*.55+(b-.5)*.40+(e-.5)*.16-.07*dot(normalize(v.xz),normalize(uSun.xz)); t=clamp(mix(.66,t,exp(-d*.0016)),0.,1.);
  vec3 c=t<.5?mix(uCS,uCM,t*2.):mix(uCM,uCL,t*2.-1.); gl_FragColor=vec4(air(c,vP,0.)*.97,uA*smoothstep(2.,11.,d)); }`;
function floor(small, uA) {
  const [cx, , cz] = at(-300), rs = [0], na = small ? 96 : 150, P = [], N = [], B = [], I = []; while (rs[rs.length - 1] < 1900) { const r = rs[rs.length - 1]; rs.push(r + Math.max(small ? 4 : 2.6, r * (small ? .09 : .055))); }
  rs.forEach((r, i) => { for (let j = 0; j < na; j++) { const a = j / na * 6.28318, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, e = Math.max(.9, r * .02), y = bed(x, z, r), gx = (bed(x + e, z, r) - bed(x - e, z, r)) / (2 * e), gz = (bed(x, z + e, r) - bed(x, z - e, r)) / (2 * e), m = Math.hypot(gx, 1, gz); P.push(x, y, z); N.push(-gx / m, 1 / m, -gz / m); B.push(clamp((y - 12) / 7, 0, 1)); if (i) { const q = i * na + j, s = i * na + (j + 1) % na; I.push(q - na, q, s, q - na, s, s - na); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 1)); g.setIndex(I); const m = new THREE.Mesh(g, shader(BED_V, BED_F, { uA }, SOFT)); m.frustumCulled = false; m.renderOrder = 6; m.layers.set(1); return m;
}
/** Where the billows, the towers and the two white gates stand. */
function scatter(small) {
  const R = rng(5), O = [], path = []; for (let t = -345; t <= -255; t += 10) path.push(at(t)); const put = (x, z, w, h, tile, sink = .3, tone = 0, y = null) => O.push([x, (y ?? bed(x, z)) - h * sink, z, w, h, tile, tone + (R() - .5) * .1, R() < .5 ? -1 : 1]);
  const [cx, , cz] = at(-300), thin = small ? 1.45 : 1; for (let r = 14; r < 1500; r += Math.max(9, r * .15) * thin) { const n = Math.round(6.2832 * r / (Math.max(12, r * (r > 240 ? .34 : .19)) * thin)), a0 = R() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + (i + R() * .8) / n * 6.2832, q = r * (.94 + .12 * R()), x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q, d = Math.min(...path.map(p => Math.hypot(p[0] - x, p[2] - z)));
    if (d < 230) { const w = (13 + .17 * d) * (.75 + .6 * R()); put(x, z, w, w * (.36 + .12 * R()), R() * 4 | 0); } else if (d < 800) { const w = d * (.30 + .2 * R()); put(x, z, w, Math.min(w * .2, 20 + 8 * R()), 4 + (R() * 2 | 0)); } else { const w = d * (.26 + .16 * R()); put(x, z, w, w * (.20 + .10 * R()), 4 + (R() * 2 | 0), .34, .05); } } }
  const F = fwd(-310), S = right(-310), o = at(-310); for (const [yaw, d, w, h, tile] of [[20, 235, 165, 118, 6], [37, 420, 200, 132, 7], [-12, 720, 230, 120, 7], [-44, 520, 170, 100, 6], [68, 330, 150, 92, 7], [100, 480, 210, 130, 6], [-85, 420, 180, 104, 7], [-125, 560, 200, 110, 6], [140, 620, 210, 120, 7]]) { const a = yaw * Math.PI / 180, c = Math.cos(a) * d, s = Math.sin(a) * d; put(o[0] + F[0] * c + S[0] * s, o[2] + F[2] * c + S[2] * s, w, h, tile, .2, .04, 14); }
  for (let i = 0; i < 22; i++) { const a = (i + R() * .7) / 22 * 6.2832, d = 560 + 260 * R(), w = d * (.30 + .16 * R()); put(cx + Math.cos(a) * d, cz + Math.sin(a) * d, w, w * (.30 + .14 * R()), R() < .6 ? 4 + (R() * 2 | 0) : R() * 4 | 0, .26, .04); } // heads that hide the feet of the painted hills
  // the clouds the road comes out of and goes into: [t, metres right, width, tile, how deep it sits below the road]
  for (const [t, q, w, tile, dn] of [[-267, -13, 20, 0, 6], [-268, 14, 22, 1, 6], [-263, -19, 26, 2, 8], [-262, 20, 28, 3, 8], [-260, -7, 30, 6, 5], [-259, 8, 32, 7, 5], [-254, 1, 42, 6, 8], [-251, -16, 40, 7, 13], [-250, 19, 46, 6, 12], [-243, 6, 66, 7, 15], [-345, -8, 30, 7, 5], [-346, 8, 28, 6, 5], [-349, -15, 24, 1, 7], [-348, 17, 26, 3, 8], [-341, 1, 44, 7, 9], [-338, -18, 40, 6, 12], [-337, 20, 46, 7, 14], [-332, -22, 26, 2, 9], [-331, 21, 24, 0, 9]]) { const p = at(t, q), h = w * (tile > 5 ? .75 : .5); O.push([p[0], height(t) - dn, p[2], w, h, tile, .03, (R() < .5 ? -1 : 1) * (Math.abs(q) < 12 ? height(t) : 1)]); }
  for (const t of PIER) { const p = at(t); for (const s of [-4, 4]) put(p[0] + s, p[2] + 3, 15, 7, R() * 4 | 0, .3); } return O;
}

// ---------- the road ----------
/** A white rope that hangs a little. Returns its points. */
export const rope = (k, a, b, sag, r = .022, n = 6, c = 0xfffaf0) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]); } k.tint(c); k.tube(P, r, 4, L.plaster); return P; };
const PIER = [-340, -317, -294, -271];
function deck(k, a, b) {
  const h = half, S = L.plaster, side = (g, p, q, c, l = S) => { k.tint(c); band(k, a, b, t => [g * (h(t) + p[0]), p[1]], t => [g * (h(t) + q[0]), q[1]], l, { step: 1.5 }); };
  k.tint(0xccdaf8, 1.04); band(k, a, b, t => [-h(t), 0], t => [h(t), 0], L.plaster, { step: 1.5, s: 4 }); 
  for (const g of [-1, 1]) { side(g, [0, 0], [0, .10], 0xd8d2cc); side(g, [0, .10], [.46, .10], 0xffffff, L.plaster); side(g, [.46, .10], [.50, -.24], 0xf6f0e8, L.plaster); side(g, [.50, -.24], [-1.5, -.62], 0xd8d4d4); k.tint(0xffffff); band(k, a, b, t => [g * (h(t) - .24), .012], t => [g * (h(t) - .34), .012], L.flat, { step: 3 }); }
  k.tint(0xcdc9cc); band(k, a, b, t => [-h(t) + 1.5, -.62], t => [h(t) - 1.5, -.62], S); k.tint(0xffffff); for (let t = Math.ceil(a / 5) * 5; t < b - 2; t += 5) band(k, t, t + 2.1, () => [-.055, .012], () => [.055, .012], L.flat, { step: 3 });
  const top = [], n = Math.round((b - a) / 3.6); for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n); if (i || a < -359) for (const g of [-1, 1]) { const p = at(t, g * (h(t) + .25), .1); k.push(p[0], p[1], p[2]); k.tint(0xfffbf2); k.lathe([[.085, 0], [.085, .05], [.05, .12], [.042, .5], [.04, .84], [.066, .88], [.066, .93], [.035, .97], [.05, 1.02], [0, 1.07]], 8, L.plaster); k.pop(); } top.push(t); }
  for (let i = 0; i < n; i++) for (const g of [-1, 1]) for (const [y, r] of [[1.0, .024], [.56, .019]]) rope(k, at(top[i], g * (h(top[i]) + .25), y), at(top[i + 1], g * (h(top[i + 1]) + .25), y), .07, r);
  for (const t of PIER) if (t >= a && t < b) { const p = at(t), y = p[1] - .6; k.push(p[0], 0, p[2]); k.tint(0xf0e9e2); k.lathe([[1.0, 4], [.74, 11], [.60, 16], [.62, y - 4.2], [.82, y - 2.4], [1.35, y - 1.0], [2.1, y - .25], [2.35, y + .02]], 18, S, { su: 3, sv: 6 }); k.pop(); }
}

export async function build(Z) {
  const uA = { value: 1 }, tP = { value: paint(Z.small) }, sea = floor(Z.small, uA), puffs = cards(Z, scatter(Z.small), tP, uA); Z.scene.add(sea);
  Z.area(-360, -305, k => deck(k, -360, -305), { big: true }); Z.area(-305, -250, k => deck(k, -305, -249.98), { big: true });
  Z.stops.push({ see: SEE, gone: [sea, puffs], update(dt, q) { uA.value = ramp(-400, -378, q.t); } });
  // the cloud you came out of, still there when you look back from Texas
  const last = cards(Z, [[-256, 0, 40, 6, 8], [-257, -17, 36, 7, 12], [-256, 18, 38, 6, 12], [-253.5, -10, 22, 1, 6], [-253.5, 11, 24, 2, 6], [-259, -38, 44, 7, 20], [-259, 40, 44, 6, 20]].map(([t, s, w, tile, dn], i) => { const p = at(t, s); return [p[0], height(t) - dn, p[2], w, w * (tile > 5 ? .75 : .5), tile, .04, (i & 1 ? -1 : 1) * (Math.abs(s) < 12 ? height(t) : 1)]; }), tP, { value: 1 }); Z.stops.push({ see: [-256.4, -120], gone: [last], update() { } });
  try { (await import('./sky2.js')).more(Z, { tP, uA }); } catch (e) { console.error('sky2: ' + (e?.message || e)); }
}
