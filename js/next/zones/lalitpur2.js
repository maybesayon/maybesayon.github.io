// Lalitpur: the gate into town and the temple square.
import * as THREE from 'three';
import { L, NP, rng, tree, bush, bloom } from '../kit.js';
import { at, fwd, half, lerp, sm, clamp } from '../route.js';
import { beside } from '../stops.js';
import { mat } from '../engine.js';
import { ONE, SHADE, GILT, STONE, TILE, BRICK, MARI, low, pick, mul, wq, ball, plank, slope, roof, win, sanjhya, pillar, door, beads, swag, cloth, pot, planter, GAGRI, MATKA } from './lalitpur.js';

/** Gilded top of a temple. */
const gajur = (k, y, s = 1, seg = 12) => { k.tint(GILT); k.push(0, y, 0, 0, 0, 0, s); k.lathe([[.40, 0], [.42, .07], [.26, .13], [.22, .19], [.33, .28], [.37, .40], [.29, .54], [.13, .63], [.18, .69], [.17, .74], [.09, .80], [.13, .88], [.06, .98], [.035, 1.2], [0, 1.42]], seg, L.plaster); k.pop(); };
const torana = S => S.pic('lalitpur-torana', 240, 126, (c, W, H) => { // gilded arch above a temple door
  const arc = (r, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(W / 2, H, W * .5 * r, H * .98 * r, 0, Math.PI, 0); c.fill(); }; arc(1, '#8a5a1e'); arc(.96, '#e4ac42'); arc(.76, '#70441a'); arc(.72, '#cf9738'); arc(.48, '#7e4c1c'); arc(.44, '#eabb54');
  for (let i = 0; i < 21; i++) { const a = Math.PI * (1 + (i + .5) / 21), x = W / 2 + Math.cos(a) * W * .43, y = H + Math.sin(a) * H * .84; c.fillStyle = '#ffe596'; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.fillStyle = '#a66c22'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); }
  for (let i = 0; i < 9; i++) { c.save(); c.translate(W / 2, H - 6); c.rotate((i - 4) * .34); c.fillStyle = i % 2 ? '#b8862e' : '#ffe08a'; c.beginPath(); c.ellipse(0, -24, 6, 21, 0, 0, 7); c.fill(); c.restore(); } });

/** A stone guardian lion, sitting, looking along +z, about 1.3 m tall. */
function lion(k, c) {
  const q = (x, y, z, a, b, d, n = 8, m = 5) => ball(k, x, y, z, a, b, d, L.concrete, n, m); k.tint(c); q(0, .30, -.16, .27, .30, .30); q(0, .56, 0, .22, .38, .23); q(0, .80, .10, .26, .27, .21); q(0, 1.10, .17, .19, .19, .20); q(0, 1.03, .34, .125, .085, .11, 7, 4);
  for (const e of [-1, 1]) { q(e * .24, .13, .02, .12, .13, .24, 6, 4); q(e * .15, 1.27, .08, .05, .085, .04, 5, 3); k.tube([[e * .16, .66, .18], [e * .17, .34, .27], [e * .16, .05, .30]], .085, 6, L.concrete, .07); q(e * .16, .05, .36, .085, .06, .12, 6, 3); }
  k.tint(c, .84); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.6; q(Math.sin(a) * .21, 1.10 + Math.cos(a) * .20, .07, .075, .075, .07, 5, 3); } k.tint(0x3a2c34); for (const e of [-1, 1]) q(e * .075, 1.14, .345, .025, .028, .02, 4, 3); k.box(-.07, .965, .42, .07, .985, .452, L.flat, { f: 'fb' }); k.tint(c); k.tube([[0, .2, -.4], [0, .5, -.52], [0, .85, -.42], [0, .98, -.28]], .05, 5, L.concrete, .03);
}

