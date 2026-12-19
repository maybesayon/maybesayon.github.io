// The great bridge: from the Texas shore between two stone towers with pointed arches into New York. The road is straight from -75 to 6, the sea lies at height 0.
import { L, rng, bush, tuft } from '../kit.js';
import { at, fwd, height, half, lerp, clamp } from '../route.js';
import { band, vn } from './sky.js';
export const TEXT = '';
const T1 = -46, T2 = -2, TOP = 30.2, CS = 6.35, A0 = -67.6, A1 = 19.4, MASON = 8.2, STEEL = 0x93ada2, LINE = 0x6a5f78, ST = L.limestone, Q = 2.6, STONE = 0xd9c6ae, PALE = 0xf0e2cc;
/** Height of the main cable above the sea at road position t. */
const cableY = t => { const side = (a, b, ya, yb) => { const k = clamp((t - a) / (b - a), 0, 1); return lerp(ya, yb, k) - 5.6 * k * (1 - k); }; return t < T1 ? side(A0, T1, height(A0) + 2, TOP) : t > T2 ? side(T2, A1, TOP, height(A1) + 2) : 16.9 + (TOP - 16.9) * ((t + 24) / 22) ** 2; };
const abs = (t, s, y) => { const p = at(t, s); p[1] = y; return p; };
const face = (k, t, dir = -1) => { const p = at(t), f = fwd(t); return k.face([p[0], 0, p[2]], [f[0] * dir, 0, f[2] * dir]); }; // local x runs across the road, y is height above the sea

