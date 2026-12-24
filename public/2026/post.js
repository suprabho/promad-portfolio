// Draws the scene to a texture, then finishes it in the chosen look: ambient shade, inks and halftone, big pixels, bloom or miniature focus.
import * as T from './vendor/three.module.min.js';

const VERT = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const HEAD = `#ifndef SPIN
#define SPIN hash(gl_FragCoord.xy)
#endif
#define TAPS ${innerWidth < 700 ? 7 : 12}
precision highp float; varying vec2 u;
uniform sampler2D tC,tD,tB,tA,tO; uniform vec2 res; uniform mat4 invP; uniform float zn,zf,pix,time,dpr; uniform vec3 bg,c0,c1,c2; uniform vec2 disc;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float raw(vec2 p){return texture2D(tD,p).r;}
float lin(float d){return zn*zf/(zf-d*(zf-zn));}
vec3 vp(vec2 p){vec4 q=invP*vec4(vec3(p,raw(p))*2.-1.,1.);return q.xyz/q.w;}
// Raw depth is linear in screen space across any flat face, so its second difference is zero except on edges.
float edge(vec2 p,float w){vec2 e=w/res;float d=raw(p);if(d>=1.)return 0.;float z=lin(d),k=z*z*(zf-zn)/(zf*zn)/(pix*z*w);
  float a=abs(raw(p+vec2(e.x,0))+raw(p-vec2(e.x,0))-2.*d),b=abs(raw(p+vec2(0,e.y))+raw(p-vec2(0,e.y))-2.*d);return smoothstep(.9,2.2,max(a,b)*k);}
float ao(vec2 p,float R,float amt){float d=raw(p);if(d>=1.)return 1.;vec3 o=vp(p),n=normalize(cross(dFdx(o),dFdy(o)));float r=R/(pix*-o.z),s=0.,a=SPIN*6.283;r=min(r,res.y*.12);
  for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS);vec3 v=vp(p+vec2(cos(a),sin(a))*r*f/res)-o;a+=2.4;float l=dot(v,v);s+=max(0.,dot(v,n)-.04)/(l+.12)*step(l,R*R*2.);}
  return clamp(1.-s*amt/float(TAPS),0.,1.);}
bool lost(vec4 c){uvec4 b=floatBitsToUint(c)&0x7f800000u;return any(equal(b,uvec4(0x7f800000u)));} // not a number: one such pixel would spread into a dark block when blurred
vec3 lum3(vec3 c){return vec3(dot(c,vec3(.2126,.7152,.0722)));}
void put(vec3 c){gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}
`;
const FINISH = {
  paper: `void main(){vec4 s=texture2D(tC,u);vec3 b=bg*(1.08-.35*length(u-vec2(.62,.62)));vec3 c=s.rgb+(1.-s.a)*b;
    c*=mix(vec3(1.),vec3(ao(u,2.6,2.2)),.8);float g=noise(gl_FragCoord.xy/dpr*.9)+noise(gl_FragCoord.xy/dpr*vec2(.13,.5));c*=.965+.035*g;put(c);}`,
  print: `
    vec3 ink(vec2 p){vec4 s=texture2D(tC,p);float r=distance(p*vec2(res.x/res.y,1.),vec2(res.x/res.y*.66,.66));float o=smoothstep(.302,.3,r);
      vec3 c=s.rgb+(1.-s.a)*vec3(disc*o,1.);float k=max(c.b,.002);return vec3(clamp(c.rg/k,0.,1.),clamp((1.-pow(k,.5))*1.15-.1,0.,1.));}
    float dots(float v,float ang,float sz){vec2 q=gl_FragCoord.xy/dpr/sz;float s=sin(ang),c=cos(ang);q=mat2(c,-s,s,c)*q;float d=length(fract(q)-.5),w=.7/(sz*dpr);v=clamp(v,0.,1.);return v<.04?0.:max(smoothstep(-w,w,sqrt(v)*.72-d),smoothstep(.9,.97,v));}
    void main(){vec2 px=dpr/res;float wob=noise(u*3.)-.5;vec2 a=vec2(2.1+wob,-1.3)*px,b=vec2(-1.6,-1.8+wob)*px;
      vec3 c=bg;float m=.86+.14*noise(gl_FragCoord.xy/dpr*1.3);
      c*=mix(vec3(1.),c1,dots(ink(u+b).y,.0,3.2)*m);
      c*=mix(vec3(1.),c0,dots(ink(u+a).x,1.31,3.2)*m);
      float tone=ink(u).z,line=edge(u,dpr*.7);
      c=mix(c,c*c2*.55+c2*.45,max(dots(tone,.785,3.4),line)*(.9+.1*m));
      c*=.985+.015*hash(gl_FragCoord.xy);put(c);}`,
  pixel: `uniform vec3 pal[28];uniform int np;uniform float cell,mono;uniform vec3 tint;
    float bay(vec2 p){p=mod(p,4.);float x=p.x,y=p.y;vec2 a=mod(p,2.),b=floor(p/2.);return (4.*(2.*abs(a.x-a.y)+a.y)+(2.*abs(b.x-b.y)+b.y)+.5)/16.;}
    void main(){vec2 q=floor(gl_FragCoord.xy/cell),p=(q+.5)/res;vec3 c=texture2D(tC,p).rgb*tint;c=pow(clamp(c,0.,1.),vec3(1./2.2));
      c=mix(lum3(c),c,1.28);c=mix(c,lum3(c)*1.02,mono);c+=(bay(q)-.5)*mix(.055,.13,mono);
      vec3 best=pal[0];float bd=9.;for(int i=0;i<28;i++){if(i>=np)break;vec3 d=(c-pal[i])*vec3(.9,1.2,.8);float l=dot(d,d);if(l<bd){bd=l;best=pal[i];}}
      float e=edge(p,1.);if(e>.75)best=mix(best,pal[0],.42);gl_FragColor=vec4(best,1.);}`,
  night: `void main(){vec3 c=texture2D(tC,u).rgb+texture2D(tB,u).rgb*1.15;c*=ao(u,2.2,1.1);c*=1.12-.5*pow(length(u-.5),2.);c=c*(1.+c*.12)/(1.+c*.42);c+=(hash(gl_FragCoord.xy+time)-.5)*.006;put(c);}`,
  // corner shade at half size, in a 4x4 pattern that the last pass averages away, so it is smooth and costs less
  shade: `void main(){gl_FragColor=vec4(vec3(ao(u,2.4,2.)),1.);}`,
  aura: `float soft(vec2 p){float z=lin(raw(p)),s=0.,w=0.;vec2 e=2./res;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.)*e;float k=1./(.004+abs(lin(raw(p+o))-z)/z);s+=texture2D(tO,p+o).r*k;w+=k;}return s/w;}
    uniform float night,mist,far,flash,show,tilt;uniform vec3 orb;
    void main(){vec4 s=texture2D(tC,u),t=texture2D(tB,u);if(lost(s))s=vec4(0.);if(tilt>0.)s=mix(s,t,tilt*smoothstep(.27,.56,abs(u.y-.52)));vec3 b=texture2D(tA,u).rgb;float open=clamp(1.-s.a,0.,1.);
    if(open>.01){vec3 sky=b;vec2 g=gl_FragCoord.xy/dpr/3.,i=floor(g);float h=hash(i);sky+=night*step(.9972,h)*smoothstep(.5,.05,length(fract(g)-.5))*(.55+.45*sin(time*(1.+h*3.)+h*900.))*vec3(.9,.93,1.); // stars
      vec2 q=(u-orb.xy)*vec2(res.x/res.y,1.);float d=length(q),r=.034;vec3 face=orb.z>.5?vec3(.97,.96,.88)*(1.-.16*smoothstep(.35,.6,noise(q*95.+3.))):vec3(1.,.93,.72);sky+=show*(orb.z>.5?vec3(.3,.34,.6):vec3(1.,.55,.25))*exp(-d*9.)*.5;sky=mix(sky,face,show*smoothstep(r+.0015,r-.0015,d));b=mix(b,sky,1.);} // the low sun, or the moon
    vec3 c=s.rgb+open*b;c*=mix(vec3(1.),mix(vec3(.3,.26,.34),vec3(1.),open>.99?1.:soft(u)),.72*(1.-open));vec3 roll=.55+.42*(1.-exp(-max(c-.55,0.)/.5));c=mix(mix(c,roll,step(.55,c)),c,max(open,night)); // whites keep their shape
    if(mist>.01){float z=lin(raw(u)),f=smoothstep(far-34.,far+62.,z)*.8+.16*noise(u*vec2(3.5,6.)+time*.06);c=mix(c,mix(b,vec3(mix(.92,.2,night)),.45),clamp(f*mist,0.,.86)*(1.-open));}
    c+=flash;c+=(tilt>0.?max(t.rgb-.92,0.):t.rgb)*mix(.16,.85,night); // the toy look keeps its blur whole, for the shallow focus of a miniature
    c*=.996+.008*hash(gl_FragCoord.xy);put(c);}`,
};
const FLOW = `varying vec2 u;uniform vec3 f0,f1,f2,f3;uniform float time,asp;
  void main(){vec2 p=(u-.5)*vec2(asp,1.)*1.5;float t=time*.09+2.4;for(int i=1;i<5;i++){float k=float(i);p+=vec2(sin(p.y*k*1.1+t*1.7+k),cos(p.x*k*1.3-t*1.3+k*2.))*.42/k;}
  float a=.5+.5*sin(p.x*1.6+t),b=.5+.5*sin(p.y*1.9-t*.8+1.);vec3 c=mix(f3,f1,a);c=mix(c,f0,smoothstep(.5,1.02,b*.75+a*.35));c=mix(c,f2,smoothstep(.6,1.08,(1.-b)*.8+(1.-a)*.3));gl_FragColor=vec4(c,1.);}`;

