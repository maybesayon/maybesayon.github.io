// Lalitpur (Patan): brick lanes, a temple square, a potter's yard and a long house with three offices, on a warm morning.
// This file: ground, houses, roofs behind roofs, hills. lalitpur2.js: gate and square. lalitpur3.js: offices, shops, small things.
import { L, NP, SZ, hexc, rng, tree, bush, tuft, bloom } from '../kit.js';
import { at, right, fwd, height, half, lerp, sm, clamp } from '../route.js';
import { ribbon } from '../town.js';
import { beside } from '../stops.js';
export const TEXT = 'स्वागतम् चिया पसल मोमो भाँडा कपडा फूलमाला माटोका';

export const ONE = [1, 1, 1], SHADE = [1.36, 1.2, 1.08]; // walls away from the sun get the warm light the sunny side throws back
export const GILT = [1.26, .88, .34], STONE = [1.2, 1.06, .9], TILE = [0xffffff, 0xf4e2d4, 0xe4d2c8, 0xfff0e0, 0xdccfc4];
export const BRICK = [L.newari, 0xffffff], BRICK2 = [L.newari, 0xf6e4d8], BRICK3 = [L.newari, 0xe6d0ca], OCHRE = [L.limewash, 0xe8bd82], PINK = [L.limewash, 0xe2aa9a], BLUE = [L.limewash, 0x9fbdcc], CREAM = [L.limewash, 0xf2e6cf], GREEN = [L.limewash, 0xb4c6a8];
export const low = { on: false }, SLOTS = [], SMOKE = []; // phones; open shop fronts waiting for goods; where smoke rises
export const pick = (R, a) => a[R() * a.length | 0], mul = (c, g) => { const h = Array.isArray(c) ? c : hexc(c); return [h[0] * g[0], h[1] * g[1], h[2] * g[2]]; };
const J = SZ[L.jhingati];

