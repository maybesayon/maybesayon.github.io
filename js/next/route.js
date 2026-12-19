import { WEST } from './skykeys.js';
// The road and the day. `t` is metres along the road; everything else (bends, height, width, sky, light) is read from it.
const lerp = (a, b, k) => a + (b - a) * k, sm = k => k * k * (3 - 2 * k), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Nepal (-720 to -360), a road through the clouds (-360 to -250), Texas (-250 to -70), the bridge (-70 to 22), New York (22 to 185),
// a tunnel and the sea road (185 to 338), then Japan. Everything from 330 on must stay as it is: Japan is built on it.
const HEAD = [[-720, .34], [-640, .30], [-590, -.22], [-548, .20], [-512, .06], [-470, -.16], [-428, .18], [-392, -.06], [-355, .06], [-315, -.18], [-275, .06], [-235, .20], [-188, .02], [-130, -.10], [-80, -.30], [6, -.30], [38, -.60], [176, -.60], [232, -.06], [285, .10], [330, .24], [400, .04], [470, -.20], [540, .02], [600, .30], [655, .40], [725, .30], [770, .62], [830, -.42], [885, .10], [925, 0], [1300, 0]];
const ALT = [[-720, 40], [-642, 37], [-590, 31.5], [-548, 28], [-512, 25], [-470, 24], [-428, 23.4], [-392, 23.6], [-355, 25], [-325, 28], [-290, 26.6], [-225, 17.5], [-165, 12.6], [-130, 12], [-82, 12.4], [-45, 14.6], [40, 6], [170, 5.2], [205, 2.6], [230, 3.2], [330, 3.6], [400, 7.4], [470, 11.4], [540, 15.2], [600, 18.6], [655, 21.6], [725, 23], [770, 20], [830, 11.4], [885, 4.6], [925, 3], [1300, 3]];
const WID = [[-720, 3.2], [-530, 3.2], [-505, 2.9], [-365, 2.9], [-345, 3.4], [-255, 3.6], [-90, 3.8], [-70, 4.4], [10, 4.4], [34, 4.8], [172, 4.8], [192, 3.8], [300, 3.3], [345, 2.9], [640, 2.9], [668, 3.3], [880, 3.4], [918, 5], [1300, 5]];

export const T0 = -720, T1 = 1250, STEP = .5, END = 1092;
const N = Math.round((T1 - T0) / STEP) + 1, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), H = new Float32Array(N), W = new Float32Array(N);
const key = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const k = clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1); return lerp(K[i][1], K[i + 1][1], sm(k)); };
// Monotone cubic, so hills flow instead of stepping.
const D = ALT.map((_, i) => { if (!i || i === ALT.length - 1) return 0; const a = (ALT[i][1] - ALT[i - 1][1]) / (ALT[i][0] - ALT[i - 1][0]), b = (ALT[i + 1][1] - ALT[i][1]) / (ALT[i + 1][0] - ALT[i][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
const alt = t => { let i = 0; while (i < ALT.length - 2 && t > ALT[i + 1][0]) i++; const h = ALT[i + 1][0] - ALT[i][0], k = clamp((t - ALT[i][0]) / h, 0, 1), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * ALT[i][1] + (k3 - 2 * k2 + k) * h * D[i] + (-2 * k3 + 3 * k2) * ALT[i + 1][1] + (k3 - k2) * h * D[i + 1]; };
for (let i = 0, x = 0, z = 0; i < N; i++) { const t = T0 + i * STEP, h = key(HEAD, t); if (i) { const m = (h + H[i - 1]) / 2; x += Math.sin(m) * STEP; z -= Math.cos(m) * STEP; } X[i] = x; Z[i] = z; H[i] = h; Y[i] = alt(t); W[i] = key(WID, t); }
// Pinned at the gate of the lantern town, so nothing done to the road before it can move Japan.
const i0 = Math.round((338 - T0) / STEP), ox = X[i0] - 5.175048828125, oz = Z[i0] + 330.8659362792969; for (let i = 0; i < N; i++) { X[i] -= ox; Z[i] -= oz; }

const get = (A, t) => { const f = clamp((t - T0) / STEP, 0, N - 1.001), i = f | 0; return lerp(A[i], A[i + 1], f - i); };
export const height = t => get(Y, t), head = t => get(H, t), half = t => get(W, t);
/** World point `s` metres to the right of the road centre, `up` metres above it. */
export function at(t, s = 0, up = 0) { const h = get(H, t), c = Math.cos(h), n = Math.sin(h); return [get(X, t) + c * s, get(Y, t) + up, get(Z, t) + n * s]; }
export const fwd = t => { const h = get(H, t); return [Math.sin(h), 0, -Math.cos(h)]; }, right = t => { const h = get(H, t); return [Math.cos(h), 0, Math.sin(h)]; };
/** Nearest road position to a world point: { t, s } with s > 0 on the right. */
export function near(x, z) {
  let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Z[m] > z) lo = m; else hi = m; }
  let b = lo, bd = 1e18; for (let i = Math.max(0, lo - 170); i < Math.min(N, lo + 170); i += 2) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) bd = d, b = i; }
  const t = T0 + b * STEP, h = H[b], dx = x - X[b], dz = z - Z[b]; return { t: t + dx * Math.sin(h) - dz * Math.cos(h), s: dx * Math.cos(h) + dz * Math.sin(h) };
}

