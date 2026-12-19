// What you meet above the clouds: the last sign of home, prayer flags, an airliner, a flock of cranes and drifting wisps.
import * as THREE from 'three';
import { L, NP, GO, rng, tree, bush, tuft, bloom } from '../kit.js';
import { at, fwd, right, head, height, half, lerp, clamp } from '../route.js';
import { U, shader, SKY, LIGHT } from '../engine.js';
import { SOFT, SEE, ramp, vn, band, rope, cards } from './sky.js';

// ---------- birds ----------
const BIRD_V = `attribute vec3 aCol; attribute vec4 iA,iB; varying vec3 vP,vC; uniform float uT;
void main(){ vec3 p=position; float w=abs(p.x),ph=uT*iB.z+iA.w*2.4,g=smoothstep(-.35,.25,sin(uT*.37+iA.w*1.7)),b=sin(ph-w*1.25)*g; p.y+=w*(.10+.46*b)-.07*sin(ph)*g; p.x*=1.-.12*abs(b); p*=iB.w; vec3 o=iA.xyz;
  if(iB.x>.01){ float a=iA.w+uT*iB.y,s=sign(iB.y); vec3 f=vec3(-sin(a),0.,cos(a))*s,r=vec3(-f.z,0.,f.x); float k=.34*s; p=vec3(p.x*cos(k)-p.y*sin(k)*-1.,p.y*cos(k)-p.x*sin(k),p.z); p=r*p.x+vec3(0.,p.y,0.)-f*p.z; o+=vec3(cos(a)*iB.x,sin(a*1.7+iA.w)*1.6,sin(a)*iB.x); } else o+=vec3(sin(uT*.5+iA.w)*.25,sin(uT*.7+iA.w*2.)*.22,0.);
  vec4 W=modelMatrix*vec4(o+p,1.); vP=W.xyz; vC=aCol; gl_Position=projectionMatrix*viewMatrix*W; }`;
const BIRD_F = `varying vec3 vP,vC; ${SKY}${LIGHT} void main(){ vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(n,cameraPosition-vP)<0.) n=-n; float l=smoothstep(-.35,.45,dot(n,uKey))*uK; gl_FragColor=vec4(air(vC*mix(mix(uSD,uSU,n.y*.5+.5),uL,l),vP,0.),.15); }`;
/** Birds with beating wings. list: [x, y, z, phase, ring radius, turn speed, beat, size]. Ring 0 flies in step with the mesh, nose to -z. */
export function birds(list, crane) {
  const P = [], C = [], I = [], V = (x, y, z, c) => { P.push(x, y, z); C.push(...c); return P.length / 3 - 1; }, W = [.98, .97, .98], G = crane ? [1, 1, 1.02] : [.74, .78, .86], K = [.20, .19, .28], Y = [.95, .66, .26];
  const B = crane ? [[-1.66, .004, K], [-1.46, .03, K], [-1.36, .055, K], [-1.2, .045, K], [-.85, .045, K], [-.5, .08, G], [-.28, .16, G], [0, .20, G], [.3, .15, G], [.6, .07, K], [.76, .03, K], [1.4, .018, K]] : [[-.46, .005, Y], [-.36, .03, Y], [-.30, .06, W], [-.2, .07, W], [-.05, .11, W], [.12, .10, W], [.34, .05, W], [.52, .02, W]];
  B.forEach(([z, r, c], i) => { for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832, q = V(Math.cos(a) * r, Math.sin(a) * r + (crane && z < -.4 ? (-.4 - z) * .05 : 0), z, c); if (i) { const s = q - j + (j + 1) % 6; I.push(q - 6, q, s, q - 6, s, s - 6); } } });
  const S = crane ? [[.08, -.34, .34], [.45, -.44, .30], [.85, -.42, .24], [1.2, -.28, .26], [1.5, -.08, .30], [1.76, .16, .34]] : [[.05, -.12, .16], [.35, -.2, .10], [.62, -.15, .12], [.9, .02, .16], [1.1, .15, .18]];
  for (const g of [-1, 1]) S.forEach(([x, a, b], i) => { const tip = i > S.length - 3, q = V(g * x, 0, a, tip ? K : G); V(g * x, .035, lerp(a, b, .5), tip ? K : G); V(g * x, 0, b, crane || tip ? K : W); if (i) for (const j of [0, 1]) I.push(q - 3 + j, q + j, q + j + 1, q - 3 + j, q + j + 1, q - 2 + j); });
  const g = new THREE.InstancedBufferGeometry(), f = (a, n) => new THREE.InstancedBufferAttribute(new Float32Array(a), n); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.setAttribute('iA', f(list.flatMap(l => l.slice(0, 4)), 4)); g.setAttribute('iB', f(list.flatMap(l => l.slice(4)), 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, shader(BIRD_V, BIRD_F, {}, { side: THREE.DoubleSide })); m.frustumCulled = false; m.layers.set(1); return m;
}

