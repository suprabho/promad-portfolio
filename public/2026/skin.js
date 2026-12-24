// What things are made of: softened edges, real-looking glass, and stone, paving, asphalt and grass with some texture to them.
import * as T from './vendor/three.module.min.js';
const PI = Math.PI, SQ = Math.SQRT1_2;

/* ---------- shapes ---------- */
const geo = (pos, nor, uv, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };

/* A box whose edges catch the light. The narrow edge strips share normals with the faces, so they shade as if rounded. */
export function bevel(w, h, d, r = Math.min(0.09, Math.min(w, h, d) * 0.22)) {
  const half = [w / 2, h / 2, d / 2], pos = [], nor = [], uv = [], ix = [], id = (s, a) => (s[0] > 0 ? 12 : 0) + (s[1] > 0 ? 6 : 0) + (s[2] > 0 ? 3 : 0) + a;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) for (let a = 0; a < 3; a++) { const s = [x, y, z]; pos.push(...s.map((v, i) => v * (half[i] - (i === a ? 0 : r)))); nor.push(...s.map((v, i) => (i === a ? v : 0))); uv.push(a === 0 ? (z + 1) / 2 : (x + 1) / 2, a === 1 ? (z + 1) / 2 : (y + 1) / 2); }
  const p = (i) => new T.Vector3().fromArray(pos, i * 3), tri = (a, b, c) => { const A = p(a), n = p(b).sub(A).cross(p(c).sub(A)); n.dot(A.add(p(b)).add(p(c))) > 0 ? ix.push(a, b, c) : ix.push(a, c, b); }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3, at = (sa, sb, sc) => { const s = []; s[a] = sa; s[b] = sb; s[c] = sc; return s; };
    for (const s of [-1, 1]) { quad(id(at(s, -1, -1), a), id(at(s, 1, -1), a), id(at(s, 1, 1), a), id(at(s, -1, 1), a)); for (const q of [-1, 1]) quad(id(at(-1, s, q), b), id(at(1, s, q), b), id(at(1, s, q), c), id(at(-1, s, q), c)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(id([x, y, z], 0), id([x, y, z], 1), id([x, y, z], 2));
  return geo(pos, nor, uv, ix);
}
/* Outlines: a square with soft corners, or a circle. ring(inset) gives points, outward normals and how far round they are. */
const square = (w, r) => (inset) => { const half = Math.max(0, w / 2 - inset), q = Math.min(half, Math.max(0.01, r - inset)), out = [];
  for (let k = 0; k < 4; k++) { const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][k], t = [n[1], -n[0]]; for (const [c, a] of [[-1, -PI / 4], [-1, 0], [1, 0], [1, PI / 4]]) { const cs = Math.cos(a), sn = Math.sin(a), along = c * (half - q) + sn * q, off = half - q + cs * q; out.push([n[0] * off + t[0] * along, n[1] * off + t[1] * along, n[0] * cs + t[0] * sn, n[1] * cs + t[1] * sn, k + 0.5 + 0.499 * (half ? along / half : 0)]); } } return out; };
const circle = (R, n, hard) => (inset) => { const r = Math.max(0, R - inset), out = []; for (let i = 0; i < n; i++) for (const e of hard ? [0, 1] : [0]) { const a = ((i + e) / n) * PI * 2, m = hard ? ((i + 0.5) / n) * PI * 2 : a; out.push([Math.sin(a) * r, Math.cos(a) * r, Math.sin(m), Math.cos(m), (i + e) / n]); } if (!hard) { const f = out[0]; out.push([f[0], f[1], f[2], f[3], 1]); } return out; };
/* Runs a cross-section round an outline. Each step is [from, to], each end [inset, height, outward, upward]. */
function sweep(ring, steps) {
  const pos = [], nor = [], uv = [], ix = [];
  for (const step of steps) { const base = pos.length / 3; let n = 0; step.forEach(([inset, y, out, up], e) => { const pts = ring(inset), l = Math.hypot(out, up); n = pts.length; for (const [x, z, nx, nz, u] of pts) { pos.push(x, y, z); nor.push((nx * out) / l, up / l, (nz * out) / l); uv.push(u, e); } }); for (let i = 0; i < n - 1; i++) ix.push(base + i, base + i + 1, base + n + i + 1, base + i, base + n + i + 1, base + n + i); }
  return geo(pos, nor, uv, ix);
}
export const tower = (w, h, round) => sweep(round ? circle(w / 2, 40) : square(w, w * 0.045), [[[0, -h / 2, 1, 0], [0, h / 2, 1, 0]]]);
/* A roof: a stone rim with softened edges round a sunken deck */
export function parapet(w, h, round, rim = 0.17, up = 0.13) { const e = 0.035, y0 = -h / 2, y1 = h / 2 + up, deck = h / 2;
  return sweep(round ? circle(w / 2, 44) : square(w, w * 0.05), [[[w / 2, y0, 0, -1], [e, y0, 0, -1]], [[e, y0, 0, -1], [0, y0 + e, 1, 0]], [[0, y0 + e, 1, 0], [0, y1 - e, 1, 0]], [[0, y1 - e, 1, 0], [e, y1, 0, 1]], [[e, y1, 0, 1], [rim - e, y1, 0, 1]], [[rim - e, y1, 0, 1], [rim, y1 - e, -1, 0]], [[rim, y1 - e, -1, 0], [rim, deck, -1, 0]], [[rim, deck, 0, 1], [w / 2, deck, 0, 1]]]); }
