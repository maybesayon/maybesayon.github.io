import * as THREE from 'three';
import { Engine, U, mat } from './engine.js';
import { at, fwd, head, height, near, sm, clamp, T0 } from './route.js';
import { env } from './zones.js';
import { World } from './world.js';
import { Ride, Chase, CRUISE, FIRST, START } from './ride.js';
import { PLACES, viewOf } from './places.js';
import { UI } from './ui.js';
import { PHOTOS, OPENS } from './extra.js';
import { Player } from './sound.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), DEV = Q.has('dev'), touch = matchMedia('(pointer:coarse)').matches, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const eng = new Engine($('#gl'), { keep: DEV, small: Math.min(innerWidth, innerHeight) < 560 }), world = new World(eng), ride = new Ride(), chase = new Chase(), focus = new THREE.Vector3();
const G = { mode: 'intro', now: 0, place: null, target: null, since: 0, wait: 0, seen: new Set(), auto: false, free: 0, jumped: true, wetK: 1, off: 0 }; // mode: intro, ride, roll (parking itself), stop

// ---------- light, wet road, sea and headlight for a spot on the road ----------
const ramp = (a, b, x) => sm(clamp((x - a) / (b - a), 0, 1));
/** t: road position, d: +1 looking towards the harbour, -1 towards the start. Returns how wet the road is there. */
function mood(t, d = 1) {
  focus.set(...at(t + 22 * d, 0, 0)); const g = (height(t + 24 * d) - height(t + 2 * d)) / 22, f = fwd(t + 12 * d), M = eng.mirror; M.p.set(...at(t + 9 * d, 0, 0)); M.n.set(-f[0] * g * d, 1, -f[2] * g * d).normalize();
  const e = env(t), pass = ramp(724, 734, t) * (1 - ramp(864, 876, t)), tun = ramp(660, 670, t) * (t < 730 ? 1 : 0); eng.pano(e.pano); if (world.sea) world.sea.visible = e.sea; if (pass > .01 || e.open > .01) { M.p.set(0, 0, 0); M.n.set(0, 1, 0); }
  U.uMir.value = Math.max(pass, e.open, ramp(975, 1000, t)); U.uCity.value = t > 694 ? 1 : e.city; U.uCH.value = t < 210 ? e.tall : 11.25; U.uCl.value = e.cl; U.uHC.value.set(1, .93, .78).multiplyScalar(.30 + .95 * pass + .12 * tun + .75 * e.tun);
  return t < 330 ? e.wet : .8 * (1 - ramp(714, 722, t)) + .88 * ramp(868, 884, t);
}
function frameIntro() { G.intro = viewOf(OPEN[G.w / G.h < .85 ? 1 : 0]); }
function size(w = innerWidth, h = innerHeight, d = window.devicePixelRatio || 1) { eng.size(w, h, d); G.w = w; G.h = h; if (world.harbour) world.harbour.fw.px.value = eng.h; frameIntro(); }

