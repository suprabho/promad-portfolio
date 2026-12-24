// The 3D city. makeCity() sets up the camera, pointing and labels once; load(style, colourway) rebuilds everything you see in that look.
import * as T from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { Reflector } from './vendor/Reflector.js';
import { PER_FLOOR, DISTRICTS, BUILDINGS, CABLES } from './data.js';
import { P, FH, CURB, ROAD, MARGIN, X, Z } from './plan.js';
import { makeTops } from './tops.js';
import { HEADROOM, softDot } from './moves.js';
import { scaffold, closed } from './works.js';
import * as STREET from './street.js';
import { makePost } from './post.js';
import { makeSky, leafMaterial } from './sky.js';
import { bevel, drum, tower, parapet, surface, makeUnit, makePlanter, GLASS, uToy } from './skin.js';
import * as BRICKS from './bricks.js';

const H = Math.PI / 2, WHITE = '#fffaf0', INK = '#2b2727';
const EDGE = { x0: X(0) - ROAD, x1: X(6) + ROAD, z0: Z(0) - ROAD, z1: Z(8) + ROAD };
const ROUND = ['viznba', 'aura', 'daily', 'w-members', 'gr-app'];
const street = { x: (X(3) + X(4)) / 2, z1: (Z(3) + Z(4)) / 2, z2: (Z(5) + Z(6)) / 2 };
const G = {
  box: (w, h, d) => bevel(w, h, d), cyl: drum, ball: (r) => new T.SphereGeometry(r, 26, 18),
  ring: (r, t, a) => new T.TorusGeometry(r, t, 10, 40, a), cone: (r, h, n = 24) => new T.ConeGeometry(r, h, n), half: (r) => new T.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, H), knot: () => new T.TorusKnotGeometry(0.85, 0.27, 90, 12),
};

/* Walls are drawn by one small shader, so windows stay crisp at any distance and differ from floor to floor.
   mode 0: punched windows, 1: windows lit at night, 2: glass panes (see skin.js), 3: bricks */
const WALL_HEAD = `
varying vec2 vF;varying float vId;varying float vTop;uniform vec3 uG,uL0,uL1,uL2;uniform float uN,uRows,uSeed,uMax,uTime,uNight,uShut;uniform int uMode,uKind;uniform sampler2D uFlow;uniform vec2 uRes,uPane;varying vec3 vWp,vWn;vec3 skin=vec3(0.),lamp=vec3(0.);
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float band(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
float pane(vec2 f){vec2 w=fwidth(vF*vec2(uN,uRows))*.6;vec2 a=vec2(.2,.8),b=vec2(.24,.84);if(uKind==1){a=vec2(-1.,2.);b=vec2(.3,.8);}if(uKind==2){a=vec2(.3,.7);b=vec2(-1.,2.);}
  float m=band(f.x,a.x,a.y,min(w.x,.3))*band(f.y,b.x,b.y,min(w.y,.3));float mean=(min(a.y,1.)-max(a.x,0.))*(min(b.y,1.)-max(b.x,0.));return mix(m,mean,clamp(max(w.x,w.y)*1.6-.6,0.,1.))*(1.-vTop);}
`;
const wallCode = {
  color: `vec2 wf=vec2(fract(vF.x*uN),fract(vF.y*uRows));float wm=pane(wf);vec3 wall=diffuseColor.rgb;
    if(uMode==3){float row=floor(vId+.5),j=fract(vF.x*uN*.5+mod(row,2.)*.5),w=fwidth(vF.x*uN*.5)+.001,wy=fwidth(vF.y)+.001;float seam=max(1.-smoothstep(0.,.05+w,min(j,1.-j)),1.-smoothstep(.02,.1+wy,vF.y));seam*=1.-clamp(max(w,wy)*1.4-.3,0.,1.);
      float pick=h1(vec3(floor(row/3.),uSeed,7.));wall=pick>.86?uG*.86:pick>.62?wall*.74:wall;float near=1.-clamp(max(w,wy)*1.4-.3,0.,1.);
      diffuseColor.rgb=wall*(1.-.4*seam*(1.-vTop))*(1.+near*(1.-vTop)*(.16*smoothstep(.82,.95,vF.y)-.1*(1.-smoothstep(.1,.3,vF.y))));
      float cell=floor(vF.x*uN),trio=mod(row,3.);if(mod(cell,2.)>.5&&trio>.5&&vTop<.5){vec2 q=vec2(wf.x,(trio-1.+vF.y)*.5),e=vec2(fwidth(vF.x*uN),wy*.5)+.002; // clip-in windows, two bricks tall
        float frame=band(q.x,.04,.96,e.x)*band(q.y,.05,.97,e.y),pane=band(q.x,.17,.83,e.x)*band(q.y,.14,.87,e.y)*(1.-.8*band(q.x,.47,.53,e.x));float r=h1(vec3(cell+uSeed*17.,floor(row/3.),uSeed));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86),frame);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.1,.32,.5),vec3(.32,.62,.8),smoothstep(.2,1.1,q.y+q.x*.5)),pane);lamp=pane*step(.42,r)*mix(vec3(1.,.62,.2),vec3(1.,.82,.5),fract(r*7.))*1.5;if(uShut>.5)lamp=pane*vec3(1.,.7,.28)*1.5*step(.9,vWn.z)*step(abs(cell-1.),.1)*step(abs(floor(row/3.)-2.),.1);}if(uShut>.5)diffuseColor.rgb*=.5;}
    else if(uMode==2)${GLASS}
    else diffuseColor.rgb=mix(wall,uG,wm);`,
  glow: `if(uMode==1){float id=floor(vId+.5)+floor(vF.y*uRows)*3.7;vec3 cell=vec3(floor(vF.x*uN)+uSeed*17.,id+3.,uSeed+dot(floor(vNormal*2.+.5),vec3(1.,3.,5.)));float r=h1(cell),r2=h1(cell+9.7);float on=step(.46,r)*(.35+.75*r2);on*=.92+.08*sin(uTime*.7+r*40.);
      vec3 l=r2>.86?uL2:r2>.4?uL0:uL1;totalEmissiveRadiance+=l*wm*on*2.6;}
    if(uMode==3)totalEmissiveRadiance+=lamp*max(uNight,uShut*.75);
    if(uMode==2)totalEmissiveRadiance+=skin*mix(.4,.05,uNight)+lamp*max(uNight,uShut);`,
};