export function makePost(R) {
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; scene.add(quad);
  const v = () => ({ value: null }), U = { tC: v(), tD: v(), tB: v(), tA: v(), tO: v(), res: { value: new T.Vector2() }, invP: { value: new T.Matrix4() }, zn: { value: 1 }, zf: { value: 1 }, pix: { value: 1 }, time: { value: 0 }, dpr: { value: 1 },
    bg: { value: new T.Color() }, c0: { value: new T.Color() }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, disc: { value: new T.Vector2() }, pal: { value: Array.from({ length: 28 }, () => new T.Vector3()) }, np: { value: 1 }, cell: { value: 1 }, mono: { value: 0 }, tint: { value: new T.Color('#fff') }, night: { value: 0 }, mist: { value: 0 }, far: { value: 100 }, flash: { value: 0 }, show: { value: 0 }, tilt: { value: 0 }, orb: { value: new T.Vector3() } };
  const plain = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const finish = Object.fromEntries(Object.entries(FINISH).map(([k, f]) => [k, plain((k === 'shade' ? '#define SPIN ((mod(floor(gl_FragCoord.x),4.)*4.+mod(floor(gl_FragCoord.y),4.)*7.+.5)/16.)\n' : '') + HEAD + f, U)]));
  const blurU = { t: v(), dir: { value: new T.Vector2() }, cut: { value: 0 } };
  const blur = plain(`varying vec2 u;uniform sampler2D t;uniform vec2 dir;uniform float cut;bool lost(vec4 c){uvec4 b=floatBitsToUint(c)&0x7f800000u;return any(equal(b,uvec4(0x7f800000u)));}void main(){vec4 s=vec4(0.);float w=1e-5;for(int i=-6;i<=6;i++){float f=float(i),g=exp(-f*f/14.);vec4 c=texture2D(t,u+dir*f);if(lost(c))continue;c.rgb=max(vec3(0.),min(c.rgb,vec3(6.))-cut);s+=c*g;w+=g;}gl_FragColor=s/w;}`, blurU);
  const flowU = { f0: { value: new T.Color() }, f1: { value: new T.Color() }, f2: { value: new T.Color() }, f3: { value: new T.Color() }, time: { value: 0 }, asp: { value: 1 } }, flow = plain(FLOW, flowU);
  const small = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), A = small(), B = small(), F = small(), D = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); F.setSize(256, 160);
  let main = null, K = null, way = null, w = 1, h = 1;
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(scene, cam); };
  function size(W, H, ratio) {
    if (!K) return; const px = K.id === 'pixel'; U.dpr.value = ratio; const cell = Math.max(2, Math.round((W < 700 ? 2 : 2.5) * ratio)); U.cell.value = cell;
    w = px ? Math.ceil((W * ratio) / cell) : Math.round(W * ratio); h = px ? Math.ceil((H * ratio) / cell) : Math.round(H * ratio);
    main?.depthTexture.dispose(); main?.dispose();
    main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: px ? 0 : 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType), minFilter: px ? T.NearestFilter : T.LinearFilter, magFilter: px ? T.NearestFilter : T.LinearFilter });
    A.setSize(w >> 2, h >> 2); D.setSize(w >> 1, h >> 1); U.tO.value = D.texture; B.setSize(w >> 2, h >> 2); U.res.value.set(w, h); U.tC.value = main.texture; U.tD.value = main.depthTexture; U.tB.value = A.texture; U.tA.value = F.texture; flowU.asp.value = W / H;
  }
  function use(k, y) {
    K = k; way = y; U.tilt.value = k.tilt ?? 0; U.bg.value.set(y.bg ?? '#000'); (y.inks ?? []).forEach((c, i) => U['c' + i].value.set(c)); U.disc.value.set(...(y.disc ?? [0, 0]));
    if (y.pal) { U.np.value = y.pal.length; y.pal.forEach((c, i) => { const n = parseInt(c.slice(1), 16); U.pal.value[i].set((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); }); } U.mono.value = y.mono ? 1 : 0; U.tint.value.set(y.tint ?? '#fff');
    (y.flow ?? []).forEach((c, i) => flowU['f' + i].value.set(c));
  }
  function render(world, eye, clock) {
    U.time.value = flowU.time.value = clock; if (K.flow) pass(flow, F);
    R.setRenderTarget(main); R.setClearColor(0, 0); R.clear(); R.render(world, eye);
    U.invP.value.copy(eye.projectionMatrixInverse); U.zn.value = eye.near; U.zf.value = eye.far; U.pix.value = (2 * Math.tan((eye.fov * Math.PI) / 360)) / h;
    if (K.neon || K.flow) {
      const s = K.neon ? 1.5 : 0.8; blurU.cut.value = K.neon ? 0.55 : K.tilt ? 0 : 0.92;
      blurU.t.value = main.texture; blurU.dir.value.set((s * 4) / w, 0); pass(blur, B); blurU.cut.value = 0; blurU.t.value = B.texture; blurU.dir.value.set(0, (s * 4) / h); pass(blur, A);
      if (K.neon) { blurU.t.value = A.texture; blurU.dir.value.set(10 / w, 0); pass(blur, B); blurU.t.value = B.texture; blurU.dir.value.set(0, 10 / h); pass(blur, A); }
    }
    if (K.flow) { U.tO.value = null; pass(finish.shade, D); U.tO.value = D.texture; }
    pass(finish[K.flow ? 'aura' : K.id], null);
  }
  const sky = (o) => { o.flow.forEach((c, i) => flowU['f' + i].value.copy(c)); for (const n of ['night', 'mist', 'far', 'flash', 'show']) U[n].value = o[n]; U.orb.value.set(...o.orb); };
  return { size, use, render, sky, flow: F.texture, res: U.res };
}
