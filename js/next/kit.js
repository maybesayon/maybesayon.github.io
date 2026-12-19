// The builder's kit. Everything is written into a few big buffers per area, so a whole street costs a handful of draw calls.
import * as THREE from 'three';
import { mat } from './engine.js';
const LAYERS = ['plaster', 'woodv', 'woodh', 'beam', 'roof', 'paving', 'stonewall', 'shoji', 'lattice', 'sudare', 'shopfront', 'asphalt', 'concrete', 'cloth', 'grass', 'dirt', 'officeA', 'officeB', 'shutter', 'tile', 'lacquer', 'rafters', 'rice', 'paper', 'shojiman', 'flat', 'brick', 'konbini', 'izakaya', 'cafe', 'arcade', 'balcony', 'ribbon', 'rock', 'glass', 'posters',
  // Nepal, Texas and New York, painted on the second sheet (surfaces2.webp)
  'newari', 'carved', 'jhya', 'jhingati', 'limewash', 'courtyard', 'prairie', 'limestone', 'brownstone', 'nywall', 'tower', 'nyshop'];
export const L = Object.fromEntries(LAYERS.map((n, i) => [n, i]));
const SIZE = { plaster: 3, woodv: 1.7, woodh: 1.5, beam: .9, roof: 2.24, paving: 2.3, stonewall: 2.4, asphalt: 5, concrete: 3, cloth: 1, grass: 5, dirt: 4, shutter: 2.6, tile: 1.3, lacquer: 1.1, rafters: 1.5, rice: 3, paper: 1, officeA: 24, officeB: 20, shoji: 1.8, lattice: 1.8, sudare: 1.8, shopfront: 2.4, shojiman: 1.8, flat: 4, brick: 2.2, konbini: 3.6, izakaya: 3.4, cafe: 3.4, arcade: 3.4, balcony: 9, ribbon: 9, rock: 5, glass: 9, posters: 2.6, newari: 2, carved: 1.6, jhya: 1.8, jhingati: 1.8, limewash: 3.2, courtyard: 2.6, prairie: 5, limestone: 2.6, brownstone: 3, nywall: 10, tower: 16, nyshop: 4.4 };
const SZ = LAYERS.map(n => SIZE[n]);
export const rng = s => { s = (s * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hexc = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], lerp = (a, b, k) => a + (b - a) * k;
const E = new THREE.Euler(), Q = new THREE.Quaternion(), PV = new THREE.Vector3(), SV = new THREE.Vector3(), TM = new THREE.Matrix4();

/** A growing list of numbers, stored the way the graphics card wants them. Ordinary lists need several times the memory, enough for a phone to close the page. */
class Grow {
  constructor(T, f) { this.T = T; this.f = f; this.a = null; this.size = 0; this.length = 0; }
  push(a, b, c, d, e, g) { const k = arguments.length, n = this.length, f = this.f; if (n + k > this.size) { const q = borrow(this.T, this.size * 2 || 256); if (this.a) { q.set(this.a); giveBack(this.a); } this.a = q; this.size = q.length; } const q = this.a; q[n] = f ? f(a) : a; if (k > 1) q[n + 1] = f ? f(b) : b; if (k > 2) q[n + 2] = f ? f(c) : c; if (k > 3) q[n + 3] = f ? f(d) : d; if (k > 4) q[n + 4] = e; if (k > 5) q[n + 5] = g; this.length = n + k; }
  cut(T = this.T) { return this.a ? new T(this.a.subarray(0, this.length)) : new T(0); }
  done() { if (this.a) giveBack(this.a); this.a = null; this.size = this.length = 0; }
}
// Work buffers go back on a shelf for the next house, so building the world leaves almost nothing behind to clean up.
const shelf = new Map(), borrow = (T, n) => shelf.get(T.name + n)?.pop() || new T(n), giveBack = a => { const k = a.constructor.name + a.length, l = shelf.get(k); l ? l.push(a) : shelf.set(k, [a]); };
export const clearShelf = () => shelf.clear();
/** Forgets the copy in normal memory as soon as the graphics card has its own. */
const drop = function () { this.array = null; };
// Colours, normals and layers do not need full floats.
const HF = THREE.DataUtils.toHalfFloat, SN = v => Math.round(v * 32767), half = () => new Grow(Uint16Array, HF);
class Buf {
  constructor() { this.P = new Grow(Float32Array); this.N = new Grow(Int16Array, SN); this.T = new Grow(Float32Array); this.C = half(); this.A = half(); this.I = new Grow(Uint32Array); this.n = 0; }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n, o) => Object.assign(new THREE.BufferAttribute(a.cut(), n), o).onUpload(drop), H = { isFloat16BufferAttribute: true }; g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 4, { normalized: true })); g.setAttribute('uv', f(this.T, 2)); g.setAttribute('aC', f(this.C, 4, H)); g.setAttribute('aL', f(this.A, 2, H)); g.setIndex(new THREE.BufferAttribute(this.I.cut(this.n > 65535 ? Uint32Array : Uint16Array), 1).onUpload(drop)); g.computeBoundingSphere(); g.boundingSphere.radius += 1; return g; }
}
class Cards {
  constructor() { this.P = new Grow(Float32Array); this.N = half(); this.C = half(); this.M = half(); }
  add(x, y, z, size, nx, ny, nz, roll, r, g, b, tile, mode = 0, asp = 1) { this.P.push(x, y, z, size); this.N.push(nx, ny, nz, roll); this.C.push(r, g, b, tile); this.M.push(mode, asp); }
  get n() { return this.P.length / 4; }
  geo() {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), f = (a, n) => new THREE.InstancedBufferAttribute(a.cut(), n).onUpload(drop), h = (a, n) => Object.assign(f(a, n), { isFloat16BufferAttribute: true }); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('iP', f(this.P, 4)); g.setAttribute('iN', h(this.N, 4)); g.setAttribute('iC', h(this.C, 4)); g.setAttribute('iM', h(this.M, 2)); g.instanceCount = this.n;
    const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0, p = this.P.a; i < this.P.length; i += 4) b.expandByPoint(v.set(p[i], p[i + 1], p[i + 2])); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 3; return g;
  }
}

