// The passage to Japan: a tiled tunnel out of New York, a rocky islet, then a stone causeway over the still sea.
import { L, GO, rng, tree, bush, tuft } from '../kit.js';
import { at, right, fwd, height, half, near, lerp, sm, clamp } from '../route.js';
import { ribbon, wall, sweep, toro, pole, landY } from '../town.js';
import { beside } from '../stops.js';
import { torii } from '../props.js';
export const TEXT = '海の道日本Sea roadJapan';

const TA = 187.78, TB = 232, TS = 233.2, RI = 4.5, SP = 2.3, BH = 3.3, WARM = 0xffb860, TOPY = 6.9;
const ex = t => 4 * sm(clamp((t - 278) / 5, 0, 1)) * (1 - sm(clamp((t - 293) / 5, 0, 1))); // wider on the right for the rest stop
const hr = t => half(t) + ex(t);
const arc = (a, b, n, d = 0) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [Math.cos(q) * (RI - d), SP + Math.sin(q) * (BH - d * .7)]; });
const SUN = [Math.sin(-38 * Math.PI / 180), -Math.cos(-38 * Math.PI / 180)];
const GATE = (() => { const e = at(245, -1), D = 42; return [e[0] + SUN[0] * D, 0, e[2] + SUN[1] * D]; })();

// ---------- tile pictures ----------
function mosaic(c, W, H, T, draw) {
  const w = Math.round(W / T), h = Math.round(H / T), o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); draw(g, w, h);
  const d = g.getImageData(0, 0, w, h).data; c.fillStyle = '#cfc4ac'; c.fillRect(0, 0, W, H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; c.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; c.fillRect(x * T + .8, y * T + .8, T - 1.6, T - 1.6); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x * T + .8, y * T + .8, T - 1.6, 1.8); }
  c.strokeStyle = '#4a3a44'; c.lineWidth = 7; c.strokeRect(3, 3, W - 6, H - 6);
}
const skyline = (g, w, h) => { const R = rng(5), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#46569c'); gr.addColorStop(.7, '#f4a77c'); gr.addColorStop(1, '#ffd9a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); let x = 0; while (x < w) { const bw = 3 + R() * 6 | 0, bh = 4 + R() * (h - 8) | 0, sp = Math.abs(x - w * .55) < 3; g.fillStyle = R() < .5 ? '#2c2a4c' : '#3c3458'; g.fillRect(x, h - bh, bw, bh); if (sp) g.fillRect(x + 1, 1, 1, h); for (let y = h - bh + 1; y < h - 1; y += 2) for (let xx = x + 1; xx < x + bw - 1; xx += 2) if (R() < .4) { g.fillStyle = '#ffd070'; g.fillRect(xx, y, 1, 1); } x += bw + (R() < .3 ? 1 : 0); } };
const waves = (g, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.sin(x * .32 + y * .55 + Math.sin(x * .12) * 2.2 + Math.sin(y * .9) * .4); g.fillStyle = v > .8 ? '#f6f2e8' : v > .25 ? '#6fa6d0' : v > -.35 ? '#3a78b4' : '#244f8e'; g.fillRect(x, y, 1, 1); } };
const word = (bg, fg, txt, sunx) => (g, w, h, me) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#d8352c'; g.beginPath(); g.arc(w * sunx, h / 2, h * .36, 0, 7); g.fill(); g.fillStyle = fg; me.text(g, txt, w * .3, 1, w * .42, h - 2, false, GO, '900'); };

