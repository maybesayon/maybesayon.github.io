// How the scooter moves and how the camera follows it. No drawing in here, so it can be stepped and tested on its own.
import { at, head, height, half, near, lerp, sm, clamp } from './route.js';
const ramp = (a, b, x) => sm(clamp((x - a) / (b - a), 0, 1)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k, dt) => 1 - Math.exp(-k * dt);
export const FIRST = -668, START = -642, LAST = 1093, CRUISE = 12.5, BOOST = 21;

/** How far from the centre line you may ride at t: [left, right], both positive. */
export function edge(t) {
  const town = ramp(318, 345, t) * (1 - ramp(642, 668, t)), b = half(t) - lerp(-.15, .38, town) - .3 * ramp(655, 668, t) * (1 - ramp(719, 726, t)), plaza = ramp(1052, 1060, t) * 5.4;
  return [b + plaza + 3.5 * ramp(738.5, 743, t) * (1 - ramp(752, 757.5, t)), b + plaza];
}
/** Things in the way that the edges do not cover: [t, s, radius]. */
const POSTS = [[754.1, -5.75, .5], [746.9, -8.3, 1.2]].map(([t, s, r]) => { const p = at(t, s); return [p[0], p[2], r]; });

export class Ride {
  constructor() { this.v = this.steer = this.lean = this.dist = this.acc = this.hop = this.vy = this.turn = 0; this.boost = false; this.brake = 0; this.put(START, 0); }
  /** Puts the scooter on the road at t, s metres right of the centre. dir -1 faces back towards the start. */
  put(t, s = 0, dir = 1) { const p = at(t, s); this.x = p[0]; this.z = p[2]; this.h = head(t) + (dir < 0 ? Math.PI : 0); this.v = this.steer = this.lean = this.hop = this.vy = this.turn = this.acc = this.brake = 0; this.t = t; this.s = s; this.y = height(t); this.slope = 0; this.jumped = true; }
  /** +1 when facing the harbour, -1 when facing the start. */
  get dir() { return Math.cos(this.h - head(this.t)) >= 0 ? 1 : -1; }
  /** i: steer -1 left .. 1 right, thr -1 .. 1, boost, hop. park: { t, s } rolls to a halt exactly there. */
  step(dt, i, park) {
    const v0 = this.v, hd = head(this.t); let steer = i.steer, thr = i.thr, boost = i.boost; this.parked = false;
    if (park) { // the scooter rolls in and stops by itself
      const d = (park.t - this.t) * this.dir, want = d > .02 ? Math.min(Math.max(this.v, 3.2), Math.sqrt(2 * 5.2 * d) + .12) : 0; this.v += (want - this.v) * ease(d < 1 ? 14 : 9, dt); if (d < .06) { this.v = 0; this.parked = true; } thr = 0; boost = false;
      const off = wrap(this.h - hd - (this.dir < 0 ? Math.PI : 0)), aim = clamp((park.s - this.s) * this.dir * .34, -.45, .45) * clamp(d / 3, 0, 1); steer = clamp((aim - off) * 3.2, -1, 1);
    } else {
      const top = boost ? BOOST : CRUISE, sp = Math.abs(this.v); if (thr > 0) this.v += (this.v < 0 ? 12 : (boost ? 11 : 7.2) * Math.max(0, 1 - this.v / (top * 1.04))) * thr * dt; else if (thr < 0) this.v = this.v > .2 ? Math.max(0, this.v + 15 * thr * dt) : Math.max(-2.6, this.v + 4 * thr * dt); else this.v -= Math.sign(this.v) * Math.min(sp, (1.6 + sp * .12) * dt); if (this.v > top) this.v += (top - this.v) * ease(1.1, dt); this.v -= 9.8 * this.slope * .25 * (sp > .3 ? 1 : 0) * dt;
    }
    this.boost = boost && this.v > CRUISE * .8; this.steer += (steer - this.steer) * ease(Math.abs(steer) > Math.abs(this.steer) ? 7 : 10, dt);
    const sp = Math.abs(this.v), grip = clamp(sp / 2.6, 0, 1) * (2.15 - 1.35 * clamp((sp - 3) / 15, 0, 1)), w = this.steer * grip * (this.v < 0 ? -1 : 1);
    // the road carries you round its bends; with no steering the scooter settles along it
    const bend = wrap(head(this.t + this.dir * Math.max(.5, this.v * dt)) - hd) / Math.max(.5, this.v * dt) * Math.max(0, this.v) * dt; this.h += w * dt + bend;
    if (Math.abs(i.steer) < .05 && sp > .4 && !park) { const off = wrap(this.h - head(this.t) - (this.dir < 0 ? Math.PI : 0)); this.h -= off * ease(2.6 * clamp(sp / 5, 0, 1), dt); }
    this.x += Math.sin(this.h) * this.v * dt; this.z -= Math.cos(this.h) * this.v * dt;
    for (const [px, pz, r] of POSTS) { const dx = this.x - px, dz = this.z - pz, d = Math.hypot(dx, dz), m = r + .45; if (d < m && d > 1e-4) { this.x = px + dx / d * m; this.z = pz + dz / d * m; this.v *= Math.exp(-4 * dt); } }
    let q = near(this.x, this.z); const [L, R] = edge(q.t), t = clamp(q.t, FIRST, LAST), s = clamp(q.s, -L, R);
    if (t !== q.t || s !== q.s) { const p = at(t, s), off = wrap(this.h - head(t)); if (s !== q.s && Math.sin(off) * Math.sign(q.s) * (this.v < 0 ? -1 : 1) > 0) { const to = Math.cos(off) >= 0 ? 0 : Math.PI, o2 = wrap(off - to); this.h -= o2 * ease(5, dt); this.v *= Math.exp(-Math.abs(Math.sin(o2)) * 1.8 * dt); } if (t !== q.t) this.v *= Math.exp(-8 * dt); this.x = p[0]; this.z = p[2]; q = { t, s }; }
    this.t = q.t; this.s = q.s; this.dist += this.v * dt; const g = (height(this.t + .9) - height(this.t - .9)) / 1.8 * Math.cos(this.h - head(this.t)); this.slope += (g - this.slope) * ease(12, dt);
    if (i.hop && this.hop <= 0) this.vy = 3.1; if (this.vy || this.hop > 0) { this.vy -= 11 * dt; this.hop += this.vy * dt; if (this.hop <= 0) { this.hop = 0; this.vy = 0; } } this.y = height(this.t) + this.hop;
    this.turn += ((w + bend / Math.max(dt, 1e-4)) - this.turn) * ease(9, dt); this.lean += (clamp(Math.atan(this.v * this.turn / 9.8) * 1.12, -.52, .52) - this.lean) * ease(7, dt); this.acc += (clamp((this.v - v0) / Math.max(dt, 1e-4) / 9.8, -1, 1) - this.acc) * ease(6, dt); this.brake += ((this.v > .3 && this.v < v0 - 2.2 * dt ? 1 : park && this.parked ? 1 : 0) - this.brake) * ease(12, dt);
  }
}