/** A Newari temple: square plan, brick core, straight tiled roofs on slanted struts, gilded top. tiers: [wall half, eave half, wall height, roof rise]. */
function pagoda(k, S, o = {}) {
  const T = o.tiers || [[2.1, 4.6, 4.2, 1.72], [1.62, 3.5, 2.1, 1.42], [1.12, 2.42, 1.8, 1.55]], n = o.steps ?? 5, det = !o.far, g = o.gain || ONE, sag = .1, th = .1, st = (m = 1) => k.tint(mul(STONE, g), m), wd = (m = 1) => k.tint(g, m), E = []; let y = 0;
  for (let i = 0; i < n; i++) { const a = 3.3 + (n - 1 - i) * .64; wd(); k.box(-a, i ? y : -1, -a, a, y + .36, a, L.newari, { f: 'fklr', ao: [.82, 1] }); st(); k.box(-a - .05, y + .36, -a - .05, a + .05, y + .44, a + .05, L.paving, { f: 'fklrt' }); y += .44; }
  if (det) { const m = 10, go = (n * .64 + .1) / m, up = y / m; for (let i = 0; i < m; i++) { st(.92 + (i % 2) * .08); k.box(-1.05, i ? i * up : -1, 3.3, 1.05, (i + 1) * up, 3.3 + (m - i) * go, L.paving, { f: 'flrt' }); }
    for (const e of [-1, 1]) for (const [z, y0, h, d, s] of [[6.35, 0, .62, .55, 1.06], [4.9, .88, .34, .32, .72]]) { st(); k.box(e * 1.64 - .44, y0 - 1, z - d, e * 1.64 + .44, y0 + h, z + d, L.concrete, { f: 'fklrt', ao: [.8, 1] }); k.push(e * 1.64, y0 + h, z - .04, 0, 0, 0, s); lion(k, mul(STONE, g)); k.pop(); } }
  const TOR = det && torana(S);
  T.forEach(([c, e, h, rise], i) => {
    const a = i < T.length - 1 ? T[i + 1][0] + .1 : .2, run = e - a, f = s => rise * ((1 - s) - sag * s * (1 - s)), ye = y + h - f((c - a) / run) + th, zs = i ? c : 2.9, zt = zs + (i ? .5 * (e - c) : .9), yt = ye + f((zt - a) / run) - th, ys = yt - (zt - zs) * 1.05, cx = i ? c - .08 : 2.75, m = [9, 7, 5][i]; E.push([ye, e]);
    wd(); k.box(-c, y - .4, -c, c, y + h, c, L.newari, { f: 'fklr', ao: [1, .74] });
    for (let q = 0; q < 4; q++) {
      k.push(0, 0, 0, q * Math.PI / 2); k.push(0, ye, a); k.tint(mul(TILE[i ? 0 : 3], g)); const pt = slope(k, a * 2, e * 2, run, rise, { sag, th, lift: .15, wob: .012, ph: q * 2.3 + i, nu: det ? 0 : 4, nv: det ? 5 : 2, under: det, lip: det, edge: det }), P = []; for (let j = 0; j <= 6; j++) { const p = pt(1, j / 6); P.push([p[0], p[1] + .05, p[2]]); }
      k.tint(mul(TILE[1], g), 1.08); k.tube(P, .09, det ? 6 : 4, L.jhingati, .08); const p = P[6]; k.tint(GILT); k.tube([p, [p[0] + .17, p[1] + .05, p[2] + .17], [p[0] + .27, p[1] + .24, p[2] + .27], [p[0] + .21, p[1] + .44, p[2] + .21]], .065, 5, L.plaster, .015); k.pop();
      if (det) {
        wd(); k.box(-zt - .08, yt - .03, zt - .05, zt + .08, yt + .08, zt + .05, L.carved, { g: 'x', f: 'fkb' }); for (let j = 0; j < m; j++) { const x = lerp(-cx + .14, cx - .14, j / (m - 1)); k.tint(mul([0xffffff, 0xffd2b8, 0xd2e4cc][(j + q) % 3], g), 1.12); plank(k, [x, ys, zs + .02], [x * 1.07, yt - .02, zt], .18, .1); } wd(1.1); plank(k, [cx, ys, zs], [zt, yt + .02, zt], .2, .12);
        const was = k.out; k.out = k.d; const N = Math.round(e * 5), nb = [11, 9, 7][i]; k.sw = .014; for (let j = 0; j < N; j++) { const x0 = lerp(-e + .12, e - .12, j / N), x1 = lerp(-e + .12, e - .12, (j + 1) / N), b = ye - .42 - (j % 2) * .06; k.tint(mul([0xcc3a30, 0xf2bc40, 0xcc3a30, 0xf6ecd8][j % 4], g)); k.quad([x0, b, e - .17], [x1, b, e - .17], [x1, ye - .11, e - .14], [x0, ye - .11, e - .14], L.cloth, [0, 0, .4, .3]); } k.sw = 0;
        k.tint(GILT); for (let j = 0; j <= nb; j++) { k.push(lerp(-e + .2, e - .2, j / nb), ye - .32, e - .02); k.lathe([[.06, 0], [.045, .03], [.034, .1], [0, .13]], 6, L.plaster); k.pop(); } k.out = was;
        k.push(0, 0, c); wd(); if (i) { k.box(-c - .06, y + .08, -.02, c + .06, y + .30, .08, L.carved, { g: 'x', f: 'ftb' }); win(k, g, 0, y + .44, .62, .68); if (i < 2) for (const s of [-1, 1]) win(k, g, s * 1.05, y + .5, .44, .56); }
        else { door(k, g, 0, y, 1.05, 1.85, 0x9a3a2e); k.sign(TOR, 0, y + 1.9, .24, 2.1, 1.1); for (const s of [-1, 1]) win(k, g, s * 1.48, y + .8, .5, .8); wd(); k.box(-c - .06, y, 0, c + .06, y + .2, .09, L.carved, { g: 'x', f: 'ft' }); } k.pop();
        if (!i) { wd(); for (const x of [-2.8, -.98, .98]) pillar(k, x, y, y + 2.35, 2.8, .1); k.box(-2.95, y + 2.33, 2.7, 2.95, y + 2.56, 2.93, L.carved, { g: 'x', f: 'fkb' }); for (const [u, v] of [[-2.8, -.98], [-.98, .98], [.98, 2.8]]) swag(k, [u, y + 2.36, 2.98], [v, y + 2.36, 2.98], .3, .06); }
      } else if (!i) { k.push(0, 0, c); win(k, g, 0, y + .3, 1, 1.6); k.pop(); }
      k.pop();
    } y = ye + rise - .12; });
  gajur(k, y + .04, 1.25, det ? 12 : 7);
  if (det) { const [b, e] = E[2], P = [[y + .3, .3], [b + .16, e + .04], [b - .1, e + .1], [b - 1.7, e + .1]]; for (let i = 0; i < 3; i++) { k.tint(GILT, i === 1 ? .8 : 1); k.sw = i > 1 ? .02 : 0; const [p, q] = [P[i], P[i + 1]]; k.quad([-.09, q[0], q[1]], [.09, q[0], q[1]], [.09, p[0], p[1]], [-.09, p[0], p[1]], L.plaster); } k.sw = 0; } // the gilded ribbon the god comes down on
}