// ---------- the tunnel ----------
function tunnel(k, Z, a, b, band, pics) {
  const o = { step: 2, smooth: true };
  k.tint(0xf4ead2); sweep(k, a, b, [[RI, .2], [RI, SP], ...arc(.08, .45, 4)], L.tile, { ...o, s: 1.5 }); sweep(k, a, b, [...arc(Math.PI - .45, Math.PI - .08, 4), [-RI, SP], [-RI, .2]], L.tile, { ...o, s: 1.5 });
  k.tint(0xe6d8bc); sweep(k, a, b, arc(.45, Math.PI - .45, 14), L.plaster, { ...o, s: 6 });
  k.tint(band); sweep(k, a, b, [[RI - .02, .42], [RI - .02, .76]], L.flat); sweep(k, a, b, [[-RI + .02, .76], [-RI + .02, .42]], L.flat);
  k.tint(0x5a4a50); sweep(k, a, b, [[RI - .02, 2.28], [RI - .02, 2.4]], L.flat); sweep(k, a, b, [[-RI + .02, 2.4], [-RI + .02, 2.28]], L.flat);
  k.out = k.wet; k.tint(0xffffff, .92); ribbon(k, a, b + .02, t => [-half(t) - .08, 0, half(t) + .08, 0], L.asphalt, { s: 5 }); k.out = k.p;
  k.tint(0xb8aeb4); sweep(k, a, b, t => [[half(t) + .08, 0], [half(t) + .08, .24], [RI, .24]], L.concrete, { s: 3 }); sweep(k, a, b, t => [[-RI, .24], [-half(t) - .08, .24], [-half(t) - .08, 0]], L.concrete, { s: 3 });
  k.tint(0xf2eee6, .95); for (const s of [-1, 1]) ribbon(k, a, b, t => [s * (half(t) - .3) - .07, .012, s * (half(t) - .3) + .07, .012], L.flat); k.tint(0xf0b030); ribbon(k, a, b, () => [-.07, .012, .07, .012], L.flat);
  k.tint(0x4a4250); for (const t of [201, 211, 221]) if (t > a && t < b) { const A = arc(.02, Math.PI - .02, 18, .05); for (let i = 0; i < A.length - 1; i++) { const p = [at(t - .2, ...A[i]), at(t + .2, ...A[i]), at(t + .2, ...A[i + 1]), at(t - .2, ...A[i + 1])]; k.quad(p[1], p[0], p[3], p[2], L.flat, [0, 0, .1, .2]); } }
  k.tint(0x3a343e); for (const [s, y, r] of [[-RI + .13, 2.62, .05], [-RI + .13, 2.8, .035], [RI - .13, 2.66, .06]]) { const P = []; for (let t = a; t <= b + .01; t += 3) P.push(at(t, s, y + Math.sin(t * .9) * .015)); k.tube(P, r, 5, L.flat); }
  for (let t = TA + 2.4; t < TB - 1; t += 4.4) if (t >= a && t < b) for (const s of [-1, 1]) { const q = .98, p = at(t, s * Math.cos(q) * (RI - .14), SP + Math.sin(q) * (BH - .14)); k.face(p, fwd(t)); k.push(0, 0, 0, 0, 0, s * (q - Math.PI / 2)); k.tint(0x4a444e); k.box(-.17, -.02, -.62, .17, .1, .62, L.flat); k.tint(0xffc070, 1.05, 1); k.box(-.12, -.05, -.56, .12, -.015, .56, L.paper); k.pop(); k.halo(0, -.1, 0, 1.25, WARM, .5); k.pop(); k.lamp(...at(t, s * 2.7, 3.0), 6.4, WARM, .64); }
  for (const [t, key] of pics) for (const s of [-1, 1]) { beside(k, t, s * (RI - .04), .95); k.sign(Z.pics[key], 0, 0, .01, 6.6, 1.4, .3); k.pop(); }
}
function portal(k, Z) {
  k.face(at(TB, 0, 0), fwd(TB));
  k.tint(0xd8d0d4); sweep(k, TB - .02, TS + .01, [[RI, -.4], [RI, SP], ...arc(.0, Math.PI, 20), [-RI, SP], [-RI, -.4]], L.stonewall, { step: 1.2, smooth: true, s: 2 });
  k.pop(); k.face(at(TB, 0, 0), fwd(TB)); const z = TS - TB;
  for (const sg of [-1, 1]) k.box(sg * (RI + 1.7), -4, 0, sg * RI, SP, z, L.stonewall, { f: 'fklr' }), k.box(sg * (RI + 1.7), -4, 0, sg * RI, SP, z, L.stonewall, { f: 'f' });
  k.tint(0xd8d0d4); for (let i = 0; i < 40; i++) { const a0 = i / 40 * Math.PI, a1 = (i + 1) / 40 * Math.PI, A = [RI * Math.cos(a0), SP + BH * Math.sin(a0), z], B = [RI * Math.cos(a1), SP + BH * Math.sin(a1), z], C = [B[0], TOPY, z], D = [A[0], TOPY, z]; k.quad(A, B, C, D, L.stonewall, [A[0] / 3, 0, B[0] / 3, 1]); k.quad(B, A, D, C, L.stonewall, [A[0] / 3, 0, B[0] / 3, 1]); }
  k.tint(0x6a5448); k.box(-1.9, 5.72, z, 1.9, 6.82, z + .1, L.beam); const r = Z.S.board('海の道', { bg: '#2e1c14', fg: '#f4e4b4', bd: '#b88a44', sub: 'Sea road' }); k.sign(r, 0, 5.78, z + .11, 3.7, 1.0, .25);
  k.tint(0x58606c); k.push(0, 0, z * .5 + .1); k.gable(RI * 2 + 4.2, z + 1.6, TOPY, { over: .4, side: .4, pitch: .3, lift: .08 }); k.pop();
  k.tint(0x9a8e92); for (const sg of [-1, 1]) k.cyl(sg * (RI + 1.9), -4, .5, .5, .42, 4.8, 10, L.stonewall); k.pop();
}