// ---------- building blocks ----------
/** A piece of flat wall, its painting running on from piece to piece. */
export const wq = (k, x0, x1, y0, y1, z, l, k0 = 1, k1 = k0) => { const s = SZ[l]; return k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], l, [x0 / s, y0 / s, x1 / s, y1 / s], k0, k1); };
export const ball = (k, x, y, z, a, b, c, l = L.plaster, n = 8, m = 5) => k.surf(n, m, (u, v) => { const p = u * 6.2832, q = (v - .5) * 3.08, e = Math.cos(q); return [x + Math.sin(p) * e * a, y + Math.sin(q) * b, z + Math.cos(p) * e * c]; }, l, { uv: [2, 1] });
/** A plank from A to B, w wide and t thick. */
export function plank(k, A, B, w, t, l = L.carved) { const x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], h = Math.hypot(x, z); k.push(A[0], A[1], A[2], Math.atan2(x, z), -Math.atan2(y, h)); k.box(-w / 2, -t / 2, 0, w / 2, t / 2, Math.hypot(h, y), l, { f: 'lrtb', g: 'z' }); k.pop(); }
/** One roof face of small clay tiles: ridge (w0 wide) at z = 0, y = rise; eave (w1 wide) at z = run, y = 0. Old roofs wave a little. */
export function slope(k, w0, w1, run, rise, o = {}) {
  const nu = o.nu || Math.max(4, Math.round(w1 / 1.2)), nv = o.nv || 4, sag = o.sag ?? .13, lift = o.lift || 0, th = o.th ?? .1, wob = o.wob ?? .035, ph = o.ph || 0, len = Math.hypot(run, rise), c = k.c, st = nv + 1, G = [];
  const pt = (x, s) => [x * lerp(w0, w1, s) / 2, rise * ((1 - s) - sag * s * (1 - s)) + lift * Math.pow(Math.abs(x), 5) * s * s + wob * Math.sin(x * w1 * .5 + ph) * Math.sin(s * 2.6 + .3), run * s];
  let b = k.out.n; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const x = i / nu * 2 - 1, s = j / nv, p = pt(x, s), q = Math.max(s, .04), d = pt(x, Math.min(1, q + .03)), e = pt(x, q - .03), a = pt(Math.min(1, x + .03), q), f = pt(Math.max(-1, x - .03), q), ux = d[0] - e[0], uy = d[1] - e[1], uz = d[2] - e[2], vx = a[0] - f[0], vy = a[1] - f[1], vz = a[2] - f[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, m = Math.hypot(nx, ny, nz) || 1;
    G.push([p, nx / m, ny / m, nz / m, s]); k.v(p[0], p[1], p[2], nx / m, ny / m, nz / m, p[0] / J + ph, (1 - s) * len / J, L.jhingati, .90 + .16 * s + .06 * Math.sin(x * 7 + ph + s * 5)); }
  const grid = (b, up) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = b + i * st + j, r = q + st; up ? k.out.I.push(q, q + 1, r + 1, q, r + 1, r) : k.out.I.push(q, r + 1, q + 1, q, r, r + 1); } }; grid(b, 1);
  if (o.under !== false) { k.tint(ONE, .86); b = k.out.n; for (const [p, x, y, z, s] of G) k.v(p[0], p[1] - th, p[2] - .02 * s, -x, -y, -z, p[0] / 1.5, s * len / 1.5, L.rafters); grid(b, 0); }
  if (o.edge !== false) { k.tint(ONE, 1.05); for (let i = 0; i < nu; i++) { const a = pt(i / nu * 2 - 1, 1), e = pt((i + 1) / nu * 2 - 1, 1); k.quad([a[0], a[1] - th - .05, a[2] - .01], [e[0], e[1] - th - .05, e[2] - .01], [e[0], e[1] - .02, e[2]], [a[0], a[1] - .02, a[2]], L.carved, [a[0] / 1.6, 0, e[0] / 1.6, .1]); } }
  if (o.barge) for (const x of [-1, 1]) for (let j = 0; j < nv; j++) { const a = pt(x, j / nv), e = pt(x, (j + 1) / nv), z = x * .03; k.tint(ONE); k.quad([a[0] + z, a[1] - th - .1, a[2]], [e[0] + z, e[1] - th - .1, e[2]], [e[0] + z, e[1] + .03, e[2]], [a[0] + z, a[1] + .03, a[2]], L.carved, [a[2] / 1.6, .4, e[2] / 1.6, .52]); }
  if (o.lip && !low.on) { const was = k.out; if (was === k.p) k.out = k.d; k.c = c.map((v, i) => i < 3 ? v * 1.12 : v); const n = Math.round(w1 / .24); for (let i = 0; i < n; i++) { const a = pt(i / n * 2 - 1, 1), e = pt((i + 1) / n * 2 - 1, 1), q = .05 + (i * 7 % 3) * .016, u = i * .37 % 1; k.quad([a[0] + .015, a[1] - q, a[2] + .045], [e[0] - .015, e[1] - q, e[2] + .045], [e[0] - .006, e[1] + .025, e[2] + .02], [a[0] + .006, a[1] + .025, a[2] + .02], L.jhingati, [u, .02, u + .13, .1]); } k.out = was; }
  k.c = c; return pt;
}
/** Gable roof with a deep eave on slanted struts. Front wall at z = 0, back wall at z = -d, walls end at y. */
export function roof(k, R, w, d, y, o = {}) {
  const ov = o.over ?? 1.05, side = o.side ?? .42, run = d / 2 + ov, rise = run * (o.pitch ?? .6), sag = .13, th = .1, W = w + side * 2, f = s => rise * ((1 - s) - sag * s * (1 - s)), y0 = y - f(d / 2 / run) + th, g = o.gain || ONE, c = mul(o.c || pick(R, TILE), g), lo = o.simple, ph = R() * 9, [wl, wc] = o.wall || BRICK;
  for (const a of [0, Math.PI]) { k.tint(c); k.push(0, y0, -d / 2, a); slope(k, W, W, run, rise, { sag, th, ph: ph + a, nu: lo ? 3 : 0, nv: lo || a ? 2 : 4, under: !lo, edge: !lo, lip: !lo && !a, wob: lo ? 0 : .045, barge: !lo }); k.pop(); }
  const P = [], n = lo ? 2 : 8; for (let i = 0; i <= n; i++) { const q = i / n - .5; P.push([q * (W + .1), y0 + rise + .04 + (lo ? 0 : .04 * Math.sin(q * 9 + ph) + .12 * q * q), -d / 2]); } k.tint(c, 1.08); k.tube(P, .11, lo ? 4 : 6, L.jhingati);
  k.tint(mul(wc, g), .95); for (const e of [-1, 1]) k.tri([e * w / 2, y, 0], [e * w / 2, y, -d], [e * w / 2, y0 + rise - .12, -d / 2], wl);
  if (!lo) { k.tint(g); const zt = ov * .74, yt = y0 + f((d / 2 + zt) / run) - th, m = Math.round(w / 1.15), [g0, g1] = o.gap || [9, -9]; k.box(-W / 2 + .12, yt - .03, zt - .05, W / 2 - .12, yt + .07, zt + .05, L.carved, { g: 'x', f: 'fkb' }); for (let i = 0; i <= m; i++) { const x = lerp(-w / 2 + .14, w / 2 - .14, i / m); if (x > g0 && x < g1) continue; plank(k, [x, yt - zt * 1.05, .04], [x, yt - .02, zt], .14, .09); } }
  return y0 + rise;
}
/** A small carved window: lattice, a frame whose sill and lintel reach past it, and little wings. */
export function win(k, g, x, y, w, h) {
  const a = x - w / 2, b = x + w / 2; k.tint(g); k.panel(a, b, y, y + h, .05, L.jhya, 0, 1); k.box(a - .24, y - .10, 0, b + .24, y, .14, L.carved, { g: 'x', f: 'flrt' }); k.box(a - .28, y + h, 0, b + .28, y + h + .12, .13, L.carved, { g: 'x', f: 'flrb' });
  for (const q of [-1, 1]) { const e = q < 0 ? a : b, f = e + q * .09; k.box(Math.min(e, f), y, 0, Math.max(e, f), y + h, .10, L.carved, { f: 'flr' }); k.tri([f, y + h * .3, .05], [e + q * .27, y + h, .05], [f, y + h, .05], L.carved); }
}
/** The big leaning window of the best room. */
export function sanjhya(k, g, x, y, W, h, n, top) {
  const a = .25, c = Math.cos(a), s = Math.sin(a), X = W / 2, hh = h + .14; k.tint(g); k.quad([x - X + .25, y - .42, .02], [x + X - .25, y - .42, .02], [x + X + .12, y, .17], [x - X - .12, y, .17], L.carved, [0, 0, W / 1.6, .3]);
  k.push(x, y, .12, 0, a); k.panel(-X, X, .08, h, .02, L.jhya, 0, n); k.box(-X - .18, -.03, -.1, X + .18, .09, .12, L.carved, { g: 'x' }); k.box(-X - .18, h, -.1, X + .18, hh, .14, L.carved, { g: 'x' }); for (let i = 0; i <= n; i++) { const q = -X + W * i / n; k.box(q - .055, .08, 0, q + .055, h, .09, L.carved, { f: 'flr' }); } k.pop();
  for (const e of [-1, 1]) { const q = x + e * X; k.quad([q, y, 0], [q, y, .12], [q, y + hh * c, .12 + hh * s], [q, y + hh * c, 0], L.carved, [0, 0, .25, .8]); }
  if (top) { k.tint(mul(TILE[1], g)); k.push(x, y + hh * c + .02, 0); slope(k, W + .5, W + .75, .95, .5, { nv: 2, lip: true, barge: true, lift: .05 }); k.pop(); } else k.box(x - X - .18, y + hh * c - .05, 0, x + X + .18, y + hh * c, .12 + hh * s, L.carved, { f: 'ft' });
}
/** Carved post with the wide bracket that carries the beam. */
export function pillar(k, x, y0, y1, z, r = .075) { const h = .2, a = .36, b = r * 1.2, y = y1 - h; k.box(x - r * 1.5, y0, z - r * 1.5, x + r * 1.5, y0 + .2, z + r * 1.5, L.carved, { f: 'fklrt' }); k.box(x - r, y0 + .2, z - r, x + r, y, z + r, L.carved, { f: 'fklr' }); for (const e of [-1, 1]) { k.quad([x - b * e, y, z + r * e], [x + b * e, y, z + r * e], [x + a * e, y1, z + r * e], [x - a * e, y1, z + r * e], L.carved, [0, 0, .45, .14]); k.quad([x + b * e, y, z + r], [x + b * e, y, z - r], [x + a * e, y1, z - r], [x + a * e, y1, z + r], L.carved, [0, 0, .1, .2]); } }
export function door(k, g, x, y, w, h, leaf = 0x9a5a44) { const X = w / 2; k.tint(g); for (const e of [-1, 1]) k.box(x + e * (X + .09) - .09, y, 0, x + e * (X + .09) + .09, y + h + .1, .13, L.carved, { f: 'flr' }); k.box(x - X - .38, y + h, 0, x + X + .38, y + h + .18, .17, L.carved, { g: 'x', f: 'flrb' }); k.tint(mul(leaf, g)); k.quad([x - X, y, .04], [x + X, y, .04], [x + X, y + h, .04], [x - X, y + h, .04], L.woodv, [0, 0, w / 1.7, h / 1.7], .9, .75); k.tint(0x2a1c1e); k.box(x - .014, y, .04, x + .014, y + h, .06, L.flat, { f: 'f' }); k.tint(GILT); for (const e of [-1, 1]) ball(k, x + e * .1, y + h * .5, .07, .03, .03, .02, L.plaster, 5, 3); }
/** An open room behind the front wall. */
export function room(k, g, a, b, y, yt, z, l, c) {
  k.tint(mul(0xe0bfa0, g), .78); k.quad([a, y, 0], [b, y, 0], [b, y, z], [a, y, z], L.woodh, [0, 0, (b - a) / 1.5, -z / 1.5]); k.tint(mul(c, g), l === L.shopfront ? 1.08 : .84); l === L.shopfront ? k.panel(a, b, y, yt, z, l, 0) : wq(k, a, b, y, yt, z, l, .95, .7);
  k.tint(mul(0xe8c4ac, g), .82); for (const x of [a, b]) k.quad([x, y, 0], [x, y, z], [x, yt, z], [x, yt, 0], L.newari, [0, 0, .8, 1.1], .9, .6); k.tint(ONE, .72); k.quad([a, yt, z], [b, yt, z], [b, yt, 0], [a, yt, 0], L.rafters, [0, 0, (b - a) / 1.5, -z / 1.5]);
}
/** An uneven patch where the plaster has come off. */
export function blob(k, R, x, y, rx, ry, z, l) { const n = 9, P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = .62 + R() * .5; P.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, z]); } for (let i = 0; i < n; i++) k.tri([x, y, z], P[i], P[(i + 1) % n], l); }