/** Follows behind, stays inside the street, and can glide over to the fixed view of a stop. */
export class Chase {
  constructor() { this.p = [0, 0, 0]; this.l = [0, 0, 0]; this.f = 50; this.yaw = 0; this.k = 0; this.side = 0; this.snap = true; this.zoom = 1; }
  /** view: null while riding, or { p, l, f } for a stop. out gets { p, l, fov }. */
  step(dt, r, view, o = {}) {
    const want = r.v < -.3 ? r.h : r.h; if (this.snap) this.yaw = want; else this.yaw += wrap(want - this.yaw) * ease(2.6 + Math.abs(r.v) * .10, dt);
    const tall = o.tall || 0, D = (4.9 + clamp(r.v, 0, BOOST) * .075) * (1 + tall * .28), U = 1.95 + tall * .5 + clamp(r.v, 0, BOOST) * .012, fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw); let x = r.x - fx * D, z = r.z - fz * D; const q = near(x, z), [L, R] = edge(q.t), m = q.t > 338 && q.t < 655 ? .5 : .9, s = clamp(q.s, -L - m, R + m), t = clamp(q.t, FIRST - 8, LAST); if (s !== q.s || t !== q.t) { const p = at(t, s); x = p[0]; z = p[2]; }
    const y = Math.max(height(r.t) + U, height(t) + 1.35) + r.hop * .35, A = 7.5, lx = r.x + fx * A, lz = r.z + fz * A, ly = height(r.t) + 1.02 + r.slope * A * .8 + r.hop * .3, a = this.snap ? 1 : ease(9, dt), b = this.snap ? 1 : ease(6, dt);
    const P = this.c ||= [x, y, z, lx, ly, lz]; [x, y, z, lx, ly, lz].forEach((v, i) => P[i] += (v - P[i]) * (i === 1 || i === 4 ? b : a));
    if (view) this.view = view; const K = view ? 1 : 0; this.k = this.snap ? K : clamp(this.k + (K ? dt / 1.5 : -dt / 1.1), 0, 1); const k = this.k * this.k * this.k * (this.k * (this.k * 6 - 15) + 10), V = this.view; this.f += ((50 + (r.boost ? 9 : 0) + clamp(r.v - 8, 0, 8) * .4 + tall * 8) - this.f) * (this.snap ? 1 : ease(3, dt)); this.snap = false;
    if (V && k > 0) { const w = o.now || 0, sway = [Math.sin(w * .31) * .10, Math.sin(w * .23 + 1) * .05]; for (let i = 0; i < 3; i++) { this.p[i] = lerp(P[i], V.p[i] + (i === 1 ? sway[1] : sway[0] * V.r[i]), k); this.l[i] = lerp(P[i + 3], V.l[i], k); } } else for (let i = 0; i < 3; i++) { this.p[i] = P[i]; this.l[i] = P[i + 3]; }
    this.k2 = k; this.fov = lerp(this.f, V ? V.f : this.f, V ? k : 0);
  }
}
