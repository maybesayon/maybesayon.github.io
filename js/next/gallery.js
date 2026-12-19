// Small drawings hidden in the scenery, the boards and walls they hang on, and the prayer flags over the road.
import { at, right, fwd, lerp, height } from './route.js';
import { Kit, Signs, L, rng, GO, BR, NP, US } from './kit.js';
import { SHEET, PRINTS } from './prints.js';
import { bench } from './pass.js';
import { RAIL } from './city.js';
import { SPOTS } from './places.js';
export const TEXT5 = 'Post no bills Bus 展望台Lookout फोटो स्टुडियो Photo studio Live music', LINE = 752.4;

const FLAGS = [['#2c5fb4', '#132c5e'], ['#f1ede0', '#5a5568'], ['#c5322c', '#5c1218'], ['#2c8a50', '#0f3c26'], ['#efb930', '#7a4c10']];
/** One sheet for everything here: all the prints, five flag designs, the mast banner and the name board. */
export function photoSheet(im, small) {
  const P = new Signs(small ? .5 : 1, 1200); if (im) P.image(im, 'prints', SHEET[0], SHEET[1]); else P.pic('prints', SHEET[0], SHEET[1], () => 0); P.print = {}; for (const [n, [x, y, w, h]] of Object.entries(PRINTS)) P.print[n] = Object.assign(P.uv(4 + x, 4 + y, w, h), { ar: w / h });
  const stamp = (c, W, H, r, ink) => { c.strokeStyle = c.fillStyle = ink; c.globalAlpha = .8; c.lineWidth = 3; c.strokeRect(9, 9, W - 18, H - 18); for (const y of [.15, .22, .78, .85]) for (let x = 18; x < W - 22; x += 5 + r() * 5) c.fillRect(x, H * y + r() * 2, 2 + r() * 4, 3 + r() * 4); c.beginPath(); c.arc(W / 2, H * .53, W * .13, 0, 7); c.fill(); for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6 - 1), R = W * .31; c.beginPath(); c.moveTo(W / 2 + Math.cos(a - .16) * W * .16, H * .53 + Math.sin(a - .16) * W * .16); c.quadraticCurveTo(W / 2 + Math.cos(a) * R * .9, H * .53 + Math.sin(a) * R * .8, W / 2 + Math.cos(a) * R, H * .53 + Math.sin(a) * R); c.quadraticCurveTo(W / 2 + Math.cos(a + .1) * R * .8, H * .53 + Math.sin(a + .1) * R * .8, W / 2 + Math.cos(a + .16) * W * .16, H * .53 + Math.sin(a + .16) * W * .16); c.fill(); } c.fillRect(W * .28, H * .68, W * .44, 4); c.globalAlpha = 1; };
  P.flag = FLAGS.map(([bg, ink], i) => P.pic('flag' + i, 126, 148, (c, W, H, r) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.globalAlpha = .07; for (let y = 0; y < H; y += 3) { c.fillStyle = r() < .5 ? '#000' : '#fff'; c.fillRect(0, y, W, 1.5); } c.globalAlpha = 1; stamp(c, W, H, r, ink); }));
  P.banner = P.pic('banner', 110, 760, (c, W, H, r) => { c.fillStyle = '#f3efe2'; c.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { c.save(); c.translate(0, i * 146 + 8); stamp(c, W, 142, r, '#4a4660'); c.restore(); } FLAGS.forEach(([bg], i) => { c.fillStyle = bg; c.fillRect(W - 15, i * H / 5, 15, H / 5 - 3); }); });
  P.board1 = P.pic('name', 150, 430, (c, W, H, r, me) => { c.fillStyle = '#3a2430'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.globalAlpha = .06 + r() * .06; c.fillStyle = r() < .5 ? '#ffd8b0' : '#000'; c.fillRect(r() * W, r() * H, 1 + r() * 4, 60 + r() * 160); } c.globalAlpha = 1; c.strokeStyle = '#c8965a'; c.lineWidth = 7; c.strokeRect(7, 7, W - 14, H - 14); c.fillStyle = '#ffe9c0'; me.text(c, '展望台', 24, 26, W - 48, 318, true, BR); me.text(c, 'Lookout', 18, 362, W - 36, 40, false, GO, '900'); }); P.bus = P.pic('gallery-bus', 92, 108, (c, W, H, r, me) => { c.fillStyle = '#2a56a0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#fff'; me.text(c, 'Bus', 12, 14, W - 24, 34, false, GO, '900'); c.fillRect(20, 56, W - 40, 30); c.fillRect(26, 84, 10, 10); c.fillRect(W - 36, 84, 10, 10); c.fillStyle = '#2a56a0'; for (let i = 0; i < 3; i++) c.fillRect(25 + i * 15, 62, 11, 10); }); P.studioSign = P.pic('gallery-studio', 330, 130, (c, W, H, r, me) => { c.fillStyle = '#7e2a26'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c878'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#f6e4b0'; me.text(c, 'फोटो स्टुडियो', 16, 12, W - 32, 66, false, NP); me.text(c, 'Photo studio', 16, 84, W - 32, 34, false, GO, '700'); });
  const city = (c, W, y, col, r, n = 9) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const w = W / n, h = 18 + r() * 46; c.fillRect(i * w - 1, y - h, w + 2, h + 200); } };
  P.bills = [0, 1, 2].map(i => P.pic('gallery-bill' + i, 150, 206, (c, W, H, r) => {
    const g = c.createLinearGradient(0, 0, 0, H), q = [['#f8d890', '#f0885a', '#b8405a'], ['#173a5e', '#2f7a94', '#f2c878'], ['#f3e9d2', '#f3e9d2', '#e6d4b0']][i]; q.forEach((v, n) => g.addColorStop(n / 2, v)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (i === 0) { c.fillStyle = '#fff0cc'; c.beginPath(); c.arc(W * .5, H * .46, 36, 0, 7); c.fill(); city(c, W, H * .74, '#8a3a5c', r); city(c, W, H * .86, '#4a2448', r, 7); }
    if (i === 1) { c.fillStyle = '#fbe9b8'; c.beginPath(); c.arc(W * .68, H * .25, 20, 0, 7); c.fill(); for (let n = 0; n < 5; n++) { c.fillStyle = ['#3f93a4', '#6fb3b0', '#f2e3bc', '#e58a58', '#b8483c'][n]; c.beginPath(); c.moveTo(0, H * (.52 + n * .1)); for (let x = 0; x <= W; x += 6) c.lineTo(x, H * (.52 + n * .1) + Math.sin(x * .05 + n * 1.3) * 9); c.lineTo(W, H); c.lineTo(0, H); c.fill(); } }
    if (i === 2) { for (const [x, y, R, f] of [[.36, .34, 38, '#d8483a'], [.64, .5, 34, '#2c5a86'], [.4, .68, 28, '#e8a83c']]) { c.fillStyle = f; c.globalAlpha = .92; c.beginPath(); c.arc(W * x, H * y, R, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#2a2438'; for (let n = 0; n < 4; n++) c.fillRect(W * .14, H * .87 + n * 5, W * (.72 - n * .12), 2); }
    c.globalAlpha = .12; c.strokeStyle = '#2a2038'; for (let n = 0; n < 5; n++) { c.beginPath(); c.moveTo(r() * W, 0); c.lineTo(r() * W, H); c.stroke(); } c.globalAlpha = 1; }));
  P.ad = P.pic('gallery-ad', 300, 412, (c, W, H, r) => { const g = c.createLinearGradient(0, 0, 0, H); [['#1c2a5c', 0], ['#5a4a8c', .42], ['#e8835c', .74], ['#f8c878', 1]].forEach(([v, n]) => g.addColorStop(n, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe9c0'; c.beginPath(); c.arc(W * .66, H * .34, 40, 0, 7); c.fill(); city(c, W, H * .74, '#3c3468', r, 12); city(c, W, H * .88, '#1c1a3c', r, 9); c.fillStyle = '#ffd890'; for (let n = 0; n < 70; n++) c.fillRect(r() * W, H * (.74 + r() * .24), 3, 4); });
  P.sepia = [0, 1, 2, 3].map(i => P.pic('gallery-sepia' + i, 100, 136, (c, W, H, r) => { const g = c.createRadialGradient(W / 2, H * .42, 8, W / 2, H * .5, H * .62), a = ['#d9c39a', '#cbb693', '#c9b08c', '#d3c2a6'][i]; g.addColorStop(0, a); g.addColorStop(1, ['#7a6248', '#6c5a4a', '#80624a', '#6e6050'][i]); c.fillStyle = g; c.fillRect(0, 0, W, H); const x = W * (.5 + (i % 2 ? .05 : -.03)); c.fillStyle = ['#4a3628', '#3c3230', '#54402e', '#463a34'][i]; c.beginPath(); c.ellipse(x, H * 1.02, W * (.40 + i * .02), H * .36, 0, 0, 7); c.fill(); c.fillStyle = ['#a8855e', '#9c7e60', '#b08c64', '#a08468'][i]; c.fillRect(x - 7, H * .55, 14, 18); c.beginPath(); c.ellipse(x, H * .44, 16, 20, 0, 0, 7); c.fill(); c.fillStyle = '#2e221c'; c.beginPath(); c.ellipse(x, H * .36, 18, i === 2 ? 18 : 12, 0, Math.PI, 0); c.fill(); if (i === 1 || i === 2) c.fillRect(x - 18, H * .36, 5, i === 2 ? 34 : 12), c.fillRect(x + 13, H * .36, 5, i === 2 ? 34 : 12); }));
  P.nobills = P.pic('gallery-nobills', 330, 46, (c, W, H, r, me) => { c.fillStyle = '#6f93a8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f0e2'; me.text(c, 'Post no bills', 8, 5, W - 16, H - 10, false, US); });
  P.music = P.pic('gallery-music', 300, 70, (c, W, H, r, me) => { c.fillStyle = '#2a1c28'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d9a24a'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#f2c46a'; me.text(c, 'Live music', 14, 8, W - 28, H - 16, false, US); });
  return P;
}

const pt = (a, b, sag) => u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)];
/** A string of prayer flags between two world points. The free edges move in the wind. */
function flags(k, P, a, b, sag, R, size = .30) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(len / (size * 1.14))), f = pt(a, b, sag); k.cable(a, b, sag, .008, 14, 0x5a5064); const was = k.out, sw = k.sw; k.out = k.s; k.c = [1, 1, 1, .40]; const st = R() * 5 | 0;
  for (let i = 0; i < n; i++) { const p = f((i + .08) / n), q = f((i + .92) / n), r = P.flag[(i + st) % 5], dx = q[0] - p[0], dz = q[2] - p[2], m = Math.hypot(dx, dz) || 1, nx = -dz / m, nz = dx / m, h = size * (1.02 + R() * .14), bl = (R() - .28) * .17, sk = (R() - .5) * .07, o = k.out.n;
    for (let j = 0; j <= 2; j++) { const v = j / 2, e = bl * v * v, y = -h * v * (1 - .12 * v * Math.abs(bl) * 5); k.sw = .075 * v * v; for (const [w, u] of [[p, 0], [q, 1]]) k.v(w[0] + nx * e + dx / m * sk * v, w[1] + y, w[2] + nz * e + dz / m * sk * v, nx, .12, nz, u ? r[2] : r[0], lerp(r[3], r[1], v), 0, 1 - .12 * v); }
    for (let j = 0; j < 2; j++) { const c = o + j * 2; k.out.I.push(c + 2, c + 3, c + 1, c + 2, c + 1, c); } }
  k.out = was; k.sw = sw;
}
/** Warm bulbs on a wire. */
function bulbs(k, a, b, sag, o = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(len / (o.gap || .46)), f = pt(a, b, sag); k.cable(a, b, sag, .011, 14, 0x2a2438);
  for (let i = 0; i < n; i++) { const p = f((i + .5) / n); k.push(...p); k.tint(0x2a2438); k.lathe([[.022, -.06], [.026, 0], [.012, .02]], 6, L.flat); k.tint(0xffd79a, 1.25, 1); k.lathe([[0, -.185], [.034, -.168], [.05, -.13], [.042, -.092], [.022, -.056]], 8, L.paper); k.halo(0, -.13, 0, .62, 0xffb058, .40); k.pop(); }
  const m = Math.max(1, Math.round(len / 1.5)); for (let i = 0; i < m; i++) { const p = f((i + .5) / m); k.lamp(p[0] + (o.dx || 0), p[1] - .5, p[2] + (o.dz || 0), o.r || 4.4, 0xffb468, o.i ?? .62); }
}
function pole(k, p, h, r = .05) { k.push(...p); k.tint(0xa87858); k.tube([[0, -.1, 0], [0, h * .5, .01], [0, h, 0]], r, 9, L.woodv, r * .82); k.tint(0x9a96a8); k.lathe([[.24, -.1], [.22, .16], [.13, .24], [.06, .26]], 10, L.concrete); k.tint(0xd8b25c); k.push(0, h, 0); k.lathe([[.03, 0], [.07, .05], [.06, .11], [.02, .17], [0, .24]], 9, L.flat); k.pop(); k.pop(); }

/** The photo stop: a flag mast, bulbs, a bench and a wooden board. The prints are scattered along the road now. */
export function lookoutPhotos(k, P) {
  const R = rng(515), A = at(754.1, -5.75, .03), B = at(753.1, -9.25, .03), C = at(751.1, -12.25, .03), up = (p, y) => [p[0], p[1] + y, p[2]], top = up(B, 7.7); k.tint();
  pole(k, A, 3.15); pole(k, C, 3.15); pole(k, B, 7.7, .075);
  const f = fwd(750); for (const [a, b] of [[C, B], [B, A]]) bulbs(k, up(a, 2.96), up(b, 2.96), .20, { dx: -f[0] * .75, dz: -f[2] * .75, i: .78 });
  // long banner down the mast
  { const was = k.out, r = P.banner, n = [-f[0], 0, -f[2]], s = right(752); k.out = k.s; k.c = [1, 1, 1, .36]; const o = k.out.n, w = .62, y0 = 3.5, h = 3.75; for (let j = 0; j <= 10; j++) { const v = j / 10; for (let c = 0; c <= 3; c++) { const u = c / 3, b = Math.sin(v * 9 + u * 2) * .07 * u; k.sw = .10 * u * u; k.v(top[0] + s[0] * (.07 + u * w) + n[0] * b, B[1] + y0 + h * (1 - v) - u * u * .10, top[2] + s[2] * (.07 + u * w) + n[2] * b, n[0], .1, n[2], lerp(r[0], r[2], u), lerp(r[3], r[1], v), 0); } } for (let j = 0; j < 10; j++) for (let c = 0; c < 3; c++) { const e = o + j * 4 + c; k.out.I.push(e + 4, e + 5, e + 1, e + 4, e + 1, e); } k.sw = 0; k.out = was; }
  // flags fan out from the mast: over the road, along the rail, and back to the pine
  const T = up(B, 7.45); for (const [t, s, y, sag] of [[742, 4.5, 6.4, 1.25], [752.5, 6.6, 5.6, .95], [763, 5.6, 4.6, 1.2], [739.5, -12.2, 2.6, 1.3], [745.2, -12.5, 1.5, .8], [760.6, -5.9, 1.7, .7], [737, -6.4, 3.6, 1.5]]) flags(k, P, T, at(t, s, y), sag, R, .30); k.tint(0x8a8fa4); for (const [t, s, y] of [[752.5, 6.6, 5.6], [763, 5.6, 4.6]]) { const p = at(t, s, 0); k.push(...p); k.tint(0xa87858); k.tube([[0, 1.8, 0], [0, y + .1, 0]], .045, 7, L.woodv, .035); k.pop(); } { const p = at(739.5, -12.2, .03); pole(k, p, 2.7, .04); }
  k.lamp(...at(749, -6, 4.2), 9, 0xffd0a0, .34); k.lamp(...at(749, 1, 4.6), 8, 0xffd0a0, .26);
  // name board on the roadside post
  { const p = at(754.05, -5.75, .03); k.face(p, [-f[0], 0, -f[2]]); k.push(.40, 1.02, .02); k.tint(0x5a3a30); k.box(-.235, -.03, -.03, .235, 1.27, -.004, L.beam); k.sign(P.board1, 0, 0, .002, .43, 1.235, .62); k.tint(0x2a2438); for (const y of [.16, 1.05]) k.box(-.40, y, -.045, .1, y + .045, -.028, L.flat); k.pop(); k.pop(); }
  { const g = fwd(747), r = right(747), q = -.16; k.face(at(746.9, -8.3, .03), [g[0] + r[0] * q, 0, g[2] + r[2] * q]); bench(k); k.pop(); }
}


const B = (k, x0, y0, z0, x1, y1, z1, l, col, st = 1) => { k.tint(col, st); k.box(x0, y0, z0, x1, y1, z1, l); k.tint(); };
const POST = (k, x, y0, y1, z, r, col, l = L.woodv) => { k.tint(col); k.tube([[x, y0, z], [x + .01, (y0 + y1) / 2, z], [x, y1, z]], r, 8, l, r * .9); k.tint(); };
/** Two sloping roof faces, ridge along the depth. */
function roof(k, w, d, y, zc, col, rise = .3, l = L.roof) { const hw = w / 2 + .1, a = Math.atan2(rise, hw), H = hw / Math.cos(a); k.tint(col); k.push(0, y + rise, zc, 0, 0, -a); k.box(0, -.05, -d / 2, H, 0, d / 2, l); k.pop(); k.push(0, y + rise, zc, 0, 0, a); k.box(-H, -.05, -d / 2, 0, 0, d / 2, l); k.pop(); k.box(-.05, y + rise - .06, -d / 2, .05, y + rise + .03, d / 2, l); k.tint(); }
const foot = (k, x0, x1, z0, z1) => B(k, x0, -.45, z0, x1, .06, z1, L.dirt, 0x7a6a58);
const roadDir = (t, s) => { const f = fwd(t), r = right(t), q = s > 0 ? -1 : 1; return [q * r[0] - f[0] * .3, 0, q * r[2] - f[2] * .3]; };

/** One of the small drawings: a postcard, as worn as the papers around it. Nothing lights it and nothing points at it. */
const tiny = (k, P, n, x, y, z = .02, a = 0, h = .26) => { k.push(x, y, z, 0, 0, a); const w = h * P.print[n].ar; k.tint(0xc9bda6, .9); k.box(-w / 2 - .01, -.01, -.005, w / 2 + .01, h + .01, 0, L.paper); k.tint(); k.sign(P.print[n], 0, 0, .003, w, h, 0, .86); k.pop(); };
/** A pasted bill with one of three plain designs, w metres wide. */
const bill = (k, P, i, x, y, w, z = .01, a = 0, f = 1) => { const r = P.bills[i], h = w / r.ar; k.push(x, y, z, 0, 0, a); k.tint(0xf0e8d6, f); k.box(-w / 2, 0, 0, w / 2, h, .004, L.paper); k.tint(); k.sign(r, 0, .02, .006, w - .05, h - .04, 0, f); k.pop(); };
/** A sheet of paper with a few lines of writing too small to read. */
const note = (k, x, y, w, h, z = .01, c = 0xe6e0d2, a = 0) => { k.push(x, y, z, 0, 0, a); k.tint(c); k.box(-w / 2, 0, 0, w / 2, h, .006, L.paper); k.tint(0x6a6474); for (let i = 0, n = Math.round(h / .07) - 2; i < n; i++) k.box(-w * .38, h - .09 - i * .065, .006, w * (i % 3 === 2 ? .12 : .36), h - .078 - i * .065, .008, L.paper); k.tint(); k.pop(); };

const HOLD = {
  trail(k, P, T, S) { const R = rng(31), a = at(T - 2.3, S, .03), b = at(T + 2.3, S, .03), c = at(T + 5.6, S + .8, .03), up = (p, y) => [p[0], p[1] + y, p[2]], f = pt(up(a, 2.35), up(b, 2.35), .14); k.tint();
    pole(k, a, 3.1); pole(k, b, 3.1); pole(k, c, 2.2, .04); // two poles with prayer flags, and a short one further on
    for (const [u, v] of [[0, .25], [.25, .5], [.5, .75], [.75, 1]]) flags(k, P, f(u), f(v), .02, R, .24);
    flags(k, P, up(a, 3.0), up(b, 3.0), .35, R, .26); flags(k, P, up(b, 3.0), up(c, 2.15), .4, R, .26); },
  river(k, P) { for (const x of [-1.3, 1.3]) { POST(k, x, -.4, 2.25, -.1, .08, 0x6a5038); } B(k, -1.45, .95, -.16, 1.45, 2.15, -.06, L.woodh, 0x86694a); B(k, -1.5, 2.1, -.2, 1.5, 2.18, .0, L.beam, 0x4a3426); B(k, -1.5, .9, -.2, 1.5, .98, .0, L.beam, 0x4a3426);
    roof(k, 3.1, 1.0, 2.25, -.1, 0x5a4a44, .28); bill(k, P, 1, -.82, 1.06, .7, -.055, .01, .9); note(k, -.2, 1.5, .34, .46, -.055, 0xe2d8c0, -.03); note(k, .28, 1.12, .4, .56, -.055, 0xdcd4c6, .02); note(k, .86, 1.44, .46, .6, -.055, 0xe8dcc0, -.015); note(k, -.2, 1.13, .26, .32, -.055, 0xe0d6c2, .04); note(k, 1.2, 1.08, .26, .32, -.055, 0xd8cfbe, -.05); foot(k, -1.4, 1.4, -.4, .2); },
  studio(k, P, T, S) { const r = right(T), D = 0x8a6248; k.face(at(T, S - .38, -.04), [-r[0], 0, -r[2]]); B(k, -1.72, -.4, -.42, 1.72, .70, .04, L.newari, 0xf0d8c8); B(k, -1.86, .70, -.42, 1.86, .82, .16, L.paving, 0xd6c8b4); // a shop window in the wall of the house behind it
    B(k, -1.6, .82, -.42, 1.6, 2.34, -.34, L.cloth, 0xd8bf94); B(k, -1.6, .82, -.34, 1.6, .88, .02, L.woodh, 0xa87850); for (const q of [-1, 1]) { B(k, Math.min(q * 1.5, q * 1.78), .82, -.4, Math.max(q * 1.5, q * 1.78), 2.34, .10, L.carved, D); B(k, Math.min(q * 1.42, q * 1.5), .88, -.3, Math.max(q * 1.42, q * 1.5), 2.28, .04, L.woodv, 0x5a3826); }
    B(k, -1.95, 2.34, -.42, 1.95, 2.62, .15, L.carved, D); B(k, -2.05, 2.62, -.42, 2.05, 2.69, .22, L.beam, 0x6a4632);
    for (let j = 0, i = 0; j < 3; j++) for (let c = 0; c < 8; c++, i++) { const n = { 21: 'stupa' }[i], p = n ? P.print[n] : P.sepia[(i * 5 + j) % 4], h = .34, w = n ? h * p.ar : .25, x = -1.23 + c * .351, y = 1.0 + (2 - j) * .43; k.tint([0x5a3826, 0x6e4a30, 0x3e2a22][i % 3]); k.box(x - w / 2 - .025, y - .025, -.34, x + w / 2 + .025, y + h + .025, -.315, L.woodh); k.tint(); k.sign(p, x, y, -.312, w, h, 0, .84); } // a wall of small framed portraits, one of them a drawing
    B(k, -1.28, 2.74, -.06, 1.28, 3.66, .02, L.woodh, 0x4a2c20); k.sign(P.studioSign, 0, 2.78, .03, 2.14, 2.14 / P.studioSign.ar, 0); k.pop(); },
  potter(k, P) { B(k, -1.1, 0, .05, 1.1, .28, .75, L.woodv, 0x7a5a3c); k.push(0, .28, .3, 0, -.13); B(k, -.85, 0, -.06, .85, 1.5, .02, L.woodh, 0x6a4a34); for (const [x, y, r, c] of [[-.48, 1.08, .24, 0xb8663f], [.06, 1.14, .2, 0xd2a074], [-.14, .62, .26, 0xa65a3a], [.52, .98, .23, 0xc87d50]]) { k.push(x, y, .03, 0, Math.PI / 2); k.tint(c); k.lathe([[0, 0], [r * .6, 0], [r, .05], [r * .94, .075], [r * .5, .035], [0, .03]], 20, L.plaster); k.pop(); } k.pop(); // plates on a board
    const pot = (x, z, sc, c) => { k.push(x, 0, z, 0, 0, 0, sc); k.tint(c); k.lathe([[.0, 0], [.12, 0], [.2, .12], [.25, .28], [.2, .44], [.14, .5], [.17, .56]], 12, L.plaster); k.pop(); k.tint(); };
    pot(-1.35, .45, 1.1, 0xb8663f); pot(-1.05, .85, .8, 0xc87d50); pot(1.3, .5, 1.3, 0xa65a3a); pot(1.0, .95, .7, 0xcf9266); pot(.1, 1.0, .6, 0xb8663f); pot(-.5, .45, .7, 0xd2a074); },
  dancehall(k, P) { for (const x of [-1.1, 1.1]) POST(k, x, -.45, 2.9, -.05, .09, 0xa4623e); B(k, -1.15, .85, -.12, 1.15, 2.6, -.02, L.woodh, 0x8a5e44); bill(k, P, 0, -.68, 1.0, .62, -.015, .02, .92); bill(k, P, 2, .06, 1.1, .58, -.013, -.03, .92); bill(k, P, 1, .74, .98, .6, -.015, .015, .92); note(k, -.78, 1.88, .3, .28, -.015, 0xe2d8c0, .04); tiny(k, P, 'guitar', .62, 1.85, -.01, -.03, .32);
    k.sign(P.music, 0, 2.2, .003, 1.3, 1.3 / P.music.ar, 0); roof(k, 2.6, 1.0, 2.62, 0, 0xc2c8cc, .22, L.shutter); foot(k, -1.2, 1.2, -.2, .2); },
  campus(k, P) { for (const x of [-.95, .95]) B(k, x - .06, -.4, -.1, x + .06, .9, .05, L.beam, 0x3a2820); B(k, -1.15, .85, -.12, 1.15, 2.5, .08, L.beam, 0x3a2820); B(k, -1.02, .98, .08, 1.02, 2.37, .1, L.cloth, 0x56705e);
    for (const [x, y, w, h, c, a] of [[-.78, 1.7, .38, .54, 0xe6e0d2, .02], [-.34, 1.82, .36, .46, 0xeadfc4, -.02], [-.8, 1.1, .34, .48, 0xdadde0, -.01], [-.06, 1.14, .3, .42, 0xd8d2c4, .03], [.41, 1.5, .42, .75, 0xe6e0d2, 0], [.84, 1.2, .28, .5, 0xd8d2c4, 0], [.85, 1.8, .26, .48, 0xeadfc4, .01], [.41, 1.08, .38, .32, 0xdadde0, 0]]) note(k, x, y, w, h, .11, c, a); note(k, -.4, 1.32, .27, .34, .11, 0xe2dccc, .04);
    B(k, -1.25, 2.5, -.2, 1.25, 2.62, .2, L.roof, 0x4a3a34); foot(k, -1.1, 1.1, -.3, .15); },
  shelter(k, P, T, S) { const r = right(T), G = 0x46525f, W = 1.9, D = .70, M = (...b) => k.box(...b, L.flat); k.face(at(T, S, 0), [-r[0], 0, -r[2]]); // open side to the road, a lit poster at the end that riders see first
    k.tint(G); for (const [x, z] of [[-W, -D], [0, -D], [W, -D], [-W, D], [W, D]]) k.tube([[x, -.3, z], [x, 2.42, z]], .036, 8, L.flat, .036); for (const y of [.30, 1.28, 2.32]) M(-W, y, -D - .02, W, y + .04, -D + .02); M(-W - .02, .30, -D, -W + .02, .34, D); M(-W - .02, 2.32, -D, -W + .02, 2.36, D);
    k.tint(0xb9c8dc, .8); for (const x of [-W, 0]) k.quad([x + .04, .34, -D], [x + W - .04, .34, -D], [x + W - .04, 2.32, -D], [x + .04, 2.32, -D], L.glass, [0, 0, .5, .55]);
    k.tint(0x5d6c7c); k.surf(8, 8, (u, v) => [lerp(-W - .22, W + .22, u), 2.44 + .20 * Math.sin(v * Math.PI * .92 + .1), lerp(-D - .14, D + .34, v)], L.flat, { uv: [3, 1] }); k.tint(0x2c343e); for (const z of [-D - .14, D + .34]) k.tube([[-W - .22, 2.45, z], [W + .22, 2.45, z]], .03, 6, L.flat, .03);
    for (const z of [-.48, -.34, -.20]) B(k, -1.5, .44, z - .055, 1.2, .48, z + .055, L.woodh, 0xb0825a); for (const x of [-1.3, 1.0]) B(k, x - .02, 0, -.46, x + .02, .44, -.22, L.flat, 0x2c343e);
    note(k, -1.45, 1.46, .42, .58, -D + .03, 0xe8e2d4); // the timetable
    k.tint(0xfff0d4, 1.1, 1); k.box(-1.3, 2.36, -.05, 1.3, 2.40, .05, L.paper); k.tint(); k.halo(0, 2.3, 0, 1.5, 0xffe6c0, .35); k.lamp(-.2, 1.5, .5, 5.5, 0xffe2b8, .65);
    k.push(W + .02, 0, 0, Math.PI / 2); B(k, -.80, .22, -.08, .80, 2.38, .05, L.flat, 0x252c35); k.sign(P.ad, 0, .42, .064, 1.74 * P.ad.ar, 1.74, .7); k.halo(0, 1.3, .5, 2.2, 0xffe0c0, .25); k.lamp(0, 1.3, 1.2, 4.5, 0xffe6cc, .6); k.pop();
    k.push(W + 1.5, 0, D - .05, Math.PI / 2); k.tint(0x3a4450); k.tube([[0, -.3, 0], [0, 2.9, 0]], .034, 8, L.flat, .034); k.tint(); k.sign(P.bus, 0, 2.26, .045, .56, .66, .5); k.pop(); k.pop(); },
  hoarding(k, P) { const R = rng(9); for (let i = 0; i < 12; i++) B(k, -3 + i * .5, -.1 + R() * .05, -.12, -2.505 + i * .5, 2.5 - R() * .05, 0, L.woodv, [0x7fb4c0, 0x78aab8, 0x88bcc4, 0x74a4b0][i % 4], 1.9); // a painted builder's fence with bills pasted over each other
    for (const x of [-3.02, 0, 3.0]) B(k, x - .06, -.4, -.3, x + .06, 2.6, -.12, L.beam, 0x5a4a3c); B(k, -3.1, 2.5, -.3, 3.1, 2.58, .05, L.plaster, 0xe8dcc6); B(k, -3.1, .16, .0, 3.1, .26, .04, L.woodh, 0x7fb4c0, 1.7);
    for (const [x, y, w, a, i, q] of [[-2.42, .52, .98, .015, 0, 0], [-1.48, .62, .98, -.02, 1, 1], [-.5, .46, .98, .012, 2, 0], [.4, .6, .92, -.018, 0, 1], [1.24, .50, .98, -.012, 1, 0], [2.12, .60, .98, .025, 0, 1], [1.62, 1.36, .62, .05, 2, 2]]) bill(k, P, i, x, y, w, .008 + q * .006, a);
    k.tint(0xf4f0e2, .9); k.sign(P.nobills, -1.95, 2.14, .004, 1.5, 1.5 / P.nobills.ar, 0); k.sign(P.nobills, 1.1, 2.16, .004, 1.5, 1.5 / P.nobills.ar, 0); k.tint(); foot(k, -3, 3, -.3, .2); },
  rest(k, P) { const W = 0x7a5a3a; B(k, -1.45, -.08, -1.3, 1.45, .06, .15, L.woodh, 0x6a5038); B(k, -1.4, .0, -1.32, 1.4, 2.1, -1.2, L.woodv, W); for (const x of [-1.4, 1.4]) for (const z of [-1.2, .05]) B(k, x - .07, 0, z - .07, x + .07, 2.35, z + .07, L.beam, 0x4a3426);
    B(k, -1.3, .42, -1.18, 1.3, .5, -.78, L.woodh, 0x8a6a48); for (const x of [-1.1, 0, 1.1]) B(k, x - .04, 0, -1.1, x + .04, .42, -.86, L.beam, 0x4a3426);
    note(k, .42, 1.06, .44, .6, -1.195, 0xd8cdb4, .01); note(k, -.16, 1.2, .3, .42, -1.195, 0xcfc6b4, -.02); note(k, -.66, 1.2, .26, .32, -1.195, 0xd4cab4, .03); roof(k, 3.0, 1.6, 2.3, -.6, 0x4a4650, .38); POST(k, .98, 1.8, 2.3, .0, .015, 0x2a2a30, L.flat);
    k.tint(0xffb060, 1.2, 1); k.push(.98, 1.55, 0); k.lathe([[0, -.02], [.11, .02], [.15, .14], [.14, .26], [.08, .3], [0, .3]], 10, L.paper); k.pop(); k.tint(); k.halo(.98, 1.7, 0, 1.0, 0xffb060, .4); k.lamp(.98, 1.7, .3, 7, 0xffc080, .6); foot(k, -1.45, 1.45, -1.3, .15); },
  lanterns(k, P) { for (const x of [-.8, .8]) POST(k, x, -.4, 2.3, -.05, .06, 0x3a2418); B(k, -.9, 1.05, -.1, .9, 2.25, .0, L.lacquer, 0x2a1a14); bill(k, P, 0, -.42, 1.2, .64, .006, .01, .9); note(k, .34, 1.56, .5, .56, .006, 0xd9ccb0, -.015); note(k, .34, 1.18, .2, .24, .006, 0xe0d4bc, .03); roof(k, 2.0, .6, 2.3, -.05, 0x3a3038, .2);
    for (const x of [-1.15, 1.15]) { k.tint(0x2a1a14); k.tube([[Math.sign(x) * .8, 2.2, -.05], [x * .9, 2.25, .0], [x, 2.15, .02]], .02, 6, L.woodv, .02); k.tint(0xff8a50, 1.2, 1); k.push(x, 1.85, .02); k.lathe([[0, -.25], [.14, -.2], [.2, -.05], [.2, .1], [.13, .2], [0, .22]], 10, L.paper); k.pop(); k.tint(); k.halo(x, 1.9, .05, 1.0, 0xff9a60, .5); k.lamp(x, 1.9, .5, 6, 0xffa060, .7); } foot(k, -1.0, 1.0, -.3, .15); },
};

/** Quiet plain posters along both walls of the railway underpass. */
export function underpassPhotos(k, P) {
  const W = 9.5 - .352, H = 2.16, y = .58, R = rng(8), CO = [0x3a5a7a, 0xc8943c, 0x7a3a4a, 0x5a8a78, 0xd0c6a8, 0x4a4a6a, 0x9a5a3a]; let ci = 0; k.push(72, 3, at(RAIL)[2]);
  for (const q of [-1, 1]) { k.push(q * W, 0, 0, q < 0 ? Math.PI / 2 : -Math.PI / 2); const w = [0, 0, 0, 0].map(() => H * (.62 + R() * .3)), gap = (8.7 - w.reduce((a, b) => a + b, 0)) / 5; let x = -4.35 + gap;
    w.forEach((wi, i) => { const c = x + wi / 2, col = CO[ci++ % 7]; x += wi + gap; k.tint(0x2a2638); k.box(c - wi / 2 - .05, y - .05, 0, c + wi / 2 + .05, y + H + .05, .035, L.flat); k.tint(col); k.box(c - wi / 2, y, .03, c + wi / 2, y + H, .045, L.paper); k.tint(0xe8e0cc, .9); k.box(c - wi / 2 + .12, y + H * .12, .045, c + wi / 2 - .12, y + H * .2, .052, L.paper); k.box(c - wi / 2 + .12, y + H * .26, .045, c + wi / 2 - .5, y + H * .3, .052, L.paper); k.tint(); }); k.pop(); }
  k.pop();
}

const OWN = new Set(['trail', 'studio', 'shelter']); // these stand exactly along the road and place themselves
/** Each place gets its own area, so it can be hidden when it is far away. Each holder is guarded on its own. */
/** Where the drawings hang, read back from the finished shapes, so that a click on one can open it large. */
function hung(k, P, t0, out) {
  const { P: p, T: t, N: m, n } = k.s, e = 2e-5, R = Object.entries(P.print).map(([id, r]) => [id, Math.min(r[0], r[2]) - e, Math.max(r[0], r[2]) + e, Math.min(r[1], r[3]) - e, Math.max(r[1], r[3]) + e]); let c = null;
  for (let i = 0; i < n; i++) { const u = t.a[i * 2], v = t.a[i * 2 + 1], r = R.find(q => u > q[1] && u < q[2] && v > q[3] && v < q[4]); if (!r) { c = null; continue; } if (c?.id !== r[0]) out.push(c = { id: r[0], t: t0, p: [], n: [0, 0, 0] }); c.p.push([p.a[i * 3], p.a[i * 3 + 1], p.a[i * 3 + 2]]); for (let j = 0; j < 3; j++) c.n[j] += m.a[i * 4 + j]; }
}
export function buildGallery(world, P, PM, o = {}) {
  const out = [], pics = world.drawings = [], A = (t0, t1, f) => { const k = new Kit(world, { sign: PM }); try { f(k, P); hung(k, P, (t0 + t1) / 2, pics); } catch (e) { console.warn('gallery', e); } out.push({ t0, t1, k }); };
  A(737, 763, lookoutPhotos); A(RAIL - 5, RAIL + 5, underpassPhotos);
  for (const sp of SPOTS) { if (!HOLD[sp.id]) continue; A(sp.t - 16, sp.t + 14, (k) => { if (OWN.has(sp.id)) return HOLD[sp.id](k, P, sp.t, sp.s); k.face(at(sp.t, sp.s, -.06), roadDir(sp.t, sp.s)); k.tint(); HOLD[sp.id](k, P, sp.t, sp.s); k.pop(); }); }
  return out;
}