/** Stone temple with a curved tower, columns and small pavilions. */
function stoneTemple(k) {
  const g = [1.52, 1.3, 1.0], st = (m = 1) => k.tint(g, m), b = (a, y0, y1, m = 1, f = 'fklrt') => { st(m); k.box(-a, y0, -a, a, y1, a, L.concrete, { f, ao: [.86, 1] }); }; let y = 0;
  for (const [a, h] of [[4.7, .42], [4.15, .42], [3.65, .46]]) { b(a, y || -1, y + h - .09, .95, 'fklr'); b(a + .07, y + h - .09, y + h, 1.08, 'fklrtb'); y += h; }
  const col = (x, z, y0, h, r) => { k.push(x, y0, z); k.lathe([[r * 1.5, 0], [r * 1.5, .1], [r, .16], [r * .95, h * .5], [r * 1.2, h * .53], [r * .9, h * .57], [r * .9, h - .2], [r * 1.8, h - .04], [r * 1.8, h]], 8, L.concrete); k.pop(); };
  const dome = (x, z, s) => { k.push(x, y, z, 0, 0, 0, s); st(1.04); for (const u of [-.42, .42]) for (const v of [-.42, .42]) k.box(u - .07, 0, v - .07, u + .07, .9, v + .07, L.concrete, { f: 'fklr' }); k.box(-.6, .88, -.6, .6, 1.0, .6, L.concrete); k.lathe([[.52, 1.0], [.55, 1.12], [.46, 1.34], [.25, 1.52], [.1, 1.58]], 10, L.concrete); k.tint(GILT); k.lathe([[.1, 1.56], [.12, 1.66], [.04, 1.76], [0, 2.0]], 7, L.plaster); k.pop(); };
  const spire = (H, A, m) => { const P = v => A * (1 - .68 * Math.pow(v, 1.75)); for (let q = 0; q < 4; q++) { k.push(0, 0, 0, q * Math.PI / 2); for (const [u0, u1, out] of [[-1, -.46, 0], [-.46, .46, .17], [.46, 1, 0]]) { st(out ? 1.08 : .98); k.surf(2, m, (u, v) => { const p = P(v); return [lerp(u0, u1, u) * p, v * H, p * (1 + out) + .035 * A * Math.abs(Math.sin(v * 26))]; }, L.concrete, { uv: [.5, 2.2] }); } for (const e of [-.46, .46]) k.surf(1, m, (u, v) => { const p = P(v); return [e * p, v * H, p * (1 + u * .17)]; }, L.concrete, { uv: [.1, 2] }); k.pop(); } st(1.05); k.push(0, H - .03, 0, 0, 0, 0, A * .62); k.lathe([[.3, 0], [.66, .08], [.74, .2], [.66, .32], [.3, .4]], 14, L.concrete); k.pop(); gajur(k, H + A * .2, A * .62, 10); };
  for (const [a, c, h, r] of [[3.1, 2.1, 2.5, .15], [2.0, 1.4, 1.8, .11]]) { b(c, y, y + h, .84, 'fklr'); for (let q = 0; q < 4; q++) { k.push(0, 0, 0, q * Math.PI / 2); st(1.05); for (let j = 0; j < 4; j++) if (j < 3) col(lerp(-a, a, j / 3), a, y, h, r); k.tint(0x4a3a48); k.quad([-.42, y, c + .02], [.42, y, c + .02], [.42, y + h * .6, c + .02], [-.42, y + h * .6, c + .02], L.woodv); k.tri([-.42, y + h * .6, c + .02], [.42, y + h * .6, c + .02], [0, y + h * .78, c + .02], L.woodv); k.pop(); } y += h; b(a + .22, y, y + .16, 1.02, 'fklrtb'); b(a + .42, y + .16, y + .30, 1.1, 'fklrtb'); y += .3; const s = r > .12 ? .92 : .66, q = a - .25; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) if ((u || v) && (s > .8 || (u && v))) dome(u * q, v * q, s); }
  k.push(0, y, 0); for (let q = 0; q < 4; q++) { k.push(0, 0, 0, q * Math.PI / 2); k.push(0, 0, 1.15); spire(2.1, .5, 6); k.pop(); k.pop(); } spire(5.4, 1.3, 13); k.pop();
}