// ---------- the islet ----------
const isl = { top: t => t < TS ? 6.5 : 6.5 * (1 - sm(clamp((t - TS) / 11, 0, 1))) + 1.1 * sm(clamp((t - TS) / 11, 0, 1)) * (1 - sm(clamp((t - 244) / 16, 0, 1))), K: t => t < TS ? 0 : 1, R: t => lerp(12, half(t) + .6, sm(clamp((t - 238) / 24, 0, 1))), c: t => half(t) + .5 };
function Yi(t, s) {
  const a = Math.abs(s), h = height(t), R = isl.R(t), c = isl.c(t), K = isl.K(t), x = Math.min(1, a / R), p = (a - c) / Math.max(.01, R - c);
  const E = (h + isl.top(t)) * Math.pow(Math.max(0, 1 - x * x), .6) * (1 + .06 * Math.sin(t * .35 + s * .9) + .04 * Math.sin(t * .8 - s * 1.7)) - .9 * sm(clamp((a - R) / 1.2, 0, 1));
  const cut = a < c ? h - .05 : lerp(h - .05, E, sm(clamp(p / .14, 0, 1))); return lerp(E, cut, K);
}
const icols = t => { const R = isl.R(t), sc = isl.c(t) * isl.K(t), W = R + 1.2 - sc, r = [0, .06, .14, .24, .36, .5, .64, .78, .9, 1].map(f => sc + f * W); return [...r.map(v => -v).reverse(), ...r]; };
function patch(k, t0, t1, st, cols, Y, l, ka = 1) {
  const n = Math.max(1, Math.ceil((t1 - t0) / st)), b = k.out.n; let m = 0;
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, S = cols(t); m = S.length; for (const s of S) { const y = Y(t, s), p = at(t, s), gx = (Y(t, s + .6) - Y(t, s - .6)) / 1.2, gz = (Y(t + .6, s) - Y(t - .6, s)) / 1.2, R = right(t), F = fwd(t), q = Math.hypot(gx, 1, gz); k.v(p[0], y, p[2], (-R[0] * gx - F[0] * gz) / q, 1 / q, (-R[2] * gx - F[2] * gz) / q, s / 5, t / 5, l, ka); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = b + i * m + j, c = a + m; k.out.I.push(a, a + 1, c, a + 1, c + 1, c); }
}
function rock(k, x, y, z, r, hgt, seed, tint = 0xb4a8ac) {
  const R = rng(seed), p = [R() * 6, R() * 6, R() * 6]; k.tint(tint);
  k.surf(14, 12, (u, v) => { const a = v * 6.2832, ra = r * (1 + .22 * Math.sin(2 * a + p[0]) + .12 * Math.sin(5 * a + p[1])), rr = u * ra, yy = -2 + (hgt + 2) * Math.pow(1 - u * u, 1.1) * (1 + .18 * Math.sin(3 * a + p[2]) * (1 - u)); return [x + Math.cos(a) * rr, y + yy, z + Math.sin(a) * rr]; }, L.rock, { flip: true, uv: [2, 2] });
}
function pine(k, x, y, z, h, seed) { k.push(x, y, z, 0, 0, -.2 - (seed % 3) * .05); tree(k, 0, 0, 0, { kind: 'pine', h, r: h * .38, seed, card: 1.25, dens: .9 }); k.pop(); }

