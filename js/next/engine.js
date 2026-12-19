// The drawing style. Colours are mixed the way a painter mixes them (in display space): surface x light, violet in the shade,
// brush grain on the edge between the two, lantern light stained on top, thin ink last. Ideas for the ink pass and the
// cool-shade light split come from Kenton-GMI/sakura-crossing (MIT), see CREDITS.md.
import * as THREE from 'three';
import { day } from './route.js';
THREE.ColorManagement.enabled = false;
const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, u = v => ({ value: v }), c3 = () => u(new V3());

export const LAMP = { x0: -150, x1: 170, z0: -1180, z1: 60, res: 2 }; // the lantern-light map covers the whole world, two texels per metre
/** Uniforms shared by every material. */
export const U = {
  uT: u(0), uKey: c3(), uL: c3(), uSU: c3(), uSD: c3(), uK: u(1), uNight: u(0), uFog: u(400), uSun: c3(), uMoon: c3(), uMoonA: u(0), uStar: u(0), uGl: u(0), uMx: u(0),
  uZen: c3(), uMid: c3(), uHor: c3(), uGlow: c3(), uCL: c3(), uCM: c3(), uCS: c3(), uCR: c3(), uRF: c3(), uRN: c3(),
  tS: u(null), tN: u(null), tCloud: u(null), tRidge: u(null), tLamp: u(null), tLampD: u(null), tSh: u(null), tSign: u(null), uShM: u(new THREE.Matrix4()), uShOn: u(0), uCl: u(0),
  uLampBox: u(new V4(LAMP.x0, LAMP.z0, 1 / (LAMP.x1 - LAMP.x0), 1 / (LAMP.z1 - LAMP.z0))), uOut: u(new V4(0, 0, 0, 0)), uWind: u(1), uR: c3(), uUp: c3(), tRef: u(null), uRefM: u(new THREE.Matrix4()), uWet: u(0), uMir: u(0), tCity: u(null), uCity: u(0), uRH: u(11.75), uCH: u(11.25), // uRH, uCH: how many degrees high the painted mountains and skyline stand
  uHP: c3(), uHD: c3(), uHC: c3(), // uMir = how much the sea mirrors the city; uH* = the headlight: place, direction, colour
};

const SKY = /* glsl */`
uniform vec3 uZen,uMid,uHor,uGlow,uCL,uCM,uCS,uCR,uRF,uRN,uSun,uMoon; uniform float uGl,uMx,uMoonA; uniform sampler2D tCloud,tRidge,tCity; uniform float uCity,uRH,uCH;
vec3 skyBase(vec3 d){ float e=d.y,a=smoothstep(-.03,.20,e),b=smoothstep(.12,.66,e); vec3 c=mix(mix(uHor,uMid,a),uZen,b);
  float s=max(dot(d,uSun),0.); c=mix(c,uGlow,clamp((pow(s,5.)*.45*(1.-smoothstep(0.,.5,e))+pow(s,28.)*.55)*uGl,0.,1.)); return c; }
vec3 skyAll(vec3 d){ vec3 c=skyBase(d); float el=degrees(asin(clamp(d.y,-1.,1.))),x=(degrees(atan(d.x,-d.z))+90.)/180.,ux=1.-abs(mod(x,2.)-1.),v=(el+2.)/47.;
  vec4 t=texture2D(tCloud,vec2(ux,min(v,.998))); t.a*=smoothstep(1.,.86,v)*step(-1.9,el);
  float k=mix(t.r,t.g,uMx),s=max(dot(d,uSun),0.); vec3 cc=k<.5?mix(uCS,uCM,k*2.):mix(uCM,uCL,k*2.-1.); cc=mix(cc,uCR,t.b*(.30+.70*pow(s,3.)*uGl)); c=mix(c,cc,t.a*(.97-.25*smoothstep(10.,-1.,el)));
  float rv=(el+.55)/uRH; if(rv>0.&&rv<.985){ vec4 f=texture2D(tRidge,vec2(ux,.5+.5*clamp(rv,.004,.99))),n=texture2D(tRidge,vec2(ux,.5*clamp(rv,.004,.99)));
    vec3 fc=uRF*(.62+.85*f.r); fc=mix(fc,mix(uRF,uCL,.8),smoothstep(.66,.95,f.r)); c=mix(c,mix(fc,c,.25),f.a); vec3 nc=uRN*(.62+.85*n.r); c=mix(c,mix(nc,uHor,.30*smoothstep(4.,-.5,el)),n.a); }
  float cv=(el+.6)/uCH; if(uCity>.01&&cv>0.&&cv<1.){ vec4 w=texture2D(tCity,vec2(ux,cv)); vec3 sl=mix(uRN*1.05,uHor*.92,w.r),li=w.b<.5?mix(vec3(1.,.74,.40),vec3(.50,.96,.94),w.b*2.):mix(vec3(.50,.96,.94),vec3(1.,.40,.62),w.b*2.-1.); c=mix(c,mix(sl,c,.10),w.a*uCity)+li*w.g*uCity*1.05; }
  return c; }`;

const NOISE = /* glsl */`float h11(float p){p=fract(p*.1031);p*=p+33.33;return fract(p*(p+p));} float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}`;