// ---------- a house ----------
/** Local frame: front wall at z = 0 looking along +z, centred on x. kind: door, dalan (open hall on posts), flat, or a shop (tea, momo, brass, cloth, mala, veg). */
export function house(k, o) {
  const R = rng(o.seed), w = o.w, d = o.d || 6.4, X = w / 2, fl = o.floors || 3, g = o.gain || ONE, wall = o.wall || BRICK, [wl, wc] = wall, mid = o.mid, B = .3, kind = o.kind || 'door', lime = wl === L.limewash;
  const H = (fl < 3 ? [2.75, 2.4] : fl < 4 ? [2.7, 2.2, 2.4] : [2.65, 2.1, 2.4, 1.8]).map((h, i) => h + (R() - .5) * (i ? .2 : .1)), Y = []; let top = B; for (const h of H) Y.push(top), top += h;
  const wt = (m = 1) => k.tint(mul(wc, g), m), y1 = B + H[0], shop = !['door', 'dalan', 'flat'].includes(kind); let gap = null;
  k.tint(mul(STONE, g), .92); k.box(-X - .05, -1, -d, X + .05, B, kind === 'flat' ? .02 : .08, L.paving, { f: 'flrt', ao: [.7, 1] }); wt(); k.box(-X, B, -d, X, top, 0, wl, { f: 'klr', ao: [.82, 1] });
  // street level
  if (kind === 'flat') wq(k, -X, X, B, y1, 0, wl, .88, 1);
  else if (kind === 'door') {
    wq(k, -X, X, B, y1, 0, wl, .86, 1); if (lime) { k.tint(g); wq(k, -X, X, B, B + .75, .012, L.newari, .85, .95); } const x = (R() - .5) * w * .25; door(k, g, x, B, 1.0, 1.75, pick(R, [0xb0604a, 0x5f9088, 0xa8503e, 0x7078a8])); if (!mid) { swag(k, [x - .68, B + 1.92, .2], [x, B + 1.92, .2], .13, .05); swag(k, [x, B + 1.92, .2], [x + .68, B + 1.92, .2], .13, .05); } k.tint(mul(STONE, g)); k.box(x - .8, -.6, 0, x + .8, .16, .55, L.paving, { f: 'flrt' });
    for (const e of [-1, 1]) if (Math.abs(e * (X - .95) - x) > 1.3) win(k, g, e * (X - .95), B + .95, .72, .8);
  } else {
    const a = -X + (shop ? .42 : .2), b = -a, yt = y1 - (shop ? .46 : .36), z = shop ? -1.7 : -1.5, n = Math.max(2, Math.round((b - a) / (shop ? 1.75 : 1.45))); wt(); wq(k, -X, a, B, y1, 0, wl, .86, 1); wq(k, b, X, B, y1, 0, wl, .86, 1); wq(k, a, b, yt, y1, 0, wl, 1, 1);
    room(k, g, a, b, .42, yt, z, shop && kind !== 'mala' ? L.shopfront : lime ? L.limewash : L.newari, shop ? 0xffe4c8 : wc); if (!shop) { k.push(0, 0, z); door(k, g, -w * .16, .42, .95, 1.6); win(k, g, w * .2, 1.15, .8, .7); k.pop(); }
    k.tint(g); k.box(a - .2, yt - .02, -.08, b + .2, yt + .18, .11, L.carved, { g: 'x', f: 'fblr' }); for (let i = 0; i <= n; i++) pillar(k, lerp(a, b, i / n), .42, yt, 0); k.tint(g, .96); k.box(-X + .1, -.6, 0, X - .1, .36, .62, L.newari, { f: 'flr', ao: [.75, 1] }); k.tint(mul(STONE, g)); k.box(-X + .06, .36, 0, X - .06, .43, .66, L.paving, { f: 'flrt' });
    if (!mid) SLOTS.push({ M: k.M.clone(), a, b, y: .43, yt, g, kind, seed: o.seed, t: o.t || 0, X });
  }
  // upper floors
  for (let f = 1; f < fl; f++) {
    const y = Y[f], h = H[f], big = f === (fl > 3 ? 2 : fl - 1), last = f === fl - 1; wt(); wq(k, -X, X, y, y + h, 0, wl, .97, last ? .8 : 1);
    k.tint(g); k.box(-X - .04, y - .12, -.02, X + .04, y + .10, .10, L.carved, { g: 'x', f: 'ftblr' }); wt(.92); k.box(-X - .02, y + .10, 0, X + .02, y + .17, .055, wl, { f: 'ft' });
    if (!mid && !low.on) { const was = k.out; k.out = k.d; k.tint(g, .9); const n = Math.round(w / .34); for (let i = 0; i < n; i++) { const x = lerp(-X + .1, X - .1, (i + .5) / n); k.box(x - .05, y - .19, 0, x + .05, y - .12, .08, L.carved, { f: 'flrb' }); } k.out = was; }
    if (lime) for (let i = 0; i < 3; i++) { k.tint(g); blob(k, R, (R() - .5) * (w - 1.4), y + (R() < .5 ? .35 : h - .3), .3 + R() * .55, .16 + R() * .26, .013, L.newari); }
    if (big) { const W = Math.min(3.4, w * .5), x = (R() - .5) * .5, hh = last ? Math.min(1.25, h - 1.05) : 1.2; sanjhya(k, g, x, y + .56, W, hh, W > 2.8 ? 3 : 2, !last); if (last) gap = [x - W / 2 - .3, x + W / 2 + .3];
      if (!mid) { const q = R(); if (q < .5) { k.tint(g); k.box(x - W * .42, y + .36, .1, x + W * .42, y + .41, .52, L.woodh, { g: 'x' }); for (let i = 0; i < 4; i++) planter(k, R, x + (i - 1.5) * W * .22, y + .41, .33, .55 + R() * .2, R() < .55); } else if (q < .85) cloth(k, x + (R() - .5) * W * .4, y + .60, .30, .8 + R() * .5, .7 + R() * .3, mul(pick(R, [0xe8dcc4, 0xc8443c, 0x4f8a94, 0xe8b04c, 0xd87a94]), g)); } if (w > 5.9) for (const e of [-1, 1]) win(k, g, e * (X - .72), y + .66, .58, .9); }
    else { const n = w > 6.3 ? 3 : 2, at3 = f === 3; for (let i = 0; i < n; i++) win(k, g, lerp(-X, X, (i + .5) / n), y + (at3 ? .42 : .55), at3 ? .7 : .84, at3 ? .72 : 1.08); }
  }
  // both ends, where a neighbour does not hide them
  for (const e of o.ends || []) { k.push(e * X, 0, -d / 2, e * Math.PI / 2); for (let f = 0; f < fl; f++) { k.tint(g); if (f) k.box(-d / 2, Y[f] - .12, 0, d / 2, Y[f] + .1, .09, L.carved, { g: 'x', f: 'ftb' }); for (const x of f ? [-1, 1] : [e]) win(k, g, x * d * .25, Y[f] + (f ? .55 : .9), .72, f ? .95 : .8); } k.pop(); }
  const r = roof(k, R, w, d, top, { wall, gain: g, gap, over: .95 + R() * .25, pitch: .56 + R() * .1, side: o.side ?? .34 });
  // grass on the old tiles, corn drying under the eave, pots on the sill
  if (!low.on && !mid) { for (let i = 0; i < 5; i++) tuft(k, (R() - .5) * w, r - .5 - R() * 1.2, -d / 2 + 1.1 + R() * 1.4, .28 + R() * .22, pick(R, [0xb8b070, 0x9aa860, 0xc8b878])); if (R() < .5) for (let i = 0; i < 3; i++) corn(k, R, -X + .7 + i * .34, top - .52, .5, g); }
  return top;
}
/** Maize hung up to dry. */
export function corn(k, R, x, y, z, g) { const was = k.out; k.out = k.d; for (let j = 0; j < 5; j++) { k.tint(mul(pick(R, [0xf2b23c, 0xe8962c, 0xf6c658]), g)); k.push(x + (j % 2 - .5) * .1, y - j * .1, z, j * 2.2, .5); k.lathe([[0, -.17], [.035, -.12], [.042, 0], [.03, .1], [0, .12]], 5, L.cloth); k.pop(); } k.out = was; }
/** A house seen only over other roofs. */
function farHouse(k, R, w, d, h, g) {
  const wall = pick(R, [BRICK, BRICK, BRICK2, BRICK3, OCHRE, PINK, CREAM, BLUE]), X = w / 2; k.tint(mul(wall[1], g)); k.box(-X, -2, -d, X, h, 0, wall[0], { f: 'fklr', ao: [.8, 1] }); k.tint(g, .95);
  for (const [z, a] of [[0, 0], [-d, Math.PI]]) { k.push(0, 0, z, a); for (let y = h - 1.9; y > 1; y -= 2.3) for (let i = 0; i < 3; i++) k.panel(lerp(-X, X, (i + .5) / 3) - .42, lerp(-X, X, (i + .5) / 3) + .42, y, y + 1.15, .04, L.jhya, 0, 1); k.pop(); } roof(k, R, w, d, h, { simple: true, wall, gain: g, side: .4, over: .8 });
}