// ---------- the great gate ----------
function bigTorii(k, H = 10, W = 7.4) {
  const red = 0xd8452c, dark = 0x2a2430;
  for (const x of [-W / 2, W / 2]) { k.tint(red, 1.04); k.tube([[x * 1.05, -1.6, 0], [x * .97, H * .83, 0]], .52, 16, L.lacquer, .40); k.tint(0x4a4a3c); k.tube([[x * 1.05, -1.6, 0], [x * 1.045, .85, 0]], .545, 14, L.lacquer, .535); k.tint(0xd8d0c0, .9); k.tube([[x * 1.045, .55, 0], [x * 1.045, .75, 0]], .56, 12, L.lacquer, .56); k.tint(dark); k.tube([[x * 1.02, H * .74, 0], [x * 1.01, H * .765, 0]], .47, 14, L.lacquer, .47); }
  k.tint(red, 1.04); k.box(-W / 2 - .7, H * .64, -.22, W / 2 + .7, H * .64 + .44, .22, L.lacquer, { g: 'x' }); k.tint(dark); for (const x of [-W / 2 * 1.03 - .36, W / 2 * 1.03 + .36]) k.box(x - .1, H * .64 - .06, -.26, x + .1, H * .64 + .5, .26, L.lacquer);
  k.tint(red, 1.04); k.box(-.2, H * .64 + .44, -.17, .2, H * .83 + .08, .17, L.lacquer); k.tint(0x2a2430); k.box(-.48, H * .7, .13, .48, H * .8, .2, L.lacquer); k.tint(0xd8aa50); k.box(-.52, H * .7 - .04, .17, .52, H * .7, .22, L.lacquer); k.box(-.52, H * .8, .17, .52, H * .84, .22, L.lacquer);
  const n = 16, X = q => q * (W / 2 + 1.5), Y = q => H * .83 + .75 * q * q;
  for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, b = (i + 1) / n * 2 - 1, bar = (y0, y1, d, c) => { k.tint(c, c === dark ? 1 : 1.04); const A = [X(a), Y(a) + y0], B = [X(b), Y(b) + y0], C = [X(b), Y(b) + y1], D = [X(a), Y(a) + y1], uv = [a, 0, b, .4]; k.quad([A[0], A[1], d], [B[0], B[1], d], [C[0], C[1], d], [D[0], D[1], d], L.lacquer, uv); k.quad([B[0], B[1], -d], [A[0], A[1], -d], [D[0], D[1], -d], [C[0], C[1], -d], L.lacquer, uv); k.quad([D[0], D[1], d], [C[0], C[1], d], [C[0], C[1], -d], [D[0], D[1], -d], L.lacquer, uv); k.quad([B[0], B[1], d], [A[0], A[1], d], [A[0], A[1], -d], [B[0], B[1], -d], L.lacquer, uv); }; bar(-.12, .42, .38, red); bar(.42, .72, .56, dark); }
  for (const e of [-1, 1]) { k.tint(dark); const x = e * X(1); k.quad([x, Y(1) - .12, -.38], [x, Y(1) - .12, .38], [x, Y(1) + .72, .56], [x, Y(1) + .72, -.56], L.lacquer); k.quad([x, Y(1) - .12, .38], [x, Y(1) - .12, -.38], [x, Y(1) + .72, -.56], [x, Y(1) + .72, .56], L.lacquer); }
  const P = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; P.push([u * (W / 2 - .3), H * .78 - .55 * (1 - u * u), .42]); } k.tint(0xcdb97c); k.tube(P, .17, 8, L.woodh); k.tint(0xb8a468); for (const e of [-1, 1]) k.tube([[e * (W / 2 - .3), H * .78, .42], [e * (W / 2 - .15), H * .78 - .9, .42]], .12, 6, L.woodh, .07);
  k.tint(0xfaf6ee, 1.05); for (const u of [-.8, -.4, 0, .4, .8]) { const x = u * (W / 2 - .3), y = H * .78 - .55 * (1 - u * u) - .1, w = .13; for (const [ya, yb, dx] of [[0, .34, 0], [.34, .68, .08]]) { const A = [x - w, y - ya, .45], B = [x + w, y - ya, .45], C = [x + w + dx, y - yb, .47], D = [x - w + dx, y - yb, .47]; k.quad(A, B, C, D, L.paper, [0, 0, 1, 1]); k.quad(B, A, D, C, L.paper, [0, 0, 1, 1]); } }
}
function boat(k, x, z, ry, len, c, seed) {
  const R = rng(seed), hull = (u, v) => { const w = len * .17 * Math.pow(Math.sin(Math.PI * (u * .94 + .03)), .6), dp = len * .1 * Math.pow(Math.sin(Math.PI * (u * .96 + .02)), .5), q = v * Math.PI, deck = len * .06 * Math.pow(2 * u - 1, 2); return [(u - .5) * len, deck - dp * Math.sin(q), w * Math.cos(q)]; };
  k.push(x, .3, z, ry); k.tint(c); k.surf(12, 8, hull, L.woodh, { flip: true, uv: [2, 1] }); k.tint(0x7a6a5a); k.surf(12, 8, (u, v) => { const p = hull(u, v); return [p[0], p[1] - .07, p[2] * .94]; }, L.woodh, { uv: [2, 1] }); k.tint(0xe8e0d0); k.box(-len * .08, -.02, -len * .13, len * .08 + .1, .08, len * .13, L.woodh); k.tint(c); k.tube([[len * .5, .18, 0], [len * .56, .3, 0]], .05, 6, L.woodv); k.pop();
}
function island(k, x, z, r, hgt, seed, tint) { const R = rng(seed), p = [R() * 6, R() * 6, R() * 6]; k.tint(tint); k.surf(22, 16, (u, v) => { const a = v * 6.2832, ra = r * (1 + .22 * Math.sin(2 * a + p[0]) + .12 * Math.sin(5 * a + p[1])), yy = -3 + (hgt + 3) * Math.pow(1 - u * u, 1.2) * (1 + .22 * Math.sin(3 * a + p[2]) * (1 - u)); return [x + Math.cos(a) * u * ra, yy, z + Math.sin(a) * u * ra]; }, L.grass, { flip: true, uv: [8, 8] }); }
function gull(k) { k.tint(0xfff6ee, 1.1); for (const s of [-1, 1]) { const A = [0, 0, .16], B = [0, 0, -.18], C = [s * .62, .13, -.2], D = [s * .3, .06, .02]; k.tri(A, D, B, L.flat); k.tri(A, B, D, L.flat); k.tri(D, C, B, L.flat); k.tri(D, B, C, L.flat); } k.tube([[0, 0, .24], [0, 0, -.22]], .05, 6, L.flat, .02); }

