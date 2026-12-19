// Everything on the page that is not the 3D picture: title card, the line with its stops, a stop's page, spoken lines, fingers.
import { ZONES } from '../content.js';
import { INFO } from './extra.js';
import { FIRST, LAST } from './ride.js';
import { clamp } from './route.js';
const PLACE = [[-612, 'Nepal', 'where I was born', 'np'], [-245, 'Texas', 'where I live now', 'us'], [38, 'New York', 'where I want to work', 'us'], [236, 'Japan', 'the next step', 'jp']];
const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), body = document.body.classList;
export class UI {
  constructor(o) {
    this.o = o; this.opened = null; this.sayT = 0; this.n = 0; const N = o.places.length, at = i => (i + .5) / N * 100;
    this.P = o.places.map(p => ({ ...ZONES.find(z => z.id === p.id), ...INFO[p.id], id: p.id, t: p.park[0] }));
    const stops = this.P.map((p, i) => `${p.c} ${at(i).toFixed(1)}%`).join(','), R = $('#route'); R.style.setProperty('--day', `linear-gradient(90deg,${stops})`); R.style.setProperty('--dayv', `linear-gradient(${stops})`);
    const LAND = { np: 'Nepal', us: 'America', jp: 'Japan' }, runs = []; this.P.forEach((p, i) => { if (runs.length && runs[runs.length - 1].k === p.land) runs[runs.length - 1].b = i + 1; else runs.push({ k: p.land, a: i, b: i + 1 }); }); const lands = document.createElement('div'); lands.id = 'lands'; lands.setAttribute('aria-hidden', 'true'); for (const r of runs) { const s = document.createElement('span'); s.className = 'ov'; s.textContent = LAND[r.k] || ''; s.style.left = (r.a / N * 100) + '%'; s.style.width = ((r.b - r.a) / N * 100) + '%'; lands.append(s); } $('#line').prepend(lands); this.cap = new Set();
    this.li = this.P.map((p, i) => { const li = document.createElement('li'); li.style.setProperty('--c', p.c); const first = i === 0 || this.P[i - 1].land !== p.land; li.className = first ? 'first' : ''; li.innerHTML = `<button class="ov"${first ? ` data-land="${LAND[p.land] || ''}"` : ''}><i></i>${p.name}</button>`; li.firstChild.onclick = () => { this.menu(false); o.goto(p.id); }; $('#route ol').append(li); return li; });
    $('#start').onclick = () => o.start(); $('#close').onclick = () => o.leave(); $('#ride').onclick = () => this.last ? o.restart() : o.rideOn(); $('#next').onclick = () => o.rideOn(); $('#menu').onclick = () => this.menu(); $('#snd').onclick = async () => { const on = await o.sound(); $('#snd').textContent = on ? 'Sound is on' : 'Sound is off'; $('#snd').setAttribute('aria-pressed', on); }; $('#look').onclick = () => this.np && o.goto(this.np.id);
    const L = $('#lb'); L.onclick = e => { if (e.target === L || e.target.className === 'x') this.shut(); }; L.querySelector('.pv').onclick = () => this.turn(-1); L.querySelector('.nx').onclick = () => this.turn(1);
    if (o.touch) { $('#how').textContent = 'The scooter rides the whole résumé by itself. Take over any time by dragging a finger.'; $('#stick').hidden = $('#boostBtn').hidden = false; const b = $('#boostBtn'); b.onpointerdown = () => o.joy.boost = true; b.onpointerup = b.onpointercancel = b.onpointerleave = () => o.joy.boost = false; b.oncontextmenu = e => e.preventDefault(); }
  }
  // ---- title card ----
  progress(text, k) { $('#start').style.setProperty('--k', k); $('#line').style.setProperty('--k', k); this.li.forEach((l, i) => l.style.opacity = k * this.P.length > i + .4 ? 1 : .45); }
  ready() { this.progress('', 1); $('#start').disabled = false; $('#start span').textContent = 'Start riding'; body.remove('loading'); }
  fail() { this.close(); body.remove('menu'); body.add('intro'); window.noRoad?.(); }
  start() { body.remove('intro'); }
  fade(f) { const e = $('#fade'); e.classList.add('on'); setTimeout(() => { f(); setTimeout(() => e.classList.remove('on'), 90); }, 230); }
  menu(on = !body.contains('menu')) { body.toggle('menu', on); $('#menu').textContent = on ? 'Close' : 'Stops'; $('#menu').setAttribute('aria-expanded', on); }
  // ---- during the ride ----
  say(t, c, s = 5) { const e = $('#sub'); if (t) e.textContent = t; e.style.color = c || ''; e.classList.toggle('on', !!t); this.sayT = t ? s : 0; }
  near(p) { if (this.np === p) return; this.np = p; $('#look').classList.toggle('on', !!p); if (p) $('#look span').textContent = 'Look at ' + this.P.find(q => q.id === p.id).name; }
  /** The card says Part 1 in Nepali, Episode 3 in English, 第五話 in Japanese. */
  eye(p) { const i = this.P.findIndex(x => x.id === p.id), q = this.P[i], e = $('#eye'), k = i + 1, sp = e.querySelector('span'); e.style.setProperty('--zc', q.c); e.classList.remove('np', 'us', 'jp'); e.classList.add(q.land); sp.lang = { np: 'ne', us: 'en', jp: 'ja' }[q.land] || 'ja'; sp.textContent = q.land === 'np' ? 'भाग ' + String(k).replace(/\d/g, d => '०१२३४५६७८९'[d]) : q.land === 'us' ? 'Episode ' + k : `第${'〇一二三四五六七八九十'[k]}話`; e.querySelector('b').textContent = q.name; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  /** Share of the line, 0 to 1, for a spot on the road. The stops are evenly spaced like on a train map. */
  share(t) { const P = this.P, n = P.length; if (t <= P[0].t) return .5 / n * clamp((t - FIRST) / (P[0].t - FIRST), 0, 1); for (let i = 1; i < n; i++) if (t <= P[i].t) return (i - .5 + (t - P[i - 1].t) / (P[i].t - P[i - 1].t)) / n; return (n - .5 + .5 * clamp((t - P[n - 1].t) / (LAST - P[n - 1].t + 4), 0, 1)) / n; }
  frame(dt, ride, G) {
    if (this.sayT > 0 && (this.sayT -= dt) <= 0) $('#sub').classList.remove('on'); this.places(ride, G); $('#me').style.transform = `translateX(${(this.share(ride.t) * this.w0).toFixed(1)}px) scaleX(${ride.dir})`;
    if (this.n++ % 10) return; this.w0 = $('#line').clientWidth; const d = ride.dir, next = G.target ? this.P.find(p => p.id === G.target.id) : d > 0 ? this.P.find(p => p.t > ride.t + 2) : [...this.P].reverse().find(p => p.t < ride.t - 2), m = next ? Math.max(10, Math.round(Math.abs(next.t - ride.t) / 10) * 10) : 0, h = next ? `${G.auto ? 'Riding to' : 'Next stop:'} <b>${next.name}</b>, ${m} m` : ''; if (h !== this.h) { this.h = h; $('#next').innerHTML = h; $('#next').title = G.auto ? '' : 'Let the scooter ride there by itself'; }
  }
  /** A short place caption like a film, once per ride, only while riding and with no page open or line showing. */
  places(ride, G) {
    const t = ride.t; if (t < -620) this.cap.clear(); if (G.mode !== 'ride' || ride.dir < 0) return;
    PLACE.forEach((z, i) => { if (this.cap.has(i) || t < z[0]) return; if (t >= z[0] + 70) return this.cap.add(i); if (this.opened || this.sayT > 0) return; this.cap.add(i); const e = $('#place'); e.className = z[3]; e.querySelector('b').textContent = z[1]; e.querySelector('span').textContent = z[2]; void e.offsetWidth; e.classList.add('on'); });
  }
  mark() { this.li.forEach((l, i) => { l.classList.toggle('seen', this.o.seen.has(this.P[i].id)); l.classList.toggle('on', this.P[i].id === this.opened); if (this.P[i].id === this.opened) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); }); }
  // ---- a stop's page ----
  /** How much of the window the page covers: x from the right, y from the bottom (shares of 1). */
  cover(w, h) { return w > 820 || h < 481 ? { x: (Math.min(486, w * .44) + 16) / w, y: 0 } : { x: 0, y: .57 }; }
  back() { if (!$('#lb').hidden) { this.shut(); return true; } if (body.contains('menu')) { this.menu(false); return true; } return false; }
  open(id) {
    if (this.opened === id) return; const i = this.P.findIndex(p => p.id === id), z = this.P[i]; if (!z) return; this.opened = id; this.link('#' + id); this.last = i === this.P.length - 1; const p = $('#panel'); p.style.setProperty('--zc', z.c); $('#pTitle').textContent = z.title; $('#pTitle').classList.toggle('long', z.title.length > 34); $('#pSub').textContent = z.sub;
    $('#pMedia').innerHTML = ''; $('#pMedia').className = z.low ? 'low' : ''; if (z.media?.length) this.media(z.media);
    $('#pAct').innerHTML = ''; if (z.act) { const b = document.createElement('button'); b.className = 'btn alt'; b.innerHTML = `<span>${z.act}</span>`; b.onclick = () => { b.firstChild.textContent = this.o.act(id) || z.act; }; $('#pAct').append(b); }
    $('#pBody').innerHTML = z.body.map(t => `<p>${esc(t)}</p>`).join('') + (z.steps ? '<ol class="steps">' + z.steps.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('') + '</ol>' : '');
    $('#pList').innerHTML = z.bullets.map(t => { const r = t.match(/^(.+?) \((.+?)\): (.+)$/), l = t.match(/^([A-Z][\w ]{3,20}): (.+)$/); return '<li>' + (r ? `<b>${esc(r[1])}</b><em>${esc(r[2])}</em>${esc(r[3])}` : l ? `<b>${esc(l[1])}</b>${esc(l[2])}` : esc(t)) + '</li>'; }).join('');
    $('#pLinks').innerHTML = z.links.map(l => `<a href="${l.h}"${/^http|\.pdf$/.test(l.h) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.t)}</a>`).join(''); if (z.copy) { const b = document.createElement('button'), mail = z.links[0].t; b.className = 'copy'; b.textContent = 'Copy email address'; b.onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(mail) : Promise.reject()).then(() => b.textContent = 'Copied', () => b.textContent = mail); $('#pLinks').append(b); } $('#ride span').textContent = this.last ? 'Ride it again' : 'Ride on to ' + this.P[i + 1].name;
    for (const s of ['#pAct', '#pBody', '#pList', '#pLinks', '#pMedia']) $(s).hidden = !$(s).innerHTML; $('#sheet').scrollTop = 0; p.classList.add('open'); body.add('reading'); p.focus({ preventScroll: true }); this.mark();
  }
  /** The address always names the open stop, so a link to one project can be shared. */
  link(h) { for (const a of document.querySelectorAll('a[href^="classic.html"]')) a.href = 'classic.html' + h; try { history.replaceState(null, '', location.pathname + location.search + h); } catch { } }
  close() { if (!this.opened) return; this.opened = null; this.link(''); $('#panel').classList.remove('open'); body.remove('reading'); $('#pMedia').querySelectorAll('video').forEach(v => v.pause()); if ($('#panel').contains(document.activeElement)) document.activeElement.blur(); this.mark(); }
  /** Scrolls the open page. Returns false when there is nothing to scroll that way. */
  scroll(dy) { const s = $('#sheet'); if (dy < 0 && s.scrollTop < 2) return false; s.scrollBy({ top: dy, behavior: 'smooth' }); return true; }
  shut() { $('#lb').hidden = true; this.from?.focus({ preventScroll: true }); this.from = null; }
  show(list, i) { this.pics = list; this.pi = i; const L = $('#lb'), m = list[i]; if (L.hidden) this.from = document.activeElement; L.querySelector('img').src = m.src; L.querySelector('img').alt = m.cap; L.querySelector('p').textContent = m.cap; for (const b of L.querySelectorAll('.pv,.nx')) b.hidden = list.length < 2; L.hidden = false; L.querySelector('.x').focus({ preventScroll: true }); }
  turn(d) { this.show(this.pics, (this.pi + d + this.pics.length) % this.pics.length); }
  media(items) {
    const box = $('#pMedia'), stage = document.createElement('div'), cap = document.createElement('p'), th = document.createElement('div'); cap.className = 'cap'; th.className = 'thumbs';
    const show = i => { const m = items[i]; stage.innerHTML = ''; stage.className = 'stage' + (m.tall ? ' tall' : ''); if (m.t === 'video') { const v = document.createElement('video'); Object.assign(v, { src: m.src, poster: m.poster || '', controls: true, playsInline: true, preload: 'metadata', onplay: () => this.o.talk(!v.muted), onpause: () => this.o.talk(false), onvolumechange: () => this.o.talk(!v.paused && !v.muted) }); stage.append(v); } else { const b = document.createElement('button'); b.innerHTML = `<img src="${m.src}" alt="${esc(m.cap || '')}"${m.fit ? ` style="aspect-ratio:${m.fit};object-fit:cover;object-position:${m.pos}"` : ''}>`; b.setAttribute('aria-label', 'Enlarge the picture'); const pics = items.filter(x => x.t === 'img'); b.onclick = () => this.show(pics, pics.indexOf(m)); stage.append(b); } cap.textContent = m.cap; cap.hidden = !m.cap;[...th.children].forEach((b, j) => b.classList.toggle('on', j === i)); };
    items.forEach((m, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', m.t === 'video' ? 'Show the video' : 'Show picture ' + (i + 1)); if (m.t === 'video') b.className = 'pl'; b.innerHTML = `<img src="${m.poster || m.src}" alt="">`; b.onclick = () => show(i); th.append(b); }); box.append(stage, cap); if (items.length > 1) box.append(th); show(0);
  }
}