/** Big bronze bell between two pillars. */
function bigBell(k) {
  const g = SHADE, R = rng(3); for (const [a, b, y0, y1] of [[2.3, 1.5, -1, .34], [1.95, 1.2, .34, .68]]) { k.tint(g); k.box(-a, y0, -b, a, y1 - .07, b, L.newari, { f: 'fklr' }); k.tint(mul(STONE, g)); k.box(-a - .05, y1 - .07, -b - .05, a + .05, y1, b + .05, L.paving, { f: 'fklrt' }); }
  for (const e of [-1, 1]) { k.tint(mul(STONE, g)); k.box(e * 1.3 - .3, .68, -.3, e * 1.3 + .3, 1.0, .3, L.concrete); k.box(e * 1.3 - .22, 1.0, -.22, e * 1.3 + .22, 3.5, .22, L.concrete, { f: 'fklr' }); k.box(e * 1.3 - .3, 3.5, -.3, e * 1.3 + .3, 3.68, .3, L.concrete); } k.tint(g); k.box(-1.8, 3.68, -.16, 1.8, 3.94, .16, L.carved, { g: 'x' }); k.push(0, 0, .55); roof(k, R, 3, 1.1, 4.06, { gain: g, over: .5, side: .5, pitch: .62 }); k.pop();
  k.push(0, 2.02, 0); k.tint([.98, .74, .40]); k.lathe([[.70, 0], [.69, .07], [.60, .18], [.54, .44], [.50, .78], [.40, 1.02], [.18, 1.14], [0, 1.16]], 18, L.plaster); k.tint(GILT, .95); for (const [r, y] of [[.625, .16], [.545, .5]]) k.lathe([[r, y], [r + .03, y + .03], [r - .015, y + .07]], 18, L.plaster); k.tint([.5, .38, .24]); k.lathe([[0, .06], [.62, .05]], 14, L.plaster); k.tube([[-.12, 1.12, 0], [-.1, 1.42, 0], [.1, 1.42, 0], [.12, 1.12, 0]], .045, 6, L.plaster); k.pop();
}
/** Stone pillar with a small gilded kneeling figure under a snake's hood. */
function kneeler(k) {
  k.tint(mul(STONE, SHADE)); for (const [a, y0, y1] of [[1.1, -1, .3], [.8, .3, .62]]) k.box(-a, y0, -a, a, y1, a, L.concrete, { f: 'fklrt' }); k.lathe([[.42, .62], [.42, .9], [.3, 1.0], [.26, 2.6], [.23, 4.5], [.3, 4.62], [.52, 4.82], [.66, 5.02], [.60, 5.12], [0, 5.12]], 14, L.concrete, { su: 2, sv: 2 }); k.tint(GILT, .9); k.box(-.46, 5.12, -.46, .46, 5.26, .46, L.plaster);
  k.push(0, 5.26, 0); k.tint(GILT); const q = (x, y, z, a, b, c, n = 8, m = 5) => ball(k, x, y, z, a, b, c, L.plaster, n, m); q(0, .14, .08, .32, .14, .34); q(0, .48, -.02, .19, .32, .15); q(0, .70, -.01, .23, .12, .13); q(0, .96, .02, .12, .15, .13); k.lathe([[.13, 1.04], [.14, 1.1], [.07, 1.2], [.03, 1.32], [0, 1.36]], 8, L.plaster); for (const e of [-1, 1]) k.tube([[e * .22, .70, 0], [e * .26, .50, .12], [e * .04, .60, .27]], .055, 5, L.plaster, .04); q(0, .68, .28, .045, .1, .04, 5, 3); k.tube([[0, 0, -.3], [.06, .5, -.36], [-.04, 1.0, -.32], [0, 1.4, -.2]], .07, 6, L.plaster); k.surf(8, 5, (u, v) => { const a = (u - .5) * 2.2; return [Math.sin(a) * .34 * Math.sin(v * 2.4 + .5), 1.15 + v * .62, -.24 + v * v * .34 - .12 * Math.abs(a)]; }, L.plaster); k.pop();
}
/** Sunken water spout: steps down, a gilded spout, and a small roof above it where people rest. */
function spout(k) {
  const g = SHADE, R = rng(14), D = -1.55, w = (a, b) => { k.quad([a[0], D, a[1]], [b[0], D, b[1]], [b[0], .06, b[1]], [a[0], .06, a[1]], L.newari, [0, 0, 2.6, .8], .75, 1); }; k.tint(g); w([-3, -2.5], [3, -2.5]); w([3, -2.5], [3, 2.5]); w([3, 2.5], [-3, 2.5]); w([-3, 2.5], [-3, -2.5]); k.tint(mul(STONE, g), .85); k.quad([-3, D, 2.5], [3, D, 2.5], [3, D, -2.5], [-3, D, -2.5], L.paving, [0, 0, 2.6, 2.2]); k.tint([.62, .84, .92]); k.quad([-1.3, D + .04, -1.0], [1.3, D + .04, -1.0], [1.3, D + .04, -2.4], [-1.3, D + .04, -2.4], L.plaster);
  k.tint(mul(STONE, g)); for (const [a, b, c, d] of [[-3.3, -2.8, 3.3, -2.5], [-3.3, 2.5, 3.3, 2.8], [-3.3, -2.5, -3, 2.5], [3, -2.5, 3.3, 2.5]]) k.box(a, -.2, b, c, .26, d, L.paving); for (let i = 0; i < 5; i++) k.box(1.5 + i * .3, D, .9, 1.8 + i * .3 + .02, D + (i + 1) * .3, 2.5, L.paving, { f: 'fklrt' });
  k.box(-.75, D, -2.5, .75, .7, -2.32, L.concrete); k.box(-.95, .7, -2.55, .95, .86, -2.26, L.concrete); k.tint(GILT); k.tube([[0, -.5, -2.4], [0, -.42, -2.0], [0, -.5, -1.72]], .13, 8, L.plaster, .1); ball(k, 0, -.44, -1.78, .13, .11, .16); k.tube([[0, -.36, -1.7], [0, -.2, -1.6], [0, -.1, -1.72]], .05, 5, L.plaster, .02); k.tint([.92, 1.08, 1.2]); k.tube([[0, -.54, -1.68], [0, -.85, -1.52], [0, D + .05, -1.42]], .05, 6, L.plaster, .085);
  k.push(0, 0, -2.95); k.tint(g); for (const x of [-2.3, -.8, .8, 2.3]) for (const z of [0, -1.5]) pillar(k, x, .26, 2.5, z, .08); k.box(-2.5, 2.5, -.1, 2.5, 2.7, .1, L.carved, { g: 'x' }); k.tint(mul(STONE, g)); k.box(-2.7, -1, -1.8, 2.7, .28, .05, L.paving, { f: 'fklrt' }); roof(k, R, 5, 1.5, 2.72, { gain: g, over: .7, side: .5 }); k.pop(); pot(k, GAGRI, -1.9, .26, 2.65, 1.1, mul([1.02, .70, .30], g)); pot(k, MATKA, -1.2, D, -1.2, 1.1, 0xc8744c);
}

