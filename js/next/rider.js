// The rider and the scooter. The shapes are sculpted in art/rider.py; here they get painted, posed and moved.
// Local axes: x = rider's left, y = up, z = forward.
import * as THREE from 'three';
import { U, SKY, LIGHT, shader, KEEP, DEPTH_F, HALO_V, HALO_F } from './engine.js';
const V3 = THREE.Vector3, u = value => ({ value }), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const POSE = /* glsl */`uniform vec4 uPose; uniform vec3 uLook; uniform float uSpin,uAir,uT; attribute vec4 aB,aW;
vec3 rx(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z); } vec3 ry(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); } vec3 rz(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z); }
vec3 rk(vec3 p,vec3 k,float a){ float c=cos(a),s=sin(a); return p*c+cross(k,p)*s+k*dot(k,p)*(1.-c); }
const vec3 SA=vec3(0.,.90,.375),SK=vec3(0.,.9383,-.3457),HIP=vec3(0.,.88,-.26),NECK=vec3(0.,1.42,-.165),FA=vec3(0.,.225,.63),RA=vec3(0.,.225,-.60);
void pose(inout vec3 p,inout vec3 n){ // uPose: steering, body lean, body bend, breath; uLook: head turn, nod, tilt
  if(aB.w>.4){ vec3 c=aB.w<.75?FA:RA; p=rx(p-c,uSpin)+c; n=rx(n,uSpin); }
  if(aW.w>0.){ float k=aW.w*(.25+uAir); p+=vec3(sin(uT*9.+p.y*31.+p.x*23.)*.010,sin(uT*11.+p.x*40.)*.008+.010*uAir,-.006*uAir)*k; }
  if(aW.z>0.){ vec3 q=rz(rx(ry(p-NECK,uLook.x),uLook.y),uLook.z)+NECK,m=rz(rx(ry(n,uLook.x),uLook.y),uLook.z); p=mix(p,q,aW.z); n=mix(n,m,aW.z); }
  vec3 dp=vec3(0.),dn=vec3(0.); if(aW.y>0.){ vec3 q=rz(rx(p-HIP,uPose.z),uPose.y)+HIP; q+=(p-vec3(0.,1.15,-.28))*vec3(.010,.006,.016)*uPose.w; dp+=(q-p)*aW.y; dn+=(rz(rx(n,uPose.z),uPose.y)-n)*aW.y; }
  if(aW.x>0.){ dp+=(rk(p-SA,SK,uPose.x)+SA-p)*aW.x; dn+=(rk(n,SK,uPose.x)-n)*aW.x; } p+=dp; n=normalize(n+dn); }`;
const HERO_V = /* glsl */`attribute vec4 aA; varying vec3 vP,vN; varying vec4 vA,vB; varying vec2 vU;${POSE}
void main(){ vec3 p=position,n=normal; pose(p,n); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; vA=aA; vB=aB; vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
const HERO_F = /* glsl */`varying vec3 vP,vN; varying vec4 vA,vB; varying vec2 vU; uniform sampler2D tPic,tCloth; uniform float uInk,uBrake;
${SKY}${LIGHT}
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 V=normalize(cameraPosition-vP),alb=vA.rgb; float glow=vA.a,ao=vB.x,gloss=vB.y,hair=step(.75,vB.z),skin=step(.25,vB.z)*(1.-hair),ink=uInk;
#ifdef PIC
  vec4 a=texture2D(tPic,vU),b=texture2D(tCloth,vU); if(vU.x>1.5){ alb=b.rgb; if(glow>.01&&fract(vU.y*9.)>.62) discard; } else { if(a.a<.5) discard; alb=a.rgb; ink*=.5; } glow=0.;