function tower(k, T) {
  const yd = height(T), a0 = .75, a1 = 5.5, out = 8.9, d = 2.3, top = 33.2, ys = 24, w = a1 - a0, R = w * 1.2, N = 16, age = y => clamp(.84 + (y - yd) * .011, .78, 1.05);
  const arc = (u, g = 0) => { const M = Math.acos((R - w / 2) / (R + g)), q = (u < .5 ? u : 1 - u) * 2 * M, x = R - (R + g) * Math.cos(q); return [u < .5 ? a0 + x : a1 - x, ys + (R + g) * Math.sin(q)]; };
  const lo = x => yd + 2.7 + 3.2 * Math.sqrt(Math.max(0, 1 - (x / a1) ** 2)), hi = x => lo(x) + 1.0 + .5 * (1 - Math.abs(x) / a1), ribX = i => a1 * Math.sin((i / 22 - .5) * Math.PI);
  face(k, T);
  // flat walls cut to the arches: pts = [x, low edge, high edge]
  const cols = (pts, z, s) => { let b = null; for (const [x, y0, y1] of pts) { const u = x / Q + z * .37, i = k.v(x, y0, z, 0, 0, s, u, y0 / Q, ST, age(y0)); k.v(x, y1, z, 0, 0, s, u, y1 / Q, ST, age(y1)); if (b !== null) s > 0 ? k.out.I.push(b, i, i + 1, b, i + 1, b + 1) : k.out.I.push(b, i + 1, i, b, b + 1, i + 1); b = i; } };
  const jamb = (x, nx, y0, y1, dd = d) => k.quad([x, y0, nx * dd], [x, y0, -nx * dd], [x, y1, -nx * dd], [x, y1, nx * dd], ST, [0, y0 / Q, 2 * dd / Q, y1 / Q], age(y0), age(y1));
  const arch = Array.from({ length: N + 1 }, (_, i) => arc(i / N)), rib = Array.from({ length: 23 }, (_, i) => ribX(i));
  k.tint(STONE); for (const s of [1, -1]) { const z = s * d; for (const g of [-1, 1]) { cols(g > 0 ? [[a1, yd - 3, top], [out, yd - 3, top]] : [[-out, yd - 3, top], [-a1, yd - 3, top]], z, s); const P = arch.map(([x, y]) => [g * x, y, top]); cols(g > 0 ? P : P.reverse(), z, s); } cols([[-a0, hi(a0), top], [a0, hi(a0), top]], z, s); cols(rib.map(x => [x, lo(x), hi(x)]), s * (d - .25), s); }
  for (const g of [-1, 1]) { jamb(g * out, g, yd - 3, top); jamb(g * a1, -g, yd - 1.2, ys); jamb(g * a0, g, hi(a0) - .3, ys); k.surf(N, 2, (u, v) => { const q = arc(u); return [g * q[0], q[1], lerp(d, -d, v)]; }, ST, { uv: [4.4, 2 * d / Q], k: () => .9 }); }
  k.surf(22, 1, (u, v) => { const x = a1 * Math.sin((u - .5) * Math.PI); return [x, lo(x), lerp(d - .25, .25 - d, v)]; }, ST, { uv: [5, 1.6], k: () => .86 }); k.surf(22, 1, (u, v) => { const x = a1 * Math.sin((u - .5) * Math.PI); return [x, hi(x), lerp(d - .25, .25 - d, v)]; }, ST, { uv: [5, 1.6] });
  // round mouldings that follow the arches
  k.tint(PALE); for (const s of [1, -1]) { const z = s * (d + .05), m = (P, r) => k.tube(P, r, 7, ST); for (const g of [-1, 1]) { const A = []; for (let i = 0; i <= 20; i++) { const q = arc(i / 20); A.push([g * q[0], q[1], z]); } m([[g * a0, hi(a0), z], [g * a0, ys, z], ...A.slice(1, 11)], .17); m([...A.slice(10, 20), [g * a1, ys, z], [g * a1, yd + .1, z]], .17); m(Array.from({ length: 21 }, (_, i) => { const q = arc(i / 20, .62); return [g * q[0], q[1], z]; }), .13); } m(rib.map(x => [x, lo(x) + .08, s * (d - .2)]), .13); m(rib.map(x => [x, hi(x), s * (d - .2)]), .12);
    k.tube(Array.from({ length: 25 }, (_, i) => [Math.sin(i / 24 * 6.2832) * .84, 29.1 + Math.cos(i / 24 * 6.2832) * .84, z]), .13, 6, ST); k.push(0, 29.1, s * (d + .03), 0, s * Math.PI / 2, 0); k.tint(0x8d8496); k.disc(0, 0, 0, .8, 20, ST, 1, .8); k.pop(); k.tint(PALE); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.tube(Array.from({ length: 13 }, (_, j) => [Math.sin(a) * .40 + Math.sin(j / 12 * 6.2832) * .34, 29.1 + Math.cos(a) * .40 + Math.cos(j / 12 * 6.2832) * .34, z]), .05, 5, ST); } }
  // buttresses that step back as they rise
  const but = (xa, xb, st) => { for (const s of [1, -1]) st.forEach(([y0, y1, pr, nx]) => { const z0 = s * d, z1 = s * (d + pr), z2 = s * (d + nx), g = s > 0; k.tint(STONE); k.box(xa, y0, Math.min(z0, z1), xb, y1, Math.max(z0, z1), ST, { f: g ? 'flr' : 'klr', ao: [age(y0), age(y1)] }); k.tint(PALE); const A = [xa - .07, y1, z1 + s * .07], B = [xb + .07, y1, z1 + s * .07], C = [xb + .07, y1 + .9, z2], D = [xa - .07, y1 + .9, z2]; g ? k.quad(A, B, C, D, ST, [0, 0, .7, .4]) : k.quad(B, A, D, C, ST, [0, 0, .7, .4]); k.box(xa - .07, y1 - .16, Math.min(z0, z1 + s * .07), xb + .07, y1, Math.max(z0, z1 + s * .07), ST, { f: g ? 'flrb' : 'klrb' }); }); };
  for (const g of [-1, 1]) { const a = g > 0 ? 7.1 : -8.6, b = g > 0 ? 8.6 : -7.1; but(a, b, [[yd - 3, yd + 5.6, .95, .6], [yd + 5.6, ys - 1, .6, .32], [ys - 1, 30.2, .32, 0]]); } but(-.5, .5, [[hi(0) - .3, ys + .6, .30, 0]]);
  // ledges, brackets under the cornice, parapet and corner spires
  const ledge = (y, h, o) => { k.box(-out - o, y, -d - o, out + o, y + h, d + o, ST, { f: 'fklrtb' }); }; k.tint(PALE); for (const g of [-1, 1]) { const x0 = g > 0 ? a1 : -out - .16, x1 = g > 0 ? out + .16 : -a1; k.box(x0, ys - .2, -d - .16, x1, ys + .12, d + .16, ST); k.box(x0, yd + 1.2, -d - .2, x1, yd + 1.5, d + .2, ST); }
  ledge(31.55, .4, .5); ledge(31.95, .32, .72); k.tint(STONE); for (const s of [-1, 1]) for (let i = 0; i < 21; i++) { const x = lerp(-out + .2, out - .2, i / 20); k.box(x - .17, 30.9, s > 0 ? d : -d - .42, x + .17, 31.55, s > 0 ? d + .42 : -d, ST, { f: 'fklrb' }); } for (const g of [-1, 1]) for (let i = 0; i < 6; i++) { const z = lerp(-d + .2, d - .2, i / 5); k.box(g > 0 ? out : -out - .42, 30.9, z - .17, g > 0 ? out + .42 : -out, 31.55, z + .17, ST, { f: 'fklrb' }); }
  k.box(-out - .1, 32.2, -d - .1, out + .1, top, d + .1, ST, { f: 'fklr' }); k.tint(PALE); ledge(top, .26, .28); for (let i = 0; i < 12; i++) { const x = lerp(-out + .9, out - .9, i / 11); k.box(x - .42, top + .26, -d - .15, x + .42, top + .80, d + .15, ST); } for (const x of [-out, out]) for (const z of [-d, d]) { k.push(x, top + .2, z); k.lathe([[.62, 0], [.62, 1.2], [.74, 1.24], [.74, 1.42], [.50, 1.5], [.10, 3.5], [.17, 3.62], [.10, 3.78], [0, 3.9]], 8, ST, { su: 2, sv: 1.5 }); k.pop(); }
  for (const s of [1, -1]) for (const g of [-1, 1]) { const x = g * CS, z = s * (d + .02); k.tint(0x4d4558); k.box(x - .34, TOP - .55, Math.min(z, z - s * .1), x + .34, TOP + .55, Math.max(z, z - s * .1), ST); k.tint(PALE); k.tube([[x - .4, TOP - .6, z], [x - .4, TOP + .55, z], [x, TOP + .86, z], [x + .4, TOP + .55, z], [x + .4, TOP - .6, z]], .10, 6, ST); }
  // the pier in the water, pointed up and down stream
  const O = (a, b, c) => [[-a, b], [a, b], [c, 0], [a, -b], [-a, -b], [-c, 0]]; k.tint(STONE); k.prism(O(9.2, 3.1, 11.4), 1.9, yd - 2.9, ST, { cap: ST, ao: [.80, .9] }); k.tint(PALE); k.prism(O(9.5, 3.4, 11.8), yd - 3.2, yd - 2.8, ST, { cap: ST }); k.tint(0x9c9488); k.prism(O(10.2, 4.1, 12.9), -3, 1.6, ST, { cap: ST, ao: [.7, .8] }); k.tint(0x6f7f78); k.prism(O(10.3, 4.2, 13.0), -3, .55, ST, { cap: ST }); k.pop();
}