// ---------- ground and distance ----------
/** Brick paving along the road whose rows of stone slabs run across it. f(t) gives [s0, y0, s1, y1]. */
export function pave(k, t0, t1, f, l = L.courtyard, s = 2.6, st = 1.5) { const n = Math.ceil((t1 - t0) / st), b = k.out.n; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, [a, ya, c, yc] = f(t); for (const [x, y] of [[a, ya], [c, yc]]) { const p = at(t, x, y); k.v(p[0], p[1], p[2], 0, 1, 0, t / s, x / s, l, 1); } } for (let i = 0; i < n; i++) { const q = b + i * 2; k.out.I.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
/** Herringbone brick with stone edges, a gutter, and slabs along the walls. */
export function lane(k, t0, t1, out = 5.2) {
  k.tint(0xffffff); pave(k, t0, t1, t => [-half(t) - .12, 0, half(t) + .12, 0]);
  for (const e of [-1, 1]) { const q = (a, b, ya, yb, l, s) => ribbon(k, t0, t1, t => { const h = half(t), o = b === null ? out : h + b; return e > 0 ? [h + a, ya, o, yb] : [-o, yb, -h - a, ya]; }, l, { s }); k.tint(0xc4ae9c); q(.12, .36, .003, .003, L.paving, 2.3); k.tint(0xa89088, .8); q(.36, .62, .001, .001, L.concrete, 3); k.tint(STONE, .95); q(.62, null, .003, .012, L.paving, 2.3); }
}
const edge = t => sm(clamp((t + 392) / 30, 0, 1)), PAG = [[-428, -29], [-503, 32], [-397, -34], [-391, 31]]; // towards -360 the land falls away into the clouds
function backdrop(k, a, b) {
  const R = rng(a * -7 + 3), S = [0, 12, 34, 95], Yy = [-.07, -.1, -.3, -1.6], y = (i, t) => Yy[i] - edge(t) * [0, 1.6, 9, 30][i], s = (i, t) => S[i] * (1 - edge(t) * [0, .25, .4, .45][i]);
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { k.tint(i ? 0xdfe6bc : 0xe0c4a8); const band = (t0, t1, cut) => ribbon(k, t0, t1, t => { const u = cut && i ? 14.6 : s(i, t), v = cut && !i ? 9.4 : s(i + 1, t); return e > 0 ? [u, y(i, t), v, y(i + 1, t)] : [-v, y(i + 1, t), -u, y(i, t)]; }, i ? L.grass : L.dirt, { s: 5, step: 4 }); if (e > 0 && i < 2 && a < -487) { band(a, -487); band(-487, -481, true); band(-481, b + .02); } else band(a, b + .02); } // the cut leaves room for the sunken spout
  for (const e of [-1, 1]) for (let r = 0; r < 5; r++) for (let t = a + 4; t < b; t += 8.3) {
    const q = t + (R() - .5) * 2.2, p = [15.6, 24, 33.6, 44, 55][r] + (R() - .5) * 2.4, w = 6.3 + R() * 2.4, d = 5.6 + R() * 1.6, h = 6 + R() * 3.4 + (r ? .7 : 0) + (r > 2 ? .8 : 0), flip = R() < .28;
    if ((q > -498 && q < -437 && p < 37) || (e > 0 && q > -421 && q < -384 && p < 20) || (e < 0 && q > -443 && q < -424 && p < 19) || q > -377 || (q > -390 && (R() < .5 || r > 2)) || PAG.some(([u, v]) => Math.abs(q - u) < 8 && Math.abs(e * p - v) < 9)) continue;
    beside(k, q, e * p, -.2); if (flip) k.push(0, 0, 0, Math.PI / 2); farHouse(k, R, w, d, h, e > 0 ? SHADE : ONE); if (flip) k.pop(); k.pop(); }
  // trees between the roofs, then green hills all round
  for (const [t, v, h, r] of [[-517.5, -9, 7, 3], [-517, 10, 8, 3.2], [-509, -13.5, 9, 3], [-471, -26.5, 11, 4], [-449, -20.5, 10, 3.8], [-448, 27, 11, 4], [-492, 14, 9, 3], [-436, -14.5, 9, 3.4], [-424, 12.5, 9, 3], [-388.5, 9.5, 8.5, 3], [-386, -13, 8, 3], [-377, 12, 8, 3.2], [-374, -10, 7.5, 3], [-367, 9.6, 6.5, 2.8], [-365.5, -8.6, 6, 2.6]]) if (t >= a && t < b) tree(k, ...at(t, v, -.2 - edge(t) * Math.abs(v) * .12), { kind: 'oak', h, r, seed: -t * 3 | 0, dens: low.on ? .45 : .75 });
  if (a < -440 || b > -440) for (const e of [-1, 1]) { const F = (u, v) => { const t = lerp(a - 6, Math.min(b, -372) + 6, u), n = .6 + .24 * Math.sin(t * .043 + e * 2) + .14 * Math.sin(t * .1 + v * 3), p = at(t, e * lerp(84, 220, v), 0); return [p[0], lerp(height(t) - 2, 24 + 46 * n * (1 - .8 * sm(clamp((t + 408) / 34, 0, 1))), sm(v)), p[2]]; }; k.tint(0xb9cc9c); k.surf(12, 7, F, L.grass, { uv: [16, 26] }); for (let i = 0; i < (low.on ? 70 : 190); i++) { const p = F(R(), .08 + R() * .85), c = hexc(pick(R, [0x7fa264, 0x6c9560, 0x93ac6c, 0x5f8a62])), z = 4.5 + R() * 5; k.leaf.add(p[0], p[1] + z * .22, p[2], z, (R() - .5) * .8, .8, (R() - .5) * .8, R() * 6.28, c[0], c[1], c[2], R() < .5 ? 7 : 0); } }
}

// ---------- small shapes the other two files share ----------
export const MARI = [[1.22, .72, .16], [1.24, .88, .22], [1.18, .56, .12]], CLAY = [0xc8744c, 0xb9674a, 0xd4875a, 0xa85a44];
export const GAGRI = [[.02, 0], [.11, 0], [.19, .08], [.235, .19], [.215, .29], [.13, .36], [.085, .40], [.09, .45], [.135, .49], [.08, .47]], MATKA = [[.02, 0], [.13, .02], [.23, .12], [.26, .23], [.22, .33], [.13, .39], [.12, .42], [.17, .46], [.09, .44]], BOWL = [[.02, 0], [.08, 0], [.17, .07], [.21, .15], [.18, .15], [.12, .07], [0, .04]], VASE = [[.02, 0], [.09, 0], [.13, .12], [.15, .26], [.10, .40], [.06, .50], [.09, .58], [.04, .54]];
export const pot = (k, P, x, y, z, s, c, seg = 9) => { k.tint(c); k.push(x, y, z, 0, 0, 0, s); k.lathe(P, seg, L.plaster); k.pop(); };
/** Flower heads on a string. */
export function beads(k, P, r, cs, seg = 5) {
  const b = k.out.n, n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], p = P[i]; let x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2]; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m; let u = Math.abs(y) > .9 ? [1, 0, 0] : [0, 1, 0]; const d = u[0] * x + u[1] * y; u = [u[0] - d * x, u[1] - d * y, -d * z]; const q = Math.hypot(...u) || 1; u = u.map(v => v / q); const w = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]], rr = r * (i % 2 ? 1 : .5); k.tint(cs[(i >> 1) % cs.length]);
    for (let j = 0; j <= seg; j++) { const g = j / seg * 6.2832, e = Math.cos(g), f = Math.sin(g), N = [u[0] * e + w[0] * f, u[1] * e + w[1] * f, u[2] * e + w[2] * f]; k.v(p[0] + N[0] * rr, p[1] + N[1] * rr, p[2] + N[2] * rr, ...N, j / seg, i * .4, L.cloth); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const q = b + i * (seg + 1) + j, t = q + seg + 1; k.out.I.push(q, q + 1, t + 1, q, t + 1, t); }
}
export const swag = (k, a, b, sag, r = .06, cs = MARI) => { const n = Math.max(4, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + sag * 1.5) / r)), P = []; for (let i = 0; i <= n; i++) { const q = i / n; P.push([lerp(a[0], b[0], q), lerp(a[1], b[1], q) - sag * 4 * q * (1 - q), lerp(a[2], b[2], q)]); } beads(k, P, r, cs); return P; };
/** A cloth hanging from its top edge, with folds. */
export function cloth(k, x, y, z, w, h, c, o = {}) { const ph = o.ph ?? x * 7 + y, q = k.sw; k.tint(c); k.sw = o.sw ?? .02; k.surf(6, 3, (u, v) => [x + (u - .5) * w * (1 - .05 * (1 - v)), y - (1 - v) * h + .025 * Math.sin(u * 6.28 + ph) * (1 - v), z + (.05 * Math.sin(u * 11 + ph) + .03 * Math.sin(u * 5 + v * 3 + ph)) * (1.1 - v)], L.cloth, { uv: [w, h] }); k.sw = q; }
/** Clay pot with a plant in it. */
export function planter(k, R, x, y, z, s = 1, mari = false) { pot(k, [[.1, 0], [.15, .2], [.18, .21], [.18, .27], [.14, .27], [.12, .22]], x, y, z, s, pick(R, CLAY), 8); bush(k, x, y + .22 * s, z, (mari ? .2 : .27) * s, { c: mari ? [0x6a9048, 0x7a9e52] : pick(R, [[0x6f9a4c, 0x86b05c], [0x5f8f58, 0x78a866], [0x8aa850, 0xa2bc60]]), dens: mari ? 9 : 14, seed: 1 + R() * 999 | 0 }); if (mari) for (let i = 0; i < 4; i++) bloom(k, x + (R() - .5) * .3 * s, y + .22 * s, z + (R() - .5) * .3 * s, (.3 + R() * .12) * s, 6); }