// ---------- input ----------
const keys = new Set(), joy = { x: 0, y: 0, boost: false }, wheel = { v: 0, t: 0 }; let hop = false;
const k = (...c) => c.some(x => keys.has(x)) ? 1 : 0;
function input() { let steer = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), thr = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); if (Math.abs(joy.x) > .12) steer = joy.x; if (Math.abs(joy.y) > .12) thr = -joy.y; if (performance.now() < wheel.t) thr = wheel.v; const i = { steer: clamp(steer, -1, 1), thr: clamp(thr, -1, 1), boost: !!k('ShiftLeft', 'ShiftRight') || joy.boost, hop }; hop = false; return i; }
const RIDE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], take = () => { G.auto = false; G.target = null; if (G.hint) { G.hint = false; ui.say(''); } };
addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return; const c = e.code, on = e.target.closest?.('button,a,video'), up = c === 'KeyW' || c === 'ArrowUp';
  if (!$('#lb').hidden) { if (c === 'Escape') ui.back(); else if (c === 'ArrowLeft') ui.turn(-1); else if (c === 'ArrowRight') ui.turn(1); return; } if (on && (c === 'Space' || c === 'Enter')) return; if (c.startsWith('Arrow') || c === 'Space') e.preventDefault(); if (c === 'Escape' && ui.back()) return; if (/^Digit[0-9]$/.test(c)) { const p = PLACES[(+c.slice(5) + 9) % 10]; if (p && !e.repeat) goto(p.id); return; } // 1 to 9, and 0 for the tenth
  if (G.mode === 'intro') { if (!e.repeat && (up || c === 'Enter' || c === 'Space')) start(); return; }
  if (G.mode === 'stop') { if (c === 'ArrowDown' || c === 'PageDown') ui.scroll(140); else if (c === 'PageUp') ui.scroll(-400); else if (e.repeat) return; else if (c === 'ArrowUp' && ui.scroll(-140)) return; else if (up || c === 'Enter' || c === 'Space') rideOn(); else if (c === 'Escape' || c === 'KeyE') leave(); return; } // a tap on W is enough, holding it keeps you in charge
  if (!e.repeat) { if (c === 'KeyE') { const p = close(); if (p) visit(p); } else if (c === 'KeyR') goto(null); else if (c === 'KeyH') Player.play('horn'); else if (c === 'KeyM') $('#snd').click(); else if (c === 'Space') hop = true; }
  if (RIDE.includes(c)) { if (!up || G.mode !== 'roll') keys.add(c); if (!e.repeat) take(); } else keys.add(c);
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); joy.x = joy.y = 0; });
// scrolling rides too, because that is what people try first on a web page
addEventListener('wheel', e => { if (e.ctrlKey || !$('#lb').hidden) return; if (G.mode === 'stop') { if (!e.target.closest('#panel')) $('#sheet').scrollTop += e.deltaY; return; } if (Math.abs(e.deltaY) < 2) return; if (G.mode === 'intro') { if (e.deltaY > 8) start(); return; } take(); wheel.v = e.deltaY > 0 ? 1 : -1; wheel.t = performance.now() + 420; }, { passive: true });
// hold the mouse on the picture to ride towards the pointer; on a phone drag a finger anywhere
// Small drawings are hidden along the road and nothing points at them. With OPENS in extra.js, whoever spots one and clicks or taps it sees it large, and the world stands still until it is closed.
const V3 = new THREE.Vector3(); let hover = () => {};
/** The part of the screen a drawing covers, or nothing when it is behind, turned away or too small to see. */
function covers(q) {
  const c = eng.cam, e = c.position, a = q.p[0]; if (Math.abs(q.t - ride.t) > 75 || (e.x - a[0]) * q.n[0] + (e.y - a[1]) * q.n[1] + (e.z - a[2]) * q.n[2] < 0) return null; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const v of q.p) { V3.set(v[0], v[1], v[2]).applyMatrix4(c.matrixWorldInverse); if (V3.z > -.3) return null; V3.applyMatrix4(c.projectionMatrix); x0 = Math.min(x0, V3.x); x1 = Math.max(x1, V3.x); y0 = Math.min(y0, V3.y); y1 = Math.max(y1, V3.y); }
  return y1 - y0 > .04 && x1 > -1 && x0 < 1 ? { x0, x1, y0, y1, d: Math.hypot(e.x - a[0], e.y - a[1], e.z - a[2]) } : null;
}
function drawing(x, y) {
  if (!OPENS) return null;
  const X = x / innerWidth * 2 - 1, Y = 1 - y / innerHeight * 2, m = touch ? 18 : 6, mx = m * 2 / innerWidth, my = m * 2 / innerHeight; let best = null, d = 99; for (const q of world.drawings || []) { const r = covers(q); if (r && r.d < d && X > r.x0 - mx && X < r.x1 + mx && Y > r.y0 - my && Y < r.y1 + my) { best = q; d = r.d; } }
  return best && PHOTOS.find(p => p.src.endsWith('/' + best.id + '.webp'));
}
{ const gl = $('#gl'), st = $('#stick'), kn = $('#knob'); let id = null, ox = 0, oy = 0, pic = null, wait = 0, mx = null, my = 0;
  const begin = e => { clearTimeout(wait); pic = null; if (e.pointerType !== 'mouse') { st.style.cssText = `left:${ox - 62}px;top:${oy - 62}px;bottom:auto`; st.classList.add('on'); } take(); mv(e); };
  const mv = e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } if (e.pointerId !== id) return; if (pic) { if (Math.hypot(e.clientX - ox, e.clientY - oy) > 9) begin(e); return; } if (e.pointerType === 'mouse') { const x = (e.clientX / innerWidth - .5) * 2.6; joy.x = Math.abs(x) < .16 ? 0 : clamp(x, -1, 1); joy.y = -1; return; } let dx = e.clientX - ox, dy = e.clientY - oy; const m = Math.hypot(dx, dy); if (m > 46) { dx *= 46 / m; dy *= 46 / m; } kn.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / 46; joy.y = dy / 46; };
  const up = e => { if (e.pointerId !== id) return; const q = pic; clearTimeout(wait); pic = id = null; joy.x = joy.y = 0; kn.style.transform = ''; st.style.cssText = ''; st.classList.remove('on'); if (q && e.type === 'pointerup') ui.show([q], 0); };
  gl.addEventListener('pointerdown', e => { if (G.mode === 'intro' || id !== null || e.button) return; id = e.pointerId; gl.setPointerCapture(id); ox = e.clientX; oy = e.clientY; pic = drawing(ox, oy); if (pic) wait = setTimeout(() => begin(e), 320); else begin(e); }); gl.addEventListener('pointermove', mv); gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up); gl.addEventListener('pointerleave', () => { mx = null; });
  hover = () => { if (!touch && G.mode !== 'intro') gl.style.cursor = mx !== null && id === null && drawing(mx, my) ? 'zoom-in' : ''; }; }