export function drum(a, b, h, n = 28) { const R = Math.max(a, b); if (R < 0.2 || Math.min(a, b) < 0.1) return new T.CylinderGeometry(a, b, h, n);
  const e = Math.min(0.07, h * 0.25, R * 0.12), i = (r) => R - r, s = (b - a) / h, y = h / 2;
  return sweep(circle(R, n, n < 8), [[[R, -y, 0, -1], [i(b) + e, -y, 0, -1]], [[i(b) + e, -y, 0, -1], [i(b), -y + e, 1, s]], [[i(b), -y + e, 1, s], [i(a), y - e, 1, s]], [[i(a), y - e, 1, s], [i(a) + e, y, 0, 1]], [[i(a) + e, y, 0, 1], [R, y, 0, 1]]]); }

/* small things that live on roofs and ledges, coloured in the shape itself */
const paint = (parts) => { const pos = [], nor = [], col = [], c = new T.Color(); for (const [g0, hex] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; c.set(hex); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); }
  const g = new T.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(v, 3)); return g; };
export const makeUnit = () => paint([[bevel(0.46, 0.26, 0.34).translate(0, 0.17, 0), '#cfd3d0'], [bevel(0.5, 0.05, 0.38).translate(0, 0.025, 0), '#7c817e'], [new T.CylinderGeometry(0.125, 0.125, 0.03, 12).translate(0.05, 0.31, 0), '#33373a'], [new T.TorusGeometry(0.13, 0.014, 4, 14).rotateX(PI / 2).translate(0.05, 0.325, 0), '#eef0ee'], ...[-0.09, -0.03, 0.03, 0.09].map((y) => [new T.BoxGeometry(0.34, 0.018, 0.01).translate(0, 0.17 + y, 0.172), '#7c817e'])]);
export const makePlanter = () => { const bush = (x, z, r, c) => { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.16 * Math.sin(p.getX(i) * 41 + p.getY(i) * 57 + p.getZ(i) * 33); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i).normalize(); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); } return [g.translate(x, 0.24, z), c]; };
  return paint([[bevel(0.86, 0.2, 0.3).translate(0, 0.1, 0), '#e9e6da'], [new T.BoxGeometry(0.78, 0.02, 0.22).translate(0, 0.2, 0), '#4d4034'], bush(-0.26, 0, 0.14, '#4f8a3f'), bush(0, 0.01, 0.17, '#6a9f49'), bush(0.26, -0.01, 0.13, '#437a3b')]); };