// ---------- road top, street ----------
function street(k, t0, t1) {
  const w = half, ap = t => lerp(.3, 5.4, sm(clamp((t - 322) / 14, 0, 1)));
  k.out = k.wet; k.tint(0xffffff, 1.0); ribbon(k, t0, t1, t => [-w(t) + .1, .0, w(t) - .1, .0], L.paving, { s: 2.3 }); k.out = k.p; k.tint(0xd8d2dc, .82);
  for (const s of [-1, 1]) { const f = t => { const a = s * (w(t) - .1), b = s * (w(t) + .22); return s < 0 ? [b, -.05, a, -.05] : [a, -.05, b, -.05]; }; ribbon(k, t0, t1, f, L.concrete, { s: 2, ka: .6, kb: .6 }); const g = t => { const a = s * (w(t) + .22), b = s * (w(t) + ap(t)); return s < 0 ? [b, .10, a, .10] : [a, .10, b, .10]; }; k.out = k.wet; ribbon(k, t0, t1, g, L.paving, { s: 1.9, ka: s < 0 ? .72 : 1, kb: s < 0 ? 1 : .72 }); k.out = k.p; wall(k, t0, t1, t => s * (w(t) + .22), -.06, .10, L.concrete, -s, { s: 2 }); }
}
const shore = (t, a, e) => Math.max(-.7, height(t) - .1 - 3.8 * sm(clamp((a - e) / 2.6, 0, 1)));
const YR = (t, s) => lerp(shore(t, s, hr(t) + .4), landY(t, s), sm(clamp((t - 296) / 42, 0, 1)));
const YL = (t, s) => lerp(shore(t, -s, half(t) + .4), landY(t, s), sm(clamp((t - 312) / 26, 0, 1)));
const colsR = t => { const e = hr(t) + .4; return [e, e + 1.2, e + 2.6, ...[9, 12, 16, 21, 28, 37, 48, 62, 80, 105, 140].map((v, i) => Math.max(v, e + 3.2 + i * .8))]; };
const colsL = t => { const e = half(t) + .4; return [e, e + 1.2, e + 2.6, ...[9, 11, 13, 16, 20, 26].map((v, i) => Math.max(v, e + 3.2 + i * .8))].map(v => -v).reverse(); };