// ---------- the journey ----------
const close = () => PLACES.find(p => Math.abs(p.park[0] - ride.t) < 9) || null;
/** Roll to a halt at a place and look at it. The first time, its title card sweeps past before the page opens. */
function visit(p) { if (G.place === p && G.mode !== 'ride') return; const first = !G.seen.has(p.id) && !still; G.place = p; G.mode = 'roll'; G.since = 0; G.wait = first ? 1.5 : .75; take(); ui.near(null); ui.say(''); if (first) { ui.eye(p); Player.play('card'); } }
function leave() { const p = G.place; if (p) G.seen.add(p.id); G.mode = 'ride'; G.place = null; G.free = 1.2; ui.close(); }
/** Lets the scooter ride to the next stop by itself. */
function rideOn() { if (G.mode === 'intro') return start(); const d = ride.dir, from = G.place && G.mode !== 'ride' ? G.place.park[0] : ride.t, t = d > 0 ? Math.max(from, ride.t) : Math.min(from, ride.t); if (G.mode !== 'ride') leave(); G.target = d > 0 ? PLACES.find(p => p.park[0] > t + 2) : [...PLACES].reverse().find(p => p.park[0] < t - 2); G.auto = !!G.target; } // also right when someone leaves a stop before the scooter has rolled all the way in
function start() { if (G.mode !== 'intro' || !world.ready) return; G.mode = 'ride'; ui.start(); rideOn(); ui.say(touch ? 'Drag a finger to take over' : 'W A S D to take over, Shift to go fast', '', 6); G.hint = true; }
function restart() { G.seen.clear(); ui.fade(() => { ui.close(); ui.mark(); land(START, -.4); G.mode = 'ride'; G.place = null; rideOn(); }); }
function land(t, s) { ride.put(t, s); G.jumped = true; chase.snap = true; world.black?.reset(); }
/** Fades over to a stop (or back to the middle of the road when id is null). */
function goto(id) {
  if (!world.ready) return; const p = PLACES.find(q => q.id === id), at = clamp(ride.t, FIRST + 6, 1080); if (G.mode === 'intro') { G.mode = 'ride'; ui.start(); } take(); ui.near(null); ui.say(''); ui.fade(() => { ui.close(); ui.near(null); land(p ? p.park[0] - 1.2 : at, p ? p.park[1] : 0); G.free = 1.2; if (p) { G.place = p; G.mode = 'roll'; G.since = 0; G.wait = .05; chase.view = p.cam; } else { G.mode = 'ride'; G.place = null; } });
}
const ui = new UI({ places: PLACES, goto, start, leave, rideOn, restart, seen: G.seen, touch, joy, sound: () => Player.toggle(), talk: v => Player.hush(v), act });
/** What the world's moving parts get told every step. */
const Q2 = { say: (x, c) => ui.say(x, c), sound: (n2, v) => Player.play(n2, v) };
/** The button on a stop's page runs its demo out in the street. Returns the button's next label. */
function act(id) { if (id === 'tollbooth') world.toll.send(Q2, 0, true); else if (id === 'blackout') { world.black.start(Q2); return world.black.mode === 'out' ? 'Retest with a fix' : ''; } }