/** Main cables, hangers and the fan of stays between a and b. */
function web(k, a, b) {
  const n = Math.round((b - a) / 1.1); for (const g of [-1, 1]) { const P = []; for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n); P.push(abs(t, g * CS, cableY(t))); } k.tint(0x7c7086); k.tube(P, .20, 9, L.flat, .20, 3); }
  for (let t = Math.ceil(a / 1.9) * 1.9; t < b; t += 1.9) { const i = Math.abs(t - T1) < 3 || Math.abs(t - T2) < 3; k.tint(0x7d958b); k.tube([at(t, -CS - .12, -.46), at(t, CS + .12, -.46)], .13, 4, L.flat); if (i || t < A0 + 1 || t > A1 - 1) continue; for (const g of [-1, 1]) { const y = cableY(t); k.tint(LINE); k.tube([at(t, g * CS, -.4), abs(t, g * CS, y)], .034, 4, L.flat); } }
  for (const T of [T1, T2]) if (T >= a - 4 && T <= b + 4) for (const dir of [-1, 1]) for (const g of [-1, 1]) for (let j = 0; j < 10; j++) { const t = T + dir * (4.6 + j * 1.9); if (t < A0 + 1.5 || t > A1 - 1.5) continue; k.tint(LINE); k.tube([abs(T + dir * 2.35, g * (CS - .02), 29.5 - j * .17), at(t, g * (CS - .02), -.35)], .030, 4, L.flat); }
}