export async function build(Z) {
  const small = Z.small, R = rng(77), tuftC = [0x8fa860, 0x7a9a50, 0xa8b070];
  Z.pics = {
    sky: Z.S.pic('searoad-skyline', 726, 154, (c, W, H) => mosaic(c, W, H, 9, skyline)), wave: Z.S.pic('searoad-waves', 726, 154, (c, W, H) => mosaic(c, W, H, 9, waves)),
    nihon: Z.S.pic('searoad-nihon', 726, 154, (c, W, H, r, me) => mosaic(c, W, H, 9, (g, w, h) => word('#1f2f6a', '#f4eede', '日本', .16)(g, w, h, me))), japan: Z.S.pic('searoad-japan', 726, 154, (c, W, H, r, me) => mosaic(c, W, H, 9, (g, w, h) => word('#f0e6d0', '#b8302a', 'Japan', .84)(g, w, h, me))),
  };
  Z.area(TA, 211, k => tunnel(k, Z, TA, 211, 0x2f8f8a, [[205, 'sky'], [197, 'sky']]), { see: [22, 375] });
  Z.area(211, TS, k => tunnel(k, Z, 211, TB, 0xc8352c, [[217, 'nihon'], [225, 'japan']]), { see: [22, 375] });
  Z.pics.sky && 0;
  Z.area(188.4, TS, k => patch(k, 188.4, TS - .05, 2, icols, Yi, L.rock, 1), { big: true });
  Z.area(TB - 1, TS + 2, k => { portal(k, Z); k.face(at(TB + .5), fwd(TB + .5)); k.tint(0xb8a8a4); k.box(-11, -1.2, -1.6, 11, -.04, 1.4, L.rock); k.pop(); }, { big: true });
  Z.area(TA - 1, TA + 2, k => { k.face(at(TA + .06), fwd(TA)); k.tint(0xd2bda6); for (const q of [-1, 1]) k.box(Math.min(q * 3.4, q * 4.9), -.5, -.1, Math.max(q * 3.4, q * 4.9), -.015, .5, L.stonewall); for (const q of [-1, 1]) k.box(Math.min(q * 4.16, q * 4.7), -.4, -.04, Math.max(q * 4.16, q * 4.7), .24, .06, L.plaster); k.pop(); }, { see: [22, 220] }); // no water in the corners of either mouth
  Z.area(TS, 264, k => {
    patch(k, TS, 264, 2, icols, Yi, L.rock, 1);
    for (const [t, s, h] of [[238, 7, 8], [244, 8, 7.5], [249.5, 6.4, 6], [240, 10.4, 5.5], [252, 9, 6]]) pine(k, ...at(t, s).map((v, i) => i === 1 ? Yi(t, s) - .3 : v), h, t | 0);
    for (let t = 236; t < 260; t += 3.4) for (const s of [-1, 1]) { const q = isl.R(t) + .1, p = at(t, s * q); rock(k, p[0], 0, p[2], 1 + R() * 1.4, .5 + R() * 1.1, t * 3 + s | 0, R() < .5 ? 0xaaa0aa : 0xc0b4b0); }
    for (let i = 0; i < (small ? 40 : 90); i++) { const t = TS + 2 + R() * 24, s = (R() < .5 ? -1 : 1) * (isl.c(t) + .8 + R() * 6), y = Yi(t, s); if (y > .6) { const p = at(t, s); tuft(k, p[0], y - .05, p[2], .5 + R() * .5, tuftC[i % 3]); } }
  }, { big: true });
  // causeway
  for (const [a, b] of [[TB - .1, 262], [262, 296], [296, 322]]) Z.area(a, b, k => {
    k.tint(b > 300 ? [.97, 1.0, 1.06] : [.92, .98, 1.1]); ribbon(k, a, b + .02, t => [-half(t), 0, hr(t), 0], L.paving, { s: 2.6 }); k.tint(0xb4b0b8); for (const s of [-1, 1]) ribbon(k, a, b + .02, t => s < 0 ? [-half(t), .012, -half(t) + .55, .012] : [hr(t) - .55, .012, hr(t), .012], L.stonewall, { s: 1.6 });
    const k0 = Math.max(a, 250), kw = (p, t) => .5 + .5 * clamp((p[1] + height(t)) / 1.5, 0, 1); k.tint(0xd8d0d4);
    if (b > k0) { sweep(k, k0, b + .02, t => [[hr(t), 0], [hr(t), .22], [hr(t) + .3, .22], [hr(t) + .3, -(height(t) + .9)]], L.stonewall, { step: 2, k: kw, s: 2 }); sweep(k, k0, b + .02, t => [[-half(t) - .3, -(height(t) + .9)], [-half(t) - .3, .22], [-half(t), .22], [-half(t), 0]], L.stonewall, { step: 2, k: kw, s: 2 }); }
    for (let t = a + .5; t < b; t += 1.5 + R() * .6) for (const s of [-1, 1]) { const q = s < 0 ? -half(t) + .1 - R() * .5 : hr(t) - .1 + R() * .4; if (R() < .8) { const p = at(t, q, .2); tuft(k, p[0], p[1], p[2], .38 + R() * .3, tuftC[R() * 3 | 0]); } }
    for (const [t, s] of [[256, 1], [270, -1], [305, -1], [312, 1], [326, -1]]) if (t >= a && t < b) { const q = s * (hr(t) + .9); k.face(at(t, q, 0), fwd(t)); k.tint(0xc8c0c4); k.box(-.8, -height(t) - .7, -.8, .8, .22, .8, L.stonewall); k.push(0, .22, 0); toro(k, 1.6); k.pop(); k.pop(); }
  }, { big: true });
  Z.area(322, 338.01, k => street(k, 322, 338.01), { big: true });
  // poles and wires
  Z.area(TS, 338, k => { let W0 = null; for (const t of [238, 262, 286, 310, 334]) { const s = -(half(t) + .9); k.face(at(t, s, 0), fwd(t)); k.tint(0xc8c0c4); k.box(-.8, -height(t) - .7, -.8, .8, .22, .8, L.stonewall); k.pop(); const W = pole(k, t, s, .22, 7.8); if (W0) W.forEach((w, i) => k.cable(W0[i], w, .7, .014, 10)); W0 = W; } }, { big: true });
  // hill on the right, apron on the left, trees
  Z.area(296, 338.01, k => {
    k.tint(0x9ab890, .9); patch(k, 296, 338, 4, colsR, YR, L.grass, 1); k.tint(0xa0a890, .9); patch(k, 312, 338, 3, colsL, YL, L.grass, 1);
    const kinds = ['cedar', 'cedar', 'maple', 'pine', 'oak'], n = small ? 20 : 40;
    for (let i = 0; i < n; i++) { const t = 303 + R() * 34, s = 9 + Math.pow(R(), 1.4) * 46, y = YR(t, s), p = at(t, s); if (y - height(t) > .3 + (t - 303) * .02 || s > 20) tree(k, p[0], y - .2, p[2], { kind: kinds[R() * 5 | 0], h: 6 + R() * 5, r: 1.8 + R() * 1.3, seed: t * 31 + s | 0, dens: .62, card: 1.5 }); }
    for (let i = 0; i < (small ? 30 : 70); i++) { const t = 298 + R() * 40, e = hr(t) + .6 + R() * 6, y = YR(t, e), p = at(t, e); if (y > .3) tuft(k, p[0], y - .05, p[2], .5 + R() * .6, tuftC[i % 3]); }
  }, { big: true });
  // the great gate
  const tg = near(GATE[0], GATE[2]).t; Z.G = GATE;
  Z.area(tg - 20, tg + 20, k => { k.face(GATE, [SUN[0], 0, SUN[1]]); k.push(0, 0, 0, 0, 0, 0, 1.2); bigTorii(k, 10, 7.4); k.pop(); k.pop(); for (let i = 0; i < 5; i++) { const a = i * 1.3, r = 3.4 + (i % 2) * 1.3; rock(k, GATE[0] + Math.cos(a) * r * .7, 0, GATE[2] + Math.sin(a) * r, .6 + R() * .5, .1 + R() * .35, 40 + i, 0x8c8490); } }, { big: true });
  // boats at a post
  const bp = at(255, -8.6); Z.area(246, 266, k => { k.tint(0x6a5444); k.tube([[bp[0], -2.5, bp[2]], [bp[0] + .05, 1.6, bp[2]]], .13, 8, L.woodv); k.tint(0x2a2430); k.tube([[bp[0], 1.5, bp[2]], [bp[0] + .05, 1.62, bp[2]]], .17, 8, L.woodv); boat(k, bp[0] + 2.3, bp[2] + .9, 2.7, 4.2, 0x6a4a3a, 1); boat(k, bp[0] - 1.6, bp[2] + 2.4, .5, 3.4, 0x4a5a64, 2); for (const [x, z] of [[2.3, .9], [-1.6, 2.4]]) { k.tint(0xcdb97c); k.tube([[bp[0] + .1, 1.0, bp[2]], [bp[0] + x * .5, .7, bp[2] + z * .5], [bp[0] + x * .8, .5, bp[2] + z * .8]], .025, 5, L.woodh); }
    for (let i = 0; i < 6; i++) { const p = at(252 + i * 5.5, -(half(252) + 2.5 + (i % 3) * 3.4)); k.tint(0x5a4a40); k.tube([[p[0], -2.5, p[2]], [p[0] + .06 * (i % 2 ? 1 : -1), .9 + (i % 3) * .3, p[2]]], .09, 7, L.woodv); } }, { big: true });
  // shrine on a rock, one old pine
  const sp = at(271, 21); Z.area(262, 282, k => { rock(k, sp[0], 0, sp[2], 5.2, 2.5, 9, 0xa89ca0); const f = at(268, 0).map((v, i) => v - sp[i === 1 ? 1 : i]); const top = [sp[0], 2.4, sp[2]]; k.face(top, [-f[0], 0, -f[2]].map(v => v)); k.tint(0xb8b0b0); k.box(-1.0, -.15, -.8, 1.0, .25, .8, L.stonewall); k.tint(0x8a5a46); k.box(-.55, .25, -.45, .55, 1.4, .45, L.woodv); k.tint(0x2a2024); k.box(-.26, .35, .44, .26, 1.1, .5, L.woodv); k.tint(0x6a7078); k.push(0, 0, 0); k.gable(1.6, 1.3, 1.4, { over: .25, side: .25, pitch: .5, lift: .05 }); k.pop(); k.pop();
    const pd = [sp[0] + 2.2, 2.0, sp[2] - 1.4]; pine(k, pd[0], pd[1] + .2, pd[2], 8.5, 5); k.face([sp[0] - f[0] * .05, 2.4, sp[2] - f[2] * .05], [0, 0, 1]); k.pop(); }, { big: true });
  // far islands, on the line of the sun
  const E = at(262, -1); Z.area(240, 340, k => { const P = (d, l) => [E[0] + SUN[0] * d + -SUN[1] * l, E[2] + SUN[1] * d + SUN[0] * l]; for (const [d, l, r, h, tn] of [[300, 40, 75, 16, 0x9a98c0], [430, -120, 110, 26, 0x8c8ab4], [250, -180, 60, 12, 0xa4a2c4], [390, 160, 90, 18, 0x9490b8], [520, 40, 130, 30, 0x827eac]]) { const p = P(d, l); island(k, p[0], p[1], r, h, d | 0, tn); } }, { big: true });
  // gulls around the gate
  const G = []; for (let i = 0; i < 7; i++) { const kit = Z.kit(); gull(kit); const m = kit.movable(Z.scene, Z.casters); G.push({ m, r: 8 + i * 3.1, y: 9 + (i * 1.9) % 6, sp: .2 + .04 * i, ph: i * 1.7 }); }
  Z.stops.push({ see: [236, 338], update(dt, q) { for (const g of G) { const a = g.ph + q.now * g.sp; g.m.g.position.set(GATE[0] + Math.cos(a) * g.r, g.y + Math.sin(a * 2.1) * .6, GATE[2] + Math.sin(a) * g.r); g.m.g.rotation.set(0, -a, Math.sin(a * 3) * .25); g.m.sync && g.m.sync(); } } });
}