export class Kit {
  /** lamps and halos are collected for the whole world; geometry is collected per area. */
  constructor(world, o = {}) { this.world = world; this.sm = o.sign; this.p = new Buf(); this.s = new Buf(); this.h = new Buf(); this.wet = new Buf(); this.d = new Buf(); // d = small detail, only drawn up close
    this.leaf = new Cards(); this.flower = new Cards(); this.halos = []; this.M = new THREE.Matrix4(); this.S = []; this.c = [1, 1, 1, 0]; this.sw = 0; this.out = this.p; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.S.push(this.M.clone()); TM.compose(PV.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), SV.setScalar(s)); this.M.multiply(TM); return this; }
  pop() { this.M = this.S.pop(); return this; }
  /** Stand at a world point facing `dir` (local +z looks along dir, +x to the viewer's right). */
  face(p, dir) { this.S.push(this.M.clone()); TM.compose(PV.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, Math.atan2(dir[0], dir[2]), 0, 'YXZ')), SV.setScalar(1)); this.M.multiply(TM); return this; }
  tint(c = 0xffffff, k = 1, glow = 0) { const h = Array.isArray(c) ? c : hexc(c); this.c = [h[0] * k, h[1] * k, h[2] * k, glow]; return this; }
  w(x, y, z) { const e = this.M.elements; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
  v(x, y, z, nx, ny, nz, u, v, l, k = 1) { const e = this.M.elements, o = this.out, c = this.c; o.P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); const X = e[0] * nx + e[4] * ny + e[8] * nz, Y = e[1] * nx + e[5] * ny + e[9] * nz, Z = e[2] * nx + e[6] * ny + e[10] * nz, m = Math.hypot(X, Y, Z) || 1; o.N.push(X / m, Y / m, Z / m, 0); o.T.push(u, v); o.C.push(c[0] * k, c[1] * k, c[2] * k, c[3]); o.A.push(l, this.sw); return o.n++; }
  /** Four corners seen from the front: bottom-left, bottom-right, top-right, top-left. uv = [u0, v0, u1, v1]. */
  quad(a, b, c, d, l, uv = [0, 0, 1, 1], k0 = 1, k1 = k0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m;
    const i = this.v(...a, x, y, z, uv[0], uv[1], l, k0); this.v(...b, x, y, z, uv[2], uv[1], l, k0); this.v(...c, x, y, z, uv[2], uv[3], l, k1); this.v(...d, x, y, z, uv[0], uv[3], l, k1); this.out.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this;
  }
  tri(a, b, c, l, s = SZ[l], k = 1) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m; const f = p => Math.abs(z) > .5 ? [p[0] / s, p[1] / s] : Math.abs(x) > .5 ? [p[2] / s, p[1] / s] : [p[0] / s, p[2] / s], i = this.v(...a, x, y, z, ...f(a), l, k); this.v(...b, x, y, z, ...f(b), l, k); this.v(...c, x, y, z, ...f(c), l, k); this.out.I.push(i, i + 1, i + 2); return this; }
  /** Axis-aligned box. o.f picks faces (f k l r t b), o.g the wood grain axis, o.ao darkens [bottom, top]. */
  box(x0, y0, z0, x1, y1, z1, l, o = {}) {
    const s = o.s || SZ[l], f = o.f || 'fklrtb', X = x1 - x0, Y = y1 - y0, Zz = z1 - z0, g = o.g || (l === L.beam || l === L.lacquer ? (X > Y && X > Zz ? 'x' : Zz > Y ? 'z' : 'y') : 'y'), ob = this.p.n * .618 % 1, [k0, k1] = o.ao || [1, 1], uv = (a, b, sw) => sw ? null : [ob, ob * .7, ob + a / s, ob * .7 + b / s];
    const F = (a, b, c, d, W, Hh, swap, ka, kb) => { if (!swap) return this.quad(a, b, c, d, l, uv(W, Hh), ka, kb); const t = [ob, ob * .7, ob + Hh / s, ob * .7 + W / s], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m; const i = this.v(...a, x, y, z, t[0], t[1], l, ka); this.v(...b, x, y, z, t[0], t[3], l, ka); this.v(...c, x, y, z, t[2], t[3], l, kb); this.v(...d, x, y, z, t[2], t[1], l, kb); this.out.I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    if (f.includes('f')) F([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], X, Y, g === 'x', k0, k1); if (f.includes('k')) F([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], X, Y, g === 'x', k0, k1);
    if (f.includes('r')) F([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], Zz, Y, g === 'z', k0, k1); if (f.includes('l')) F([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], Zz, Y, g === 'z', k0, k1);
    if (f.includes('t')) F([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], X, Zz, g === 'x', k1, k1); if (f.includes('b')) F([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], X, Zz, g === 'x', k0, k0); return this;
  }
  /** Surface of revolution from [radius, height] pairs, bottom to top. */
  lathe(pr, seg, l, o = {}) {
    const su = o.su || 1, sv = o.sv || 1, n = pr.length, b = this.out.n, uv = o.uv || [0, 0, su, sv], dy = [];
    for (let j = 0; j < n; j++) { const a = pr[Math.max(0, j - 1)], c = pr[Math.min(n - 1, j + 1)]; let nr = c[1] - a[1], ny = a[0] - c[0]; const m = Math.hypot(nr, ny) || 1; dy.push([nr / m, ny / m]); }
    const y0 = pr[0][1], y1 = pr[n - 1][1]; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2 + (o.a || 0), c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < n; j++) this.v(s * pr[j][0], pr[j][1], c * pr[j][0], s * dy[j][0], dy[j][1], c * dy[j][0], lerp(uv[0], uv[2], i / seg), lerp(uv[1], uv[3], (pr[j][1] - y0) / (y1 - y0 || 1)), l, o.k ? o.k(j / (n - 1)) : 1); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const q = b + i * n + j, r = q + n; this.out.I.push(q, r, r + 1, q, r + 1, q + 1); } return this;
  }
  cyl(x, y, z, r0, r1, h, seg, l, o = {}) { this.push(x, y, z); this.lathe([[r0, 0], [r1, h]], seg, l, { su: Math.max(1, Math.round(r0 * 6.28 / SZ[l])), sv: h / SZ[l], ...o }); if (o.cap !== false) { this.disc(0, h, 0, r1, seg, l); if (o.bot) this.disc(0, 0, 0, r0, seg, l, -1); } return this.pop(); }
  disc(x, y, z, r, seg, l, up = 1, k = 1) { const b = this.out.n, s = SZ[l] || 1; this.v(x, y, z, 0, up, 0, .5, .5, l, k); for (let i = 0; i <= seg; i++) { const a = i / seg * 6.2832; this.v(x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0, up, 0, .5 + Math.sin(a) * r / s, .5 + Math.cos(a) * r / s, l, k); } for (let i = 0; i < seg; i++) up > 0 ? this.out.I.push(b, b + 1 + i, b + 2 + i) : this.out.I.push(b, b + 2 + i, b + 1 + i); return this; }
  /** Round rope, branch or pipe through points; radius may taper to r1. */
  tube(pts, r, seg, l, r1 = r, sv = SZ[l]) {
    const b = this.out.n, n = pts.length, T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let len = 0;
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], p = pts[i]; T.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(); if (!i) X.set(Math.abs(T.y) > .9 ? 1 : 0, Math.abs(T.y) > .9 ? 0 : 1, 0); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X); if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); const R = lerp(r, r1, i / (n - 1)); for (let j = 0; j <= seg; j++) { const q = j / seg * 6.2832, c2 = Math.cos(q), s2 = Math.sin(q), nx = X.x * c2 + Y.x * s2, ny = X.y * c2 + Y.y * s2, nz = X.z * c2 + Y.z * s2; this.v(p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, j / seg * Math.max(1, Math.round(r * 6.28 / SZ[l])), len / sv, l); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const q = b + i * (seg + 1) + j, t = q + seg + 1; this.out.I.push(q, q + 1, t + 1, q, t + 1, t); } return this;
  }
  /** Walls around a closed outline [[x, z], ...]. o.smooth rounds the light across corners, o.fit makes the picture repeat a whole number of times. */
  prism(P, y0, y1, l, o = {}) {
    let A = 0; const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } if (A > 0) P = [...P].reverse(); const N = P.map((p, i) => { const b = P[(i + 1) % n], x = b[0] - p[0], z = b[1] - p[1], m = Math.hypot(x, z) || 1; return [-z / m, x / m, m]; }), len = N.reduce((s, q) => s + q[2], 0), s = o.s || SZ[l], f = o.fit ? Math.max(1, Math.round(len / s)) / (len / s) : 1, v0 = o.v0 || 0, [k0, k1] = o.ao || [1, 1]; let d = (o.u0 || 0) * s;
    const nr = i => { if (!o.smooth) return null; const a = N[(i + n - 1) % n], b = N[i % n], x = a[0] + b[0], z = a[1] + b[1], m = Math.hypot(x, z) || 1; return a[0] * b[0] + a[1] * b[1] < .5 ? null : [x / m, z / m]; };
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], q = N[i], na = nr(i) || q, nb = nr(i + 1) || q, ua = d * f / s, ub = (d + q[2]) * f / s, j = this.v(a[0], y0, a[1], na[0], 0, na[1], ua, v0, l, k0); this.v(b[0], y0, b[1], nb[0], 0, nb[1], ub, v0, l, k0); this.v(b[0], y1, b[1], nb[0], 0, nb[1], ub, v0 + (y1 - y0) / s, l, k1); this.v(a[0], y1, a[1], na[0], 0, na[1], ua, v0 + (y1 - y0) / s, l, k1); this.out.I.push(j, j + 1, j + 2, j, j + 2, j + 3); d += q[2]; }
    if (o.cap !== undefined) { const c = o.cap, z = SZ[c] || 1, b = this.out.n; let cx = 0, cz = 0; for (const p of P) cx += p[0] / n, cz += p[1] / n; this.v(cx, y1, cz, 0, 1, 0, cx / z, cz / z, c); for (const p of P) this.v(p[0], y1, p[1], 0, 1, 0, p[0] / z, p[1] / z, c); for (let i = 0; i < n; i++) this.out.I.push(b, b + 1 + i, b + 1 + (i + 1) % n); }
    if (o.bot !== undefined) { const c = o.bot, z = SZ[c] || 1, b = this.out.n; let cx = 0, cz = 0; for (const p of P) cx += p[0] / n, cz += p[1] / n; this.v(cx, y0, cz, 0, -1, 0, cx / z, cz / z, c, .7); for (const p of P) this.v(p[0], y0, p[1], 0, -1, 0, p[0] / z, p[1] / z, c, .7); for (let i = 0; i < n; i++) this.out.I.push(b, b + 1 + (i + 1) % n, b + 1 + i); } return this;
  }
  /** Any curved surface: F(u, v) -> [x, y, z] with u and v in 0..1, lit on the side u x v points to. o.uv = how often the picture repeats each way. */
  surf(n, m, F, l, o = {}) {
    const b = this.out.n, [U, V] = o.uv || [1, 1], e = .004, g = o.flip ? -1 : 1; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, p = F(u, v), a = F(Math.min(1, u + e), v), a0 = F(Math.max(0, u - e), v), c = F(u, Math.min(1, v + e)), c0 = F(u, Math.max(0, v - e)), ux = a[0] - a0[0], uy = a[1] - a0[1], uz = a[2] - a0[2], vx = c[0] - c0[0], vy = c[1] - c0[1], vz = c[2] - c0[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const r = (Math.hypot(x, y, z) || 1) * g; this.v(p[0], p[1], p[2], x / r, y / r, z / r, u * U, v * V, l, o.k ? o.k(u, v) : 1); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = b + j * (n + 1) + i; o.flip ? this.out.I.push(q, q + n + 2, q + 1, q, q + n + 1, q + n + 2) : this.out.I.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } return this;
  }
  /** A hanging wire between two points. Returns its points. */
  cable(a, b, sag, r = .018, n = 12, c = 0x2a2438) { const P = []; for (let i = 0; i <= n; i++) { const k = i / n; P.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) - sag * 4 * k * (1 - k), lerp(a[2], b[2], k)]); } this.tint(c); this.tube(P, r, 3, L.beam); return P; }

  // ---------- roofs ----------
  /** One roof face. Ridge at z=0, y=rise; eave at z=run, y=0. w0/w1 = width at ridge/eave. Corners sweep up by `lift`. */
  slope(w0, w1, run, rise, o = {}) {
    const nu = o.nu || Math.max(6, Math.round(w1 / 1.1)), nv = o.nv || 6, c = o.sag ?? .38, lift = o.lift || 0, th = o.th ?? .13, len = Math.hypot(run, rise), col = this.c, G = [];
    const pt = (xn, s) => [xn * lerp(w0, w1, s) / 2, rise * ((1 - s) - c * s * (1 - s)) + lift * Math.pow(Math.abs(xn), 3.2) * Math.pow(s, 1.6), run * s];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const xn = i / nu * 2 - 1, s = j / nv, p = pt(xn, s), a = pt(Math.min(1, xn + .01), s), b = pt(Math.max(-1, xn - .01), s), d = pt(xn, Math.min(1, s + .01)), e = pt(xn, Math.max(0, s - .01)), ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = d[0] - e[0], vy = d[1] - e[1], vz = d[2] - e[2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const m = Math.hypot(nx, ny, nz) || 1; G.push([p, [nx / m, ny / m, nz / m], s]); }
    const b0 = this.out.n, st = nv + 1; for (const [p, n, s] of G) this.v(...p, ...n, p[0] / 2.24, (1 - s) * len / 2.4, L.roof, .82 + .22 * s);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = b0 + i * st + j, r = q + st; this.out.I.push(q, q + 1, r + 1, q, r + 1, r); }
    if (o.under !== false) { this.c = [1, 1, 1, 0]; const b1 = this.out.n; for (const [p, n, s] of G) this.v(p[0], p[1] - th, p[2] - .03 * s, -n[0], -n[1], -n[2], p[0] / 1.5, s * len / 1.5, L.rafters); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = b1 + i * st + j, r = q + st; this.out.I.push(q, r + 1, q + 1, q, r, r + 1); } }
    this.tint(o.edge || 0x8a6a5c); for (let i = 0; i < nu; i++) { const a = pt(i / nu * 2 - 1, 1), b = pt((i + 1) / nu * 2 - 1, 1), d = th + .02; this.quad([a[0], a[1] - d, a[2] - .02], [b[0], b[1] - d, b[2] - .02], [b[0], b[1] - .03, b[2]], [a[0], a[1] - .03, a[2]], L.beam, [0, a[0] / .9, .16, b[0] / .9]); }
    if (o.barge !== false) for (const xn of [-1, 1]) for (let j = 0; j < nv; j++) { const a = pt(xn, j / nv), b = pt(xn, (j + 1) / nv), d = th + (o.bargeH || .12), x = .03 * xn; const A = [a[0] + x, a[1] - d, a[2]], B = [b[0] + x, b[1] - d, b[2]], C = [b[0] + x, b[1] + .03, b[2]], D = [a[0] + x, a[1] + .03, a[2]]; xn > 0 ? this.quad(B, A, D, C, L.beam, [0, 0, .4, .5]) : this.quad(A, B, C, D, L.beam, [0, 0, .4, .5]); }
    this.c = col; if (o.caps !== false) { const was = this.out; if (was === this.p) this.out = this.d; const n = Math.round(w1 / .28), R = .062, u = .053, v = .575; for (let i = 0; i < n; i++) { const p = pt((i + .5) / n * 2 - 1, 1), y = p[1] + .02, b = this.out.n; this.v(p[0], y, p[2] + .052, 0, .1, 1, u, v, L.roof, 1.15); for (const [r, z, kk] of [[R * .66, .052, .80], [R * .96, .060, 1.28], [R, -.03, .7]]) for (let k = 0; k <= 7; k++) { const a = k / 7 * 6.2832, o = z < 0 ? 1 : .25; this.v(p[0] + Math.sin(a) * r, y + Math.cos(a) * r, p[2] + z, Math.sin(a) * o, Math.cos(a) * o + .1, z < 0 ? 0 : 1, u, v, L.roof, kk); } for (let k = 0; k < 7; k++) { this.out.I.push(b, b + 2 + k, b + 1 + k); for (let m = 0; m < 2; m++) { const q = b + 1 + m * 8 + k; this.out.I.push(q, q + 1, q + 9, q, q + 9, q + 8); } } if (i < n - 1) { const q = pt((i + 1.5) / n * 2 - 1, 1), m = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; this.quad([p[0] + R * .8, p[1] - .035, p[2] + .02], [m, my - .075, p[2] + .02], [m, my + .01, p[2] + .02], [p[0] + R * .8, p[1] + .03, p[2] + .02], L.roof, [u, v, u + .01, v + .01], 1.2); this.quad([m, my - .075, p[2] + .02], [q[0] - R * .8, q[1] - .035, q[2] + .02], [q[0] - R * .8, q[1] + .03, q[2] + .02], [m, my + .01, p[2] + .02], L.roof, [u, v, u + .01, v + .01], 1.2); } } this.out = was; }
    return pt;
  }
  /** Ridge cap along x with upturned ends and end ornaments. */
  ridge(w, y, z, lift = .16, h = .26, d = .24) {
    const n = 10, c = this.c, f = k => y + lift * Math.pow(Math.abs(k * 2 - 1), 3); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, xa = (a - .5) * w, xb = (b - .5) * w, ya = f(a), yb = f(b), q = (p0, p1, p2, p3, k) => this.quad(p0, p1, p2, p3, L.roof, [.02, .52, .10, .60], k); q([xa, ya, z + d / 2], [xb, yb, z + d / 2], [xb, yb + h, z + d * .34], [xa, ya + h, z + d * .34], .95); q([xb, yb, z - d / 2], [xa, ya, z - d / 2], [xa, ya + h, z - d * .34], [xb, yb + h, z - d * .34], .95); q([xa, ya + h, z + d * .34], [xb, yb + h, z + d * .34], [xb, yb + h + .07, z], [xa, ya + h + .07, z], 1.3); q([xb, yb + h, z - d * .34], [xa, ya + h, z - d * .34], [xa, ya + h + .07, z], [xb, yb + h + .07, z], 1.2); }
    for (const s of [-1, 1]) { this.push(s * w / 2, y + lift, z, s > 0 ? Math.PI / 2 : -Math.PI / 2); this.tint([c[0] * 1.1, c[1] * 1.1, c[2] * 1.1]); this.box(-.17, -.12, -.06, .17, h + .10, .09, L.roof, { s: 9 }); this.box(-.09, h + .08, -.05, .09, h + .24, .07, L.roof, { s: 9 }); this.tube([[-.13, h + .06, .02], [-.22, h + .20, .03], [-.16, h + .32, .03]], .035, 5, L.roof, .015); this.tube([[.13, h + .06, .02], [.22, h + .20, .03], [.16, h + .32, .03]], .035, 5, L.roof, .015); this.pop(); } this.c = c; return this;
  }
  /** Gable roof over a w x d footprint, ridge along x. y = eave height at the wall line. */
  gable(w, d, y, o = {}) {
    const ov = o.over ?? .85, sd = o.side ?? .5, pitch = o.pitch ?? .52, run = d / 2 + ov, rise = run * pitch, W = w + sd * 2, y0 = y - ov * pitch * .72, c = this.c; for (const s of [0, Math.PI]) { this.c = c; this.push(0, y0, -d / 2, s); this.slope(W, W, run, rise, { lift: o.lift ?? .16, ...o, caps: s === 0 || o.backCaps }); this.pop(); }
    this.c = c; this.ridge(W + .1, y0 + rise - .02, -d / 2, o.lift ?? .16); if (o.walls !== false) { this.tint(o.wallC || 0xffffff); const h = y0 + rise - y - .22, l = o.wallL ?? L.plaster, sg = o.sag ?? .38, zs = SZ[l], rf = z => { const q = Math.abs(z + d / 2) / run; return y0 + rise * ((1 - q) - sg * q * (1 - q)) - .15; }; for (const s of [-1, 1]) { const x = s * (w / 2 - .02), m = 12, b = y - .06; for (let i = 0; i < m; i++) { const za = -d * i / m, zb = -d * (i + 1) / m, A = [x, b, za], B = [x, b, zb], C = [x, Math.max(b, rf(zb)), zb], D = [x, Math.max(b, rf(za)), za], n = this.out.n, P = s > 0 ? [A, B, C, D] : [B, A, D, C]; for (const p of P) this.v(p[0], p[1], p[2], s, 0, 0, p[2] / zs, p[1] / zs, l, .92); this.out.I.push(n, n + 1, n + 2, n, n + 2, n + 3); } this.tint(0x8a6a5c); this.box(x - .05, y - .1, -d, x + .05, y + .08, 0, L.beam); this.box(x - .05, y, -d / 2 - .07, x + .05, y + h, -d / 2 + .07, L.beam); this.tint(o.wallC || 0xffffff); } } this.c = c; return y0 + rise;
  }
  /** Hip-and-gable roof (the temple and inn shape). */
  irimoya(w, d, y, o = {}) {
    const ov = o.over ?? 1.1, pitch = o.pitch ?? .5, inr = o.inr ?? Math.min(w, d) * .2, run = ov + inr, rise = run * pitch, W = w + ov * 2, D = d + ov * 2, wi = W - run * 2, di = D - run * 2, y0 = y - ov * pitch * .7, c = this.c, lift = o.lift ?? .42;
    this.skirt(wi, di, -d / 2, y0, run, rise, { ...o, lift });
    this.push(0, 0, -d / 2 + di / 2); this.c = c; const top = this.gable(wi - .3, di, y0 + rise - .02, { over: .3, side: .25, pitch: o.pitch2 ?? pitch * 1.25, lift: lift * .5, wallC: o.wallC, wallL: o.wallL, caps: false }); this.pop(); this.c = c; return top;
  }
  /** Four roof faces around an inner rectangle wi x di centred at z = zc. */
  skirt(wi, di, zc, y0, run, rise, o = {}) {
    const W = wi + run * 2, D = di + run * 2, c = this.c, lift = o.lift ?? .3; for (const [a, W1, W0, z, x] of [[0, W, wi, zc + di / 2, 0], [Math.PI, W, wi, zc - di / 2, 0], [Math.PI / 2, D, di, zc, wi / 2], [-Math.PI / 2, D, di, zc, -wi / 2]]) { this.c = c; this.push(x, y0, z, a); this.slope(W0, W1, run, rise, { barge: false, ...o, lift }); this.pop(); }
    this.c = c; for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const P = []; for (let i = 0; i <= 7; i++) { const s = i / 7; P.push([sx * lerp(wi / 2, W / 2, s), y0 + rise * ((1 - s) - .38 * s * (1 - s)) + lift * Math.pow(s, 1.6) + .07, zc + sz * lerp(di / 2, D / 2, s)]); } this.tube(P, .12, 6, L.roof, .10, 2); const e = P[7]; this.tube([[e[0], e[1], e[2]], [e[0] + sx * .12, e[1] + .12, e[2] + sz * .12], [e[0] + sx * .13, e[1] + .30, e[2] + sz * .13]], .10, 5, L.roof, .03, 2); }
    this.c = c; return this;
  }
  /** Small pent roof running along a wall. Its back edge touches z=0. */
  pent(x0, x1, y, run, rise, o = {}) { this.push((x0 + x1) / 2, y, 0); const c = this.c; this.slope(x1 - x0, x1 - x0, run, rise, { nv: 4, lift: .05, sag: .25, th: .1, ...o }); this.c = c; this.tube([[-(x1 - x0) / 2, rise + .05, .03], [(x1 - x0) / 2, rise + .05, .03]], .085, 5, L.roof, .085, 2); this.c = c; return this.pop(); }

  // ---------- joinery ----------
  post(x, y0, y1, z, w = .14, l = L.beam) { return this.box(x - w / 2, y0, z - w / 2, x + w / 2, y1, z + w / 2, l, { f: 'fklr' }); }
  /** A painted window or door panel set behind its frame. */
  panel(x0, x1, y0, y1, z, l, glow = 1, n = Math.max(1, Math.round((x1 - x0) / SZ[l]))) { const c = this.c; this.c = [c[0], c[1], c[2], glow]; this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], l, [0, 0, n, 1]); this.c = c; return this; }
  rail(x0, x1, y, z, o = {}) {
    const h = o.h || .82, c = o.c ?? 0xc2503c, l = o.l ?? L.lacquer, n = Math.max(1, Math.round((x1 - x0) / 1.5)), m = Math.max(2, Math.round((x1 - x0) / (o.gap || .17))), r = .028; this.tint(c); this.box(x0 - .08, y + h - .05, z - .04, x1 + .08, y + h + .02, z + .04, l, { g: 'x' }); this.box(x0, y + h * .62, z - .022, x1, y + h * .62 + .045, z + .022, l, { g: 'x', f: 'fkbt' }); this.box(x0, y + .08, z - .03, x1, y + .14, z + .03, l, { g: 'x', f: 'fkbt' });
    { const was = this.out; if (was === this.p) this.out = this.d; for (let i = 0; i < m; i++) { const x = lerp(x0, x1, (i + .5) / m); this.box(x - r / 2, y + .13, z - r / 2, x + r / 2, y + h * .63, z + r / 2, l, { f: 'flr' }); } this.out = was; } for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); this.box(x - .05, y - .06, z - .05, x + .05, y + h + .09, z + .05, l, { f: 'fklrt' }); if (o.knob) { this.push(x, y + h + .09, z); this.tint(0xd8b25c); this.lathe([[.03, 0], [.055, .05], [.05, .1], [.015, .16], [0, .19]], 7, L.plaster); this.pop(); this.tint(c); } } return this;
  }
  // ---------- light ----------
  lamp(x, y, z, r, c, i = 1) { const p = this.w(x, y, z), h = Array.isArray(c) ? c : hexc(c); this.world.lamps.push([p[0], p[1], p[2], r, h[0] * i, h[1] * i, h[2] * i]); return this; }
  halo(x, y, z, r, c, i = .4) { const p = this.w(x, y, z), h = Array.isArray(c) ? c : hexc(c); this.halos.push([p[0], p[1], p[2], r, h[0], h[1], h[2], i]); return this; }
  /** Flat picture from the sign sheet, facing +z, centred on x. */
  sign(r, x, y, z, w, h, glow = 0, k = 1) { const was = this.out; this.out = this.s; this.c = [k, k, k, glow]; this.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], 0, r); this.out = was; return this; }
  /** Paper lantern hanging from y (its top). kind is a sign-sheet picture that wraps around it. */
  lantern(x, y, z, r, h, pic, o = {}) {
    const sw = this.sw; this.push(x, y - h, z, o.ry || 0); this.sw = o.sway ?? .012; const was = this.out; this.out = this.s; this.c = [1, 1, 1, 1]; const P = []; for (let i = 0; i <= 6; i++) { const k = i / 6; P.push([r * (o.round ? Math.sqrt(Math.max(.10, 1 - Math.pow(k * 2 - 1, 2) * .92)) : .62 + .38 * Math.pow(Math.sin(Math.PI * (.10 + .80 * k)), .7)), h * k]); } this.lathe(P, o.seg || 12, 0, { uv: pic, a: Math.PI }); this.out = was; const e = P[0][0], f = P[6][0]; this.tint(0x3a2a34); this.lathe([[0, -.03], [e * .98, -.03], [e * 1.02, h * .05]], 10, L.beam); this.lathe([[f * 1.02, h * .95], [f * .98, h + .03], [0, h + .03]], 10, L.beam); if (o.tassel) { this.tint(0xd8483c); this.tube([[0, -.03, 0], [0, -.2, 0]], .012, 3, L.cloth); this.lathe([[.045, -.42], [.02, -.2]], 6, L.cloth); } this.pop(); this.sw = sw;
    if (o.line) { this.tint(0x2a2438); this.tube([[x, y, z], [x, y + o.line, z]], .009, 3, L.beam); } const c = o.c || 0xff9a48; this.lamp(x, y - h * .5, z, o.lr || 4.6, c, o.li ?? .5); this.halo(x, y - h * .5, z, (o.hr || 3) * Math.max(r, .16), c, o.hi ?? .34); return this;
  }
  /** A piece that moves: geometry stays in its own space. `sign` may be a live() material. Returns { g, c, sync }. */
  movable(scene, casters, o = {}) {
    const g = new THREE.Group(), c = new THREE.Group(), put = (b, m, d) => { if (!b.n) return; const q = b.geo(); g.add(Object.assign(new THREE.Mesh(q, m), { frustumCulled: false })); if (d && casters) c.add(Object.assign(new THREE.Mesh(q, mat.paintD), { frustumCulled: false })); }; put(this.p, o.p || mat.paint, 1); put(this.d, o.p || mat.paint, 0); put(this.h, mat.hero, 1); put(this.s, o.sign || this.sm || mat.sign, 0); scene.add(g); if (casters) casters.add(c);
    return { g, c, sync() { g.updateMatrixWorld(true); c.matrixAutoUpdate = false; c.matrix.copy(g.matrixWorld); c.matrixWorldNeedsUpdate = true; } };
  }
  build(scene, casters, name) {
    const out = [], add = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.matrixAutoUpdate = false; x.name = name; Object.assign(x, o); scene.add(x); out.push(x); return x; }, cast = (g, m) => { const x = new THREE.Mesh(g, m); x.matrixAutoUpdate = false; casters.add(x); out.push(x); };
    if (this.p.n) { const g = this.p.geo(); add(g, mat.paint); cast(g, mat.paintD); } if (this.h.n) { const g = this.h.geo(); add(g, mat.hero); cast(g, mat.paintD); } if (this.d.n) add(this.d.geo(), mat.paint, { detail: true }); if (this.wet.n) add(this.wet.geo(), mat.wet, { wet: true }); if (this.s.n) add(this.s.geo(), this.sm || mat.sign, { sign: true }); if (this.leaf.n) { const g = this.leaf.geo(); add(g, mat.leaf); cast(g, mat.leafD); } if (this.flower.n) add(this.flower.geo(), mat.flower);
    if (this.halos.length) { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), n = this.halos.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4); this.halos.forEach((h, i) => { A.set(h.slice(0, 4), i * 4); B.set(h.slice(4), i * 4); }); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; const b = new THREE.Box3(), v = new THREE.Vector3(); for (const h of this.halos) b.expandByPoint(v.set(h[0], h[1], h[2])); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 4; add(g, mat.halo, { renderOrder: 20 }); }
    const t = (this.p.I.length + this.s.I.length + this.h.I.length + this.d.I.length) / 3 + (this.leaf.n + this.flower.n + this.halos.length) * 2; for (const b of [this.p, this.s, this.h, this.wet, this.d, this.leaf, this.flower]) for (const l of Object.values(b)) if (l instanceof Grow) l.done(); this.p = this.s = this.h = this.wet = this.d = this.leaf = this.flower = this.halos = null; return { name, meshes: out, tris: t };
  }
}