const LIGHT = /* glsl */`
uniform vec3 uKey,uL,uSU,uSD; uniform float uK,uNight,uFog,uT,uShOn; uniform sampler2D tN,tLamp,tLampD; uniform vec4 uLampBox,uOut; uniform mat4 uShM;
uniform highp sampler2DShadow tSh; uniform float uCl;
float ch(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float cn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+1.),f.x),f.y); }
/* shade of the clouds that drift over the valley by day */
float drift(vec2 x){ if(uCl<.01) return 1.; vec2 q=x*.0185+vec2(uT*.045,uT*.016); return 1.-uCl*.64*smoothstep(.555,.63,cn(q)*.66+cn(q*2.6+7.)*.25+cn(q*6.1)*.09); }
float shade(vec3 p,vec3 n){ if(uShOn<.5) return 1.; vec4 q=uShM*vec4(p+n*.06,1.); vec3 c=q.xyz*.5+.5; if(c.x<.002||c.x>.998||c.y<.002||c.y>.998||c.z>1.) return 1.; float e=1.6/2048.,s=0.;
  s+=texture(tSh,vec3(c.xy+vec2(-e,-e*.4),c.z-.0007)); s+=texture(tSh,vec3(c.xy+vec2(e*.4,-e),c.z-.0007)); s+=texture(tSh,vec3(c.xy+vec2(e,e*.4),c.z-.0007)); s+=texture(tSh,vec3(c.xy+vec2(-e*.4,e),c.z-.0007));
  vec2 ed=smoothstep(vec2(.5),vec2(.44),abs(c.xy-.5)); return mix(1.,s*.25,ed.x*ed.y); }
float shadow(vec3 p,vec3 n){ return shade(p,n)*drift(p.xz); }
float power(vec2 xz){ return 1.-uOut.w*smoothstep(uOut.z,uOut.z-5.,distance(xz,uOut.xy)); }
vec3 lampAt(vec3 p,vec3 n,float br){ vec2 q=(p.xz-uLampBox.xy)*uLampBox.zw; vec4 l=texture2D(tLamp,q); float lum=dot(l.rgb,vec3(.3333)); if(lum<.002) return vec3(0.);
  float h=l.a; vec2 g=texture2D(tLampD,q).rg; float dy=h-p.y; vec3 d=normalize(vec3(g.x,clamp(dy*.42,-1.1,1.1),g.y)+n*.12); float w=smoothstep(-.42,.62,dot(n,d)+(br-.5)*.28); float at=1./(1.+dy*dy*.055);
  float m=max(l.r,max(l.g,l.b)); vec3 hue=l.rgb/m; hue*=sqrt(hue); return mix(hue,vec3(1.),.06)*(1.-exp(-m*1.05))*1.10*w*at*power(p.xz); }
uniform vec3 uHP,uHD,uHC; vec3 beam(vec3 p,vec3 n,float br){ vec3 v=p-uHP; float d=length(v); v/=d; float c=dot(v,uHD); if(c<.80||uHC.r+uHC.g<.01) return vec3(0.); float a=smoothstep(.885,.985,c+(br-.5)*.012)*.82+smoothstep(.80,.93,c)*.18; float at=smoothstep(74.,14.,d)/(1.+d*.035); return uHC*a*at*(.30+.95*smoothstep(-.05,.75,dot(n,-v)+(br-.5)*.25)); }
vec2 plane(vec3 p,vec3 n){ vec3 a=abs(n); return a.y>.6?p.xz:(a.x>a.z?p.zy:p.xy); }
vec3 air(vec3 c,vec3 p,float keep){ vec3 v=p-cameraPosition; float d=length(v); v/=d; float f=1.-exp(-pow(d/uFog,1.45)); vec3 h=skyBase(normalize(vec3(v.x,max(v.y,0.)*.6+.015,v.z))); return mix(c,h,f*(1.-keep)); }`;

const tex = (path, o = {}) => new Promise((ok, no) => new THREE.TextureLoader().load(path, t => { t.colorSpace = THREE.NoColorSpace; Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4, ...o }); ok(t); }, undefined, () => no(new Error('Could not load ' + path))));

