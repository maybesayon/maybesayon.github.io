// Builds the whole road, a piece at a time, and decides what is near enough to draw.
import * as THREE from 'three';
import { U, mat, neon, live } from './engine.js';
import { at, clamp, T0 } from './route.js';
import { ROAD } from './zones.js';
import { Kit, Signs, clearShelf } from './kit.js';
import { buildTown, TEXT } from './town.js';
import * as St from './stops.js';
import { buildPass, TEXT2 } from './pass.js';
import { buildCity } from './city.js';
import { TEXT3 } from './neon.js';
import { buildHarbour, TEXT4 } from './harbour.js';
import { photoSheet, buildGallery, TEXT5 } from './gallery.js';
import { Rider } from './rider.js';
const pic = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

/** Says what went wrong in one place and carries on with the rest. */
const oops = (id, e) => console.error(`${id}: ${e?.message || e} ${e?.sourceURL || ''}${e?.line ? ':' + e.line : ''}\n${String(e?.stack || '').split('\n').slice(0, 4).join('\n')}`);

export class World {
  constructor(eng) { this.eng = eng; this.lamps = []; this.areas = []; this.stops = []; this.low = eng.small ? 1 : 0; this.rest = () => new Promise(r => setTimeout(r, eng.small ? 60 : 0)); } // phones get a breather to clean up between areas
  /** say(text, share 0..1) reports progress; first() is called as soon as Nepal can be shown. a, b limit the road for quick tests. */
  async build(say = () => { }, first = () => { }, { a = T0, b = 1250 } = {}) {
    const { eng } = this, sc = eng.scene, ca = eng.casters, small = eng.small, T = performance.now(), log = [], tick = n => { const t = performance.now(); log.push(n + ' ' + (t - this.last | 0)); this.last = t; }; this.last = T;
    say('Mixing the paint', .04); const pics = Promise.all(['assets/research/paper-p1.jpg', 'assets/tollbooth/poster.jpg', 'assets/me/photos/prints.webp'].map(pic)), rp = Rider.load(); await eng.load(); say('Grinding the ink', .10);
    const zones = []; for (const z of ROAD) if (a < z.t1 && b > z.t0) try { zones.push([z, await import(z.file)]); } catch (e) { oops(z.id, e); }
    const S = new Signs(small ? .5 : 1); await S.fonts(TEXT + '屋営業中夏祭りお茶温泉甘味処縁日灯り町' + TEXT2 + TEXT3 + TEXT4 + TEXT5 + zones.map(z => z[1].TEXT || '').join('') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'); U.tSign.value = S.texture(); const N = new Signs(small ? .5 : 1, 5632), NM = neon(N.texture()); this.sheets = { S, N }; U.tSign.value.version = NM.uniforms.tSign.value.version = 0; // sent over once, when the signs are painted
    tick('load');
    const fresh = (...t) => t.forEach(x => x.needsUpdate = true), put = async (list, label, share) => { for (const x of list) { Object.assign(x, x.k.build(sc, ca, x.name || 'area')); x.k = null; this.areas.push(x); this.sort(x); const up = x.meshes.filter(m => m.parent === sc); for (const m of up) m.userData.up = true; eng.warm(up); } say(label, share); await this.rest(); };
    const stop = f => { this.stops.push(f); if (f.area.k) return f.area; };
    const sea = new THREE.Mesh(new THREE.CircleGeometry(2400, 48).rotateX(-Math.PI / 2), mat.sea); sea.position.set(0, 0, -500); sea.layers.set(1); sc.add(sea);
    const [paper, pim, prints] = await pics, poster = new THREE.Texture(pim); poster.colorSpace = THREE.NoColorSpace; poster.needsUpdate = true;
    this.sea = sea; let shown = false; const show = async () => { if (shown) return; shown = true; this.rider = await rp; this.rider.add(sc, ca); fresh(U.tSign.value); eng.lamps(this.lamps); first(); await this.rest(); };
    // Nepal, Texas and New York: one file each, see zones.js. If one of them fails, the rest of the road is still there.
    for (const [i, [z, m]] of zones.entries()) {
      const sh = this.sheets[z.sheet] ||= new Signs(small ? .5 : 1, 2048), mt = sh.mat ||= live(sh.tex = sh.texture()), areas = [], Z = { world: this, eng, scene: sc, casters: ca, small, S: sh, t0: z.t0, t1: z.t1, stops: this.stops, kit: () => new Kit(this, { sign: mt }), area(t0, t1, f, o = {}) { const k = Z.kit(); f(k); areas.push({ t0, t1, k, see: z.see, name: z.id, ...o }); return k; } };
      try { await m.build(Z); } catch (e) { oops(z.id, e); } fresh(sh.tex); tick(z.id); await put(areas, z.say, .12 + .34 * (i + 1) / zones.length); if (!i) await show();
    }
    await show();
    if (a < 652 && b > 338) { const t = await buildTown(this, S, sc, ca, { t0: Math.max(338, a), t1: Math.min(652, b), keep: [[400, -1, 7.4], [462.5, -1, 4], [450, 1, 2.9], [555, -1, 10, 1], [450, 0, 0, 1]] }); tick('town'); await put(t, 'Hanging the lanterns', .46); }
    if (a < 560 && b > 560) { const k = new Kit(this); St.library(k, S, paper); const e = new Kit(this); St.stalls(e, S); this.toll = St.tollbooth(this, S, sc, ca, poster); this.black = St.blackout(this, S, sc, ca); await put([{ t0: 392, t1: 408, k }, { t0: 545, t1: 565, k: e }, stop(this.toll), stop(this.black)], 'Opening the toll gate', .52); tick('stops'); }
    if (b > 660 && a < 900) { const p = buildPass(this, N, NM, sc, ca).areas; tick('pass'); await put(p, 'Digging the tunnel', .62); }
    if (b > 900) { const c = this.city = buildCity(this, N, NM, sc, ca); this.stops.push(c); tick('city'); await put(c.areas, 'Switching on the neon', .74); const h = this.harbour = buildHarbour(this, N, NM, sc, ca); this.stops.push(h); tick('harbour'); await put(h.areas, 'Loading the fireworks', .80); }
    try { const P = this.sheets.P = photoSheet(prints, small), g = buildGallery(this, P, live(P.texture()), { small }).filter(x => x.t1 > a && x.t0 < b); for (const x of g) if (x.t0 < 338) x.see ||= ROAD.find(z => x.t0 >= z.t0 && x.t0 < z.t1)?.see; await put(g, 'Hanging the drawings', .84); } catch (e) { oops('gallery', e); }
    fresh(U.tSign.value, NM.uniforms.tSign.value); eng.lamps(this.lamps); await this.rest(); tick('rest');
    // the areas went to the graphics card one by one, now the loose pieces follow
    const all = sc.children.filter(m => m.isMesh && !m.userData.up), n = Math.ceil(all.length / 6); for (let i = 0; i < all.length; i += n) { eng.warm(all.slice(i, i + n)); say('Drying the ink', .84 + .14 * i / all.length); await this.rest(); } for (const x of [U.tSign.value, NM.uniforms.tSign.value, ...Object.values(this.sheets).map(s => s.tex).filter(Boolean)]) eng.r.initTexture(x); this.slim(); tick('upload');
    this.ready = true; say('', 1);
    console.log(`world: ${(performance.now() - T | 0)} ms (${log.join(', ')}), ${this.areas.reduce((s, x) => s + x.tris, 0) / 1000 | 0}k triangles, ${this.lamps.length} lamps, sheets ${S.Y}/4096 ${N.Y}/5632 ${this.sheets.np?.Y || 0}/2048 ${this.sheets.us?.Y || 0}/2048`);
  }
  /** Everything is on the graphics card now, so the sheets and pictures it came from can go. Phones close a page that keeps both. */
  slim() {
    clearShelf(); for (const p of Object.values(this.eng.panos)) for (const t of p) if (t.isTexture && t.source.data) { this.eng.r.initTexture(t); t.source.data = null; } for (const s of Object.values(this.sheets)) s.c.width = s.c.height = 0; const im = U.tS.value.image; if (im?.data) im.data = null;
    for (const t of [...Object.values(U).map(u => u.value), mat.leaf.uniforms.tL.value, mat.flower.uniforms.tL.value]) if (t?.isTexture && t.source.data instanceof HTMLImageElement) t.source.data = null;
  }
  /** Things the wet road does not need to mirror are only drawn for the eye (layer 1). */
  sort(x) { for (const m of x.meshes) { m.userData.cast = m.parent === this.eng.casters; if (m.wet || m.detail || m.material === mat.leaf || m.material === mat.flower) { m.userData.eye = true; m.layers.set(1); } } }
  /** Shows what is near road position t and puts the rest away. */
  cull(t, all) {
    const lo = this.low, near = lo ? 125 : 175, det = lo > 1 ? 26 : 46, sg = lo ? 85 : 125; this.shown = 0;
    for (const x of this.areas) {
      const d = Math.max(x.t0 - t, t - x.t1, 0); let on = d < (x.big ? 430 : x.far ? 240 : near);
      if (x.see ? t < x.see[0] || t > x.see[1] : (x.t0 >= 718 && t < 648) || t < 206 || (x.t1 <= 680 && t > 724)) on = false; // clouds, a tunnel or the mountain in between
      if (all) on = true; if (on) this.shown++;
      for (const m of x.meshes) { const u = m.userData; m.visible = on && (all || !((u.cast && d > 62) || (m.detail && d > det) || (m.sign && d > sg && !x.big))); if (!u.cast && !u.eye) m.layers.set(d > 95 ? 1 : 0); }
    }
    for (const s of this.stops) if (s.gone) { const r = s.see || (s.area ? [s.area.t0 - 120, s.area.t1 + 120] : [700, 1300]), on = !!all || (t > r[0] && t < r[1]); if (s.shown !== on) { s.shown = on; for (const o of s.gone) { if (on) o.visible = o.userData.was ?? true; else { o.userData.was = o.visible; o.visible = false; } } } }
  }
  update(dt, q) { for (const s of this.stops) if (s.shown !== false) s.update(dt, q); }
}