// ---------- plants ----------
const PAL = { oak: [0x8fbe58, 0x79ae58, 0xa6c95c], cedar: [0x5f9a68, 0x548f66, 0x6fa568], pine: [0x86b15c, 0x76a65e], maple: [0xe2603c, 0xd8483c, 0xee8844], plum: [0xb6cc6a, 0xa2c064], willow: [0xa8c66a, 0x94b866] };
/** A tree: bent trunk, real branches, and a crown of leaf cards grouped in clumps so light falls in big shapes. */
export function tree(k, x, y, z, o = {}) {
  const kind = o.kind || 'oak', R = rng(o.seed || 1), h = o.h || 6, r = o.r || 2.4, pal = PAL[kind].map(hexc), tile = { oak: 0, cedar: 7, pine: 2, maple: 4, plum: 3, willow: 1 }[kind], lean = (R() - .5) * .9, la = R() * 6.28; k.push(x, y, z); const top = [Math.cos(la) * lean * h * .2, h * .62, Math.sin(la) * lean * h * .2], bend = (R() - .5) * .5;
  k.tint(kind === 'pine' ? 0xd09a94 : 0xc8aca4, 1.25); const T = []; for (let i = 0; i <= 6; i++) { const s = i / 6; T.push([top[0] * s * s + Math.sin(s * 3.1) * bend, top[1] * s - .3 * (1 - s), top[2] * s * s + Math.sin(s * 2.6) * bend * .7]); } k.tube(T, h * .042, 8, L.woodv, h * .020, 1.4);
  const clumps = [], n = o.n || Math.round(5 + r * 1.7); for (let i = 0; i < n; i++) { const a = i / n * 6.2832 * 2.4 + R() * .8, q = i === 0 ? 0 : .42 + .42 * R(), yy = kind === 'cedar' ? h * (.30 + .68 * i / n) : h * (.58 + .34 * R()) + (i === 0 ? h * .12 : 0), rr = kind === 'cedar' ? r * (1.05 - .85 * i / n) : r * q; clumps.push([top[0] * .9 + Math.cos(a) * rr, yy, top[2] * .9 + Math.sin(a) * rr, kind === 'cedar' ? r * (.62 - .34 * i / n) : r * (.44 + .20 * R()) * (i === 0 ? 1.15 : 1)]); }
  for (const c of clumps) if (kind !== 'cedar') k.tube([T[4], [lerp(T[5][0], c[0], .5), lerp(T[5][1], c[1], .45), lerp(T[5][2], c[2], .5)], [c[0], c[1] - c[3] * .3, c[2]]], h * .013, 5, L.woodv, h * .003, 1.4);
  const cy = clumps.reduce((a, c) => a + c[1], 0) / n, sq = kind === 'pine' ? .42 : .78, dens = (o.dens || 1) * (kind === 'pine' ? 20 : 26);
  for (const c of clumps) { const m = Math.round(dens * (.6 + c[3] * .55)); for (let i = 0; i < m; i++) { const u = R() * 2 - .75, th = R() * 6.2832, cy1 = Math.max(-.75, Math.min(1, u)), s = Math.sqrt(1 - cy1 * cy1), d = .72 + .34 * R(), nx = Math.cos(th) * s, nz = Math.sin(th) * s, px = c[0] + nx * c[3] * d, py = c[1] + cy1 * c[3] * d * sq, pz = c[2] + nz * c[3] * d; let gx = nx * .7 + (px - top[0]) / r * .5, gy = cy1 * .8 + (py - cy) / (h * .3) * .35 + .18, gz = nz * .7 + (pz - top[2]) / r * .5; const ml = Math.hypot(gx, gy, gz) || 1, pc = pal[R() * pal.length | 0], v = .92 + R() * .16, w = k.w(px, py, pz), e = k.M.elements; gx /= ml; gy /= ml; gz /= ml; k.leaf.add(w[0], w[1], w[2], (o.card || (kind === 'pine' ? 1.35 : 1.15)) * (.75 + R() * .5) * (.75 + r * .12), e[0] * gx + e[4] * gy + e[8] * gz, e[1] * gx + e[5] * gy + e[9] * gz, e[2] * gx + e[6] * gy + e[10] * gz, (kind === 'pine' ? (R() - .5) * .5 : R() * 6.28), pc[0] * v, pc[1] * v, pc[2] * v, tile); } }
  k.pop(); return clumps;
}
/** Low bush hugging the ground. */
export function bush(k, x, y, z, r, o = {}) { const R = rng(o.seed || x * 13 + z * 7 | 0 || 3), c0 = (o.c || [0x86b45a, 0x74a858]).map(hexc), n = Math.round((o.dens || 14) * (.5 + r)); for (let i = 0; i < n; i++) { const a = R() * 6.28, u = Math.pow(R(), .7), s = Math.sqrt(1 - u * u), nx = Math.cos(a) * s, nz = Math.sin(a) * s, p = k.w(x + nx * r * .85, y + u * r * (o.sq || .7), z + nz * r * .85), c = c0[R() * c0.length | 0]; k.leaf.add(p[0], p[1], p[2], (.55 + R() * .4) * (.6 + r * .5), nx * .8, u + .25, nz * .8, R() * 6.28, c[0], c[1], c[2], o.tile ?? (R() < .5 ? 7 : 0)); } }
export function tuft(k, x, y, z, s, c, tile = 5) { const p = k.w(x, y, z), h = Array.isArray(c) ? c : hexc(c); k.leaf.add(p[0], p[1], p[2], s, 0, 1, 0, 0, h[0], h[1], h[2], tile, 1, 1); }
export function bloom(k, x, y, z, s, tile) { const p = k.w(x, y, z); k.flower.add(p[0], p[1], p[2], s, 0, 1, 0, 0, 1, 1, 1, tile, 1, 1); }