/** Splits painted sheets (six tiles across) into one texture array. list: [path, number of tiles] */
async function sheet(list, px) {
  const ims = await Promise.all(list.map(([path]) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Could not load ' + path)); im.src = path; }))), n = list.reduce((a, l) => a + l[1], 0), c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(px * px * 4 * n); let o = 0;
  ims.forEach((im, j) => { const s = im.width / 6; for (let i = 0; i < list[j][1]; i++, o++) { x.setTransform(1, 0, 0, -1, 0, px); x.clearRect(0, 0, px, px); x.drawImage(im, (i % 6) * s, (i / 6 | 0) * s, s, s, 0, 0, px, px); d.set(x.getImageData(0, 0, px, px).data, o * px * px * 4); } im.src = ''; }); c.width = 0;
  const t = new THREE.DataArrayTexture(d, px, px, n); Object.assign(t, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); return t;
}

// ---------- materials ----------
const KEEP = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; // alpha in the picture stores "how much ink", so see-through things must not write it
const shader = (vs, fs, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;\n' + fs, uniforms: { ...U, ...uniforms }, ...o });

const PAINT_V = /* glsl */`attribute vec4 aC; attribute vec2 aL; varying vec3 vP,vN; varying vec2 vU; varying vec4 vC; flat out float vL; uniform float uT,uWind;
void main(){ mat4 M=modelMatrix;
#ifdef USE_INSTANCING
  M=M*instanceMatrix;
#endif
  vec4 w=M*vec4(position,1.); w.xz+=aL.y*uWind*vec2(sin(uT*1.6+w.x*.55+w.z*.35),cos(uT*1.25+w.x*.4-w.z*.5)); vP=w.xyz; vN=mat3(M)*normal; vU=uv; vC=aC; vL=aL.x; gl_Position=projectionMatrix*viewMatrix*w; }`;
const PAINT_F = /* glsl */`varying vec3 vP,vN; varying vec2 vU; varying vec4 vC; flat in float vL; uniform sampler2DArray tS; uniform sampler2D tSign,tRef; uniform float uInk,uWet; uniform mat4 uRefM;
${SKY}${LIGHT}
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
#ifdef SIGN
  vec4 s=texture2D(tSign,vU); if(s.a<.5) discard; float glow=vC.a; vec3 alb=s.rgb;
#else
  vec4 s=texture(tS,vec3(vU,vL)); float glow=(1.-s.a)*2.*vC.a; vec3 alb=s.rgb;
#endif
  vec2 q=plane(vP,n); vec3 br=texture2D(tN,q*.16).rgb; float b2=texture2D(tN,q*.043).g; alb*=vC.rgb;
  float nl=dot(n,uKey),sh=uK>.01?shadow(vP,n):0.; float lit=smoothstep(.02,.17,min(nl*1.15,(sh-.5)*1.2)+(br.r-.5)*.26)*uK;
  vec3 S=mix(uSD,uSU,n.y*.5+.5);
#ifdef SIGN
  S=mix(S,vec3(.90,.89,.92),.72*(1.-uNight));
#endif
  vec3 c=alb*mix(S,uL,lit)*(.93+.14*b2);
  vec3 lm=(lampAt(vP,n,br.r)+beam(vP,n,br.r))*uNight; c+=(alb*.92+.035)*lm;
#ifdef WET
  if(uWet>.01){ vec4 rp=uRefM*vec4(vP,1.); vec2 ru=rp.xy/rp.w; vec3 vd=normalize(cameraPosition-vP); float fr=pow(1.-max(dot(vd,n),0.),3.); float pud=smoothstep(.40,.66,texture2D(tN,vP.xz*.021).g*.65+texture2D(tN,vP.xz*.083+.4).g*.35); vec2 jit=(br.rb-.5)*vec2(.012,.02)*(1.-.75*pud);
    vec3 rf=vec3(0.); float ws=0.; for(int i=0;i<7;i++){ float k=float(i)/6.; float o=(k-.35)*.085*(1.-.55*pud); float wg=1.-.6*abs(k-.35); vec3 q2=texture2D(tRef,ru+jit+vec2((br.r-.5)*.004,o)).rgb; rf+=q2*wg; ws+=wg; } rf/=ws; float joint=smoothstep(.16,.36,dot(s.rgb,vec3(.333)));
    float amt=uWet*mix(.10,.95,fr)*mix(.42,1.,pud)*mix(.45,1.,joint); c*=1.-.30*uWet*pud; c=mix(c,rf*(.55+.45*s.rgb*1.5),clamp(amt,0.,.92)); }
#endif
  float on=uNight*power(vP.xz); vec3 em=alb*mix(vec3(1.),vec3(1.10,1.02,.90),glow)*(.97+.16*glow);
#ifdef NEON
  em=alb*(1.+.70*glow*smoothstep(.55,1.,max(alb.r,max(alb.g,alb.b))));
#endif
  c=mix(c,em,clamp(glow,0.,1.)*on);
  c=air(c,vP,.45*clamp(glow,0.,1.)*on);
  gl_FragColor=vec4(c,uInk*(1.-.5*clamp(glow*on,0.,1.))); }`;

const CARD_V = /* glsl */`attribute vec4 iP,iN,iC; attribute vec2 iM; varying vec3 vP,vN,vC; varying vec2 vU; varying float vH; uniform vec3 uR,uUp; uniform float uT,uWind; uniform vec2 uGrid;
void main(){ vec2 q=position.xy; vec3 P=iP.xyz; float s=iP.w;
  if(iM.x<.5){ float c=cos(iN.w+sin(uT*1.1+P.x+P.z)*.05),n=sin(iN.w+sin(uT*1.1+P.x+P.z)*.05); vec2 r=vec2(c*q.x-n*q.y,n*q.x+c*q.y); P+=(uR*r.x+uUp*r.y)*s; P.xz+=vec2(sin(uT*1.4+P.x*.5+P.y*.6),cos(uT*1.1+P.z*.5))*.035*uWind; vH=.5; }
  else { vec3 a=normalize(vec3(uR.x,0.,uR.z)); float y=q.y+.5; P+=a*q.x*s*cos(iN.w*0.)*iM.y+vec3(0.,y*s,0.); float w=sin(uT*1.7+iP.x*.35+iP.z*.28)+.5*sin(uT*3.1+iP.x*1.3); P.xz+=vec2(w,w*.6)*.07*s*y*y*uWind; vH=y; }
  vP=P; vN=iN.xyz; vC=iC.rgb; float t=iC.a; vec2 g=vec2(mod(t,uGrid.x),uGrid.y-1.-floor(t/uGrid.x)); float fx=iM.x>.5&&fract(iP.x*7.)>.5?-1.:1.; vU=(g+vec2(q.x*fx+.5,q.y+.5)*.996+.002)/uGrid; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const CUT = /* glsl */`float a=s.a; a=(a-.42)/max(fwidth(a),1e-3)+.5; if(a<.5) discard;`;
const CARD_F = /* glsl */`varying vec3 vP,vN,vC; varying vec2 vU; varying float vH; uniform sampler2D tL;
${SKY}${LIGHT}
void main(){ vec4 s=texture2D(tL,vU); ${CUT} vec3 n=normalize(vN);
  float sh=uK>.01?shadow(vP,n):0.,nl=dot(n,uKey);
#ifdef FLOWER
  vec3 alb=s.rgb; float lit=smoothstep(-.35,.15,min(nl+.3,(sh-.5)*1.4))*uK; vec3 S=mix(uSD,uSU,.75);
  vec3 c=alb*mix(S,uL,lit);
#else
  float tone=s.r; vec3 hi=vC*(1.+vec3(.22,.06,-.18)*(s.g-.5)*1.4),lo=vC*vec3(.40,.56,.62); hi=mix(hi,mix(vec3(.80,.50,.62),vec3(1.06,.90,.94),tone),s.b); lo=mix(lo,vec3(.62,.44,.62),s.b);
  float lit=smoothstep(.02,.30,min(nl*.9+.18,(sh-.5)*1.3)+(tone-.5)*.62)*uK; vec3 alb=mix(lo,hi,smoothstep(.18,.86,tone*.75+.30*(n.y*.5+.5))); vec3 S=mix(uSD,uSU,n.y*.5+.5);
  vec3 c=alb*mix(S,uL,lit); float bk=pow(max(dot(normalize(vP-cameraPosition),uSun),0.),6.)*uGl*uK; c+=hi*uGlow*bk*.45*tone*(.4+.6*sh);
#endif
  c*=mix(.62,1.,smoothstep(0.,.45,vH)); c+=alb*(lampAt(vP,n,s.r)+beam(vP,n,s.r)*.9)*uNight*.95; c=air(c,vP,0.); gl_FragColor=vec4(c,0.); }`;

const DEPTH_F = `void main(){ gl_FragColor=vec4(1.); }`;
const CARD_D = /* glsl */`varying vec2 vU; uniform sampler2D tL; varying vec3 vP,vN,vC; varying float vH; void main(){ if(texture2D(tL,vU).a<.45) discard; gl_FragColor=vec4(1.); }`;

const DOME_V = `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }`;
const DOME_F = /* glsl */`varying vec3 vD; uniform float uStar,uT; uniform sampler2D tN;${NOISE}${SKY}
float stars(vec3 d,float n,float th,float r0){ vec3 p=d*n,i=floor(p),f=fract(p)-.5; float h=h31(i); if(h<th) return 0.; vec3 o=vec3(h31(i+7.),h31(i+13.),h31(i+29.))-.5; float tw=.72+.28*sin(uT*(1.5+h*3.)+h*90.); return smoothstep(r0,r0*.25,length(f-o*.5))*tw*(h-th)/(1.-th); }
void main(){ vec3 d=normalize(vD); vec3 c=skyAll(d);
  if(uStar>.01&&d.y>-.02){ float x=(degrees(atan(d.x,-d.z))+90.)/180.,ux=1.-abs(mod(x,2.)-1.),el=degrees(asin(d.y)); float cov=texture2D(tCloud,vec2(ux,min((el+2.)/47.,.998))).a*smoothstep(1.,.86,(el+2.)/47.); float clr=(1.-cov)*smoothstep(.02,.22,d.y);
    vec3 ax=normalize(vec3(.62,.50,-.60)); float bd=abs(dot(d,ax)); float way=smoothstep(.34,0.,bd); vec2 w=vec2(atan(dot(d,normalize(cross(ax,vec3(0,1,0)))),dot(d,normalize(cross(ax,cross(ax,vec3(0,1,0))))))*.6,dot(d,ax)*1.6); float f=texture2D(tN,w*vec2(.9,1.)).g,f2=texture2D(tN,w*2.7+.3).g; way*=smoothstep(.22,.85,f*.65+f2*.5);
    c+=uStar*clr*way*mix(vec3(.16,.20,.42),vec3(.50,.40,.56),f2)*.62;
    float s=stars(d,96.,.955-.03*way,.22)+stars(d,52.,.975,.17)*1.3+stars(d,26.,.985,.11)*1.6; c+=uStar*clr*s*mix(vec3(.80,.88,1.),vec3(1.,.90,.74),h31(floor(d*52.))); }
  float m=dot(d,uMoon); if(uMoonA>.01&&m>.9){ float an=degrees(acos(min(m,1.))); vec3 mr=normalize(cross(uMoon,vec3(0,1,0))),mu=cross(mr,uMoon); vec2 p=vec2(dot(d,mr),dot(d,mu))*57.3/2.1; float disc=smoothstep(1.,.965,length(p)); float mar=texture2D(tN,p*.16+.37).g; vec3 mc=mix(vec3(1.,.975,.90),vec3(.80,.82,.92),smoothstep(.45,.66,mar)*.75)*(1.-.12*smoothstep(.5,1.,length(p-vec2(-.2,.2))));
    c=mix(c,mc*1.25,disc*uMoonA); c+=uMoonA*(1.-disc)*vec3(.40,.50,.78)*(exp(-an*.42)*.62+exp(-an*.10)*.14); }
  float s=dot(d,uSun); if(uSun.y>-.06){ float an=degrees(acos(clamp(s,-1.,1.))),up=smoothstep(-.05,.0,uSun.y); c=mix(c,vec3(1.25,1.20,1.02),smoothstep(1.5,1.35,an)*smoothstep(-.035,.005,d.y)*up); c+=uGlow*exp(-an*.30)*.34*up; }
  c+=(h31(vec3(gl_FragCoord.xy,1.))-.5)/160.; gl_FragColor=vec4(c,0.); }`;

const HALO_V = /* glsl */`attribute vec4 iP; attribute vec4 iC; varying vec2 vQ; varying vec3 vC; uniform vec3 uR,uUp; uniform float uNight; uniform vec4 uOut; uniform float uFog,uT;
void main(){ vQ=position.xy*2.; float on=1.-uOut.w*smoothstep(uOut.z,uOut.z-5.,distance(iP.xz,uOut.xy)); vec3 v=iP.xyz-cameraPosition; float d=length(v); vC=iC.rgb*iC.a*uNight*on*exp(-pow(d/uFog*.8,1.4))*smoothstep(.6,3.,d)*(.95+.05*sin(uT*7.+iP.x*9.)); vec3 P=iP.xyz-v/d*min(.35,d*.2)+(uR*position.x+uUp*position.y)*iP.w*2.; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); if(uNight*on<.02) gl_Position=vec4(2.,2.,2.,1.); }`;
const HALO_F = `varying vec2 vQ; varying vec3 vC; void main(){ float r=dot(vQ,vQ); if(r>1.) discard; float a=(1.-r); a*=a; gl_FragColor=vec4(vC*a*a,0.); }`;

const WATER_F = /* glsl */`varying vec3 vP; varying vec2 vU; uniform vec3 uDeep,uShal; uniform float uRip,uRef,uStill,uMir; uniform sampler2D tRef; uniform mat4 uRefM;${SKY}${LIGHT}
void main(){ vec3 v=vP-cameraPosition; float d=length(v); v/=d; vec2 p=vP.xz; float t=uT*.35;
  vec3 a=texture2D(tN,p*uRip+vec2(t*.05,t*.03)).rgb,b=texture2D(tN,p*uRip*.37-vec2(t*.02,t*.04)).rgb; float sw=(a.g+b.g-1.)*uStill; vec3 n=normalize(vec3(sw*.9,1.,(b.g-a.r*.5-.25)*uStill)); float fl=1./(1.+d*.012); n=normalize(mix(vec3(0.,1.,0.),n,fl));
  vec3 r=reflect(v,n); r.y=abs(r.y)+.004; vec3 sk=skyAll(normalize(r)); if(uMir>.01){ vec4 rp=uRefM*vec4(vP,1.); vec2 ru=rp.xy/rp.w; vec3 rf=vec3(0.); float ws=0.; for(int i=0;i<7;i++){ float k=float(i)/6.,wg=1.-.55*abs(k-.3); vec2 q=ru+vec2((a.r-.5)*.030*(.5+k)+(b.b-.5)*.012,(k-.3)*.11+(b.g-.5)*.025); rf+=texture2D(tRef,clamp(q,.002,.998)).rgb*wg; ws+=wg; } sk=mix(sk,max(sk*.55,rf/ws*1.1),uMir*smoothstep(1.02,.94,max(abs(ru.x*2.-1.),abs(ru.y*2.-1.)))); }
  float f=mix(.16,1.,pow(1.-max(dot(-v,n),0.),3.2))*uRef; float sh=uK>.01?shadow(vP,vec3(0.,1.,0.)):0.;
  vec3 body=mix(uDeep,uShal,smoothstep(.35,.75,b.g))*mix(uSU,uL,uK*(.45+.55*sh)); vec3 c=mix(body,sk*mix(vec3(.90,.93,.98),vec3(1.),f),f);
  float gl=smoothstep(.985,.999,dot(normalize(r+vec3(0.,(a.r-.5)*.10,0.)),uSun)); c+=uGlow*gl*uGl*.8*(.3+.7*sh); float crest=smoothstep(.80,.88,a.r*.55+b.g*.5); c=mix(c,mix(uHor,vec3(1.),.4),crest*.22*uStill*fl);
  c+=lampAt(vP+vec3(0.,.4,0.),vec3(0.,1.,0.),a.r)*uNight*.5; c=air(c,vP,.15); gl_FragColor=vec4(c,0.); }`;
const FLAT_V = `varying vec3 vP; varying vec2 vU; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;

export { SKY, LIGHT, shader, KEEP, DEPTH_F, HALO_V, HALO_F };
export const mat = {};
function materials(leaves, flowers) {
  mat.paint = shader(PAINT_V, PAINT_F, { uInk: u(.62) }, { side: THREE.DoubleSide }); mat.sign = shader(PAINT_V, PAINT_F, { uInk: u(.35) }, { side: THREE.DoubleSide, defines: { SIGN: 1 } }); mat.hero = shader(PAINT_V, PAINT_F, { uInk: u(1) }, { side: THREE.DoubleSide }); mat.wet = shader(PAINT_V, PAINT_F, { uInk: u(.45) }, { side: THREE.DoubleSide, defines: { WET: 1 } });
  const g = { uGrid: u(new V2(4, 2)), tL: u(leaves) }, f = { uGrid: u(new V2(4, 2)), tL: u(flowers) }; mat.leaf = shader(CARD_V, CARD_F, g, { side: THREE.DoubleSide }); mat.flower = shader(CARD_V, CARD_F, f, { side: THREE.DoubleSide, defines: { FLOWER: 1 } });
  const lr = { uR: c3(), uUp: c3(), uWind: U.uWind, uT: U.uT }; mat.lightR = lr; mat.paintD = new THREE.ShaderMaterial({ vertexShader: PAINT_V, fragmentShader: 'flat in float vL; varying vec3 vP;' + DEPTH_F, uniforms: U, side: THREE.DoubleSide, colorWrite: false });
  mat.leafD = new THREE.ShaderMaterial({ vertexShader: CARD_V, fragmentShader: CARD_D, uniforms: { ...U, ...g, uR: lr.uR, uUp: lr.uUp }, side: THREE.DoubleSide, colorWrite: false });
  mat.dome = shader(DOME_V, DOME_F, {}, { side: THREE.BackSide, depthWrite: false }); mat.halo = shader(HALO_V, HALO_F, {}, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false });
  mat.sea = shader(FLAT_V, WATER_F, { uDeep: u(new V3(.10, .36, .62)), uShal: u(new V3(.26, .66, .76)), uRip: u(.035), uRef: u(.82), uStill: u(.55) }); mat.paddy = shader(FLAT_V, WATER_F, { uDeep: u(new V3(.30, .38, .36)), uShal: u(new V3(.46, .52, .42)), uRip: u(.16), uRef: u(.95), uStill: u(.045) }); mat.sea.side = mat.paddy.side = THREE.DoubleSide;
}