// ---------- the airliner ----------
const TRAIL_V = `attribute vec2 aK; varying vec3 vP; varying vec2 vQ; void main(){ float k=uv.y; vec4 w=modelMatrix*vec4(aK.x*(1.-.5*smoothstep(0.,.3,k)),aK.y,8.+k*k*460.,1.); vec3 ax=normalize((modelMatrix*vec4(0.,0.,1.,0.)).xyz),s=normalize(cross(ax,w.xyz-cameraPosition)); vQ=vec2(position.x,k); w.xyz+=s*position.x*mix(.30,4.6,sqrt(k)); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const TRAIL_F = `varying vec3 vP; varying vec2 vQ; uniform float uA; ${SKY}${LIGHT} void main(){ float n=texture2D(tN,vP.xz*.03+vP.y*.02).g,m=texture2D(tN,vP.xz*.11).r; float e=1.-abs(vQ.x),a=smoothstep(0.,.6,e+(n-.5)*.6*sqrt(vQ.y)+(m-.5)*.2)*smoothstep(0.,.04,vQ.y)*pow(1.-vQ.y,1.3)*.88*uA; gl_FragColor=vec4(air(mix(uCM,uCL,.7+.3*n),vP,0.)*.98,a); }`;
function airliner(Z, uA) {
  const k = Z.kit(), F = L.flat, hull = v => { const z = lerp(18.5, -18.5, v), q = v > .84 ? (v - .84) / .16 : 0; return [v < .34 ? lerp(.2, 2, Math.sin(v / .34 * 1.5708) ** .9) : 2 * Math.sqrt(Math.max(0, 1 - q ** 2.3)), v < .34 ? 1.2 * (1 - v / .34) ** 1.6 : -.35 * q * q, z]; };
  const skin = (a0, a1, v0, v1, n, m, off, c) => { k.tint(c, 1.04); k.surf(n, m, (u, v) => { const a = lerp(a0, a1, u), [r, y, z] = hull(lerp(v0, v1, v)); return [Math.sin(a) * (r + off), y + Math.cos(a) * (r + off), z]; }, F, { uv: [2, 4] }); };
  skin(0, 6.2832, 0, 1, 28, 44, 0, 0xfdfdff); skin(2.25, 4.03, .05, .95, 12, 30, .012, 0xc3cfe4);
  for (const g of [-1, 1]) { skin(g * 1.74, g * 1.93, .03, .97, 3, 40, .02, 0x2c62b8); skin(g * 1.97, g * 2.06, .05, .95, 2, 40, .02, 0xd8383c); for (let i = 0; i < 46; i++) { const v = .20 + i * .0136; if (i % 15 !== 7) skin(g * 1.33, g * 1.46, v, v + .0064, 1, 1, .03, 0x30435f); } skin(g * .12, g * .62, .948, .972, 3, 2, .03, 0x27384f); skin(g * .68, g * 1.08, .940, .966, 3, 2, .03, 0x27384f); }
  const foil = (f, root, tip, th, c, v0 = 0, v1 = 1) => { k.tint(c, 1.04); k.surf(16, 7, (u, w) => { const v = lerp(v0, v1, w), ch = lerp(root, tip, v ** .9), a = u * 6.2832, q = .5 - .5 * Math.cos(a); return f(v, q * ch, Math.sin(a) * ch * th * (1 - .55 * q)); }, F, { uv: [2, 3] }); };
  for (const g of [-1, 1]) {
    foil((v, q, h) => [g * (1.3 + 16 * v), -1 + 1.7 * v + h, -5.6 + 8.8 * v + q], 7.4, 1.7, .062, 0xf3f6fc); foil((v, q, h) => [g * (17.2 + .7 * v + h), .72 + 2.1 * v, 3.3 + 1.2 * v + q * .9], 1.7, .8, .05, g > 0 ? 0xd8383c : 0x2c62b8); foil((v, q, h) => [g * (.4 + 5.9 * v), 1 + .5 * v + h, 13 + 3.6 * v + q], 3.7, 1.3, .05, 0xf3f6fc);
    k.push(g * 5.9, -2.15, -4.4, 0, -Math.PI / 2, 0); k.tint(0xf6f8fd, 1.04); k.lathe([[.34, -2.6], [.62, -1.7], [1.0, -.9], [1.16, .2], [1.17, 1.2], [1.08, 1.8], [.96, 1.92], [.86, 1.7]], 22, F); k.tint(0x2c62b8); k.lathe([[1.18, .95], [1.185, 1.25]], 22, F); k.tint(0x2a3346); k.disc(0, 1.5, 0, .88, 20, F); k.tint(0xd5dbe6); k.lathe([[.3, 1.5], [.2, 1.8], [0, 1.95]], 10, F); k.pop(); k.tint(0xe4e9f3); k.box(g * 5.9 - .14, -1.35, -4.6, g * 5.9 + .14, -.45, -1.6, F);
  }
  foil((v, q, h) => [h, 1.5 + 6.6 * v, 10.6 + 5.6 * v + q], 5.8, 2.3, .05, 0x2c62b8); foil((v, q, h) => [h * 1.12, 1.5 + 6.6 * v, 10.58 + 5.6 * v + q * 1.005], 5.8, 2.3, .05, 0xd8383c, .56, .70); foil((v, q, h) => [h * 1.12, 1.5 + 6.6 * v, 10.58 + 5.6 * v + q * 1.005], 5.8, 2.3, .05, 0xfdfdff, .72, .78);
  const m = k.movable(Z.scene, null), n = 70, P = [], T = [], A = [], I = []; for (const g of [-1, 1]) for (let i = 0; i <= n; i++) for (const s of [-1, 0, 1]) { const q = P.length / 3; P.push(s, 0, 0); T.push(0, i / n); A.push(g * 5.9, -2.1); if (i < n && s < 1) I.push(q, q + 1, q + 4, q, q + 4, q + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); const tr = new THREE.Mesh(g, shader(TRAIL_V, TRAIL_F, { uA }, SOFT)); tr.frustumCulled = false; tr.renderOrder = 8; m.g.add(tr); m.g.traverse(o => o.layers.set(1)); return m;
}

// ---------- the last of home ----------
const FLAG = [0x3f78c0, 0xf6f2e8, 0xcf4a34, 0x579a5c, 0xeebf45];
/** Prayer flags along a rope: from point to point, `gap` metres apart. */
function flags(k, a, b, sag, gap = .42, s = .30, skip = () => false) {
  const P = rope(k, a, b, sag, .012, 12, 0xe8e0d0), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = len / gap | 0, pt = u => { const i = Math.min(11, u * 12 | 0), f = u * 12 - i; return P[i].map((v, c) => lerp(v, P[i + 1][c], f)); };
  for (let i = 0; i < n; i++) { if (skip(i / n)) continue; const u = (i + .5) / n, w = s * .44 / len, p = pt(Math.max(0, u - w)), q = pt(Math.min(1, u + w)), d = (hash01(i * 7.3 + len) - .5) * .12; k.tint(FLAG[i % 5], 1.06); const v = []; k.sw = 0; v.push(k.v(...p, 0, .3, 1, 0, 1, L.cloth), k.v(...q, 0, .3, 1, .3, 1, L.cloth)); k.sw = .07; v.push(k.v(q[0] + d, q[1] - s * 1.1, q[2] + d, 0, .3, 1, .3, .7, L.cloth, .94), k.v(p[0] + d, p[1] - s * 1.1, p[2] + d, 0, .3, 1, 0, .7, L.cloth, .94)); k.sw = 0; k.out.I.push(v[0], v[3], v[2], v[0], v[2], v[1]); }
}
const hash01 = x => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
function home(k, Z) {
  const R = rng(9), y0 = (s, t) => { const a = Math.max(0, Math.abs(s) - half(t) - 2.6), b = Math.max(0, t + 353); return height(t) - .09 - .030 * a ** 1.7 - .075 * b * b + (vn(s / 4, t / 4) - .5) * .5 * Math.min(1, a / 2); };
  k.tint(0xd2d6ac); k.surf(44, 12, (u, v) => { const s = lerp(-44, 44, u), t = lerp(-361.5, -341, v); return at(t, s, y0(s, t) - height(t)); }, L.grass, { uv: [17, 4] });
  for (let i = 0; i < 260; i++) { const t = -361 + 14 * R(), g = R() < .5 ? -1 : 1, s = g * (half(t) + .7 + 16 * R() ** 1.8), p = at(t, s); tuft(k, p[0], y0(s, t) - .05, p[2], .45 + .5 * R(), [0x9fb668, 0x8aa65c, 0xb8bf78][R() * 3 | 0]); }
  for (const [t, s, h] of [[-357, -9.5, 8], [-352.5, -14, 6.5], [-358, 12, 7], [-351, 16.5, 6]]) { const p = at(t, s); tree(k, p[0], y0(s, t) - .2, p[2], { kind: 'pine', h, r: h * .36, seed: s * 10 | 0, dens: Z.small ? .5 : .9 }); }
  for (const [t, s, r] of [[-355.5, 7, 1.2], [-351, 8.4, 1.3], [-353, -7.6, 1.2], [-349, -6.6, 1], [-358.5, -7, 1]]) { const p = at(t, s), y = y0(s, t); bush(k, p[0], y, p[2], r, { c: [0x6f9a58, 0x5f8c54] }); for (let i = 0; i < 9; i++) bloom(k, p[0] + (R() - .5) * r * 1.7, y + r * (.2 + .5 * R()), p[2] + (R() - .5) * r * 1.7, .5 + .25 * R(), 7); }
  // the sign
  const t = -346.2, s = half(t) + 1.5, p = at(t, s), f = fwd(t), q = right(t), c = Math.cos(.42), n = Math.sin(.42), pic = Z.S.pic('sky-sign', 400, 190, (c, W, H, R, me) => {
    c.fillStyle = '#f3e7c9'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.globalAlpha = .05 + R() * .08; c.fillStyle = R() < .5 ? '#fffaf0' : '#a8794e'; c.fillRect(R() * W - 60, R() * H, 40 + R() * 180, 1 + R() * 4); } c.globalAlpha = 1; c.strokeStyle = '#9c2f2a'; c.lineWidth = 9; c.strokeRect(9, 9, W - 18, H - 18); c.lineWidth = 2; c.strokeRect(18, 18, W - 36, H - 36); c.fillStyle = '#9c2f2a'; me.text(c, 'शुभ यात्रा', 34, 26, W - 68, 92, false, NP); c.fillStyle = '#2d4672'; me.text(c, 'Have a good journey', 40, 124, W - 80, 36, false, NP); });
  k.face([p[0], height(t) - .1, p[2]], [-f[0] * c - q[0] * n, 0, -f[2] * c - q[2] * n]); k.tint(0xb98d70); for (const x of [-1.32, 1.32]) { k.box(x - .075, -6, -.10, x + .075, 3.65, .05, L.woodv); k.push(x, 0, -.025); k.lathe([[.11, 3.65], [.12, 3.72], [.05, 3.80], [0, 3.86]], 8, L.woodv); k.pop(); } k.box(-1.5, 3.38, -.07, 1.5, 3.50, .06, L.beam); k.box(-1.28, 1.92, -.05, 1.28, 3.26, 0, L.woodh, { f: 'klrtb' }); k.sign(pic, 0, 1.92, .012, 2.56, 1.34 * .95);
  for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; bloom(k, u * 1.36, 3.20 + .20 * u * u - .10 + (i % 2) * .02, .10, .17, 6); } k.pop();
}

export function more(Z, { tP, uA }) {
  Z.area(-362, -340, k => home(k, Z), { big: true, see: [-400, -338] });
  Z.area(-358, -322, k => { for (const g of [-1, 1]) { for (let t = -358; t < -323; t += 3.6) flags(k, at(t, g * (half(t) + .25), 1.1), at(t + 3.6, g * (half(t + 3.6) + .25), 1.1), .09, .40, .27, u => (g > 0 && t > -354.6 && t < -345) || hash01(t * 3.1 + u * 17 + g) < ramp(-348, -322, t)); const a = at(-355 - g, g * (half(-355) + .9), -.2); k.push(a[0], a[1], a[2]); k.tint(0xc0a08a); k.lathe([[.07, 0], [.05, 5.4], [.02, 5.6], [0, 5.64]], 8, L.woodv); k.pop(); }
    flags(k, at(-356, half(-355) + .9, 5.3), at(-354, -half(-355) - .9, 5.3), .35); flags(k, at(-356, half(-355) + .9, 5.1), at(-351.6, half(-351.6) + .25, 1.15), .25); flags(k, at(-354, -half(-355) - .9, 5.1), at(-341, -half(-341) - .25, 1.15), .5); }, { big: true });
  const R = rng(31), W = []; for (let i = 0, n = Z.small ? 12 : 24; i < n; i++) { const t = lerp(-336, -263, (i + R() * .7) / n), lo = i % 3 === 0, p = at(t, 0, lo ? -3.4 + R() : .1 + R() * .9), w = 16 + 14 * R(); W.push([p[0], p[1], p[2], w, w * (.15 + .07 * R()), 8 + (i & 1), .1, (R() < .5 ? -1 : 1) * (lo ? 1 : height(t))]); } const wisps = cards(Z, W, tP, uA); wisps.renderOrder = 9;
  // the plane and the cranes follow your place on the road, so they are always where the picture needs them
  const pl = airliner(Z, uA), V = [[0, 0, 0, 0]]; for (let i = 1; i < 6; i++) for (const g of [-1, 1]) if (i < 5 || g > 0) V.push([g * (4.3 * i + R() * .8), .62 * i + R() * .6, 3.4 * i + R() * .8, i * .55 + (g > 0 ? .3 : 0)]); const cr = birds(V.map((v, i) => [...v, 0, 0, 3.2 + .25 * (i % 3), 1.2]), true); Z.scene.add(cr);
  const O = at(-310), F = fwd(-310), S = right(-310), line = (f, s, y, az, sp, t) => { const d = (t + 310) * sp, a = head(-310) + az; return [O[0] + F[0] * f + S[0] * s + Math.sin(a) * d, y, O[2] + F[2] * f + S[2] * s - Math.cos(a) * d, -a]; };
  const go = t => { const n = U.uT.value, p = line(130, -15, 67 + Math.sin(n * .3) * .5, .06, 1.2, t), c = line(31, 13, 36.6 + Math.sin(n * .5) * .4, .66, 1.06, t); pl.g.position.set(p[0], p[1], p[2]); pl.g.rotation.set(.035, p[3], -.05 + Math.sin(n * .2) * .02, 'YXZ'); pl.sync(); cr.position.set(c[0], c[1], c[2]); cr.rotation.y = c[3]; }; go(-310);
  Z.stops.push({ see: SEE, gone: [pl.g, cr, wisps], update(dt, q) { go(q.t); } });
}