/** Brick and carved wood over the road, with the welcome board. */
function gate(k, S) {
  const t = -514, f = fwd(t), R = rng(514), a = 3.75, b = 5.35, H = 4.78, z = .9, g = [1.2, 1.1, 1.02]; k.face(at(t), [-f[0], 0, -f[2]]);
  for (const e of [-1, 1]) { const x = e * (a + b) / 2, u = (b - a) / 2; k.tint(mul(STONE, g)); k.box(x - u - .12, -1, -z - .12, x + u + .12, .6, z + .12, L.paving, { f: 'fklrt', ao: [.75, 1] }); k.tint(g); k.box(x - u, .6, -z, x + u, H, z, L.newari, { f: 'fklr', ao: [.9, 1] }); for (const y of [1.35, 3.5, H - .2]) k.box(x - u - .07, y, -z - .07, x + u + .07, y + .2, z + .07, L.carved, { g: 'x' }); k.push(0, 0, z); win(k, g, x, 1.95, .7, 1.1); k.pop(); k.tint(g); plank(k, [x - e * u, 3.75, 0], [x - e * (u + 1.0), H + .02, 0], .5, .16);
    k.push(x, 0, z + .34); planter(k, R, -.5, 0, .1, 1.5, true); planter(k, R, .45, 0, .16, 1.3); k.pop(); }
  k.tint(g); k.box(-b - .35, H, -z - .14, b + .35, H + .3, z + .14, L.carved, { g: 'x' }); k.box(-b, H + .3, -z, b, H + 1.85, z, L.newari, { f: 'fklr' }); k.box(-b - .08, H + 1.5, -z - .06, b + .08, H + 1.68, z + .06, L.carved, { g: 'x' });
  k.push(0, 0, z); for (const e of [-1, 1]) { win(k, g, e * 4.4, H + .52, .7, .82); win(k, g, e * 3.0, H + .52, .7, .82); }
  const r = S.pic('lalitpur-gate', 430, 124, (c, W, H, R, me) => { c.fillStyle = '#8c2a22'; c.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { c.globalAlpha = .05 + R() * .06; c.fillStyle = R() < .5 ? '#ffd9a0' : '#3a0c10'; c.fillRect(R() * W - 60, R() * H, 50 + R() * 160, 1 + R() * 3); } c.globalAlpha = 1; c.strokeStyle = '#e8b24a'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16); c.lineWidth = 1.6; c.strokeRect(16, 16, W - 32, H - 32); c.fillStyle = '#ffe9c0'; me.text(c, 'स्वागतम्', 70, 22, W - 140, 84, false, NP); c.fillStyle = '#f2a52e'; for (const x of [44, W - 44]) for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283; c.beginPath(); c.arc(x + Math.cos(q) * 12, H / 2 + Math.sin(q) * 12, 6.5, 0, 7); c.fill(); } });
  k.push(0, H + .34, .16, 0, .07); k.tint(0x8a6450); k.box(-2.15, -.05, -.08, 2.15, 1.25, 0, L.woodv); k.sign(r, 0, 0, .02, 4.16, 1.2); k.pop(); k.pop();
  k.push(0, 0, z); const top = roof(k, R, b * 2, z * 2, H + 1.85, { gain: g, over: .95, side: .7, pitch: .74, gap: [-2.5, 2.5] }); k.pop(); for (const x of [-3.2, 0, 3.2]) { k.push(x, 0, 0); gajur(k, top + .02, x ? .55 : .85, 10); k.pop(); }
  for (let i = 0; i < 4; i++) { const x = -3.7 + i * 1.85; swag(k, [x, H - .02, z + .2], [x + 1.85, H - .02, z + .2], .2, .07); } for (const e of [-1, 1]) for (let i = 0; i < 3; i++) swag(k, [e * (3.72 + i * .62), H - .02, z + .2], [e * (3.72 + i * .62), H - 1.2 - (i === 1 ? .6 : 0), z + .2], 0, .07, i % 2 ? [0xf7b52c, 0xf8d060] : MARI); swag(k, [-2.2, H + 1.62, z + .3], [2.2, H + 1.62, z + .3], .28, .07); k.pop();
}
/** Small white shrine. */
export function chaitya(k, s = 1) { k.push(0, 0, 0, 0, 0, 0, s); k.tint(STONE); k.box(-.95, -.6, -.95, .95, .3, .95, L.paving, { f: 'fklrt' }); k.tint(0xf6efe2); k.box(-.72, .3, -.72, .72, .62, .72, L.limewash, { f: 'fklrt' }); k.lathe([[.66, .62], [.70, .78], [.64, 1.12], [.44, 1.4], [.2, 1.5]], 16, L.limewash); k.box(-.2, 1.46, -.2, .2, 1.72, .2, L.limewash); k.tint(GILT); k.lathe([[.2, 1.72], [.17, 1.86], [.12, 2.1], [.05, 2.4], [.08, 2.46], [0, 2.62]], 9, L.plaster); swag(k, [-.5, 1.3, .52], [.5, 1.3, .52], .18, .05); k.pop(); }