/** Material for a second sign sheet whose colours stay pure and burn brighter: neon. */
export const neon = texture => shader(PAINT_V, PAINT_F, { uInk: u(.22), tSign: u(texture) }, { side: THREE.DoubleSide, defines: { SIGN: 1, NEON: 1 } });
/** Material for a live picture (meter, video, screen). Pass `own` to give it its own power switch. */
export const live = (texture, own) => shader(PAINT_V, PAINT_F, { uInk: u(.3), tSign: u(texture), ...(own ? { uOut: u(new V4(0, 0, 0, 0)) } : {}) }, { side: THREE.DoubleSide, defines: { SIGN: 1 } });

// ---------- full-screen passes ----------
const FS_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const BRIGHT = /* glsl */`varying vec2 vUv; uniform sampler2D tC; uniform vec2 uTx; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); vec3 s=texture2D(tC,vUv+o*uTx).rgb; float m=max(s.r,max(s.g,s.b)); c+=s*smoothstep(.78,1.06,m); } gl_FragColor=vec4(c*.25,1.); }`;
const BLUR = /* glsl */`varying vec2 vUv; uniform sampler2D tC; uniform vec2 uTx; void main(){ vec3 c=texture2D(tC,vUv).rgb*.227; c+=(texture2D(tC,vUv+uTx*1.385).rgb+texture2D(tC,vUv-uTx*1.385).rgb)*.316; c+=(texture2D(tC,vUv+uTx*3.231).rgb+texture2D(tC,vUv-uTx*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }`;
const COMP = /* glsl */`varying vec2 vUv; uniform sampler2D tC,tD,tB,tB2,tN; uniform vec2 uTx,uRes; uniform float uNear,uFar,uThick,uNight,uSat,uBoost,uT,uFade; uniform vec3 uInkC;
float ld(vec2 v){ float z=texture2D(tD,v).x*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
void main(){ vec4 s=texture2D(tC,vUv); vec3 c=s.rgb;
  if(s.a>.02){ vec2 t=uTx*uThick; float dc=ld(vUv); if(dc<130.){ float l=ld(vUv-vec2(t.x,0.)),r=ld(vUv+vec2(t.x,0.)),u=ld(vUv+vec2(0.,t.y)),d=ld(vUv-vec2(0.,t.y)); float sx=(l+r-2.*dc)/dc,sy=(u+d-2.*dc)/dc; float cv=max(0.,sx)+max(0.,sy),cc=max(0.,-sx)+max(0.,-sy);
      float e=smoothstep(.0028,.0085,cv); e=max(e,smoothstep(.030,.10,cc)*.40); e*=(1.-smoothstep(34.,120.,dc))*s.a; vec3 ln=mix(uInkC,c*.34,.45); c=mix(c,ln,e); } }
  vec3 b=texture2D(tB,vUv).rgb*.40+texture2D(tB2,vUv).rgb*.85; b=1.-exp(-b*(.42+.40*uNight)); c=c+b*(1.-clamp(c,0.,1.))*.95;
  c=c/(1.+max(c-.92,0.)*.55);
  float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat); c=mix(c*vec3(.955,.965,1.05)+vec3(.010,.006,.022),c*vec3(1.012,1.,.982),smoothstep(.04,.60,l));
  vec2 q=vUv-.5; float vg=dot(q*vec2(1.,1.12),q*vec2(1.,1.12)); c*=1.-vg*mix(.16,.42,uNight); float pg=texture2D(tN,vUv*uRes/512.).b; c*=.986+.028*pg;
  if(uBoost>.01){ vec2 p=q*vec2(uRes.x/uRes.y,1.); float a=atan(p.y,p.x)*26.,i=floor(a),r=length(p); float h=fract(sin(i*91.7+floor(uT*14.)*7.3)*4375.5); float ln=step(.80,h)*smoothstep(.42,.02,abs(fract(a)-.5))*smoothstep(.36+.2*h,.95,r); c=mix(c,vec3(1.),ln*uBoost*.55); }
  c=mix(c,uInkC*.55,uFade); gl_FragColor=vec4(clamp(c,0.,1.),1.); }`;