#endif
  vec2 q=plane(vP,n); vec3 br=texture2D(tN,q*.9).rgb; float g=(br.r-.5);
  // light and shade, with one deeper tone where the cloth folds
  float nl=dot(n,uKey),sh=uK>.01?shadow(vP+n*.05,n):0.,lit=smoothstep(.015,.085,min(nl*1.1-.02,(sh-.5)*1.2)+(ao-.80)*.30+g*.10)*uK; vec3 S=mix(uSD,uSU,n.y*.5+.5)*1.06;
  vec3 deep=mix(vec3(.60,.56,.74),vec3(1.),smoothstep(.34,.50,ao+g*.12+skin*.22)); vec3 wm=mix(vec3(1.),vec3(1.46,1.22,1.08),skin); vec3 c=alb*mix(S*deep*wm,uL*mix(vec3(.90,.88,.95),vec3(1.),smoothstep(.30,.55,ao+g*.1)),lit);
  // lamps, neon and the sky's edge light
  float nv=max(dot(n,V),0.),rim=smoothstep(.52,.80,1.-nv+g*.12)*smoothstep(.35,.75,ao); vec3 lm=lampAt(vP,n,.5+g*.5)*uNight; c+=(alb*.95+.03)*lm*mix(.55,1.,smoothstep(.3,.7,ao));
  vec3 up=skyBase(normalize(vec3(n.x,abs(n.y)*.7+.1,n.z))); c+=up*rim*(.16+.30*uK*(1.-uNight)+.34*uNight)*(.35+.65*max(n.y*.5+.5,0.))*(.35+.65*alb); c+=lm*rim*.55;
  if(hair>.5){ float b2=dot(n,normalize(V+vec3(0.,1.05,0.))); float ring=smoothstep(.845,.885,b2+g*.05)*smoothstep(.985,.945,b2+g*.05); c+=ring*mix(S*.17,uL*.22,lit)*vec3(.92,.86,1.)+ring*lm*.16; }
  // polished paint and chrome pick up the sky
  if(gloss>.12){ vec3 r=reflect(-V,n); float f=pow(1.-nv,4.),hz=smoothstep(-.05,.01,r.y+g*.03); vec3 sk=mix(uSD*vec3(.42,.40,.48)+lampAt(vP,vec3(0.,1.,0.),.5)*uNight*.5,skyBase(normalize(vec3(r.x,abs(r.y)+.03,r.z)))*1.04,hz); float ch=smoothstep(.9,1.,gloss),k=mix(gloss*(.05+.62*f),.62+.30*f,ch); k*=mix(1.,smoothstep(.2,.6,ao),.6); c=mix(c,mix(sk,sk*alb*1.15,ch*.6),k);
    float sp=smoothstep(.955,.972,dot(r,uKey))*uK*smoothstep(.45,.55,sh)*step(0.,nl); c=mix(c,uL*1.02,sp*min(1.,gloss*1.2)); vec4 ld=texture2D(tLampD,(vP.xz-uLampBox.xy)*uLampBox.zw); vec3 l2=normalize(vec3(ld.x,.75,ld.y)); c+=lm*smoothstep(.93,.97,dot(r,l2))*gloss*.9; }
#ifndef PIC
  if(glow>.01){ float red=step(.5,alb.r-alb.g); vec3 on=alb*(1.+red*uBrake*.9)+vec3(.12,.10,.08)*(1.-red); c=mix(c,on,clamp(glow,0.,1.)*mix(.30+red*uBrake*.7,1.,uNight)); ink*=1.-.6*glow; }