/** Pigeons on the paving. When the scooter comes they rise, circle the temple and settle again. */
function pigeons(Z) {
  const b = Z.kit(), w = Z.kit(), R = rng(99), n = Z.small ? 24 : 52, q = (x, y, z, a, c, d, l, m) => ball(b, x, y, z, a, c, d, L.plaster, l, m); b.tint(0x98a2bc); q(0, .1, 0, .07, .068, .15, 7, 5); b.tint(0x688494); q(0, .18, .115, .042, .075, .05, 6, 4); b.tint(0x7f8ba6); q(0, .245, .145, .037, .036, .045, 6, 4); b.tint(0xe0a898); b.tri([-.012, .243, .185], [.012, .243, .185], [0, .235, .225], L.flat); b.tint(0x6a738c); b.quad([-.045, .1, -.12], [.045, .1, -.12], [.035, .085, -.3], [-.035, .085, -.3], L.plaster);
  w.tint(0xaab4cc); w.quad([0, 0, .08], [.17, .01, .1], [.17, .01, -.08], [0, 0, -.1], L.plaster); w.tint(0x6c7590); w.quad([.17, .01, .1], [.36, 0, .0], [.33, 0, -.1], [.17, .01, -.08], L.plaster);
  const I = (g, m, c) => { const x = new THREE.InstancedMesh(g, m, c); x.frustumCulled = false; return x; }, body = I(b.p.geo(), mat.paint, n), wing = I(w.p.geo(), mat.paint, n * 2); Z.scene.add(body, wing); const M = new THREE.Matrix4(), A = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), hide = new THREE.Vector3(.001, .001, .001), O1 = at(-464, -7, 0), O2 = at(-399, 2, 0), B = [];
  for (let i = 0; i < n; i++) { const g = i < n * .55, far = i >= n * .82, t = far ? -402.5 + (R() - .5) * 5 : g ? -471.5 + (R() + R() - 1) * 4 : -459 + (R() - .5) * 18, s = far ? 5 + R() * 3.4 : g ? -7.2 + (R() + R() - 1) * 2.6 : R() < .6 ? -4 - R() * 3 : 4 + R() * 5; B.push({ O: far ? O2 : O1, t, s, p: at(t, s, .015), yaw: R() * 6.28, a: R() * 6.28, r: 5 + R() * 5, h: 5 + R() * 6, T: 8 + R() * 4, f: -1, d: R() * .9, k: R() * 9, sp: .75 + R() * .3 }); }
  const pos = (o, f) => { const p = f / o.T, b = sm(clamp(p / .26, 0, 1)) * sm(clamp((1 - p) / .28, 0, 1)), a = o.a + f * o.sp; return [lerp(o.p[0], o.O[0] + Math.cos(a) * o.r * 1.25, b), o.p[1] + o.h * b + .4 * Math.sin(f * 1.7 + o.k) * b, lerp(o.p[2], o.O[2] + Math.sin(a) * o.r * 1.25, b), b]; };
  let last = null, now = 0; const update = (dt, u) => { now += dt; const v = last === null ? 0 : Math.abs(u.t - last) / Math.max(dt, .001); last = u.t;
    B.forEach((o, i) => { if (o.f < 0 && v > 1.2 && v < 80 && Math.abs(u.t - o.t) < 8.5 && Math.abs(u.s - o.s) < 10) o.f = 0; let P = o.p, pitch = 0, yaw = o.yaw, fl = 0; if (o.f >= 0) { o.f += dt; if (o.f > o.T) { o.f = -1; } else { P = pos(o, o.f); const N = pos(o, o.f + .06), x = N[0] - P[0], y = N[1] - P[1], z = N[2] - P[2]; yaw = Math.atan2(x, z); pitch = -Math.atan2(y, Math.hypot(x, z) + .02) * .5; o.yaw = yaw; fl = P[3] > .02 || o.f < 1 ? 1 : 0; } } else pitch = .75 * Math.pow(Math.max(0, Math.sin(now * 2.1 + o.k * 3)), 8);
      M.compose(V.set(P[0], P[1], P[2]), Q.setFromEuler(e.set(pitch, yaw, 0, 'YXZ')), one); body.setMatrixAt(i, M); const a = fl ? .25 + .95 * Math.sin(now * 19 + o.k * 7) * (Math.sin(now * 1.3 + o.k) > .75 ? .15 : 1) : 0; for (const c of [0, 1]) { A.compose(V.set(c ? -.05 : .05, .135, .02), Q.setFromEuler(e.set(0, 0, c ? Math.PI - a : a, 'YXZ')), fl ? one : hide).premultiply(M); wing.setMatrixAt(i * 2 + c, A); } }); body.instanceMatrix.needsUpdate = wing.instanceMatrix.needsUpdate = true; };
  update(0, { t: -999, s: 0 }); last = null; Z.stops.push({ see: [-590, -376], gone: [body, wing], update });
}