const FXAA = /* glsl */`varying vec2 vUv; uniform sampler2D tC; uniform vec2 uTx; float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){ vec3 m=texture2D(tC,vUv).rgb; float a=L(texture2D(tC,vUv+vec2(-1.,-1.)*uTx).rgb),b=L(texture2D(tC,vUv+vec2(1.,-1.)*uTx).rgb),c=L(texture2D(tC,vUv+vec2(-1.,1.)*uTx).rgb),d=L(texture2D(tC,vUv+vec2(1.,1.)*uTx).rgb),o=L(m); float lo=min(o,min(min(a,b),min(c,d))),hi=max(o,max(max(a,b),max(c,d)));
  if(hi-lo<max(.030,hi*.085)){ gl_FragColor=vec4(m,1.); return; }
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03125,.0078125),k=1./(min(abs(g.x),abs(g.y))+r); g=clamp(g*k,-8.,8.)*uTx; vec3 A=.5*(texture2D(tC,vUv+g*(1./3.-.5)).rgb+texture2D(tC,vUv+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tC,vUv-g*.5).rgb+texture2D(tC,vUv+g*.5).rgb); float l=L(B); gl_FragColor=vec4((l<lo||l>hi)?A:B,1.); }`;

export class Engine {
  constructor(canvas, opt = {}) {
    this.small = !!opt.small; this.cap = opt.cap || (this.small ? 1.6e6 : 2.6e6); // pixels per frame: a phone still gets more than two for every point
    this.mirror = { on: false, p: new V3(), n: new V3(0, 1, 0) }; this.mc = new THREE.PerspectiveCamera(48, 1, .3, 2600); // layer 0 is seen by everyone, 1 only by the eye, 2 only by the mirror
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.casters = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(48, 1, .3, 2600); this.cam.layers.enable(1); this.mc.layers.enable(2);
    this.qs = new THREE.Scene(); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs.add(this.q);
    const P = (f, un) => new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
    this.mBright = P(BRIGHT, { tC: u(null), uTx: u(new V2()) }); this.mBlur = P(BLUR, { tC: u(null), uTx: u(new V2()) }); this.mFx = P(FXAA, { tC: u(null), uTx: u(new V2()) });
    this.mComp = P(COMP, { tC: u(null), tD: u(null), tB: u(null), tB2: u(null), tN: U.tN, uTx: u(new V2()), uRes: u(new V2()), uNear: u(.3), uFar: u(2600), uThick: u(1), uNight: U.uNight, uSat: u(1.06), uBoost: u(0), uT: U.uT, uFade: u(0), uInkC: u(new V3(.13, .10, .20)) });
    const sz = this.small ? 1024 : 2048, dt = new THREE.DepthTexture(sz, sz, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter; this.sh = new THREE.WebGLRenderTarget(sz, sz, { depthTexture: dt, generateMipmaps: false }); this.shC = new THREE.OrthographicCamera(-46, 46, 46, -46, 1, 320); U.tSh.value = dt; this.shSize = sz;
  }
  async load(base = 'assets/paint/') {
    const C = THREE.ClampToEdgeWrapping, a = this.r.capabilities.getMaxAnisotropy(), far = f => tex(base + f, { wrapS: C, wrapT: C, generateMipmaps: false, minFilter: THREE.LinearFilter });
    const [s, n, c, l, f, jr, jc, nr, ur, uc] = await Promise.all([sheet([[base + 'surfaces.webp', 36], [base + 'surfaces2.webp', 12]], this.small ? 256 : 512), tex(base + 'brush.webp'), tex(base + 'clouds.webp', { wrapS: C, wrapT: C, anisotropy: Math.min(4, a) }), tex(base + 'leaves.webp', { wrapS: C, wrapT: C }), tex(base + 'flowers.webp', { wrapS: C, wrapT: C }), far('ridges.webp'), far('skyline.webp'), far('ridges-nepal.webp'), far('ridges-usa.webp'), far('skyline-ny.webp')]);
    U.tS.value = s; U.tN.value = n; U.tCloud.value = c; materials(l, f); this.panos = { japan: [jr, jc, 11.75], nepal: [nr, jc, 20], usa: [ur, uc, 11.75] }; this.pano('nepal');
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat.dome); this.dome.frustumCulled = false; this.dome.renderOrder = 5; this.scene.add(this.dome);
  }
  /** Which mountains and skyline the sky shows. */
  pano(name) { const p = this.panos?.[name]; if (!p || this.pn === name) return; this.pn = name; U.tRidge.value = p[0]; U.tCity.value = p[1]; U.uRH.value = p[2]; }
  /** Bakes every lantern, window and neon sign into one top-down picture of light. lamps: [x, y, z, radius, r, g, b] */
  lamps(list) {
    const w = (LAMP.x1 - LAMP.x0) * LAMP.res, h = (LAMP.z1 - LAMP.z0) * LAMP.res, o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, a = new THREE.WebGLRenderTarget(w, h, o), b = new THREE.WebGLRenderTarget(w, h, o), d = new THREE.WebGLRenderTarget(w, h, o);
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 3); list.forEach((l, i) => { A.set([l[0], l[1], l[2], l[3]], i * 4); B.set([l[4], l[5], l[6]], i * 3); }); g.setAttribute('iP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(B, 3)); g.instanceCount = list.length;
    const m = new THREE.ShaderMaterial({ uniforms: { b: u(new V4(LAMP.x0, LAMP.z0, LAMP.x1 - LAMP.x0, LAMP.z1 - LAMP.z0)) }, vertexShader: `attribute vec4 iP; attribute vec3 iC; uniform vec4 b; varying vec2 q; varying vec4 c; void main(){ q=position.xy; vec2 p=iP.xz+q*iP.w; c=vec4(iC,iP.y); gl_Position=vec4((p-b.xy)/b.zw*2.-1.,0.,1.); }`,
      fragmentShader: `varying vec2 q; varying vec4 c; void main(){ float r=dot(q,q); if(r>1.) discard; float f=(1.-r)*(1.-r)/(1.+r*5.); gl_FragColor=vec4(c.rgb*f,c.a*f*dot(c.rgb,vec3(.3333))); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
    const sc = new THREE.Scene(), me = new THREE.Mesh(g, m), r = this.r; me.frustumCulled = false; sc.add(me); r.setClearColor(0, 0); r.setRenderTarget(a); r.clear(); r.render(sc, this.qc);
    const P = f => new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: f, uniforms: { t: u(a.texture), x: u(new V2(1 / w, 1 / h)) }, depthTest: false, depthWrite: false });
    this.pass(P(`varying vec2 vUv; uniform sampler2D t; void main(){ vec4 c=texture2D(t,vUv); float l=dot(c.rgb,vec3(.3333)); gl_FragColor=vec4(c.rgb,l>1e-4?c.a/l:0.); }`), b);
    this.pass(P(`varying vec2 vUv; uniform sampler2D t; uniform vec2 x; float L(vec2 o){ return dot(texture2D(t,vUv+o*x).rgb,vec3(.3333)); } void main(){ vec2 g=vec2(L(vec2(2,0))-L(vec2(-2,0)),L(vec2(0,2))-L(vec2(0,-2))); float l=L(vec2(0))+.02; g/=l*.9; float m=length(g); gl_FragColor=vec4(g/(1.+m),0.,1.); }`), d);
    for (const t of this.lt || []) t.dispose(); this.lt = [b, d]; U.tLamp.value = b.texture; U.tLampD.value = d.texture; a.dispose(); g.dispose(); m.dispose(); r.setRenderTarget(null);
  }
  pass(m, target) { this.q.material = m; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); }
  size(w, h, dpr) {
    const k = Math.min(dpr, Math.sqrt(this.cap / (w * h))), W = Math.round(w * k), H = Math.round(h * k); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.w = W; this.h = H; this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    for (const t of [this.rt, this.ldr, this.b1, this.b2, this.c1, this.c2, this.rr]) t && t.dispose(); this.rr = new THREE.WebGLRenderTarget(Math.round(W * .42), Math.round(H * .42), { type: THREE.HalfFloatType }); U.tRef.value = this.rr.texture;
    const dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthTexture: dt, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.ldr = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const q = (n, t = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(Math.max(8, W / n | 0), Math.max(8, H / n | 0), { type: t, depthBuffer: false }); this.b1 = q(4); this.b2 = q(4); this.c1 = q(12); this.c2 = q(12);
    const C = this.mComp.uniforms; C.uTx.value.set(1 / W, 1 / H); C.uRes.value.set(W, H); C.uThick.value = Math.max(.9, H / 1000); this.mFx.uniforms.uTx.value.set(1 / W, 1 / H);
  }
  /** Sets every light and sky colour for road position t. */
  time(t) {
    const d = day(t), S = (k, v) => U[k].value.set(v[0], v[1], v[2]); this.d = d;
    S('uZen', d.zen); S('uMid', d.mid); S('uHor', d.hor); S('uGlow', d.glow); S('uCL', d.cL); S('uCM', d.cM); S('uCS', d.cS); S('uCR', d.cR); S('uRF', d.rF); S('uRN', d.rN); S('uL', d.L); S('uSU', d.SU); S('uSD', d.SD); S('uKey', d.key); S('uSun', d.sun); S('uMoon', d.moonDir);
    U.uK.value = d.k; U.uFog.value = d.fog; U.uNight.value = d.night; U.uStar.value = d.star; U.uMoonA.value = d.moon; U.uGl.value = d.gl; U.uMx.value = d.mx; this.mComp.uniforms.uSat.value = d.sat;
  }
  /** Draws the street upside down from below the road, for the damp stone to pick up. */
  reflect() {
    const c = this.cam, m = this.mc, { p, n } = this.mirror, e = c.matrixWorld.elements, v = new V3(e[12] - p.x, e[13] - p.y, e[14] - p.z), f = new V3(-e[8], -e[9], -e[10]), up = new V3(e[4], e[5], e[6]), fl = a => a.addScaledVector(n, -2 * a.dot(n)); fl(v); fl(f); fl(up); m.position.copy(p).add(v); m.up.copy(up); m.lookAt(m.position.clone().add(f)); m.updateMatrixWorld(); m.projectionMatrix.copy(c.projectionMatrix);
    U.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(n, p).applyMatrix4(m.matrixWorldInverse), cp = new V4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant + .04), P = m.projectionMatrix.elements, q = new V4((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert(); // clip everything under the road
    const g = m.matrixWorld.elements, a = U.uR.value.clone(), b = U.uUp.value.clone(); U.uR.value.set(g[0], g[1], g[2]); U.uUp.value.set(g[4], g[5], g[6]); this.r.setRenderTarget(this.rr); this.r.clear(); this.r.render(this.scene, m); U.uR.value.copy(a); U.uUp.value.copy(b);
  }
  shadows(focus) {
    const k = U.uKey.value, c = this.shC, on = U.uK.value > .02; U.uShOn.value = on ? 1 : 0; if (!on) return;
    c.position.copy(focus).addScaledVector(k, 150); c.up.set(0, 1, 0); c.lookAt(focus); c.updateMatrixWorld(); const px = 92 / this.shSize, e = c.matrixWorld.elements, rx = new V3(e[0], e[1], e[2]), ry = new V3(e[4], e[5], e[6]), a = c.position.dot(rx), b = c.position.dot(ry); c.position.addScaledVector(rx, Math.round(a / px) * px - a).addScaledVector(ry, Math.round(b / px) * px - b); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    U.uShM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); mat.lightR.uR.value.copy(rx); mat.lightR.uUp.value.copy(ry); this.r.setRenderTarget(this.sh); this.r.clear(); this.r.render(this.casters, c);
  }
  /** Sends meshes to the graphics card now, so nothing stutters the first time it comes into view. */
  warm(list) {
    const sc = this.ws ||= new THREE.Scene(); if (!this.wt) { this.wt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); for (const t of [this.sh, this.rr]) if (t) { this.r.setRenderTarget(t); this.r.clear(); } } const keep = list.map(m => [m, m.parent, m.frustumCulled, m.visible]); for (const m of list) { m.frustumCulled = false; m.visible = true; sc.add(m); } this.r.setRenderTarget(this.wt); this.r.render(sc, this.cam); for (const [m, p, f, v] of keep) { m.frustumCulled = f; m.visible = v; p ? p.add(m) : sc.remove(m); } this.r.setRenderTarget(null);
  }
  render(focus) {
    const r = this.r, c = this.cam; r.info.reset(); c.updateMatrixWorld(); const e = c.matrixWorld.elements; U.uR.value.set(e[0], e[1], e[2]); U.uUp.value.set(e[4], e[5], e[6]);
    this.shadows(focus); r.setClearColor(0, 0); if (this.mirror.on && (U.uWet.value > .01 || U.uMir.value > .01)) this.reflect(); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c);
    const B = this.mBright.uniforms, L = this.mBlur.uniforms, blur = (a, b, n, w, h) => { for (let i = 0; i < n; i++) { L.tC.value = a.texture; L.uTx.value.set((1 + i) / w, 0); this.pass(this.mBlur, b); L.tC.value = b.texture; L.uTx.value.set(0, (1 + i) / h); this.pass(this.mBlur, a); } };
    B.tC.value = this.rt.texture; B.uTx.value.set(1 / this.w, 1 / this.h); this.pass(this.mBright, this.b1); blur(this.b1, this.b2, 2, this.b1.width, this.b1.height); L.tC.value = this.b1.texture; L.uTx.value.set(1 / this.b1.width, 0); this.pass(this.mBlur, this.c1); blur(this.c1, this.c2, 2, this.c1.width, this.c1.height);
    const C = this.mComp.uniforms; C.tC.value = this.rt.texture; C.tD.value = this.rt.depthTexture; C.tB.value = this.b1.texture; C.tB2.value = this.c1.texture; this.pass(this.mComp, this.ldr); this.mFx.uniforms.tC.value = this.ldr.texture; this.pass(this.mFx, null);
  }
}