function lampPost(k, t, g) {
  const p = at(t, g * 5.28, .08), q = at(t, 0); k.face(p, [q[0] - p[0], 0, q[2] - p[2]]); k.tint(0x55685f); k.lathe([[.20, 0], [.20, .10], [.13, .18], [.15, .5], [.09, .62], [.06, 1.1], [.05, 3.5], [.09, 3.56], [.05, 3.66], [.03, 4.2], [.07, 4.28], [0, 4.5]], 10, L.flat); k.tube([[-.62, 3.5, 0], [0, 3.62, 0], [.62, 3.5, 0]], .03, 5, L.flat);
  for (const s of [-1, 1]) { k.tint(0x55685f); k.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 3.6; return [s * (.34 + Math.cos(a) * .22), 3.36 - Math.sin(a) * .16, 0]; }), .018, 4, L.flat); k.push(s * .62, 3.52, 0); k.lathe([[.06, 0], [.13, .05]], 10, L.flat); k.tint(0xfff2d4, 1, 1); k.lathe([[.12, .05], [.19, .16], [.205, .28], [.16, .42], [.08, .48]], 12, L.plaster); k.tint(0x55685f); k.lathe([[.14, .46], [.07, .55], [.02, .66], [0, .70]], 10, L.flat); k.pop(); k.halo(s * .62, 3.8, 0, 1.1, 0xffcf8a, .30); } k.lamp(0, 3.7, .3, 6.5, 0xffb868, .5); k.pop();
}

function deck(k, a, b) {
  const h = half, two = f => { for (const g of [-1, 1]) f(g); }, bar = (t0, t1, s0, s1, y0, y1, c, l = L.flat, o = { step: 3.8 }) => { k.tint(c); for (const [A, B] of [[[s0, y1], [s1, y1]], [[s1, y0], [s0, y0]], [[s0, y0], [s0, y1]], [[s1, y1], [s1, y0]]]) band(k, t0, t1, () => A, () => B, l, o); };
  k.tint(0xd8d0cc); band(k, a, b, t => [-h(t), 0], t => [h(t), 0], L.asphalt, { s: 5 }); two(g => { k.tint(0xcfc6bc); band(k, a, b, t => [g * h(t), 0], t => [g * h(t), .09], L.concrete); band(k, a, b, t => [g * h(t), .09], t => [g * (h(t) + .18), .09], L.concrete); k.tint(0xc4b8ae); band(k, a, b, t => [g * (h(t) + .18), .08], () => [g * 5.74, .08], L.concrete, { s: 2.2, step: 1.9 }); k.tint(0xf4b63e); band(k, a, b, () => [g * .07, .012], () => [g * .17, .012], L.flat); k.tint(0xf8f4ec); band(k, a, b, t => [g * (h(t) - .26), .012], t => [g * (h(t) - .38), .012], L.flat); });
  const e = Math.min(b, MASON); if (a < e) {
    two(g => { bar(a, e, g * 5.62, g * 5.80, 1.16, 1.30, STEEL); bar(a, e, g * 5.66, g * 5.76, .62, .69, STEEL); bar(a, e, g * 5.60, g * 5.84, -.62, .10, STEEL); bar(a, e, g * 4.9, g * 5.15, -2.5, -2.25, 0x7d958b); });
    k.tint(0x8b8690); band(k, a, e, () => [-5.7, -.32], () => [5.7, -.32], L.concrete);
    for (let t = Math.ceil(a / 1.9) * 1.9; t < e; t += 1.9) two(g => { k.tint(STEEL); k.tube([at(t, g * 5.71, .08), at(t, g * 5.71, 1.2)], .055, 4, L.flat); if (t + 1.9 <= e + 1) { k.tube([at(t, g * 5.71, .12), at(t + 1.9, g * 5.71, 1.18)], .032, 4, L.flat); k.tube([at(t, g * 5.71, 1.18), at(t + 1.9, g * 5.71, .12)], .032, 4, L.flat); } if (Math.round(t / 1.9) % 2 === 0) { k.tint(0x7d958b); k.tube([at(t, g * 5.02, -2.35), at(t + 1.9, g * 5.5, -.5), at(t + 3.8, g * 5.02, -2.35)], .08, 5, L.flat); k.tube([at(t, -5.02, -2.38), at(t, 5.02, -2.38)], .08, 4, L.flat); } });
  }
  for (let t = Math.ceil(a / 10.6) * 10.6 + 2; t < b - .5; t += 10.6) if (Math.abs(t - T1) > 3.4 && Math.abs(t - T2) > 3.4 && t > -65 && t < 21) two(g => lampPost(k, t, g));
}