/* ---------- surfaces ---------- */
/* one small repeating picture feeds every surface: fine grain, soft cloudiness, and coarse speckle */
let grain = null;
function grainMap() {
  if (grain) return grain; const n = 256, px = new Uint8Array(n * n * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const layer = (cells) => { const v = Array.from({ length: cells * cells }, rnd), f = (t) => t * t * (3 - 2 * t); return (x, y) => { const a = (x / n) * cells, b = (y / n) * cells, i = Math.floor(a), j = Math.floor(b), u = f(a - i), w = f(b - j), g = (p, q) => v[(p % cells) + (q % cells) * cells]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; }; };
  const a = layer(8), b = layer(16), c = layer(32), d = layer(64), e = layer(128);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (x + y * n) * 4; px[o] = 255 * (0.5 * rnd() + 0.5 * e(x, y)); px[o + 1] = 255 * (0.45 * a(x, y) + 0.3 * b(x, y) + 0.25 * c(x, y)); px[o + 2] = 255 * (0.6 * d(x, y) + 0.4 * e(x, y)); px[o + 3] = 255; }
  grain = new T.DataTexture(px, n, n); grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.magFilter = T.LinearFilter; grain.minFilter = T.LinearMipmapLinearFilter; grain.generateMipmaps = true; grain.anisotropy = 4; grain.needsUpdate = true; return grain;
}
const SURFACE = {
  paving: `vec2 q=vP.xz*1.45,f=fract(q),w=fwidth(q)+.002;float k=1.-clamp(max(w.x,w.y)*2.6-.35,0.,1.);
    diffuseColor.rgb*=.97+(texture2D(uGrain,vP.xz*.021).g-.5)*.2;
    if(k>.01){vec2 a=min(f,1.-f);float joint=1.-min(smoothstep(.01,.03+w.x,a.x),smoothstep(.01,.03+w.y,a.y)),lip=(1.-smoothstep(.03,.1+w.y,f.y))+(1.-smoothstep(.02,.06+w.x,f.x));
    diffuseColor.rgb*=(1.+k*((textureLod(uGrain,(floor(q)+.5)*.137,0.).r-.5)*.15+(textureLod(uGrain,vP.xz*.31,0.).r-.5)*.1))*(1.-k*joint*.17);diffuseColor.rgb+=k*(1.-joint)*lip*.022;}`,
  asphalt: `vec3 g=texture2D(uGrain,vP.xz*.47).rgb,l=texture2D(uGrain,vP.xz*.027).rgb;diffuseColor.rgb*=.93+(g.r-.5)*.3+(g.b-.5)*.14+(l.g-.5)*.34;`,
  grass: `vec3 g=texture2D(uGrain,vP.xz*.39).rgb,l=texture2D(uGrain,vP.xz*.06).rgb;diffuseColor.rgb*=vec3(.95,.98,.9)+(g.r-.5)*.26+(g.b-.5)*.2+(l.g-.5)*vec3(.4,.26,.4);`,
  roof: `vec2 q=vP.xz*1.7,f=fract(q),w=fwidth(q)+.002;float k=(1.-clamp(max(w.x,w.y)*2.-.3,0.,1.))*step(.5,vUp);vec2 a=min(f,1.-f);float joint=1.-smoothstep(.012,.035+max(w.x,w.y),min(a.x,a.y));
    diffuseColor.rgb*=.93+(texture2D(uGrain,vP.xz*.05+vP.y*.03).g-.5)*.2;
    if(max(w.x,w.y)<.65){vec3 g=textureLod(uGrain,vP.xz*.43+vP.y*.31,0.).rgb;diffuseColor.rgb*=(1.+(g.r-.5)*.12+(g.b-.5)*.08+k*(textureLod(uGrain,(floor(q)+.5)*.171,0.).r-.5)*.12)*(1.-k*joint*.15);}`,
  object: `vec3 g=texture2D(uGrain,vP.xy*.37+vP.z*vec2(.21,.29)).rgb;wear=g.g;diffuseColor.rgb*=.975+(g.r-.5)*.07+(g.g-.5)*.09;`,
};
export const uWet = { value: 0 }, uDark = { value: 0 }, uToy = { value: 0 }; // uToy: 1 turns every material to moulded plastic
/* gives a plain material some texture. Ground is measured in city space, objects in their own, so the grain moves with them */
export function surface(m, kind, sky) {
  const world = kind !== 'object', shiny = m.isMeshStandardMaterial, puddle = kind === 'asphalt' || kind === 'paving';
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uGrain: { value: grainMap() }, uWet, uSky: { value: sky ?? null } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vUp;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 wq=vec4(position,1.);vUp=normal.y;\n${world ? '#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;' : ''}vP=wq.xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying float vUp;uniform sampler2D uGrain,uSky;uniform float uWet;float wear=.5;').replace('#include <color_fragment>', `#include <color_fragment>\n{${SURFACE[kind]}}`);
    if (shiny) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.72+.56*wear),.05,1.);');
    if (puddle && sky) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `if(uWet>.01){float d=texture2D(uGrain,vP.xz*.017).g*.7+texture2D(uGrain,vP.xz*.06).g*.3,pool=smoothstep(.47,.56,d);vec3 v=normalize(cameraPosition-vP);outgoingLight=mix(outgoingLight,texture2D(uSky,clamp(vec2(.5+v.x*.45,.35+v.z*.4)+vP.xz*.003,0.,1.)).rgb*.92,uWet*mix(.1,.62,pool)*(.55+.45*pow(max(0.,1.-v.y),2.)));}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'skin-' + kind + (sky ? 1 : 0); return m;
}

/* ---------- glass walls ---------- */
/* Each pane has a frame, a room behind it that shifts as you move, and a reflection of sky and skyline that breaks slightly from pane to pane. */
export const GLASS = `{
  vec3 n=normalize(vWn),v=normalize(cameraPosition-vWp),t=normalize(vec3(n.z,0.,-n.x)+vec3(1e-5)),tint=wall;float side=1.-vTop,up=clamp((vId+vF.y)/uMax,0.,1.);
  float fl=floor(vId+.5),row=floor(fl*.5);vec2 c=vec2(vF.x*uN,(fl-row*2.+vF.y)*.5),pw=vec2(fwidth(c.x),fwidth(vF.y)*.5)+.0015,f=vec2(fract(c.x),c.y);float col=floor(c.x),fine=1.-clamp(max(pw.x,pw.y*.8)*1.5-.35,0.,1.),h=h1(vec3(col+uSeed*17.,row,uSeed));
  vec2 lo=smoothstep(vec2(.018,.03),vec2(.032,.05)+pw,f),hi=smoothstep(vec2(.018,.02),vec2(.032,.036)+pw,1.-f);float win=mix(.92,lo.x*lo.y*hi.x*hi.y,fine)*side;
  vec3 flow=texture2D(uFlow,clamp(gl_FragCoord.xy/uRes*.35+vec2(fract(uSeed*.37)*.6,up*.62)+n.xz*vec2(.12,.06),.01,.99)).rgb,body=1.-(1.-tint)*(1.-flow*.32*smoothstep(.15,1.,up));
  float deep=.5,blind=0.;vec3 room=body*(.35*body+.62)*.66;if(fine>.01){ // rooms are only worked out where they can be seen
  vec3 d=vec3(-dot(v,t)/uPane.x,-v.y/uPane.y,max(dot(v,n),.05));float z=.85/d.z,tx=((d.x>0.?1.:0.)-f.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=((d.y>0.?1.:0.)-f.y)/(abs(d.y)<1e-4?1e-4:d.y),hit=min(z,min(tx,ty)),deep_=clamp(hit*d.z/.85,0.,1.);
  float tone=hit==z?.62:hit==tx?.5:d.y<0.?.86:.72;tone*=mix(1.12,.5,deep_);blind=step(.74,h)*step(1.-fract(h*31.)*.6,f.y);deep=deep_;room=body*(.35*body+.62)*mix(.66,mix(tone,1.05,blind),fine);}
  vec3 r=reflect(-v,n);float s=dot(vWp,t)*.55+dot(r,t)*7.+(h-.5)*.5*fine+uSeed*3.1,b=floor(s),y=vWp.y*.62+abs(r.y)*5.+(fract(h*7.)-.5)*.5*fine-1.2,top=h1(vec3(b,uSeed,3.))*5.5,sw=fwidth(dot(vWp,t)*.55+dot(r,t)*7.)+.03,curl=clamp(sw*2.5-.4,0.,1.);
  vec3 air=(1.-(1.-tint*.3)*(1.-flow*.6)*.8)*(.86+.2*smoothstep(0.,9.,y)),far=(body*.42+flow*.16)*(.86+.28*h1(vec3(b,5.,uSeed)));float gl=fract(s*.21+y*.09);vec3 mirror=mix(far,air,mix(smoothstep(-.12-sw,.12+sw,y-top),smoothstep(-1.,6.,y),curl))+(.5*smoothstep(.5,.54,gl)*(1.-smoothstep(.74,.78,gl))+.34*smoothstep(.83,.85,gl)*(1.-smoothstep(.9,.92,gl)))*(1.-curl)*smoothstep(-1.,4.,y)*air;
  float face=clamp(dot(n,v),0.,1.),shine=mix(.46,.97,pow(1.-face,2.2))*mix(.62,1.,fine);float k=shine*(.86+.28*h);vec3 glass=room*(1.-k*.6)+mirror*k*.74;
  float lit=fine*(max(0.,lo.y-smoothstep(.05,.13,f.y))*-.07+max(0.,hi.y-smoothstep(.036,.1,1.-f.y))*.34+max(0.,lo.x-smoothstep(.032,.085,f.x))*.24-max(0.,hi.x-smoothstep(.032,.085,1.-f.x))*.12);glass+=lit; // bevelled rim of each pane
  vec3 frame=mix(body,vec3(.97,.97,.94),.58)*(.8+.3*smoothstep(.0,.09,f.y)*step(f.y,.5));
  skin=mix(frame,glass,win)*mix(.86,1.06,smoothstep(-.4,.8,dot(n,vec3(.55,.2,.62))))*mix(1.,.8,(1.-smoothstep(0.,2.2,vWp.y)));
  float cell=h1(vec3(floor(c.x*.5)+uSeed*17.,row,uSeed)),on=step(.5,cell)*(.45+.55*fract(cell*7.));lamp=mix(vec3(1.,.72,.3),vec3(1.,.9,.62),fract(cell*13.))*win*on*mix(.7,mix(.34,1.05,1.-deep)*mix(.6,1.,f.y)+.25*blind,fine)*.95; // lamps inside, room by room
  if(uShut>.5){float one=win*step(.9,n.z)*step(abs(col-1.),.1)*step(abs(row-3.),.1);skin=mix(skin*vec3(.34,.35,.38),vec3(1.05,.72,.3),one);lamp=vec3(1.,.66,.24)*one*.9;} // closed: one light left on
  skin=clamp(skin,0.,2.);
  diffuseColor.rgb=skin*mix(.6,.75,uNight);}`;