// ---------- signs ----------
const BR = '"Yuji Syuku"', GO = '"Zen Kaku Gothic New"', DE = '"Dela Gothic One"'; // brush, plain, heavy
export const NP = '"Yatra One"', US = '"Alfa Slab One"', SC = '"Yellowtail"'; // Nepali signs (also has Latin letters), American slab letters, diner script
export class Signs {
  constructor(scale = 1, tall = 4096) { this.c = document.createElement('canvas'); this.zw = 4096; this.zh = tall; this.c.width = this.zw * scale; this.c.height = this.zh * scale; this.x = this.c.getContext('2d'); this.x.scale(scale, scale); this.Y = 4; this.free = [[4, 4, this.zw - 4, this.zh * 4]]; this.m = new Map(); this.R = rng(77); }
  async fonts(txt) { const a = [...new Set(txt)].join(''); await Promise.race([Promise.all([`72px ${BR}`, `700 72px ${GO}`, `900 72px ${GO}`, `72px ${DE}`, `72px ${NP}`, `72px ${US}`, `72px ${SC}`].map(f => document.fonts.load(f, a).catch(() => 0))), new Promise(r => setTimeout(r, 6000))]); }
  /** Best free gap for a picture: keep the sheet short first, then the snuggest fit. */
  spot(w, h) {
    w += 6; h += 6; let best = null, sc = Infinity; for (const f of this.free) if (f[2] >= w && f[3] >= h) { const s = Math.max(0, f[1] + h - this.Y) * 1e4 + Math.min(f[2] - w, f[3] - h); if (s < sc) sc = s, best = f; }
    const [x, y] = best, n = []; this.Y = Math.max(this.Y, y + h); if (this.Y > this.zh) console.warn('sign sheet is full');
    for (const f of this.free) { const [a, b, c, d] = f; if (x >= a + c || x + w <= a || y >= b + d || y + h <= b) { n.push(f); continue; } if (x > a) n.push([a, b, x - a, d]); if (x + w < a + c) n.push([x + w, b, a + c - x - w, d]); if (y > b) n.push([a, b, c, y - b]); if (y + h < b + d) n.push([a, y + h, c, b + d - y - h]); }
    this.free = n.filter((r, i) => !n.some((q, j) => j !== i && q[0] <= r[0] && q[1] <= r[1] && q[0] + q[2] >= r[0] + r[2] && q[1] + q[3] >= r[1] + r[3] && (j < i || q.some((v, e) => v !== r[e])))); return [x, y];
  }
  uv(x, y, w, h) { const a = this.zw, b = this.zh; return [(x + 1) / a, 1 - (y + h - 1) / b, (x + w - 1) / a, 1 - (y + 1) / b]; }
  make(key, w, h, draw) { if (this.m.has(key)) return this.m.get(key); const [x, y] = this.spot(w, h), c = this.x; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); draw(c, w, h, this.R); c.restore(); const r = this.uv(x, y, w, h); r.ar = w / h; this.m.set(key, r); return r; }
  text(c, s, x, y, w, h, vert, font, wt = '') { const A = [...s], n = A.length; c.textAlign = 'center'; c.textBaseline = 'middle'; if (vert) { const z = Math.min(w, h / n); c.font = `${wt} ${z * .94}px ${font}`; A.forEach((q, i) => { c.save(); c.translate(x + w / 2, y + h * (i + .5) / n + z * .03); if ('ー〜'.includes(q)) c.rotate(Math.PI / 2); c.fillText(q, 0, 0); c.restore(); }); } else { let z = h; c.font = `${wt} ${z}px ${font}`; const m = c.measureText(s).width; if (m > w) { z *= w / m; c.font = `${wt} ${z}px ${font}`; } c.fillText(s, x + w / 2, y + h / 2 + z * .04); } }
  /** Painted board. */
  board(s, o = {}) {
    const vert = o.vert ?? false, n = [...s].length, w = o.w || (vert ? 88 : Math.max(150, n * 78)), h = o.h || (vert ? Math.max(170, n * 80 + 30) : 100), bg = o.bg || '#e9d3a2', fg = o.fg || '#2c2028', bd = o.bd || '#5a3a30';
    return this.make(`b${s}|${bg}|${fg}|${vert}|${w}|${h}|${o.sub || ''}`, w, h, (c, W, H, R) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { c.globalAlpha = .05 + R() * .07; c.fillStyle = R() < .5 ? '#fff6dc' : bd; const t = R() * (vert ? W : H), l = 30 + R() * 160, q = R() * (vert ? H : W) - 40; vert ? c.fillRect(t, q, 1 + R() * 4, l) : c.fillRect(q, t, l, 1 + R() * 4); } c.globalAlpha = 1; c.strokeStyle = bd; c.lineWidth = 9; c.strokeRect(4, 4, W - 8, H - 8); c.globalAlpha = .5; c.strokeStyle = '#fff3d0'; c.lineWidth = 1.5; c.strokeRect(10, 10, W - 20, H - 20); c.globalAlpha = 1; c.fillStyle = fg; const sh = o.sub ? H * .26 : 0; this.text(c, s, vert ? 12 : 16, 13, W - (vert ? 24 : 32), H - 26 - sh, vert, o.font || BR); if (o.sub) { c.font = `700 ${sh * .74}px ${GO}`; c.textAlign = 'center'; c.fillText(o.sub, W / 2, H - sh * .72 - 4); } });
  }
  /** Lantern skin: paper lit from inside, ribs, and one or two characters front and back. */
  paper(s, o = {}) {
    const red = o.red, k = `l${s}|${red}|${o.band || ''}`; return this.make(k, 392, 160, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H), q = red ? ['#8e1e1c', '#d8352a', '#ff7a3c', '#ff9c50', '#f05a30', '#a0221e'] : ['#b8743c', '#f2bc74', '#fff0c4', '#fff6da', '#ffd690', '#c8803e']; q.forEach((v, i) => g.addColorStop([0, .2, .48, .64, .84, 1][i], v)); c.fillStyle = g; c.fillRect(0, 0, W, H); if (o.band) { c.fillStyle = o.band; c.fillRect(0, 0, W, H * .13); c.fillRect(0, H * .87, W, H * .13); }
      c.fillStyle = red ? '#2a1018' : (o.fg || '#a8281f'); const n = [...s].length; for (const x of [0, W / 2]) this.text(c, s, x + W * .25 - 46, H * (n > 1 ? .13 : .22), 92, H * (n > 1 ? .74 : .56), n > 1, BR); c.strokeStyle = red ? 'rgba(90,10,20,.50)' : 'rgba(150,80,40,.42)'; c.lineWidth = 1.6; for (let i = 1; i < 15; i++) { c.beginPath(); c.moveTo(0, H * i / 15); c.lineTo(W, H * i / 15); c.stroke(); c.save(); c.strokeStyle = 'rgba(255,255,230,.22)'; c.translate(0, 2.4); c.stroke(); c.restore(); } });
  }
  /** Split door curtain. */
  noren(s, o = {}) { const bg = o.bg || '#27406e', fg = o.fg || '#f4ead2', n = [...s].length, w = o.w || Math.max(200, n * 84); return this.make(`n${s}|${bg}|${w}`, w, 110, (c, W, H, R) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 9) { c.globalAlpha = .10 + .12 * Math.sin(i * .16); c.fillStyle = i % 18 ? '#000' : '#fff'; c.fillRect(i, 0, 5, H); } c.globalAlpha = 1; c.fillStyle = fg; [...s].forEach((q, i) => this.text(c, q, W * i / n, H * .10, W / n, H * .80, false, o.font || BR)); const m = Math.max(2, n); for (let i = 1; i < m; i++) { c.clearRect(W * i / m - 1.6, H * .22, 3.2, H); } c.clearRect(0, 0, 3, H); c.clearRect(W - 3, 0, 3, H); }); }
  /** Anything else: draw it yourself. */
  pic(key, w, h, f) { return this.make('p' + key, w, h, (c, W, H, R) => f(c, W, H, R, this)); }
  image(im, key, w, h) { return this.make('i' + key, w, h, (c, W, H) => c.drawImage(im, 0, 0, W, H)); }
  texture() { const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
}
/** Outline of a w x d block with corners rounded by r (n = 1 cuts them off straight), centred on x, z. */
export const block = (w, d, r, n = 4, x = 0, z = 0) => { const P = []; for (const [sx, sz, a] of [[-1, 1, 1], [1, 1, .5], [1, -1, 0], [-1, -1, -.5]]) for (let i = 0; i <= n; i++) { const q = Math.PI * (a - .5 * i / n); P.push([x + sx * (w / 2 - r) + Math.cos(q) * r, z + sz * (d / 2 - r) + Math.sin(q) * r]); } return P; };
export { hexc, SZ, BR, GO, DE };