// ---------- who stands where ----------
const ROW = [ // t, side, width, floors, wall, street level, seed, more
  [-508.3, -1, 6.5, 3, BRICK, 'tea', 11, { ends: [-1] }], [-501.7, -1, 6.4, 4, OCHRE, 'cloth', 12], [-495.1, -1, 6.5, 3, BRICK2, 'brass', 13, { ends: [1] }],
  [-508.6, 1, 5.8, 3, BRICK2, 'momo', 21, { ends: [-1, 1] }], [-500.4, 1, 6.9, 4, PINK, 'dalan', 22, { ends: [1] }], [-494, 1, 5.7, 3, BRICK, 'flat', 23, { ends: [-1], s: 4.42 }],
  [-423.9, -1, 6.8, 3, BRICK2, 'dalan', 31, { ends: [-1] }], [-417, -1, 6.8, 4, BLUE, 'cloth', 32], [-410.1, -1, 6.8, 3, BRICK, 'veg', 33], [-403.1, -1, 7, 4, CREAM, 'door', 34], [-396.1, -1, 6.8, 3, BRICK3, 'brass', 35], [-389.2, -1, 6.8, 3, OCHRE, 'dalan', 36], [-382.2, -1, 6.4, 2, BRICK, 'door', 37, { ends: [1], s: 5 }],
  [-435.5, 1, 7.4, 3, BRICK3, 'mala', 41], [-428.2, 1, 7, 4, CREAM, 'door', 42, { ends: [-1] }], [-419.4, 1, 6.8, 3, BRICK, 'cloth', 43, { ends: [1, -1] }], [-383.9, 1, 6.4, 3, PINK, 'door', 44, { ends: [1] }], [-377.4, 1, 5.8, 2, BRICK2, 'dalan', 45, { ends: [-1], s: 5 }], [-410.6, 1, 8.8, 3, OCHRE, 'door', 46, { s: 17.6, d: 5 }]];