const el = (tag, props) => Object.assign(document.createElement(tag), props);
export function makeCity({ S, $, calm, sum, clamp, byId, setT, stop, pick, endTour, nextWay, tick }) {
  const canvas = $('view'), R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.NoToneMapping;
  const cam = new T.PerspectiveCamera(32, 1, 2, 1600), ctl = new OrbitControls(cam, canvas), post = makePost(R);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minPolarAngle: 0.25, maxPolarAngle: 1.45, zoomToCursor: true });
  const mesh0 = (g, m, x = 0, y = 0, z = 0, r) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; return o; };
  const group = (...m) => { const g = new T.Group(); g.add(...m); return g; };
  const O = new T.Object3D(), uTime = { value: 0 }, uFlow = { value: post.flow }, uNight = { value: 0 };
  let leafPic = null, dot = null, env = null; const studio = () => { // soft boxes for glossy looks to reflect
    if (env) return env; const s = new T.Scene(), lamp = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(0.55, 0.57, 0.6), side: T.BackSide }))); lamp(10, 10, 2, 14, 3, 5); lamp(4, 12, 14, 5, 6, 4); lamp(6, 8, -13, 6, 8, 2);
    const g = new T.PMREMGenerator(R); env = g.fromScene(s, 0.03).texture; g.dispose(); return env;
  };

  let world = null, K = null, way = null, C = {}, far = 1, regrow = 1; // regrow: 0 to 1 while a changed city builds itself again

  /* ---------- everything you see, in one look ---------- */
  function load(k, y) {
    const before = K && { target: ctl.target.clone(), dir: cam.position.clone().sub(ctl.target), far, atHome: !S.sel && !move && homeFit && cam.position.distanceTo(homeFit.pos) < homeFit.pos.length() * 0.02 };
    if (world) { const seen = new Set(); world.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); m.dispose(); } o.shadow?.dispose?.(); if (o.isInstancedMesh || o.isReflector) o.dispose(); }); }
    K = k; way = y; C = {}; world = new T.Scene(); post.use(k, y); uToy.value = k.studs ? 1 : 0;
    const { TREES, CARS, makeShrub, makeBench, makeLamp } = k.studs ? BRICKS : STREET, texture = (m, ...a) => (k.studs ? m : surface(m, ...a)); // toy bricks are smooth plastic
    const print = k.id === 'print', col = tinter(), mats = {};
    /* the printed look carries ink amounts in place of colour: red = first ink, green = second, blue = how much stays unprinted by the dark ink */
    function tinter() {
      const c = new T.Color();
      return (s) => { if (s === 'blank') return new T.Color(1, 1, 1); c.set(s); if (!print) return c.clone(); const r = c.getHex(); const [R1, G1, B1] = [r >> 16, (r >> 8) & 255, r & 255].map((v) => v / 255), dark = 1 - R1, p = clamp((1 - G1 - dark * 0.62) * 1.35, 0, 1), q = clamp((1 - B1 - dark * 0.35) * 1.3, 0, 1), left = 1 - dark * 0.8; return new T.Color().setRGB(p * left, q * left, left, T.LinearSRGBColorSpace); };
    }
    const swap = (c) => (c === WHITE || c === '#fff' || c === '#ffffff' ? y.white ?? (k.wall === 'white' ? y.wall : c) : c === INK ? y.ink ?? c : c);
    function mat(c, o = {}) {
      const key = c + JSON.stringify(o); if (mats[key]) return mats[key]; const { glow = 0, raw, ...rest } = o, v = col(raw ? c : swap(c)); if (k.flow && !raw && Math.min(v.r, v.g, v.b) > 0.55) v.multiplyScalar(0.8); // pale things keep their shading
      const m = k.gloss && !(k.flow && raw) ? new T.MeshStandardMaterial({ color: v, roughness: k.flow ? 0.2 : k.gloss, metalness: 0, envMap: studio(), envMapIntensity: k.flow ? 0.72 : 0.55, ...rest }) : new T.MeshLambertMaterial({ color: v, ...rest });
      if (m.isMeshStandardMaterial && !rest.map) texture(m, 'object');
      if (k.neon && glow) { m.emissive = v.clone(); m.emissiveIntensity = glow; } return (mats[key] = m);
    }
    const flat = (c) => new T.MeshBasicMaterial({ color: col(c) }), mesh = (g, c, ...a) => mesh0(g, c.isMaterial ? c : mat(c), ...a);
    /* at night the coloured roof pieces are neon signs */
    const roofMat = (c, o = {}) => mat(c, { ...o, glow: k.neon && c !== INK ? (c === WHITE || c === '#fff' ? 0.22 : 0.75) : 0 }), roofMesh = (g, c, ...a) => mesh0(g, c.isMaterial ? c : roofMat(c), ...a);
    const TOPS = makeTops({ G, mesh: roofMesh, group, mat: roofMat, WHITE, INK, env: studio() });

    const stone = (c) => k.studs ? mat(c) : (mats['stone' + c] ??= surface(new T.MeshStandardMaterial({ color: col(c), roughness: 0.55, envMap: studio(), envMapIntensity: 0.3 }), 'roof'));

    /* light */
    const sun = new T.DirectionalLight(print ? '#fff' : y.moon ?? '#fff6e8', k.power), fill = new T.HemisphereLight(print ? '#fff' : k.neon ? y.moon : '#ffffff', print ? '#fff' : k.neon ? y.low : '#d9cfc4', k.fill); world.add(sun, sun.target, fill);
    sun.position.set(...k.light); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 700 ? (k.flow ? 1536 : 2048) : 3072); sun.shadow.normalBias = 0.1; sun.shadow.bias = -0.0005; sun.shadow.radius = k.id === 'paper' ? 5 : 2;
    Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 62, bottom: -62, near: 5, far: 220 });

    /* ground */
    const slab = (x0, x1, z0, z1, top, h, c, r) => {
      const s = new T.Shape(), w = x1 - x0, d = z1 - z0; s.moveTo(r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(r, d); s.quadraticCurveTo(0, d, 0, d - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0);
      const m = mesh(new T.ExtrudeGeometry(s, { depth: h - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, 0.04), c, x0, top, z0, [H, 0, 0]); world.add(m); return m;
    };
    const around = (m, top, h, c, r) => slab(EDGE.x0 - m, EDGE.x1 + m, EDGE.z0 - m, EDGE.z1 + m, top, h, c, r), base = k.sea ? -1.7 : -1.5;
    const earth = { edge: y.edge ?? (k.sea ? '#f4d58a' : '#fffaf0'), grass: y.grass ?? '#9edb7a', road: y.road ?? '#4a4658', park: y.park ?? '#6cc65a', dash: y.dash ?? '#ffe14a' };
    C.ground = []; const land = (m, snow, wet = 0) => { C.ground.push({ m, base: m.color.clone(), snow: k.studs ? snow * 0.62 : snow, wet }); return m; }, soil = (c) => { const m = mat(c, { raw: true }); if (!C.ground.some((g) => g.m === m)) texture(m, c === earth.road ? 'asphalt' : c === earth.grass ? 'grass' : 'paving', post.flow), land(m, c === earth.road ? 0.28 : 0.8, c === earth.road ? 0.55 : 0.12); return m; }; // plain ground is much cheaper on phones
    around(MARGIN + (k.sea ? 1.8 : 0), k.sea ? -0.75 : -0.42, k.sea ? 0.9 : 1.1, soil(earth.edge), k.studs ? 1.5 : 10); around(MARGIN - 0.5, -0.2, 0.5, soil(earth.grass), k.studs ? 1.2 : 9.5); around(0, -0.1, 0.2, soil(earth.road), k.studs ? 1 : 5);
    if (k.sea) {
      const m = new T.ShaderMaterial({ uniforms: { a: { value: col(y.sea[0]) }, b: { value: col(y.sea[1]) }, c: { value: col(y.sea[2]) }, t: uTime, half: { value: new T.Vector2((EDGE.x1 - EDGE.x0) / 2 + MARGIN, (EDGE.z1 - EDGE.z0) / 2 + MARGIN) }, mid: { value: new T.Vector2((EDGE.x1 + EDGE.x0) / 2, (EDGE.z1 + EDGE.z0) / 2) } },
        vertexShader: 'varying vec2 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `uniform vec3 a,b,c;uniform float t;uniform vec2 half_,mid;varying vec2 w;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
          void main(){vec2 q=abs(w-mid)-half_+9.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-10.8+sin(w.x*.35+t*.6)*.3+sin(w.y*.3-t*.5)*.3;vec3 k=mix(b,a,smoothstep(3.,6.,d));float r=mod(d-t*.9,9.);if(d<1.1||(d<16.&&r<.5&&h(floor(w*.45))>.35))k=c;
            vec2 g=floor(w/vec2(5.,2.5));float s=h(g),x=fract(w.x/5.)+0.;if(d>10.&&s>.86&&abs(x-.5)<.28&&fract(w.y/2.5+sin(t*.5+s*9.)*.2)<.3)k=b;gl_FragColor=vec4(k,1.);}`.replaceAll('half_', 'half2') });
      m.uniforms.half2 = m.uniforms.half; const s = mesh0(new T.PlaneGeometry(1600, 1600), m, 0, base, 0, [-H, 0, 0]); s.castShadow = false; world.add(s);
    } else if (k.water) {
      const pond = new Reflector(new T.CircleGeometry(900, 48), { textureWidth: innerWidth < 700 ? 512 : 1024, textureHeight: innerWidth < 700 ? 768 : 640, multisample: 0, clipBias: 0.001, shader: { name: 'water', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, near: { value: 150 }, deep: { value: new T.Color() }, haze: { value: new T.Color() } },
        vertexShader: 'uniform mat4 textureMatrix;varying vec4 q;varying vec3 w;void main(){q=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 deep,haze;uniform float t,near;varying vec4 q;varying vec3 w;
          void main(){vec3 v=cameraPosition-w;float d=length(v);vec2 r=vec2(sin(w.z*1.3+t*1.1+sin(w.x*.5))+.6*sin(w.z*3.1-t*1.7+w.x*.8),sin(w.z*.9-t*.8+w.x*.3)*1.6);vec2 p=q.xy/q.w+r*vec2(.0022,.006)*min(1.,120./d);
          vec3 c=vec3(0.);for(int i=0;i<5;i++)c+=texture2D(tDiffuse,p+vec2(0.,float(i-2)*.007)).rgb;c*=.2;float f=.35+.6*pow(1.-clamp(v.y/d,0.,1.),2.);gl_FragColor=vec4(mix(mix(deep,c,f),haze,smoothstep(near+40.,near+430.,d)*.9),1.);}` } });
      pond.isReflector = true; pond.rotation.x = -H; pond.position.y = base; pond.material.uniforms.deep.value.set(y.road).multiplyScalar(0.6); pond.material.uniforms.haze.value.set(y.low).lerp(new T.Color(y.mid), 0.45); C.pond = pond; world.add(pond);
      const haze = new T.Color(y.low).lerp(new T.Color(y.mid), 0.45); world.fog = new T.Fog(haze, 150, 520);
      const dome = new T.Mesh(new T.SphereGeometry(1000, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(y.top) }, b: { value: new T.Color(y.mid) }, c: { value: new T.Color(y.low) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform vec3 a,b,c;varying vec3 d;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
          void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 k=mix(mix(c,b,.45),b,smoothstep(0.,.13,y));k=mix(k,a,smoothstep(.08,.5,y));vec3 g=n*170.,i=floor(g);float s=h(i);k+=step(.9965,s)*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.08,.35,y)*1.4;gl_FragColor=vec4(k,1.);}` })); dome.frustumCulled = false; world.add(dome);
      /* a far shore, so the water ends somewhere */
      const r = seeded(77), shore = new T.InstancedMesh(G.box(1, 1, 1), wallMat({ wall: y.wall, glass: y.glass, mode: 1, n: 7, rows: 16, max: 1, seed: 3 }), 190); for (let i = 0; i < 190; i++) { const a = r() * 6.283, q = 300 + r() * 90, h = 5 + Math.pow(r(), 3) * 46; O.position.set(Math.cos(a) * q, base + h / 2, Math.sin(a) * q); O.rotation.set(0, -a, 0); O.scale.set(8 + r() * 10, h, 8 + r() * 12); O.updateMatrix(); shore.setMatrixAt(i, O.matrix); } shore.frustumCulled = false; world.add(shore);
    } else {
      const s = new T.Mesh(new T.PlaneGeometry(420, 420), new T.ShadowMaterial({ color: '#000', opacity: k.shadow, depthWrite: false })); s.rotation.x = -H; s.position.y = base; s.receiveShadow = true; world.add(s);
    }

    /* districts */
    C.lawn = land(k.studs ? mat(earth.park, { raw: true }) : surface(new T.MeshLambertMaterial({ color: earth.park }), 'grass'), 0.88, 0.1);
    const parks = [], studs = [], plotColor = (d) => (y.plot ? y.plot : '#' + new T.Color(d.color).lerp(new T.Color(k.neon ? y.road : k.studs ? '#ffffff' : k.flow ? y.grass : '#fff8e8'), k.neon ? 0.8 : k.studs ? 0.42 : k.sea ? 0.35 : k.flow ? 0.72 : 0.6).getHexString());
    for (const [id, d] of Object.entries(DISTRICTS)) {
      const [c, r] = d.at, [w, h] = d.size, x0 = X(c) - CURB, x1 = X(c + w - 1) + CURB, z0 = Z(r) - CURB, z1 = Z(r + h - 1) + CURB;
      const pad = slab(x0, x1, z0, z1, 0.04, 0.14, land(texture(mat(plotColor(d), { raw: true }), 'paving', post.flow), 0.72, 0.18), k.studs ? 0.3 : 1.6);
      if (k.plates && !k.neon) slab(x0 + 0.25, x1 - 0.25, z0 + 0.25, z1 - 0.25, 0.09, 0.05, mat(y.plot, { raw: true }), 1.4);
      d.box = [x0, x1, z0, z1]; d.x = (X(c) + X(c + w - 1)) / 2; d.z = (Z(r) + Z(r + h - 1)) / 2; d.pad = pad;
      const used = new Set(BUILDINGS.filter((b) => b.d === id).flatMap((b) => (b.big ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [b.c[0] + i, b.c[1] + j].join()) : [b.c.join()])));
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (!used.has([i, j].join())) parks.push([X(c + i), Z(r + j)]);
      if (k.studs) { const s = 0.75, taken = parks.map(([x, z]) => [x, z, 2.6]); for (let x = x0 + 0.45; x < x1 - 0.2; x += s) for (let z = z0 + 0.45; z < z1 - 0.2; z += s) if (!taken.some(([a, b, r]) => Math.abs(x - a) < r && Math.abs(z - b) < r)) studs.push([x, 0.04, z, mat(plotColor(d), { raw: true })]); }
    }
    if (k.studs) {
      const s = 0.9, m = MARGIN - 1; for (let x = EDGE.x0 - m; x < EDGE.x1 + m; x += s) for (let z = EDGE.z0 - m; z < EDGE.z1 + m; z += s) if (x < EDGE.x0 - 0.3 || x > EDGE.x1 + 0.3 || z < EDGE.z0 - 0.3 || z > EDGE.z1 + 0.3) studs.push([x, -0.2, z, soil(earth.grass)]);
      for (const [x, z] of parks) for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) studs.push([x + i * 0.72, 0.2, z + j * 0.72, C.lawn]);
      const by = new Map(); for (const q of studs) by.has(q[3]) ? by.get(q[3]).push(q) : by.set(q[3], [q]); O.rotation.set(0, 0, 0); O.scale.setScalar(1); // one batch a colour, on the ground's own material, so snow and rain reach them
      for (const [m, list] of by) { const im = new T.InstancedMesh(BRICKS.stud(0.24, 0.13, 8), m, list.length); list.forEach(([x, h, z], i) => { O.position.set(x, h, z); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.receiveShadow = true; im.frustumCulled = false; world.add(im); }
    }

    /* street markings, crossings and lamps */
    const many = (geo, m, list, shade = false) => { const im = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, h, z, ry = 0, s = 1], i) => { O.position.set(x, h, z); O.rotation.set(0, ry, 0); Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.castShadow = shade; im.receiveShadow = true; im.frustumCulled = false; world.add(im); return im; };
    const plain = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), own = (o = {}) => new T.MeshLambertMaterial({ vertexColors: true, ...o });
    const dashes = [], zebra = []; const near = (v, a) => a.some((q) => Math.abs(v - q) < 5.2);
    for (let z = EDGE.z0 + 5; z < EDGE.z1 - 4; z += 2.6) if (!near(z, [street.z1, street.z2])) dashes.push([street.x, -0.08, z, H]);
    for (const z of [street.z1, street.z2]) for (let x = EDGE.x0 + 5; x < EDGE.x1 - 4; x += 2.6) if (!near(x, [street.x])) dashes.push([x, -0.08, z]);
    for (const z of [street.z1, street.z2]) for (let i = -2; i <= 2; i++) { for (const s of [-1, 1]) { zebra.push([street.x + s * 3.3, -0.076, z + i * 0.76, 0]); zebra.push([street.x + i * 0.76, -0.076, z + s * 3.3, H]); } }
    const paintBox = (w, h, d) => G.box(w, h, d), tar = plain('#26282a'), chalk = plain('#ffffff');
    many(paintBox(1.1, 0.03, 0.13), chalk, dashes); many(paintBox(1.25, 0.02, 0.4), tar, zebra); // black bars on a white crossing
    many(paintBox(1.45, 0.016, 3.6), chalk, [street.z1, street.z2].flatMap((z) => [-1, 1].flatMap((s) => [[street.x + s * 3.3, -0.09, z], [street.x, -0.09, z + s * 3.3, H]])));
    const posts = [], heads = [], pits = [];
    for (const d of Object.values(DISTRICTS)) { const [x0, x1, z0, z1] = d.box; let n = 0; for (let x = x0 + 3.45; x < x1 - 1; x += P) for (const [z, s] of [[z0 + 0.45, -1], [z1 - 0.45, 1]]) { posts.push([x, 0.04, z, -s * H]); heads.push([x, 2.4, z + s * 0.78]); if (n++ % 3) pits.push([x + 1.5, 0.06, z - s * 0.15]); } for (let z = z0 + 3.45; z < z1 - 1; z += P) for (const [x, s] of [[x0 + 0.45, -1], [x1 - 0.45, 1]]) { posts.push([x, 0.04, z, s > 0 ? 0 : Math.PI]); heads.push([x + s * 0.78, 2.4, z]); if (n++ % 3) pits.push([x - s * 0.15, 0.06, z + 1.5]); } }
    const [iron, lampGlass] = makeLamp(); many(iron, mat(INK), posts, true); C.lamp = new T.MeshBasicMaterial({ color: '#fff1c2' }); many(lampGlass, C.lamp, posts);
    if (k.neon) { // pools of lamp light on the ground
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(y.lit[0]) } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying vec2 p;void main(){float d=length(p);gl_FragColor=vec4(c*pow(max(0.,1.-d),2.)*.42,1.);}' });
      const g = new T.CircleGeometry(1, 24), im = new T.InstancedMesh(g, m, heads.length); heads.forEach(([x, , z], i) => { O.position.set(x, 0.13, z); O.rotation.set(-H, 0, 0); O.scale.setScalar(3.6); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.frustumCulled = false; world.add(im);
    }

    /* planting: small parks with shrubs and benches, street trees in iron grates, and a mixed belt around the city */
    const rnd = seeded(2026), kinds = Object.keys(TREES), wood = Object.fromEntries(kinds.map((q) => [q, []])), shrubs = [], benches = [], bins = [], tree = (q, x, h, z, s) => wood[q].push([x, h, z, rnd() * 6.283, s]);
    const lawn = C.lawn, kerb = texture(plain('#e2e2d6'), 'roof');
    parks.forEach(([x, z], n) => { k.studs ? world.add(mesh(G.box(5.2, 0.18, 5.2), lawn, x, 0.11, z)) : world.add(mesh(G.cyl(2.8, 2.86, 0.16, 48), kerb, x, 0.1, z), mesh(G.cyl(2.62, 2.62, 0.18, 48), lawn, x, 0.11, z)); const turn = rnd() * 6.283, mix = [['plane', 'blossom', 'plane', 'ginkgo'], ['ginkgo', 'plane', 'poplar', 'poplar'], ['blossom', 'plane', 'poplar', 'blossom']][n % 3];
      mix.forEach((q, i) => { const a = turn + i * 1.35, r = i === 1 ? 0.5 : 1.75; tree(q, x + Math.cos(a) * r, 0.18, z + Math.sin(a) * r, (q === 'plane' ? 1.1 : 0.95) + rnd() * 0.25); }); for (let i = 0; i < 6; i++) { const a = turn + 0.6 + i * 1.02 + rnd() * 0.3, r = 2.2 - (i % 2) * 0.9; shrubs.push([x + Math.cos(a) * r, 0.18, z + Math.sin(a) * r, rnd() * 6, 0.8 + rnd() * 0.5]); }
      const a = turn + 4.75; benches.push([x + Math.cos(a) * 1.7, 0.2, z + Math.sin(a) * 1.7, H - a, 1]); bins.push([x + Math.cos(a + 0.45) * 1.8, 0.2, z + Math.sin(a + 0.45) * 1.8]); });
    pits.forEach(([x, h, z], i) => tree(['poplar', 'ginkgo', 'blossom', 'poplar', 'plane'][i % 5], x, h, z, 0.68 + rnd() * 0.14));
    for (let i = 0; i < 58; i++) { // the green belt between the ring road and the edge
      const long = EDGE.x1 - EDGE.x0, wide = EDGE.z1 - EDGE.z0, u = rnd() * (long + wide) * 2, o = 1.5 + rnd() * (MARGIN - 3.4);
      const p = u < long ? [EDGE.x0 + u, EDGE.z0 - o] : u < 2 * long ? [EDGE.x0 + u - long, EDGE.z1 + o] : u < 2 * long + wide ? [EDGE.x0 - o, EDGE.z0 + u - 2 * long] : [EDGE.x1 + o, EDGE.z0 + u - 2 * long - wide]; tree(kinds[[0, 1, 0, 2, 1, 3, 0][i % 7]], p[0], -0.2, p[1], 0.95 + rnd() * 0.5); if (i % 2) shrubs.push([p[0] + 0.9, -0.2, p[1] + 0.5, rnd() * 6, 1 + rnd() * 0.5]);
    }
    const leafMap = (leafPic ??= STREET.leafPicture()), white = { value: 0 }, dressed = {}; const plant = (q, geo, list) => { const { m, shade, U } = leafMaterial(q, leafMap, { white }), im = many(geo, m, list, true); im.customDepthMaterial = shade; dressed[q] = U; }; for (const q of kinds) plant(q, TREES[q](), wood[q]); plant('shrub', makeShrub(), shrubs);
    many(makeBench(), own(), benches, true); if (!k.studs) many(STREET.makeBin(), own(), bins, true), many(STREET.makePit(), own(), pits);

    /* cars: each one circles a district, so shared streets carry traffic both ways */
    const cars = [], paint = k.neon ? ['#3a4666'] : k.wall === 'white' ? [y.wall] : ['#ff5a36', '#ffffff', '#ede23d', '#3e7bfa', '#2f9e6b', '#f26fa6'];
    for (const d of Object.values(DISTRICTS)) { const [x0, x1, z0, z1] = d.box, o = 0.85, w = x1 - x0 + 2 * o, h = z1 - z0 + 2 * o; for (let i = 0; i < (k.wall === 'white' ? 2 : 4); i++) cars.push({ x: x0 - o, z: z0 - o, w, h, u: rnd() * 2 * (w + h), v: 2 + rnd() * 1.6 }); }
    const lights = (C.carLights = new T.MeshBasicMaterial({ vertexColors: true })), gloss = new T.MeshStandardMaterial({ roughness: 0.28, metalness: 0.05, envMap: studio(), envMapIntensity: 0.55 }), trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMap: studio(), envMapIntensity: 0.4 });
    const fleet = ['saloon', 'hatch', 'taxi', 'saloon', 'van', 'hatch'], sets = {}; cars.forEach((c, i) => { const q = fleet[i % 6]; (sets[q] ??= []).push(c); c.paint = q === 'taxi' ? '#ffc400' : q === 'van' ? '#ffffff' : ['#d8341c', '#f2f3f0', '#2d5fc4', '#2b2e33', '#aeb6bc', '#1f7a56'][(i * 5 + (i >> 2)) % 6]; });
    C.cars = { cars, sets: Object.entries(sets).map(([q, list]) => { const parts = CARS[q]().map((g, j) => { const m = new T.InstancedMesh(g, [gloss, trim, lights][j], list.length); m.frustumCulled = false; m.receiveShadow = j < 2; world.add(m); return m; }); list.forEach((c, i) => parts[0].setColorAt(i, new T.Color(c.paint))); return { list, parts }; }), under: new T.InstancedMesh(new T.PlaneGeometry(2.1, 1.15).rotateX(-H), new T.MeshBasicMaterial({ map: (dot ??= softDot()), color: '#1a1c1a', transparent: true, opacity: 0.55, depthWrite: false }), cars.length) }; C.cars.under.frustumCulled = false; world.add(C.cars.under);
    /* after dark: pools of lamplight, and headlights sweeping the road */
    const pools = { value: 0 }, pool = (colour, code) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { on: pools, c: { value: new T.Color(colour) } }, vertexShader: 'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `uniform float on;uniform vec3 c;varying vec2 p;void main(){${code}gl_FragColor=vec4(c*k*on,1.);}` });
    const puddle = many(new T.PlaneGeometry(6.4, 6.4).rotateX(-H), pool('#ffb84d', 'float d=length(p),k=pow(max(0.,1.-d),2.2)*.62;'), heads.map(([x, , z]) => [x, 0.075, z])); C.cars.beam = new T.InstancedMesh(new T.PlaneGeometry(4.2, 1.9).rotateX(-H).translate(2.75, 0.05, 0), pool('#fff0c8', 'float u=(p.x+1.)*.5,k=smoothstep(0.,.12,u)*pow(max(0.,1.-u),1.6)*smoothstep(1.,.1,abs(p.y)/(.3+u*.7))*.75;'), cars.length); C.cars.beam.frustumCulled = false; world.add(C.cars.beam); C.glow = { night: uNight, lamp: C.lamp, cars: lights, pools, shows: [puddle, C.cars.beam] };

    /* buildings */
    const cap = k.plates ? 0.1 : 0.14, dead = mat(k.wall === 'white' || k.neon ? earth.park : '#c9b993');
    const rubble = () => group(mesh(G.box(4.6, 0.1, 4.6), dead, 0, 0.08, 0), ...[[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].map(([x, z]) => mesh(G.box(0.18, 0.8, 0.18), INK, x, 0.5, z)), ...[-1.9, 1.9].flatMap((v) => [mesh(G.box(3.8, 0.12, 0.08), roofMat('#ff5a36'), 0, 0.75, v), mesh(G.box(0.08, 0.12, 3.8), roofMat('#ff5a36'), v, 0.75, 0)]),
      mesh(G.box(0.12, 1.1, 0.12), INK, 0, 0.6, 0.6), mesh(G.box(1.7, 1, 0.12), roofMat('#ede23d'), 0, 1.5, 0.6), mesh(G.box(1.1, 0.12, 0.16), INK, 0, 1.68, 0.6), mesh(G.box(0.8, 0.12, 0.16), INK, 0, 1.4, 0.6), mesh(G.box(0.7, 0.35, 0.5), '#d8cdb4', -1, 0.3, -0.7, [0, 0.5, 0.1]), mesh(G.box(0.5, 0.3, 0.6), '#a89b7e', 0.8, 0.28, -0.9, [0, -0.4, 0]));
    function wallMat({ wall, glass, mode, n, max, seed, kind = 0, rows = 1, pane = [0.7, FH * 2] }) {
      const m = k.gloss ? new T.MeshStandardMaterial({ roughness: mode === 2 ? 0.12 : k.gloss, envMap: studio(), envMapIntensity: mode === 2 ? 0.35 : 0.55 }) : new T.MeshLambertMaterial(); m.color = col(wall);
      const U = { uG: { value: col(glass) }, uN: { value: n }, uRows: { value: rows }, uSeed: { value: seed }, uMax: { value: max }, uMode: { value: mode }, uKind: { value: kind }, uTime, uFlow, uNight, uShut: { value: 0 }, uRes: post.res, uPane: { value: new T.Vector2(...pane) }, ...Object.fromEntries([0, 1, 2].map((i) => ['uL' + i, { value: new T.Color(y.lit?.[i] ?? '#fff') }])) };
      m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;varying float vId;varying float vTop;varying vec3 vWp,vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv;vId=float(gl_InstanceID);vTop=step(.5,abs(normal.y));vec4 wq=vec4(position,1.);vec3 wn=normal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;\n#endif\nvWp=(modelMatrix*wq).xyz;vWn=mat3(modelMatrix)*wn;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + WALL_HEAD).replace('#include <color_fragment>', '#include <color_fragment>\n' + wallCode.color).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + wallCode.glow); };
      m.userData.shut = U.uShut; m.customProgramCacheKey = () => 'wall' + (k.gloss ? 1 : 0); return m;
    }
    C.hits = [];
    BUILDINGS.forEach((b, n) => {
      b.g = new T.Group(); b.g.position.set(b.x, 0.04, b.z); world.add(b.g); b.f = b.gone = b.look = b.slabs = b.panes = b.ruin = b.studs = b.kit = b.works = b.after = undefined;
      if (b.plot || b.end != null) { b.ruin = rubble(); if (b.open) b.ruin.children.slice(-2).forEach((m) => { m.visible = false; }); b.g.add(b.ruin); }
      b.hit = new T.Mesh(G.box(1, 1, 1), new T.MeshBasicMaterial({ visible: false })); b.hit.userData.b = b; b.g.add(b.hit); C.hits.push(b.hit);
      if (b.plot) { b.maxF = 0; return; }
      b.maxF = Math.max(1, Math.round(b.total / PER_FLOOR)); const tall = b.maxF > 14, w = b.big ? 9.4 : tall ? 4.5 : 4.2, round = ROUND.includes(b.id) && !k.studs, hf = k.plates ? FH - 0.1 : FH, inn = k.plates ? 0.32 : 0;
      const over = k.plates ? 0 : k.sea ? 0.3 : 0.16, plate = k.studs ? G.box(w + over, cap, w + over) : parapet(w + over, cap, round), pane = tower(w - inn, hf, round);
      const own = b.color === '#ede23d' && k.wall !== 'white' ? '#ffd83d' : b.color, pale = '#fff4e2', colourful = n % 3 !== 0, cols = (b.big ? 2.2 : 1) * (round ? 3.4 : 1) * (k.sea ? 3 : 6);
      const spec = { max: b.maxF, seed: n + 1, n: Math.round(cols), pane: [(w * (round ? Math.PI : 1)) / Math.round(cols), hf * 2], kind: k.sea ? 0 : n % 3,
        ...(k.wall === 'white' ? { wall: y.wall, glass: y.glass, mode: 0 } : k.wall === 'mix' ? { wall: colourful ? own : pale, glass: colourful ? (n % 2 ? pale : '#4a4668') : own, mode: 0 } : k.wall === 'brick' ? { wall: own, glass: '#ffffff', mode: 3 } : k.wall === 'dark' ? { wall: '#' + new T.Color(y.wall).lerp(new T.Color(own), 0.16).getHexString(), glass: y.glass, mode: 1 } : { wall: own, glass: own, mode: 2 }) };
      const capColor = k.wall === 'white' ? WHITE : k.wall === 'mix' ? (colourful ? pale : own) : k.wall === 'brick' ? own : k.wall === 'dark' ? spec.wall : '#' + new T.Color(own).lerp(new T.Color('#f4f1e6'), 0.7).getHexString();
      b.panes = new T.InstancedMesh(pane, wallMat(spec), b.maxF); b.slabs = new T.InstancedMesh(plate, stone(capColor), b.maxF + 1); for (const m of [b.slabs, b.panes]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; b.g.add(m); }
      if (b.shades && k.wall !== 'white') { b.panes.material.color = col('blank'); for (let i = 0; i < b.maxF; i++) b.panes.setColorAt(i, col('#' + new T.Color().setHSL(0.02 + (i / b.maxF) * 0.75, 0.85, 0.6).getHexString())); }
      b.setback = tall ? Math.round(b.maxF * 0.55) : 1e9; b.roof ??= b.top; b.top = TOPS[b.roof](b); b.g.add(b.top); b.hf = hf; b.capH = cap;
      b.plinth = group(mesh(k.sea || k.studs || !round ? G.box(w + 1.1, 0.12, w + 1.1) : G.cyl(w / 2 + 0.6, w / 2 + 0.6, 0.12, 40), k.wall === 'white' ? WHITE : k.neon ? '#39435f' : k.studs ? '#dfe4e8' : stone('#e6e1d2'), 0, k.studs ? 0.09 : 0.06, 0));
      if (!round) b.plinth.add(mesh(G.box(0.9, 0.62, 0.3), INK, 0, 0.4, w / 2), mesh(G.box(1.5, 0.12, 0.8), roofMat(own), 0, 0.78, w / 2 + 0.3)); // front door and awning
      b.g.add(b.plinth);
      if (b.wip) b.g.add(b.works = scaffold(b.maxF * (hf + (k.plates ? cap : 0)) + 1.2, b.hush));
      if (b.shut) b.g.add(b.after = closed(w));
      if (k.studs) { const s = 0.75, q = Math.floor(w / s), pts = []; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) pts.push([(i - (q - 1) / 2) * s, (j - (q - 1) / 2) * s]); b.studs = [0, 1].map(() => { const im = new T.InstancedMesh(BRICKS.stud(), mat(own), pts.length); pts.forEach(([x, z], i) => { O.position.set(x, 0, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; b.g.add(im); return im; }); }
    });
    /* air units and planters, on setback ledges and the free corners of roofs */
    if (k.flow && !k.studs) {
      const sets = { unit: [], planter: [] };
      for (const b of BUILDINGS) { b.kit = []; if (b.plot) continue; const w = b.big ? 9.4 : b.maxF > 14 ? 4.5 : 4.2, add = (q, x, z, ry, s, ledge) => { b.kit.push({ q, i: sets[q].length, x, z, ry, s, ledge }); sets[q].push(b); };
        if (b.setback < 1e8) { const r = w * 0.43 - 0.06, s = b.big ? 1.7 : 0.85; for (let q = 0; q < 4; q++) { const a = q * H; for (const o of ROUND.includes(b.id) ? [0] : b.big ? [-0.62, -0.2, 0.22, 0.62] : [-0.5, 0.4]) { const u = o * r; add((q + Math.round(o * 9)) % 3 ? 'planter' : 'unit', Math.sin(a) * r + Math.cos(a) * u, Math.cos(a) * r - Math.sin(a) * u, a, s, true); } } }
        else if (!ROUND.includes(b.id) && !['track', 'stadium', 'people'].includes(b.roof)) { const r = w / 2 - 0.45; add('unit', -r, r, 0, 0.72, false); add('planter', r - 0.12, -r + 0.02, 0, 0.72, false); } }
      const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMap: studio(), envMapIntensity: 0.3 }); C.kit = {}; O.scale.setScalar(0); O.updateMatrix();
      for (const [q, make] of [['unit', makeUnit], ['planter', makePlanter]]) { const im = new T.InstancedMesh(make(), skin, sets[q].length); for (let i = 0; i < sets[q].length; i++) im.setMatrixAt(i, O.matrix); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; world.add(im); C.kit[q] = im; }
    }
    C.clay = mat(k.neon ? y.wall : k.wall === 'white' ? earth.park : k.flow ? earth.edge : '#d6ccb8'); C.clayGlass = mat(k.neon ? y.glass : k.wall === 'white' ? earth.edge : k.flow ? earth.road : '#bfb39b');

    /* cables from the power station */
    const engine = byId.engine; C.cables = CABLES.map((id) => {
      const b = byId[id], a = new T.Vector3(engine.x + (b.x > engine.x ? 2.6 : -2.6), 9, engine.z - 2.2), z = new T.Vector3(b.x, 1.4, b.z + (b.z > engine.z ? -2.6 : 2.6)), long = a.distanceTo(z), mid = a.clone().lerp(z, 0.45); mid.y = 12 + long * 0.22;
      const c = new T.QuadraticBezierCurve3(a, mid, z), m = new T.Mesh(new T.TubeGeometry(c, 40, 0.09, 6), flat(k.neon ? y.lit[0] : y.ink ?? INK)), p = new T.Mesh(G.ball(0.34), flat('#ff5a36')); world.add(m, p); return { b, c, m, p };
    });
    Object.assign(C, { studded: !!k.studs, stone, wallMat, tops: TOPS, sun, slab, earth, world, group }); // shared with the game in game.js
    C.rail = new T.Group(); world.add(C.rail); C.trains = []; C.mat = mat; C.flat = flat; C.mesh = mesh;

    C.sky = makeSky({ world, sun, fill, post, way: y, look: k, white, ground: C.ground, trees: dressed, glow: C.glow, R, S, calm }); C.sun = sun;

    /* keep the view while the look changes; longer lenses stand further back */
    cam.fov = k.fov; far = Math.tan((16 * Math.PI) / 180) / Math.tan((k.fov * Math.PI) / 360); ctl.minDistance = 14 * far; ctl.maxDistance = 420 * far; size();
    if (!before || before.atHome) { homeFit = fit(); cam.position.copy(homeFit.pos); ctl.target.copy(homeFit.target); } else { cam.position.copy(before.target).addScaledVector(before.dir, far / before.far); homeFit = fit(); if (move) { move.p0.copy(cam.position); move.t0.copy(ctl.target); move.pos = move.target.clone().add(move.pos.clone().sub(move.target).multiplyScalar(far / before.far)); move.a = 0; } }
    S.dirty = true; R.shadowMap.needsUpdate = true; slow = 0;
  }
  const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const floorsAt = (b, t) => {
    if (b.plot || t <= b.start) return 0;
    let n = 0; for (let i = 0; i < 12; i++) n += b.m[i] * clamp(t - i, 0, 1);
    let f = Math.max(clamp((t - b.start) * 4, 0, 1), (n / b.total || 0) * b.maxF);
    if (b.end != null && t > b.end + 0.5) f *= 1 - clamp((t - b.end - 0.5) / 0.4, 0, 1);
    return f;
  };
  function grow() {
    if (!world) return; let moved = false;
    for (const b of BUILDINGS) {
      if (b.after) { const shut = S.t > 11.7 && regrow >= 1; if (b.after.visible !== shut || b.top.shut !== shut) moved = true; b.after.visible = b.top.shut = shut; (b.look?.[1] ?? b.panes.material).userData.shut.value = shut ? 1 : 0; }
      const gone = b.plot ? S.t > b.start + 0.6 : b.end != null && S.t > b.end + 0.85; if (b.ruin) b.ruin.visible = gone;
      let f = floorsAt(b, S.t); if (regrow < 1) f *= clamp(regrow * 2.2 - (b.x + b.z + 60) / 100, 0, 1); if (f === b.f && gone === b.gone) continue; b.f = f; b.gone = gone; moved = true; let h = gone ? 1.8 : 0;
      if (!b.plot) {
        const full = Math.ceil(f - 1e-6), frac = f - full + 1, solid = !K.plates; let y = 0.12, ledge = -9, caps = 0;
        for (let i = 0; i < full; i++) {
          const s = i >= b.setback ? 0.72 : 1, sy = i === full - 1 ? Math.max(0.05, frac) : 1, roof = !solid || i === full - 1 || i === b.setback - 1;
          O.rotation.set(0, 0, 0); O.scale.set(s, sy, s); O.position.set(0, y + (b.hf * sy) / 2, 0); O.updateMatrix(); b.panes.setMatrixAt(i, O.matrix); y += b.hf * sy;
          if (roof) { O.scale.set(s, 1, s); O.position.y = y + b.capH / 2; O.updateMatrix(); b.slabs.setMatrixAt(caps++, O.matrix); } if (roof && !solid) y += b.capH; if (i === b.setback - 1) ledge = y;
        }
        if (solid && full) y += b.capH;
        b.panes.count = full; b.slabs.count = caps; b.panes.instanceMatrix.needsUpdate = b.slabs.instanceMatrix.needsUpdate = true;
        const on = f > 0.01; b.top.visible = b.plinth.visible = b.panes.visible = b.slabs.visible = on; b.top.position.y = K.studs ? y + 0.1 : y; b.top.scale.setScalar(clamp(f * 1.2, 0.01, 1) * (b.big ? 1 : 0.95)); if (on) h = y + (b.big ? 5.5 : HEADROOM[b.roof] ?? 3.6);
        if (b.works) { b.works.visible = on; const up = b.works.fit(y); if (on) h = Math.max(h, up); }
        for (const e of b.kit ?? []) { const show = on && (e.ledge ? full > b.setback : full >= b.maxF - 1); O.position.set(b.x + e.x, 0.04 + (e.ledge ? ledge + b.capH : y), b.z + e.z); O.rotation.set(0, e.ry, 0); O.scale.setScalar(show ? e.s : 0); O.updateMatrix(); C.kit[e.q].setMatrixAt(e.i, O.matrix); C.kit[e.q].instanceMatrix.needsUpdate = true; }
        if (b.studs) { const up = full > b.setback; b.studs[0].visible = on; b.studs[0].position.y = y; b.studs[0].scale.set(up ? 0.72 : 1, 1, up ? 0.72 : 1); b.studs[1].visible = up; b.studs[1].position.y = ledge + b.capH; }
      }
      b.h = h; b.hit.visible = h > 0; b.hit.scale.set(b.big ? 11 : 5.4, Math.max(0.1, h), b.big ? 11 : 5.4); b.hit.position.y = h / 2;
    }
    if (moved) R.shadowMap.needsUpdate = true;
  }

  /* train lines run in the lanes between plots, never through a building */
  const laneX = (c) => (c === 3 ? street.x : X(c) + P / 2);
  const laneZ = (b) => (b.big ? b.z + P : b.row === 3 ? street.z1 : b.row === 5 ? street.z2 : Z(b.row) + P / 2);
  function line(l) {
    if (!world) return; const { rail, mesh, flat } = C; let trains = C.trains = [];
    rail.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); } }); rail.clear(); S.dirty = true; dim(l); if (!l) return;
    const pts = [], stops = l.s.map((id) => byId[id]), y = 0.75;
    stops.forEach((b, i) => {
      const z = laneZ(b);
      if (i) { const a = stops[i - 1], za = laneZ(a); if (Math.abs(za - z) > 0.1) { const lo = Math.min(a.col, b.col), hi = Math.max(a.col, b.col), c = clamp(hi > lo ? (b.col > a.col ? b.col - 1 : b.col) : b.col === 6 ? 5 : b.col, 0, 5); pts.push([laneX(c), za], [laneX(c), z]); } }
      pts.push([b.x, z]);
    });
    const v = pts.map(([x, z]) => new T.Vector3(x, y, z)).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 0.05), path = new T.CurvePath();
    let at = v[0];
    for (let i = 1; i < v.length; i++) {
      const n = v[i + 1], p = v[i]; if (!n) { path.add(new T.LineCurve3(at, p)); break; }
      const r = Math.min(1.2, p.distanceTo(v[i - 1]) / 2, p.distanceTo(n) / 2), a = p.clone().add(v[i - 1].clone().sub(p).setLength(r)), b = p.clone().add(n.clone().sub(p).setLength(r));
      if (at.distanceTo(a) > 0.01) path.add(new T.LineCurve3(at, a)); path.add(new T.QuadraticBezierCurve3(a, p, b)); at = b;
    }
    const m = flat(l.color);
    for (const c of path.curves) rail.add(new T.Mesh(new T.TubeGeometry(c, c.isLineCurve3 ? 1 : 8, 0.36, 10), m));
    for (const b of stops) rail.add(mesh(G.cyl(1.05, 1.05, 0.5, 28), flat(INK), b.x, y + 0.1, laneZ(b)), mesh(G.cyl(0.68, 0.68, 0.6, 28), flat('#fff'), b.x, y + 0.12, laneZ(b)));
    for (let i = 0; i < 3; i++) { const t = group(mesh(G.box(2.2, 0.9, 1), '#fff', 0, 0, 0), mesh(G.box(1.8, 0.36, 1.06), INK, 0, 0.12, 0)); rail.add(t); trains.push(t); }
    trains.path = path; trains.len = path.getLength(); path.getPointAt(0);
  }

  /* a chosen line keeps its stops in full colour and turns the rest to plain clay */
  function dim(l) { for (const b of BUILDINGS) if (b.slabs) { const off = l && !l.s.includes(b.id); b.look ??= [b.slabs.material, b.panes.material]; b.slabs.material = off ? C.clay : b.look[0]; b.panes.material = off ? C.clayGlass : b.look[1]; if (b.studs) for (const q of b.studs) q.material = off ? C.clay : b.look[0]; } }

  /* camera */
  let W = 1, Hh = 1, move = null, homeFit = null;
  const phone = () => W <= 700, inset = () => (S.game ? { t: phone() ? 90 : 40, b: phone() && !$('card').hidden ? $('card').offsetHeight + 130 : 130, l: 0, r: phone() || $('card').hidden ? 0 : 396 } : phone() && $('card').className === 'end' ? { t: 74, b: $('card').offsetHeight + 12, l: 0, r: 0 } : S.run ? (phone() ? { t: 150, b: $('card').offsetHeight + 16, l: 0, r: 0 } : { t: 120, b: 110, l: 24, r: 396 }) : phone() ? { t: 240, b: $('card').hidden ? $('dock').offsetHeight + 10 : Hh * 0.5, l: 0, r: 0 } : { t: W < 1000 ? 190 : 130, b: $('dock').offsetHeight + 8, l: 24, r: $('card').hidden ? 24 : 396 });
  let slide = null; // how far the picture sits off centre to clear the card; it glides when the layout changes
  function shift(now) { const i = inset(), to = [(i.r - i.l) / 2, (i.b - i.t) / 2]; if (!slide || now || calm) slide = { x: to[0], y: to[1] }; slide.to = to; offset(); }
  function offset() { cam.setViewOffset(W, Hh, Math.round(slide.x), Math.round(slide.y), W, Hh); }
  function glide(dt) { const [x, y] = slide.to; if (slide.x === x && slide.y === y) return; const k = 1 - Math.exp(-dt * 5); slide.x += (x - slide.x) * k; slide.y += (y - slide.y) * k; if (Math.abs(slide.x - x) + Math.abs(slide.y - y) < 0.5) [slide.x, slide.y] = [x, y]; offset(); }
  const facing = () => (W / Hh < 0.95 ? 0.42 : 0.92); // which way the city is first seen from
  function fit() {
    const i = inset(), az = facing(), pol = W / Hh < 0.95 ? (K.neon ? 1.02 : 0.86) : K.neon ? 1.29 : 0.98, dir = new T.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az)), target = new T.Vector3(0, 2, -1);
    const c = new T.PerspectiveCamera(cam.fov, W / Hh, 1, 9000), kx = (W - i.l - i.r) / W, ky = (Hh - i.t - i.b) / Hh, p = new T.Vector3(); let d = 60 * far;
    const pts = []; for (const x of [EDGE.x0 - 3, EDGE.x1 + 3]) for (const z of [EDGE.z0 - 3, EDGE.z1 + 3]) pts.push([x, 0, z]); for (const b of BUILDINGS) pts.push([b.x, b.maxF * FH + 3, b.z]);
    for (; d < 420 * far; d += 3 * far) { c.position.copy(target).addScaledVector(dir, d); c.lookAt(target); c.updateMatrixWorld(); c.updateProjectionMatrix(); if (pts.every((q) => { p.set(...q).project(c); return Math.abs(p.x) < kx * 0.98 && Math.abs(p.y) < ky * 1.02; })) break; }
    return { target, pos: target.clone().addScaledVector(dir, d) };
  }
  const go = (pos, target) => { shiftTo = 0; if (calm) { cam.position.copy(pos); ctl.target.copy(target); move = null; } else move = { p0: cam.position.clone(), t0: ctl.target.clone(), pos, target, a: 0, ms: 1500 }; };
  let shiftTo = 0;
  const home = () => { homeFit = fit(); go(homeFit.pos, homeFit.target); shift(); };
  function fly(b, az) { // az: compass angle to look from, for stops that need a clear view
    shift(); const h = Math.max(2, b.plot ? 1 : b.h || 2), t = new T.Vector3(b.x, h * 0.5, b.z), dir = cam.position.clone().sub(ctl.target); dir.y = 0; if (b.sky) dir.set(b.x, 0, b.z); else if (az != null) dir.set(Math.sin(az), 0, Math.cos(az)); dir.normalize(); // the sky view looks in from the edge of town
    const tilt = b.sky ? [1, 0.02] : b.h < 5 ? [0.5, 0.86] : [0.8, 0.58]; // low for the sky, steep for plots hidden behind towers
    const d = Math.max(phone() ? 34 : 30, h * (phone() ? 5.4 : 3.9)) + (b.big ? 14 : 0), e = d * far; go(t.clone().addScaledVector(dir, e * tilt[0]).add(new T.Vector3(0, e * tilt[1], 0)), t);
  }
  ctl.addEventListener('start', () => { move = null; });
  let ratio = Math.min(devicePixelRatio, innerWidth < 700 ? 2 : 1.75), slow = 0; const floor = Math.min(devicePixelRatio, 1.3);
  function size() { W = innerWidth; Hh = innerHeight; R.setPixelRatio(ratio); R.setSize(W, Hh, false); post.size(W, Hh, ratio); cam.aspect = W / Hh; shift(true); cam.updateProjectionMatrix(); }

  /* pointing */
  const ray = new T.Raycaster(), mouse = new T.Vector2(); let down = null;
  const at = (e) => { mouse.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / Hh) * 2); ray.setFromCamera(mouse, cam); return ray.intersectObjects(C.hits.filter((h) => h.visible), false)[0]?.object.userData.b ?? null; };
  let hover = null;
  canvas.addEventListener('pointerdown', (e) => { down = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; });
  canvas.addEventListener('pointerup', (e) => { if (S.game || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9 || performance.now() - down[2] > 600) return; const b = at(e); if (S.run) { if (b) { S.sel = b; fly(b); S.dirty = true; } return; } if (S.tour >= 0) { if (b) { endTour(); pick(b); } } else if (b) { pick(b); if (b.sky) nextWay(); } else if (S.sel && !S.line) pick(null); });
  canvas.addEventListener('pointermove', (e) => { if (S.game || e.pointerType !== 'mouse' || e.buttons) return; hover = at(e); canvas.classList.toggle('hit', !!hover); });
  canvas.addEventListener('pointerleave', () => { hover = null; });

  /* labels, most important first, dropped where they would overlap */
  const name = (b) => { const e = el('span', { textContent: b.hush ? '' : b.n }); if (b.wip) e.prepend(el('i', { className: 'i-hat' })); return e; }; // one still under wraps shows only the hard hat
  const tags = [...Object.values(DISTRICTS).map((d) => ({ d, e: el('span', { className: 'area', textContent: d.name }) })), ...BUILDINGS.map((b) => ({ b, e: name(b) }))]; for (const t of tags) { $('labels').append(t.e); t.w = t.e.offsetWidth; t.h = t.e.offsetHeight; }
  const measure = () => tags.forEach((t) => { t.w = t.e.offsetWidth; t.h = t.e.offsetHeight; }); document.fonts?.addEventListener('loadingdone', measure);
  const V = new T.Vector3(), clip = new T.Vector4(), rise = new T.Vector4(), VP = new T.Matrix4(), poleGeo = new T.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), poleMat = new T.MeshBasicMaterial({ color: '#ffd500', vertexColors: true, transparent: true, depthWrite: false });
  { const p = poleGeo.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) c.set([1, 1, 1, p.getY(i) > 0.5 ? 0.95 : 0.4], i * 4); poleGeo.setAttribute('color', new T.BufferAttribute(c, 4)); } // yellow glass, thinning out as it comes down over the city
  for (const t of tags) { t.pole = new T.Mesh(poleGeo, poleMat); t.pole.visible = false; }
  const STEP = 7;
  /* each name flies on a pole: a building's just above its roof, a district's above the whole skyline. A name that would cover another goes higher; a district with no sky left comes down instead */
  function label() {
    const dist = cam.position.distanceTo(ctl.target), near = dist < (phone() ? 75 : 85) * far, boxes = [], open = !$('card').hidden, ui = [$('tools'), !open && document.querySelector('header'), !(open && phone()) && $('dock'), document.querySelector('#dock .brick'), $('card'), $('year'), $('gtools')].filter(Boolean).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    const rank = (t) => (t.b ? (t.b === S.sel ? 0 : t.b === hover ? 1 : S.line?.s.includes(t.b.id) ? 2 : near && !S.line ? 4 + V.set(t.b.x, 0, t.b.z).distanceTo(ctl.target) / 100 : 99) : S.line ? 99 : near ? 99 : 3);
    VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); let sky = Hh;
    for (const b of BUILDINGS) if (b.h > 0) sky = Math.min(sky, ((1 - V.set(b.x, b.h, b.z).project(cam).y) / 2) * Hh);
    for (const z of [EDGE.z0, EDGE.z1]) for (const x of [EDGE.x0, EDGE.x1]) sky = Math.min(sky, ((1 - V.set(x, 3, z).project(cam).y) / 2) * Hh);
    for (const t of tags) t.r = S.game ? 99 : rank(t);
    if (!tags[0].w && !S.game) measure(); // sizes read as zero while the names are hidden, as they are when the page opens
    for (const t of [...tags].sort((a, b) => a.r - b.r || (a.d && b.d ? a.d.x - b.d.x : 0))) {
      let ok = t.r < 90 && (!t.b || t.b.h > 0);
      if (ok) {
        const [bx, by, bz] = t.b ? [t.b.x, t.b.h - 0.4, t.b.z] : [t.d.x, 0.1, (Z(t.d.at[1]) + Z(t.d.at[1] + t.d.size[1] - 1)) / 2]; clip.set(bx, by, bz, 1).applyMatrix4(VP); rise.set(0, 1, 0, 0).applyMatrix4(VP); ok = clip.w > 0;
        const foot = ((1 - clip.y / clip.w) / 2) * Hh, first = t.b ? foot - 30 : sky - 16; let fit = null;
        for (let n = 0; ok && n < (t.b ? 26 : 70) && !fit; n++) {
          const y = first - (n < 26 ? n : 25 - n) * STEP, q = 1 - (y / Hh) * 2, h = (q * clip.w - clip.y) / (rise.y - q * rise.w); if (!(h > 0 && h < 420)) continue; // how tall the pole must be for the name to sit here
          const x = Math.round((((clip.x + h * rise.x) / (clip.w + h * rise.w) + 1) / 2) * W - t.w / 2), top = y - t.h, hit = (o) => x < o.right + 6 && x + t.w > o.left - 6 && top < o.bottom + 4 && y > o.top - 4;
          if (x < 4 || x + t.w > W - 4 || top < 4) continue; if (!boxes.some(hit) && !ui.some(hit)) fit = { x, y, top };
        }
        ok = !!fit;
        if (ok) {
          boxes.push({ left: fit.x, right: fit.x + t.w, top: fit.top, bottom: fit.y }); const up = foot - fit.y; t.up = t.on && !calm ? t.up + (up - t.up) * 0.3 : up; if (Math.abs(t.up - up) < 0.5) t.up = up;
          const y = foot - t.up, q = 1 - (y / Hh) * 2, h = (q * clip.w - clip.y) / (rise.y - q * rise.w), x = (((clip.x + h * rise.x) / (clip.w + h * rise.w) + 1) / 2) * W - t.w / 2; t.e.style.transform = `translate(${x.toFixed(1)}px,${(y - t.h).toFixed(1)}px)`;
          const px = (2 * Math.tan((cam.fov * Math.PI) / 360) * clip.w) / Hh; t.pole.position.set(bx, by, bz); t.pole.scale.set(px * 0.9, Math.max(0.01, h), px * 0.9);
        }
      }
      if (t.pole.parent !== world) world.add(t.pole); t.pole.visible = ok;
      if (ok !== t.on) { t.on = ok; t.e.classList.toggle('on', ok); }
    }
  }

  /* ---------- loop ---------- */
  const ease = (a) => (a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2); let last = 0, clock = 0, frame = 0;
  function traffic(dt) {
    const { cars, sets, under, beam } = C.cars, busy = Math.min(1, S.t / 5), R0 = 1.1; // corners are driven round, not snapped
    cars.forEach((c, i) => {
      c.u = (c.u + dt * c.v) % (2 * (c.w + c.h)); let u = c.u, side = 0; const long = [c.w, c.h, c.w, c.h]; while (u >= long[side]) u -= long[side++]; const L = long[side], turn = u < R0 ? (u / R0) * 0.5 - 0.5 : u > L - R0 ? ((u - L + R0) / R0) * 0.5 : 0, inn = Math.abs(turn) * R0 * 0.55;
      const [x, z] = [[u, inn], [c.w - inn, u], [c.w - u, c.h - inn], [inn, c.h - u]][side]; O.position.set(c.x + x, -0.1, c.z + z); O.rotation.set(0, -(side + turn) * H, 0); O.scale.setScalar(i % 4 < busy * 4 ? 1 : 0); O.updateMatrix(); (c.at ??= new T.Matrix4()).copy(O.matrix); O.position.y = -0.055; O.updateMatrix(); under.setMatrixAt(i, O.matrix);
    });
    for (const { list, parts } of sets) for (const m of parts) { list.forEach((c, i) => m.setMatrixAt(i, c.at)); m.instanceMatrix.needsUpdate = true; } under.instanceMatrix.needsUpdate = true; if (beam.visible) { cars.forEach((c, i) => beam.setMatrixAt(i, c.at)); beam.instanceMatrix.needsUpdate = true; }
  }
  function draw(now) {
    if (!world) return; const gap = now - last, dt = Math.min(0.05, gap / 1000 || 0); last = now; if (!calm) clock += dt; frame++;
    /* a slow device gets fewer pixels, not fewer frames */
    if (gap < 400) { slow = slow * 0.95 + gap * 0.05; if (frame % 60 === 0 && slow > 34 && ratio > floor) { ratio = Math.max(floor, ratio * 0.85); slow = 0; size(); } }
    if (S.playing) { setT(S.t + dt * 0.62); if (S.t >= 12) { stop(); S.arrived?.(); } }
    tick(dt); if (regrow < 1) { regrow = Math.min(1, regrow + dt / 1.5); S.dirty = true; } if (S.dirty) { S.dirty = false; grow(); }
    const held = S.game?.frame(dt, clock); if (held) move = null; glide(dt);
    if (move) { move.a = Math.min(1, move.a + (dt * 1000) / move.ms); const e = ease(move.a); cam.position.lerpVectors(move.p0, move.pos, e); ctl.target.lerpVectors(move.t0, move.target, e); if (move.a === 1) move = null; }
    if (!held) { ctl.update(); if (!move) { ctl.target.x = clamp(ctl.target.x, -34, 34); ctl.target.z = clamp(ctl.target.z, -44, 44); ctl.target.y = clamp(ctl.target.y, 0, 22); } }
    const d = cam.position.distanceTo(ctl.target); cam.near = K.neon ? Math.max(0.5, d * 0.12) : K.sea ? d * 0.4 : Math.max(0.5, d - 140); cam.far = d + (K.neon ? 2200 : K.sea ? 700 : 300); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (world.fog) { world.fog.near = d + 50; world.fog.far = d + 420; }
    uTime.value = clock; if (C.pond) { C.pond.material.uniforms.t.value = clock; C.pond.material.uniforms.near.value = d; } if (!calm) BUILDINGS.forEach((b, i) => { if (b.top?.tick && b.top.visible && b.f > 0) { b.top.tick(clock + i * 1.37); b.works?.tick(clock + i); if (b.after?.visible) b.after.tick(clock); } }); traffic(calm ? 0 : dt); C.sky.tick(dt, clock, ctl.target, d, cam, facing());
    const engine = byId.engine, live = S.line?.id === 'l1' || S.sel === engine; C.cables.forEach((c, i) => { const on = live && engine.f > 0 && c.b.f > 0; c.m.visible = c.p.visible = on; if (on) c.p.position.copy(c.c.getPoint((clock * 0.35 + i * 0.17) % 1)); });
    const { trains } = C; trains.forEach((t, i) => { const L = trains.len, u = (clock * 5 + (i * 2 * L) / 3) % (2 * L), f = clamp((u > L ? 2 * L - u : u) / L, 0, 1), p = trains.path.getPointAt(f), q = trains.path.getTangentAt(f); t.position.set(p.x, p.y + 0.75, p.z); t.rotation.y = -Math.atan2(q.z, q.x); });
    post.render(world, cam, clock); if (frame % 2) label();
  }
  addEventListener('resize', () => { const was = !S.game && !S.sel && !move; ratio = Math.min(devicePixelRatio, innerWidth < 700 ? 2 : 1.75); size(); if (was) { homeFit = fit(); cam.position.copy(homeFit.pos); ctl.target.copy(homeFit.target); } });
  R.setAnimationLoop(draw);
  return { load, again: () => { regrow = calm ? 1 : 0; S.dirty = true; }, fly, home, line, grow, R, cam, ctl, draw, shift, at, canvas, parts: () => C };
}