/** One step of the whole world. Nothing in here depends on the clock or the window, so it can be run by hand. */
function tick(dt, i) {
  G.now += dt; if (G.auto && G.mode === 'ride') i = { steer: clamp((-.5 - ride.s) * .25 * ride.dir, -.4, .4) * (Math.abs(ride.s + .5) > .4 ? 1 : 0), thr: ride.v < CRUISE ? 1 : 0, boost: false, hop: i.hop };
  // the first time you reach a stop, the scooter pulls over by itself
  if (G.mode === 'ride') { G.free -= dt; const p = PLACES.find(q => { const d = (q.park[0] - ride.t) * ride.dir; return d > .4 && d < 9 + ride.v * ride.v / 11 && (q === G.target || !G.seen.has(q.id) && ride.dir > 0); }); if (p && i.thr >= 0 && ride.v > -.2 && G.free <= 0) visit(p); const c = close(); ui.near(c && G.seen.has(c.id) ? c : null); }
  const held = G.mode === 'intro' || G.mode === 'stop', I = held ? { steer: 0, thr: 0, boost: false, hop: false } : i, park = G.mode === 'roll' ? { t: G.place.park[0], s: G.place.park[1] } : null, n = Math.max(1, Math.ceil(dt / .0167)); ride.jumped = false; for (let j = 0; j < n; j++) { if (held && G.mode === 'stop') { ride.v = 0; } ride.step(dt / n, j ? { ...I, hop: false } : I, park); }
  if (G.mode === 'roll' && (ride.parked || ride.v < .05 && Math.abs(ride.t - G.place.park[0]) < .5 || ride.dir * (G.place.park[0] - ride.t) < -.1)) { G.mode = 'stop'; G.seen.add(G.place.id); }
  if (G.place && G.mode !== 'ride' && (G.since += dt) > G.wait) ui.open(G.place.id);
  const view = G.mode === 'intro' ? G.intro : G.place && G.mode !== 'ride' ? G.place.cam : null; chase.step(dt, ride, view, { now: still ? 0 : G.now, tall: clamp(1.25 - G.w / G.h, 0, .8) });
  const c = eng.cam; c.position.set(...chase.p); c.up.set(0, 1, 0); c.lookAt(...chase.l); const o = ui.cover(G.w, G.h); G.off += ((ui.opened ? 1 : 0) - G.off) * (1 - Math.exp(-5 * dt)); const ox = o.x * G.off, oy = o.y * G.off;
  // a stop's view was composed for a square-ish picture: keep all of it inside whatever the open page leaves free
  const free = G.w * (1 - ox) / (G.h * (1 - oy)), fit = chase.k2 * G.off; c.fov = fit < .001 ? chase.fov : 2 * Math.atan(Math.tan(chase.fov * Math.PI / 360) * (1 + (Math.max(1, 1 / free) / (1 - oy) - 1) * fit)) * 180 / Math.PI; if (Math.abs(ox) + Math.abs(oy) > .001) c.setViewOffset(G.w, G.h, ox * G.w / 2, oy * G.h / 2, G.w, G.h); else if (c.view) c.clearViewOffset(); c.updateProjectionMatrix();
  const d = G.mode === 'stop' || G.mode === 'intro' ? 1 : ride.dir, t = ride.t; U.uWet.value = mood(t, d); if (world.low > 1) eng.mirror.on = false; if (!eng.mirror.on) U.uWet.value = U.uMir.value = 0; eng.time(t); U.uT.value = G.now;
  world.rider.set({ x: ride.x, y: ride.y, z: ride.z, head: ride.h, slope: ride.slope, lean: ride.lean, steer: clamp(ride.steer * (1 - .75 * clamp(ride.v / 12, 0, 1)) * .55 + ride.turn * .05, -.5, .5), speed: ride.v, dist: ride.dist, look: clamp(ride.steer * .35 + ride.turn * .22, -.6, .6), brake: ride.brake, acc: ride.acc }, dt, G.now); U.uHP.value.copy(world.rider.lamp); U.uHD.value.copy(world.rider.aim);
  world.update(dt, Object.assign(Q2, { t: ride.t, s: ride.s, now: G.now, jumped: G.jumped, auto: G.auto, page: !!ui.opened, filmInPanel: ui.opened === 'tollbooth' })); Player.update(dt, { t: ride.t, v: ride.v, thr: I.thr, flash: world.harbour?.fw.flash || 0, quiet: !!ui.opened }); G.jumped = false; world.cull(t, G.all);
  eng.mComp.uniforms.uBoost.value += ((ride.boost && !still ? 1 : 0) - eng.mComp.uniforms.uBoost.value) * (1 - Math.exp(-5 * dt)); ui.frame(dt, ride, G);
}