const BACK = [[-486.4, -27, 8.2, 3, CREAM], [-477.9, -27.4, 8.4, 4, BRICK], [-469.3, -27, 8.6, 3, PINK], [-460.8, -27.6, 8.2, 4, BRICK2], [-452.4, -27, 8.2, 3, OCHRE], [-486.4, 21.8, 8.2, 3, BRICK], [-478, 22.2, 8.4, 4, PINK], [-469.4, 21.8, 8.6, 3, BRICK2], [-460.8, 22.4, 8.2, 3, CREAM], [-452.4, 21.8, 8.4, 4, BRICK]];
const ACROSS = [[-446.2, -8.6, -1, 7.8, 3, BRICK, 'brass', [1]], [-446, -16.9, -1, 8.4, 4, OCHRE, 'dalan'], [-446.4, -25.2, -1, 8, 3, BRICK2, 'door'], [-446.2, 8.7, -1, 7.8, 4, CREAM, 'veg', [-1]], [-446, 17, -1, 8.4, 3, BRICK, 'dalan'], [-446.4, 25, -1, 7.6, 3, PINK, 'door'], [-492.2, -17, 1, 9.4, 3, BRICK2, 'door'], [-492.2, 16.4, 1, 9, 3, BRICK, 'door']];

export async function build(Z) {
  low.on = !!Z.small; SLOTS.length = SMOKE.length = 0;
  Z.area(-520, -440, k => backdrop(k, -520, -440), { big: true }); Z.area(-440, -360, k => backdrop(k, -440, -360), { big: true });
  for (const [a, b, o] of [[-520, -491.6], [-446, -414, { far: true }], [-414, -360, { far: true }]]) Z.area(a, b, k => { lane(k, a, b + .02); for (const [t, e, w, floors, wall, kind, seed, m = {}] of ROW) if (t >= a && t < b) { beside(k, t, e * (m.s || 4.6 + (seed % 3) * .07)); house(k, { t, w, floors, wall, kind, seed, gain: e > 0 ? SHADE : ONE, ...m }); k.pop(); } }, o);
  Z.area(-491.6, -446, k => {
    const sq = (a, b, x, z) => pave(k, a, b, () => [x, 0, z, 0], L.courtyard, 2.6, 2); k.tint(0xfff6ee); sq(-491.6, -487, -34, 30); sq(-487, -481, -34, 9.5); sq(-487, -481, 14.5, 30); sq(-481, -445.9, -34, 30); // the gap is the sunken water spout
    k.tint(0xc8b09c); for (const s of [-18, -9.5, -3.2, 3.2, 9.5]) ribbon(k, s > 9 ? -480.6 : -491.6, -446, () => [s - .13, .012, s + .13, .012], L.paving, { s: 2.3 });
    for (const [i, [t, s, w, floors, wall]] of BACK.entries()) { beside(k, t, s); house(k, { t, w, floors, wall, seed: 60 + i, mid: true, kind: i % 3 === 1 ? 'dalan' : 'door', gain: s > 0 ? SHADE : ONE }); k.pop(); }
    for (const [i, [t, s, dir, w, floors, wall, kind, ends]] of ACROSS.entries()) { const f = fwd(t); k.face(at(t, s), [f[0] * dir, 0, f[2] * dir]); house(k, { t, w, floors, wall, kind, ends, seed: 80 + i, mid: !ends, gain: dir < 0 ? SHADE : ONE }); k.pop(); }
  }, { far: true });
  for (const f of ['./lalitpur2.js', './lalitpur3.js']) try { await (await import(f)).build(Z); } catch (e) { console.error(`lalitpur ${f}: ${e?.message || e} ${e?.line || ''}`); }
}