/** Stone block beside the road that holds the cable ends. */
function anchor(k, t, dir) {
  const yd = height(t); face(k, t, dir); for (const g of [-1, 1]) { const a = g > 0 ? 5.95 : -9.3, b = g > 0 ? 9.3 : -5.95; k.tint(STONE); k.box(a, -3, -2.4, b, yd + 3.4, 2.4, ST, { ao: [.8, 1] }); k.tint(PALE); k.box(a - .16, yd - .1, -2.56, b + .16, yd + .3, 2.56, ST); k.box(a - .2, yd + 3.0, -2.6, b + .2, yd + 3.3, 2.6, ST); k.box(a - .34, yd + 3.3, -2.74, b + .34, yd + 3.62, 2.74, ST); k.push((a + b) / 2, yd + 3.62, 0); k.lathe([[2.6, 0], [2.2, .30], [.62, .95], [.62, 1.2]], 4, ST, { a: Math.PI / 4, su: 4, sv: 1 }); k.tint(0x55685f); k.lathe([[.16, 1.2], [.12, 1.5], [.30, 1.62]], 10, L.flat); k.tint(0xfff2d4, 1, 1); k.lathe([[.28, 1.62], [.42, 1.95], [.40, 2.25], [.20, 2.52]], 14, L.plaster); k.tint(0x55685f); k.lathe([[.30, 2.46], [.12, 2.72], [.03, 2.95], [0, 3.1]], 10, L.flat); k.pop(); k.halo((a + b) / 2, yd + 5.7, 0, 1.8, 0xffcf8a, .3);
    k.tint(0xb9a892); k.box(a + .55, yd + .9, 2.4, b - .55, yd + 2.6, 2.46, ST, { f: 'flrtb' }); } k.pop();
}

/** Masonry from the road down into the water, with blind arches and a stone parapet. */
function masonry(k, a, b) {
  for (const g of [-1, 1]) { k.tint(STONE); const n = Math.round((b - a) / 1.3); for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), A = abs(p, g * 5.95, -3), B = abs(q, g * 5.95, -3), C = at(q, g * 5.95, 1.0), D = at(p, g * 5.95, 1.0); k.quad(A, B, C, D, ST, [p / Q, 0, q / Q, (C[1] + 3) / Q], .8, 1); }
    band(k, a, b, () => [g * 5.55, .06], () => [g * 5.55, 1.0], ST, { s: Q }); k.tint(PALE); band(k, a, b, () => [g * 5.47, 1.0], () => [g * 6.06, 1.0], ST, { s: Q }); band(k, a, b, () => [g * 5.47, .84], () => [g * 5.47, 1.0], ST, { s: Q }); band(k, a, b, () => [g * 6.06, .84], () => [g * 6.06, 1.0], ST, { s: Q }); band(k, a, b, () => [g * 6.12, -.5], () => [g * 6.12, -.1], ST, { s: Q }); band(k, a, b, () => [g * 5.95, -.1], () => [g * 6.12, -.1], ST, { s: Q }); }
}

export async function build(Z) {
  Z.area(-70, -38, k => { deck(k, -70.3, -38); tower(k, T1); web(k, A0, -38); anchor(k, -67.2, 1); masonry(k, -70.6, -64.6); face(k, -64.6, 1); k.tint(STONE); k.box(-9.3, -3, -.5, 9.3, height(-65) - .4, 0, ST, { f: 'f', ao: [.78, .95] }); k.pop(); }, { big: true });
  Z.area(-38, -8, k => { deck(k, -38, -8); web(k, -38, -8); }, { big: true });
  Z.area(-8, 22, k => { deck(k, -8, 22.2); tower(k, T2); web(k, -8, A1); anchor(k, 19.2, -1); masonry(k, MASON, 22.4); face(k, MASON, -1); k.tint(STONE); k.box(-5.95, -3, -.5, 5.95, height(MASON) - .35, 0, ST, { f: 'f', ao: [.78, .95] }); k.pop(); }, { big: true });
  try { await (await import('./bridge2.js')).more(Z); } catch (e) { console.error('bridge2: ' + (e?.message || e)); }
}