// ---------- frames ----------
let last = 0, n = 0, sum = 0; const fps = [];
function frame(ms) { requestAnimationFrame(frame); if (n % 10 === 5) hover(); const dt = Math.min(.05, (ms - last) / 1000); last = ms; if (document.hidden || G.hand) return; if (!$('#lb').hidden && G.mode !== 'intro') return Player.update(dt, { t: ride.t, v: 0, thr: 0, flash: 0, quiet: true }); tick(dt, input()); eng.render(focus); sum += dt; if (++n >= 30) { pace(n / sum); n = sum = 0; } }
/** A machine that cannot keep up first stops drawing what is far away, then the mirror in the wet road, and only then uses fewer pixels. */
let slow = 0; function pace(f) { fps.push(f); if (G.mode === 'intro' || f > 50 || Math.abs(f - 30) < 1.2) { slow = Math.max(0, slow - 1); return; } if (++slow < 5) return; slow = 0; const least = eng.small ? 8e5 : 1.3e6; if (world.low < 2) world.low++; else if (eng.cap > least) { eng.cap = Math.max(least, eng.cap * .7); size(); } } // a steady 30 is the browser saving battery
/** The opening picture: rider on the right, sky and cloud free for the title. Phones get a taller one. */
const OPEN = [{ t: START - 6.6, s: -2.4, up: 1.5, yaw: -7, pitch: 3.2, fov: 50 }, { t: START - 7.4, s: .2, up: 1.8, yaw: -6, pitch: 3.6, fov: 64 }];
export const ready = (async () => {
  size(); ride.put(START, -.4); chase.snap = true; const lim = DEV ? { a: +(Q.get('a') ?? T0), b: +(Q.get('b') ?? 1250) } : {};
  await world.build((text, k2) => ui.progress(text, k2), () => { eng.mirror.on = !eng.small; $('#gl').classList.add('on'); if (!DEV) { last = performance.now(); requestAnimationFrame(frame); } }, lim); size(); tick(.016, input()); eng.render(focus); ui.ready(); if (DEV) { last = performance.now(); requestAnimationFrame(frame); } const h = location.hash.slice(1); if (PLACES.some(p => p.id === h)) goto(h); // a link like #tollbooth goes straight there
})();
addEventListener('resize', () => size());
// Phones sometimes take the graphics card away from a page in the background. Start over once, then offer the plain page.
{ const gl = $('#gl'); let t0 = 0; try { t0 = +sessionStorage.lost || 0; } catch { } gl.addEventListener('webglcontextlost', e => { e.preventDefault(); G.hand = true; const h = location.hash; ui.fail(); ui.link(h); }); gl.addEventListener('webglcontextrestored', () => { if (Date.now() - t0 < 60000) return; try { sessionStorage.lost = Date.now(); } catch { return; } location.reload(); }); }