// ---------- the day ----------
const hex = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], dir = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; };
// zen/mid/hor sky; glow near the sun; cloud lit/mid/shade/rim; far/near mountains; L light and S shade multipliers (up, down); fog distance; night = how strongly lamps burn
const R = (t, o) => ({ t, ...o });
const K = [
  ...WEST, // Nepal, Texas, New York and the sea road: skykeys.js
  R(335, { zen: 0x3d4f98, mid: 0xa287b6, hor: 0xffc07a, glow: 0xffb45c, cL: 0xffd79a, cM: 0xf19f86, cS: 0x8873b2, cR: 0xfff0c4, rF: 0xc094ae, rN: 0x8c6c9c, mx: 1, az: -38, el: 9, L: [1.20, .90, .60], SU: [.50, .46, .72], SD: [.54, .40, .50], fog: 330, night: .55, k: 1, star: 0, moon: 0, gl: 1, sat: 1.10 }),
  R(390, { zen: 0x2d3170, mid: 0x8a5693, hor: 0xff9560, glow: 0xff8a4a, cL: 0xffab74, cM: 0xd96a80, cS: 0x5a4a90, cR: 0xffe2aa, rF: 0xa0688e, rN: 0x664a80, mx: 1, az: -35, el: 1.5, L: [1.00, .66, .56], SU: [.42, .38, .64], SD: [.42, .31, .44], fog: 240, night: .85, k: .7, star: .1, moon: 0, gl: 1, sat: 1.10 }),
  R(440, { zen: 0x1d2558, mid: 0x54478a, hor: 0xee8586, glow: 0xff7c66, cL: 0xe2868a, cM: 0x85578f, cS: 0x393874, cR: 0xffb498, rF: 0x70558c, rN: 0x42386e, mx: 1, az: -33, el: -5, L: [.56, .46, .66], SU: [.335, .315, .575], SD: [.30, .24, .40], fog: 190, night: 1, k: 0, star: .35, moon: 0, gl: .7, sat: 1.08 }),
  R(520, { zen: 0x10183f, mid: 0x2b3676, hor: 0x8c6da8, glow: 0xb0648c, cL: 0x7a6eaa, cM: 0x474a88, cS: 0x262e5e, cR: 0xa694cc, rF: 0x4a4a80, rN: 0x2a2f5c, mx: .8, az: 20, el: 17, L: [.40, .43, .70], SU: [.255, .27, .51], SD: [.22, .19, .35], fog: 170, night: 1, k: .5, star: .8, moon: .6, gl: .25, sat: 1.06 }),
  R(620, { zen: 0x0a1033, mid: 0x1a2860, hor: 0x46548e, glow: 0x5a5c9a, cL: 0x4a5a94, cM: 0x2c3970, cS: 0x1a234e, cR: 0x8094ca, rF: 0x2f3b6c, rN: 0x1b2449, mx: .5, az: 20, el: 23, L: [.34, .40, .68], SU: [.205, .23, .46], SD: [.17, .16, .31], fog: 190, night: 1, k: .8, star: 1, moon: 1, gl: 0, sat: 1.05 }),
  R(730, { zen: 0x060a26, mid: 0x111f50, hor: 0x36518c, glow: 0x40588e, cL: 0x46609a, cM: 0x26386a, cS: 0x141f46, cR: 0x9ab4e4, rF: 0x263a6a, rN: 0x14203f, mx: .3, az: 24, el: 27, L: [.37, .46, .72], SU: [.19, .23, .45], SD: [.15, .16, .30], fog: 420, night: 1, k: 1, star: 1, moon: 1, gl: 0, sat: 1.05 }),
  R(870, { zen: 0x080a2a, mid: 0x1c1f5a, hor: 0x574490, glow: 0x6a4a90, cL: 0x66509a, cM: 0x3a3572, cS: 0x1c1f4c, cR: 0x9c84c8, rF: 0x35336a, rN: 0x1e1f44, mx: .4, az: 24, el: 27, L: [.36, .40, .70], SU: [.20, .21, .46], SD: [.18, .15, .33], fog: 300, night: 1, k: .8, star: .7, moon: 1, gl: 0, sat: 1.08 }),
  R(960, { zen: 0x0a0a2c, mid: 0x27205e, hor: 0x74468e, glow: 0x7a4a90, cL: 0x7c5098, cM: 0x473672, cS: 0x21204e, cR: 0xa880c0, rF: 0x40346e, rN: 0x221e46, mx: .4, az: 24, el: 27, L: [.34, .36, .66], SU: [.21, .20, .45], SD: [.21, .15, .34], fog: 240, night: 1, k: .6, star: .45, moon: 1, gl: 0, sat: 1.10 }),
];
const COL = ['zen', 'mid', 'hor', 'glow', 'cL', 'cM', 'cS', 'cR', 'rF', 'rN'], NUM = ['mx', 'az', 'el', 'fog', 'night', 'k', 'star', 'moon', 'gl', 'sat'], VEC = ['L', 'SU', 'SD'];
for (const k of K) for (const c of COL) k[c] = hex(k[c]);
const out = {};
/** Sky and light at road position t. Values are display colours (0..1), not linear light. */
export function day(t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], k = sm(clamp((t - a.t) / (b.t - a.t), 0, 1));
  for (const c of COL) out[c] = a[c].map((v, j) => lerp(v, b[c][j], k)); for (const c of VEC) out[c] = a[c].map((v, j) => lerp(v, b[c][j], k)); for (const c of NUM) out[c] = lerp(a[c], b[c], k);
  // Below the horizon the key light belongs to the moon; the swap happens while its strength is zero.
  if (t > 440 && t < 520) { out.az = 20; out.el = 17; } else if (t > 390 && t <= 440) { out.az = -34; out.el = lerp(1.5, -7, (t - 390) / 50); }
  out.key = dir(out.az, Math.max(out.el, 3)); out.sun = t < 470 ? dir(out.az, out.el) : dir(-33, -12); out.moonDir = dir(20 + (t > 700 ? 4 : 0), 23);
  return out;
}
export { lerp, sm, clamp, hex };