#endif
  c=air(c,vP,0.); gl_FragColor=vec4(c,ink); }`;
const BLOB_F = /* glsl */`varying vec2 vU; varying vec3 vP; uniform float uNight; void main(){ vec2 q=(vU-.5)*2.; float a=1.-smoothstep(.10,1.,dot(q,q)); gl_FragColor=vec4(.07,.06,.14,a*a*mix(.46,.62,uNight)); }`;

/** Reads the small mesh file made by art/rider.py. */
async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('Could not load ' + url); const buf = await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(), B = new Uint8Array(buf), hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + hl))); let o = 4 + hl;
  const take = (n, c) => { const out = new Int32Array(n * c), N = n * c; for (let k = 0; k < c; k++) { let a = 0; for (let i = 0; i < n; i++) { const j = k * n + i, z = B[o + j] | B[o + N + j] << 8 | B[o + 2 * N + j] << 16; a += (z >>> 1) ^ -(z & 1); out[i * c + k] = a; } } o += N * 3; return out; };
  const res = {}; for (const k in H) { const v = H[k].v, g = new THREE.BufferGeometry(), P = take(v, 3), N = take(v, 3), A = take(v, 12), T = take(H[k].t * 3, 1), p = new Float32Array(v * 3), n = new Int8Array(v * 4), a = [new Uint8Array(v * 4), new Uint8Array(v * 4), new Uint8Array(v * 4)]; for (let i = 0; i < v * 3; i++) p[i] = P[i] / 20000; for (let i = 0; i < v; i++) { for (let j = 0; j < 3; j++) n[i * 4 + j] = N[i * 3 + j]; for (let j = 0; j < 12; j++) a[j >> 2][i * 4 + (j & 3)] = A[i * 12 + j]; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); ['aA', 'aB', 'aW'].forEach((m, i) => g.setAttribute(m, new THREE.BufferAttribute(a[i], 4, true))); const uv = new Float32Array(v * 2); if (k === 'pic') { const q = take(v, 2); for (let i = 0; i < v * 2; i++) uv[i] = q[i] / 8000; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(T), 1)); g.parts = H[k].parts; res[k] = g; }
  return res;
}

const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; };
/** Dhaka cloth: rows of pink flower diamonds and small yellow dots on deep red. */
const cloth = () => { const t = canvas(512, 512, (x, W, H) => {
  x.fillStyle = '#a3182f'; x.fillRect(0, 0, W, H); for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? 'rgba(70,6,24,.16)' : 'rgba(255,120,110,.06)'; x.fillRect(0, i * 8, W, 4); }
  const gem = (cx, cy, r, c, hole) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, k = r * (.80 + .20 * Math.cos(a * 4)); x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k * 1.12); } x.fill(); x.fillStyle = hole; x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillRect(-r * .26, -r * .26, r * .52, r * .52); x.restore(); };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = (i + .5) * W / 4, cy = (j + .5) * H / 4, big = j % 2 === 0; x.strokeStyle = 'rgba(72,6,26,.6)'; x.lineWidth = 5; if (big) { gem(cx, cy, 48, '#7c0f28', '#7c0f28'); gem(cx, cy, 42, '#f0719c', '#a3182f'); } else { gem(cx, cy, 30, '#7c0f28', '#7c0f28'); gem(cx, cy, 25, '#e2486f', '#f3d98a'); } }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = '#efd27a'; x.beginPath(); x.arc(i * W / 4 + 1, (j + .5) * H / 4, 9, 0, 7); x.arc(i * W / 4 + W + 1, (j + .5) * H / 4, 9, 0, 7); x.fill(); x.fillStyle = '#d98f9f'; x.beginPath(); x.arc((i + .5) * W / 4, j * H / 4 + 1, 5, 0, 7); x.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Back patch and number plate. */
const badge = () => canvas(1024, 512, (x) => {
  const C = 256, R = 236; x.save(); x.beginPath(); x.arc(C, C, R, 0, 7); x.fillStyle = '#f3e3bd'; x.fill(); x.beginPath(); x.arc(C, C, R - 15, 0, 7); x.fillStyle = '#b3263a'; x.fill(); x.beginPath(); x.arc(C, C, R - 24, 0, 7); x.clip();
  const g = x.createLinearGradient(0, 50, 0, 400); g.addColorStop(0, '#1d2f6d'); g.addColorStop(.42, '#5a5aa6'); g.addColorStop(.72, '#f08a6c'); g.addColorStop(1, '#ffd08a'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.fillStyle = '#ee4436'; x.beginPath(); x.arc(C + 4, 196, 92, 0, 7); x.fill();
  const peak = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
  peak([[0, 360], [70, 262], [112, 300], [168, 214], [216, 270], [300, 240], [372, 286], [430, 226], [512, 330], [512, 420], [0, 420]], '#6f78b8');
  peak([[40, 392], [150, 262], [196, 214], [222, 168], [238, 186], [252, 152], [284, 208], [330, 262], [470, 392]], '#f6f3ff'); peak([[252, 152], [284, 208], [330, 262], [470, 392], [300, 392], [276, 320], [292, 270], [262, 222]], '#9aa3dc'); peak([[222, 168], [238, 186], [230, 236], [206, 286], [214, 340], [170, 392], [120, 392], [176, 300], [200, 240]], '#c9cdf2');
  const cl = (cx, cy, s, c) => { x.fillStyle = c; x.beginPath(); for (const [a, b, r] of [[-70, 8, 22], [-38, -6, 30], [0, -14, 36], [40, -4, 30], [74, 8, 22]]) x.arc(cx + a * s, cy + b * s, r * s, 0, 7); x.rect(cx - 92 * s, cy + 6 * s, 184 * s, 26 * s); x.fill(); };
  cl(110, 360, 1, '#ffe9cf'); cl(408, 356, .95, '#ffe9cf'); x.fillStyle = '#1b2148'; x.fillRect(0, 372, 512, 140); x.fillStyle = '#f3e3bd'; x.fillRect(0, 372, 512, 6); x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 68px "Dela Gothic One", "Arial Black", sans-serif'; x.fillStyle = '#fff3d8'; x.fillText('SAYON', C, 418, 260);
  x.strokeStyle = 'rgba(120,70,30,.65)'; x.lineWidth = 3; x.setLineDash([9, 7]); x.beginPath(); x.arc(C, C, R - 7, 0, 7); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#f5f4ee'; x.fillRect(512, 256, 512, 256); x.strokeStyle = '#27407e'; x.lineWidth = 9; x.strokeRect(524, 268, 488, 232); x.fillStyle = '#27407e'; x.font = '800 58px "Dela Gothic One", sans-serif'; x.fillText('一本道', 768, 322); x.font = '800 112px "Dela Gothic One", "Arial Black", sans-serif'; x.fillText('20-27', 768, 424, 430); x.fillStyle = '#8d93a6'; for (const a of [566, 970]) { x.beginPath(); x.arc(a, 312, 12, 0, 7); x.fill(); }
});

const N = 19, M = 5, SEG = .046; // one scarf tail: points along it, points across it, spacing in metres
export class Rider {
  static async load(base = 'assets/rider/') { const g = await unpack(base + 'rider.bin'); return new Rider(g); }
  constructor(g) {
    this.g = g; this.group = new THREE.Group(); this.shade = new THREE.Group(); this.q = { uPose: u(new THREE.Vector4()), uLook: u(new V3()), uSpin: u(0), uAir: u(0), uBrake: u(0), uInk: u(1), tPic: u(badge()), tCloth: u(cloth()) };
    const o = { side: THREE.DoubleSide }, m = shader(HERO_V, HERO_F, this.q, o), p = shader(HERO_V, HERO_F, this.q, { ...o, defines: { PIC: 1 } }), d = new THREE.ShaderMaterial({ vertexShader: HERO_V, fragmentShader: DEPTH_F, uniforms: { ...U, ...this.q }, side: THREE.DoubleSide, colorWrite: false }); this.mats = { m, p, d };
    const add = (geo, ma, to) => { const x = new THREE.Mesh(geo, ma); x.frustumCulled = false; to.add(x); return x; }; add(g.solid, m, this.group); add(g.pic, p, this.group); add(g.solid, d, this.shade); this.group.matrixAutoUpdate = this.shade.matrixAutoUpdate = false;
    // scarf tails live in world space, so the wind and the bends really pull on them
    const V = 2 * N * M, t = new THREE.BufferGeometry(), I = []; this.tp = new Float32Array(V * 3); this.tn = new Float32Array(V * 3); const uv = new Float32Array(V * 2), a = new Float32Array(V * 4), b = new Float32Array(V * 4), w = new Float32Array(V * 4); for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const v = (k * N + i) * M + j; uv[v * 2] = 2 + i * .31; uv[v * 2 + 1] = j / (M - 1) * 1.02 + k * .4; a.set([1, 1, 1, i >= N - 1 ? 1 : 0], v * 4); b.set([.80 + .2 * Math.min(1, i / 5), 0, 0, 0], v * 4); if (i && j) I.push(v, v - 1, v - M, v - 1, v - M - 1, v - M); }
    const dy = (x, n) => new THREE.BufferAttribute(x, n).setUsage(THREE.DynamicDrawUsage); t.setAttribute('position', this.ap = dy(this.tp, 3)); t.setAttribute('normal', this.an = dy(this.tn, 3)); t.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); t.setAttribute('aA', new THREE.BufferAttribute(a, 4)); t.setAttribute('aB', new THREE.BufferAttribute(b, 4)); t.setAttribute('aW', new THREE.BufferAttribute(w, 4)); t.setIndex(I); this.tail = new THREE.Mesh(t, p); this.tailS = new THREE.Mesh(t, d); this.tail.frustumCulled = this.tailS.frustumCulled = false;
    this.c = [0, 1].map(() => Array.from({ length: N }, () => ({ p: new V3(), o: new V3() }))); this.first = true;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shader('varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', BLOB_F, {}, { ...KEEP, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); this.blob.matrixAutoUpdate = false; this.blob.frustumCulled = false; this.blob.renderOrder = 3;
    const h = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); h.index = pl.index; h.setAttribute('position', pl.attributes.position); h.setAttribute('iP', this.hp = new THREE.InstancedBufferAttribute(new Float32Array(8), 4).setUsage(THREE.DynamicDrawUsage)); h.setAttribute('iC', this.hc = new THREE.InstancedBufferAttribute(new Float32Array([1, .90, .70, .9, 1, .16, .12, .8]), 4).setUsage(THREE.DynamicDrawUsage)); h.instanceCount = 2; this.halo = new THREE.Mesh(h, shader(HALO_V, HALO_F, { uOut: u(new THREE.Vector4()) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false })); this.halo.frustumCulled = false;
    this.p = new V3(); this.v = new V3(); this.B = new THREE.Matrix4(); this.R = new THREE.Matrix4(); this.a = new V3(); this.b2 = new V3(); this.lamp = new V3(); this.aim = new V3();
  }
  add(scene, casters) { scene.add(this.group, this.tail, this.blob, this.halo); casters.add(this.shade, this.tailS); }
  set visible(v) { for (const x of [this.group, this.tail, this.blob, this.halo, this.shade, this.tailS]) x.visible = v; }
  /** A point on the body, after the pose, in world space. */
  on(x, y, z, out, torso = 1) { const q = this.q.uPose.value, c = Math.cos(q.z), s = Math.sin(q.z), d = Math.cos(q.y), e = Math.sin(q.y); let Y = y - .88, Z = z + .26; if (torso) { const y1 = c * Y - s * Z, z1 = s * Y + c * Z, x1 = d * x - e * y1; Y = e * x + d * y1; x = x1; Z = z1; } return out.set(x, Y + .88, Z - .26).applyMatrix4(this.group.matrix); }
  /** pos: world point on the ground, head: direction, slope: rise per metre, lean/steer in radians (right is positive), speed m/s, dist metres rolled. */
  set(o, dt, now) {
    const { x, y, z, head, slope = 0, lean = 0, steer = 0, speed = 0, dist = 0, look = 0, nod = 0, brake = 0, acc = 0 } = o, q = this.q, f = this.a.set(Math.sin(head), slope, -Math.cos(head)).normalize(), l = this.b2.set(-Math.cos(head), 0, -Math.sin(head)), up = new V3().crossVectors(f, l);
    this.B.makeBasis(l, up, f); this.R.makeRotationZ(lean); this.B.multiply(this.R); this.B.setPosition(x, y, z); this.group.matrix.copy(this.B); this.shade.matrix.copy(this.B); const k = clamp(speed / 14, 0, 1.3), br = Math.sin(now * 1.7) * (1 - .6 * Math.min(1, k)); U.uT.value = now;
    q.uPose.value.set(-steer, lean * .16, .035 + k * .07 + clamp(-acc, -.06, .10) * .6 + Math.sin(now * 13) * .002 * k, br); q.uLook.value.set(-look, nod - k * .05 + br * .008, -lean * .55); q.uSpin.value = dist / .225 % 6.28318; q.uAir.value = k; q.uBrake.value = brake;
    this.blob.matrix.makeBasis(l.clone().multiplyScalar(.95), up, f.clone().multiplyScalar(2.15)).setPosition(x + up.x * .012, y + .014, z + up.z * .012);
    const H = this.on(0, .995, .52, this.lamp, 0); this.hp.setXYZW(0, H.x, H.y, H.z, .62); const T = this.on(0, .618, -1.0, new V3(), 0); this.hp.setXYZW(1, T.x, T.y, T.z, .30 + .22 * brake); this.hc.setW(1, .55 + .6 * brake); this.hp.needsUpdate = this.hc.needsUpdate = true; this.aim.copy(f).addScaledVector(up, -.055).normalize();
    this.v.set(x, y, z).sub(this.p); const jump = this.v.length() > 6 || this.first; this.p.set(x, y, z); this.cloth(f, l, up, speed, dt, now, jump); this.first = false;
  }
  cloth(f, l, up, speed, dt, now, jump) {
    const w = new V3(), g = new V3(), K = this.c, wind = f.clone().multiplyScalar(-speed * .92 - 1.1).addScaledVector(l, -.5 + Math.sin(now * .7) * .5), steps = jump ? 90 : Math.max(1, Math.min(4, Math.round(dt / .0084))), h = jump ? .011 : Math.min(dt, .04) / steps, k = clamp(speed / 10, 0, 1.2), X = new V3(), d = new V3();
    for (let c = 0; c < 2; c++) { const P = K[c], A = this.on(c ? .012 : .058, c ? 1.425 : 1.402, c ? -.352 : -.338, new V3()), n = c ? N - 3 : N; this.len = SEG; if (jump) P.forEach((q, i) => { q.p.copy(A).addScaledVector(f, -i * SEG * .8).addScaledVector(up, -i * SEG * .5); q.o.copy(q.p); });
      for (let s = 0; s < steps; s++) { const T = now - (steps - s) * h; for (let i = 1; i < N; i++) { const q = P[i], r = i / N, v = X.subVectors(q.p, q.o); q.o.copy(q.p); const wa = (3.2 + 10 * k) * (.35 + r), p1 = T * (7 + 7 * k) - i * .62 + c * 2.1; d.copy(wind).multiplyScalar(h).sub(v).multiplyScalar(1 - Math.exp(-h * (2.4 + 2.6 * k))); v.add(d); v.y -= 9.8 * h * h * .85; v.addScaledVector(up, Math.sin(p1) * wa * h * h * 1.5).addScaledVector(l, Math.cos(p1 * .77 + 1.3) * wa * h * h * 1.1); q.p.add(v.multiplyScalar(.995)); }
        for (let it = 0; it < 5; it++) { P[0].p.copy(A); for (let i = 1; i < N; i++) { const a = P[i - 1].p, b = P[i].p, L = i < n ? SEG : SEG * .72; d.subVectors(b, a); const e = d.length() || 1e-6, m = (e - L) / e; if (i === 1) b.addScaledVector(d, -m); else { a.addScaledVector(d, m * .5); b.addScaledVector(d, -m * .5); } } }
        for (let i = 1; i < N; i++) { d.subVectors(P[i].p, this.p); const back = d.dot(f), hgt = d.dot(up), lim = -.46 + Math.max(0, (1.34 - hgt)) * -.03; if (hgt > .74 && hgt < 1.5 && back > lim) P[i].p.addScaledVector(f, lim - back); if (hgt < .12) P[i].p.addScaledVector(up, .12 - hgt); } }
      for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)].p, b = P[Math.min(N - 1, i + 1)].p, t = X.subVectors(b, a).normalize(), r = i / (N - 1), tw = (c ? 1.0 : .35) + (Math.sin(now * (3 + 3 * k) - i * .38 + c * 1.7) * .85 + .25) * Math.min(1, r * 2.2); w.copy(l).addScaledVector(t, -l.dot(t)).normalize(); g.crossVectors(t, w).normalize(); const cs = Math.cos(tw), sn = Math.sin(tw), ax = w.x * cs + g.x * sn, ay = w.y * cs + g.y * sn, az = w.z * cs + g.z * sn, bx = g.x * cs - w.x * sn, by = g.y * cs - w.y * sn, bz = g.z * cs - w.z * sn, W = (.046 + .040 * Math.min(1, r * 3.2)) * (c ? .92 : 1);
        for (let j = 0; j < M; j++) { const e = j / (M - 1) * 2 - 1, v = ((c * N + i) * M + j) * 3, cv = Math.cos(e * 2.6 + now * 2 - i * .5) * .011 * (.5 + r) + (1 - r) ** 3 * .022 * (1 - e * e), sl = -Math.sin(e * 2.6 + now * 2 - i * .5) * 2.6 * .011 * (.5 + r) / W - (1 - r) ** 3 * .044 * e / W; this.tp[v] = P[i].p.x + ax * e * W + bx * cv; this.tp[v + 1] = P[i].p.y + ay * e * W + by * cv; this.tp[v + 2] = P[i].p.z + az * e * W + bz * cv; const nx = bx - ax * sl, ny = by - ay * sl, nz = bz - az * sl, m = Math.hypot(nx, ny, nz); this.tn[v] = nx / m; this.tn[v + 1] = ny / m; this.tn[v + 2] = nz / m; } } }
    this.ap.needsUpdate = this.an.needsUpdate = true;
  }
}