// ---------- tools for testing by hand ----------
if (DEV) {
  const send = async name => { const b = await new Promise(r => eng.r.domElement.toBlob(r, 'image/jpeg', .93)); await fetch('http://127.0.0.1:5199/?name=' + name + '.jpg', { method: 'POST', body: b }); const i = eng.r.info.render; return `${name}: ${eng.w}x${eng.h} calls ${i.calls} tris ${i.triangles / 1000 | 0}k`; };
  const look = (t, s = 0, up = 1.7, yaw = 0, pitch = 0, fov = 48) => { const v = viewOf({ t, s, up, yaw, pitch, fov }), c = eng.cam; c.clearViewOffset(); c.position.set(...v.p); c.up.set(0, 1, 0); c.lookAt(...v.l); c.fov = fov; c.updateProjectionMatrix(); };
  window.__w = {
    ready, covers, drawing, eng, U, world, mat, ride, chase, G, ui, THREE, at, near, tick, size, keys, fps, goto, leave, rideOn, start, visit, places: PLACES, viewOf,
    /** Steps the world by hand: input, seconds, then a picture. */
    async drive(name, i = {}, sec = 1, o = {}) { await ready; G.hand = true; if (o.w) size(o.w, o.h, 1); const I = { steer: 0, thr: 0, boost: false, hop: false, ...i }; for (let j = 0; j < sec * 60; j++) tick(1 / 60, I); const r = ride, st = `t ${r.t.toFixed(1)} s ${r.s.toFixed(2)} v ${r.v.toFixed(1)} lean ${r.lean.toFixed(2)} ${G.mode}${G.place ? ' ' + G.place.id : ''}`; eng.render(focus); if (!name) return st; return await send(name) + ' | ' + st; },
    /** Rides from one spot to another at full throttle without stopping, a picture every so many metres. */
    async run(name, t0, t1, step, o = {}) { await ready; const was = new Set(G.seen); for (const p of PLACES) G.seen.add(p.id); this.put(t0, o.s || 0, t1 > t0 ? 1 : -1); const out = []; let next = t0, n = 0; G.hand = true; size(o.w || 960, o.h || 540, 1); for (let j = 0; j < 60 * 400 && (t1 - ride.t) * (t1 - t0) > 0; j++) { const aim = clamp(((o.s || 0) - ride.s) * .3 * ride.dir, -.5, .5); tick(1 / 60, { steer: Math.abs((o.s || 0) - ride.s) > .15 ? aim : 0, thr: 1, boost: !!o.boost, hop: false }); if ((ride.t - next) * Math.sign(t1 - t0) >= 0) { eng.render(focus); out.push(await send(name + n++) + ` t ${ride.t.toFixed(0)} s ${ride.s.toFixed(1)} v ${ride.v.toFixed(1)} lean ${ride.lean.toFixed(2)}`); next += step * Math.sign(t1 - t0); } } G.seen.clear(); was.forEach(x => G.seen.add(x)); return out; },
    put(t, s = 0, dir = 1) { G.mode = 'ride'; G.place = G.target = null; G.auto = false; G.free = 0; ride.put(t, s, dir); chase.snap = true; G.jumped = true; ui.close(); ui.start(); },
    async shot(name, t, o = {}) { await ready; G.hand = true; if (o.w) size(o.w, o.h, 1); const wt = mood(t); U.uWet.value = o.wet ?? wt; look(t, o.s, o.up, o.yaw, o.pitch, o.fov); G.now = o.time ?? 3; eng.time(o.light ?? t); U.uT.value = G.now; const R = world.rider; R.visible = !!o.rider; U.uHP.value.set(...at(t + 5.8, (o.s || 0) * .5, 1)); const a = at(t + 24, 0, .1), h = U.uHP.value; U.uHD.value.set(a[0] - h.x, a[1] - h.y, a[2] - h.z).normalize(); world.cull(t, o.all); eng.render(focus); R.visible = true; return send(name); },
    async map(name, x, z, w, o = {}) { await ready; G.hand = true; const W = o.w || 1400, H = o.h || 1000; size(W, H, 1); const fov = 20, y = w / (W / H) / 2 / Math.tan(fov * Math.PI / 360), c = eng.cam; c.clearViewOffset(); c.position.set(x, y, z); c.up.set(0, 0, -1); c.lookAt(x, 0, z); c.fov = fov; c.updateProjectionMatrix(); focus.set(x, 0, z); eng.time(o.light ?? 0); U.uFog.value = 1e6; U.uWet.value = 0; U.uHC.value.set(0, 0, 0); world.cull(0, true); eng.render(focus); return send(name); },
    /** The rider from any side: az 0 = from behind, 90 = from its right. */
    async hero(name, t, o = {}) { await ready; G.hand = true; if (o.w) size(o.w, o.h, 1); const { s = 0, az = 0, el = 12, d = 4.2, fov = 40, y = .85, v = 9, lean = 0, steer = 0, look: lk = 0, time = 3, light, pan = 0 } = o, p = at(t, s), h = head(t), R = world.rider; G.now = time; const wt = mood(t); U.uWet.value = o.wet ?? wt; R.first = true; R.set({ x: p[0], y: p[1], z: p[2], head: h + (o.turn || 0), slope: (height(t + 1) - height(t - 1)) / 2, lean, steer, speed: v, dist: t, look: lk, brake: o.brake || 0 }, .016, time); const a = h + az * Math.PI / 180, e = el * Math.PI / 180, c = eng.cam; c.clearViewOffset(); c.position.set(p[0] - Math.sin(a) * Math.cos(e) * d, p[1] + y + Math.sin(e) * d, p[2] + Math.cos(a) * Math.cos(e) * d); c.up.set(0, 1, 0); c.lookAt(p[0] + Math.cos(a) * pan, p[1] + y, p[2] + Math.sin(a) * pan); c.fov = fov; c.updateProjectionMatrix(); focus.set(...at(t + 12)); U.uHP.value.copy(R.lamp); U.uHD.value.copy(R.aim); eng.time(light ?? t); U.uT.value = time; world.cull(t); eng.render(focus); return send(name); },
  };
}