export async function build(Z) {
  const S = Z.S; Z.area(-519, -509, k => gate(k, S), { far: true });
  Z.area(-491, -447, k => {
    beside(k, -461, -16.4); k.push(0, 0, 0, -.2, 0, 0, 1.25); pagoda(k, S); k.pop(); k.pop(); beside(k, -456.3, 15.6); k.push(0, 0, 0, .12, 0, 0, 1.05); stoneTemple(k); k.pop(); k.pop();
    beside(k, -474, 11.8); bigBell(k); k.pop(); beside(k, -464.8, 8.3); kneeler(k); k.pop(); beside(k, -484, 12); spout(k); k.pop(); beside(k, -450.6, -7.6); chaitya(k, 1.05); k.pop();
  }, { far: true });
  for (const [t, s, z, o] of [[-428, -29, .86, {}], [-503, 32, .9, { tiers: [[2.1, 4.4, 3.6, 1.7], [1.3, 3, 2.2, 1.9]] }], [-397, -34, .95, {}], [-391, 31, .8, { tiers: [[2.1, 4.4, 3.6, 1.7], [1.3, 3, 2.2, 1.9]] }]]) Z.area(t - 15, t + 15, k => { beside(k, t, s, 1.5); k.push(0, 0, 0, t, 0, 0, z); pagoda(k, S, { far: true, steps: 3, gain: s > 0 ? SHADE : ONE, ...o }); k.pop(); k.pop(); }, { big: true });
  pigeons(Z);
}
