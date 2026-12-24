// The passing of time: weather and seasons follow the month on the timeline, light follows the hour on the slider.
import * as T from './vendor/three.module.min.js';
const { sin, cos, PI, min, max, abs, floor, exp } = Math, mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => ((x = min(1, max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x)), hue = (c) => new T.Color(c);

/* ---------- the year ---------- */
export const monthAt = (t) => min(11, max(0, Math.ceil(t - 1e-4) - 1)); // the end of a month still belongs to it
const CALM = { n: '', snow: 0, cover: 0, rain: 0, leaf: 0, petal: 0, mist: 0, cloud: 0, storm: 0 };
export const WEATHER = [
  { n: 'Snow', snow: 1, cover: 1, cloud: 0.35 }, { n: 'Frosty mist', snow: 0.12, cover: 0.5, mist: 0.75, cloud: 0.3 }, { n: 'Showers', rain: 0.55, cloud: 0.45, mist: 0.1 }, { n: 'Blossom', petal: 1 },
  { n: 'Clear skies' }, { n: 'Bright sun' }, { n: 'Storms', rain: 1, cloud: 1, storm: 1, mist: 0.15 }, { n: 'Hot days', petal: 0 },
  { n: 'First leaves', leaf: 0.35 }, { n: 'Leaf fall', leaf: 1, cloud: 0.1 }, { n: 'Foggy rain', rain: 0.65, cloud: 0.7, mist: 0.7, leaf: 0.15 }, { n: 'Snow', snow: 0.9, cover: 0.9, cloud: 0.3 },
].map((w) => ({ ...CALM, ...w }));
/* each kind of tree through the year: [shaded leaf, lit leaf, how bare] */
const winter = ['#6d5936', '#a98f58', 0.86], G = ['#24572f', '#7fb84a', 0], deep = ['#1f5230', '#6da844', 0];
const LEAF = {
  plane: [winter, winter, ['#4f8c36', '#b7da66', 0.4], ['#37803a', '#a4d05a', 0.08], G, G, deep, deep, ['#6d7f2a', '#cdb43c', 0], ['#ad4218', '#f59a2e', 0.08], ['#8c4a20', '#cf8f45', 0.55], winter],
  ginkgo: [winter, winter, ['#6f9c38', '#cde27a', 0.4], ['#48893a', '#b2d862', 0.05], G, ['#3b7a35', '#9cca55', 0], ['#377433', '#92c04e', 0], ['#4a7f33', '#a8c850', 0], ['#a48f1e', '#eed640', 0], ['#cf9012', '#ffdc3b', 0], ['#cb8c14', '#f7cf3e', 0.5], winter],
  blossom: [winter, winter, ['#dd7aa2', '#ffdfea', 0.45], ['#dd7aa2', '#ffdfea', 0], ['#5f9a45', '#c3e08a', 0], ['#2f7a3f', '#84c25c', 0], deep, deep, ['#7a6a2c', '#d79a48', 0], ['#a2302a', '#ec7050', 0.12], ['#8c3a2c', '#cf6d4a', 0.6], winter],
  poplar: Array(12).fill(['#1f4d35', '#5c9a4c', 0]), shrub: [...Array(2).fill(['#3c5f3c', '#8aa45e', 0.1]), ...Array(7).fill(['#2c6636', '#8cc152', 0]), ['#6a6a2c', '#c79a3c', 0], ...Array(2).fill(['#4a6034', '#96a254', 0.15])],
};
const ASIS = { plane: G, ginkgo: ['#c98a12', '#ffd93b', 0], blossom: ['#dd7aa2', '#ffdfea', 0], poplar: LEAF.poplar[0], shrub: LEAF.shrub[5] }; // away from the timeline: every tree at its best

/* leaves know how lit they are and in what order they fall; the bark is left alone */
export function leafMaterial(kind, map, shared) {
  const U = { dark: { value: hue(ASIS[kind][0]) }, lite: { value: hue(ASIS[kind][1]) }, bare: { value: 0 }, white: shared.white }, dress = (m, colour) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 leaf;uniform float bare;varying vec2 vLeaf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLeaf=vec2(leaf.x,normal.y);if(leaf.z>.5&&leaf.y<bare)transformed=vec3(0.,.3,0.);');
    if (colour) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 dark,lite;uniform float white;varying vec2 vLeaf;').replace('#include <color_fragment>', 'vec3 grain=diffuseColor.rgb;\n#include <color_fragment>\nif(vLeaf.x>=0.)diffuseColor.rgb=grain*mix(dark,lite,vLeaf.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.)*(.75+.25*grain.g),white*smoothstep(.15,.75,vLeaf.y));'); }; m.customProgramCacheKey = () => 'leaf' + colour; return m; };
  const m = dress(new T.MeshLambertMaterial({ vertexColors: true, map, alphaTest: 0.45 }), true), shade = dress(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.45 }), false); return { m, shade, U };
}

/* ---------- what falls: a box of weather that follows the camera ---------- */
const WRAP = 'uniform vec3 mid,room;uniform float t,much;vec3 fall(vec3 seed,vec3 v){return mid+mod(seed*room+v*t-mid,room)-room*.5;}';
function makeFall(world) {
  const R = (n, k) => Float32Array.from({ length: n * k }, () => Math.random()), U = { mid: { value: new T.Vector3() }, room: { value: new T.Vector3(60, 40, 60) }, t: { value: 0 }, px: { value: 1 }, glow: { value: 1 } }, all = {};
  const add = (k, o, m) => { o.frustumCulled = false; o.visible = false; o.renderOrder = 5; world.add(o); all[k] = { o, m }; };
  const mat = (vertexShader, fragmentShader, more = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, much: { value: 0 }, ...more }, vertexShader: WRAP + vertexShader, fragmentShader });
  { const n = 1500, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(R(n, 3), 3)); g.setAttribute('k', new T.BufferAttribute(R(n, 1), 1));
    const m = mat('attribute float k;uniform float px;varying float a;void main(){vec3 p=fall(position,vec3(.5,-2.1-k*1.6,.3)*room.y*.045);p.x+=sin(t*.9+k*40.)*room.x*.012;p.z+=cos(t*.7+k*31.)*room.x*.012;vec4 q=viewMatrix*vec4(p,1.);a=step(k,much);gl_Position=projectionMatrix*q;gl_PointSize=(.0042+.0052*fract(k*7.))*room.y*px/-q.z;}', 'uniform float glow;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(.62,.74,.9),vec3(1.),smoothstep(1.,.45,d))*glow,a*smoothstep(1.,.6,d)*.95);}'); add('snow', new T.Points(g, m), m); }
  { const n = 1100, g = new T.BufferGeometry(), s = R(n, 3), k = R(n, 1), P = new Float32Array(n * 6), K = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { P.set(s.subarray(i * 3, i * 3 + 3), (i * 2 + j) * 3); K[(i * 2 + j) * 2] = k[i]; K[(i * 2 + j) * 2 + 1] = j; } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('k', new T.BufferAttribute(K, 2));
    const m = mat('attribute vec2 k;varying float a;void main(){vec3 v=vec3(.16,-1.,.08)*room.y*(1.1+k.x*.5);vec3 p=fall(position,v)+v*k.y*.036;a=step(k.x,much)*(.25+.75*k.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', 'uniform float glow;varying float a;void main(){gl_FragColor=vec4(vec3(.36,.5,.68)*glow,a*.8);}'); add('rain', new T.LineSegments(g, m), m); }
  const flutter = (k, n, shape, colours, size) => { const g = new T.InstancedBufferGeometry().copy(shape); g.instanceCount = n; g.setAttribute('seed', new T.InstancedBufferAttribute(R(n, 4), 4));
    const m = mat(`attribute vec4 seed;varying vec3 c;varying float a;uniform vec3 c0,c1,c2;void main(){float r=seed.w,s=t*(1.4+r*2.);vec3 q=position*room.y*${size}*(.7+.6*fract(r*9.));float x=s+r*50.,y=s*.7+r*20.;q.yz=mat2(cos(x),sin(x),-sin(x),cos(x))*q.yz;q.xy=mat2(cos(y),sin(y),-sin(y),cos(y))*q.xy;vec3 p=fall(seed.xyz,vec3(.9,-.8-r*.5,.45)*room.y*.07);p.x+=sin(s)*room.x*.018;p.z+=cos(s*.8)*room.x*.018;c=mix(mix(c0,c1,step(.35,fract(r*3.))),c2,step(.7,fract(r*5.)))*(.8+.2*cos(x));a=step(r,much);gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.);}`, 'uniform float glow;varying vec3 c;varying float a;void main(){if(a<.5)discard;gl_FragColor=vec4(c*glow,1.);}', Object.fromEntries(colours.map((v, i) => ['c' + i, { value: hue(v) }]))); add(k, new T.Mesh(g, m), m); };
  const blade = new T.Shape(); blade.moveTo(-1, 0); blade.quadraticCurveTo(0, 0.75, 1, 0); blade.quadraticCurveTo(0, -0.75, -1, 0); const leaf = new T.ShapeGeometry(blade, 5), petal = new T.CircleGeometry(0.62, 7).scale(1, 0.75, 1);
  flutter('leaf', 300, leaf, ['#e0702a', '#f2b632', '#a83a20'], '.0125'); flutter('petal', 340, petal, ['#ffd3e2', '#f59dbf', '#ffffff'], '.0105'); return { U, all };
}

/* ---------- the day ---------- */
const NIGHT = ['#2b3580', '#141a45', '#3b3a94', '#0c1130'], DAWN = ['#ffd76a', '#ffb597', '#b9a8f0', '#ffe9cf'], DUSK = ['#ffa63d', '#ff8f78', '#ab9bf0', '#ffd0a0'], GREY = ['#c9d0b4', '#c2cbb8', '#9fb9b8', '#dfe3d3'];
export const skyName = (t, h) => { const n = WEATHER[monthAt(t)].n; return (h < 6 || h >= 18.6) && ['Clear skies', 'Bright sun', 'Hot days'].includes(n) ? 'Clear night' : n; };
export const hourName = (h) => { const n = ((Math.round(h * 2) / 2) % 24 + 24) % 24, a = floor(n) % 12 || 12; return a + (n % 1 ? ':30' : '') + (n < 12 ? ' am' : ' pm'); };

import { uWet, uDark } from './skin.js';
export function makeSky({ world, sun, fill, post, way, look, white, ground, trees, glow, R, S, calm }) {
  const pal = Object.fromEntries(Object.entries({ day: way.flow, NIGHT, DAWN, DUSK, GREY }).map(([k, v]) => [k, v.map(hue)])), fallen = makeFall(world), now = { ...CALM }, sunDay = hue('#fff6e8'), sunLow = hue('#ff9a4a'), moon = hue('#9fb4ff'), skyDay = hue('#ffffff'), skyNight = hue('#6f7fd6'), lowDay = hue('#d9cfc4'), lowNight = hue('#2a2a55'), flow = pal.day.map((c) => c.clone()), snowy = hue('#fbfdff'), wetTone = hue('#7f8a94'), A = new T.Color(), B = new T.Color(), at = new T.Vector3(), lit = new T.Vector3().copy(sun.position), shiny = new Map();
  const season = Object.fromEntries(Object.keys(trees).map((k) => [k, { d: hue(ASIS[k][0]), l: hue(ASIS[k][1]), b: 0 }])); let hour = S.mode === 'city' ? S.hour : 10, last = '', bareWas = 0, flash = 0, next = 6, wet = 0;
  world.traverse((o) => { for (const m of [o.material].flat()) if (m?.envMap && !shiny.has(m)) shiny.set(m, m.envMapIntensity); });
  return {
    get hour() { return hour; }, get now() { return now; },
    tick(dt, clock, target, d, cam, facing) {
      const open = S.mode === 'city' || S.mode === 'story', free = S.mode === 'city', quick = calm ? 1 : 1 - exp(-dt * 3.2), i = monthAt(S.t), w = open && S.t > 0 ? WEATHER[i] : CALM;
      for (const k in CALM) if (k !== 'n') { now[k] += (w[k] - now[k]) * quick; if (abs(now[k]) < 0.002) now[k] = 0; } now.n = w.n; wet += ((now.rain > 0.2 ? 1 : 0) - wet) * quick * 0.6;
      if (!free) hour = 10; else { const gap = (((S.hour - hour) % 24) + 24) % 24, way2 = S.sweep ? gap : gap > 12 ? gap - 24 : gap; if (abs(way2) < 0.03 || calm) { hour = S.hour; S.sweep = false; } else hour = (hour + (S.sweep ? min(way2, dt * 4.2) : way2 * min(1, dt * 14)) + 24) % 24; }
      /* light */
      const a = ((hour - 6) / 12) * PI, high = sin(a), day = step(-0.12, 0.14, high), night = 1 - step(-0.4, 0.08, high), low = step(-0.62, -0.1, high) * (1 - step(0.12, 0.62, high)), rosy = hour < 12 ? pal.DAWN : pal.DUSK, grey = now.cloud * (free || open ? 1 : 0);
      /* where the light comes from, measured from what it shines on: it rises and sets behind the city, crossing left to right */
      if (high > -0.06) at.set(-cos(a) * 88, 28 + max(0, high) * 54, -18 - 34 * low); else at.set(62, 66, -34);
      { const turn = facing * (high > -0.06 ? low : 1), c = cos(turn), s = sin(turn), { x, z } = at; at.x = x * c + z * s; at.z = z * c - x * s; } // low light is square to the way the city is first seen, so sunrise, sunset and moon are all in view
      const ax = target.x - cam.position.x, az = target.z - cam.position.z, len = (Math.hypot(ax, az) || 1) * Math.hypot(at.x, at.z), side = (at.z * ax - at.x * az) / len, ahead = (at.x * ax + at.z * az) / len, seen = step(-0.1, 0.16, ahead); // the same light as the camera sees it: how far to the right, and how far ahead
      at.add(sun.target.position);
      const dim = 1 - grey * 0.42; sun.intensity = look.power * (high > -0.06 ? day * dim : step(-0.06, -0.2, high) * 0.42); sun.color.copy(high > -0.06 ? A.copy(sunDay).lerp(sunLow, low * 0.72) : moon); fill.intensity = look.fill * mix(0.36, 1, day) * (1 - grey * 0.12); fill.color.copy(skyDay).lerp(skyNight, night).lerp(sunLow, low * 0.18); fill.groundColor.copy(lowDay).lerp(lowNight, night);
      sun.position.copy(at); if (at.distanceToSquared(lit) > (S.sweep ? 9 : 0.6)) { lit.copy(at); R.shadowMap.needsUpdate = true; }
      flow.forEach((c, k) => { c.copy(pal.day[k]).lerp(pal.GREY[k], grey * 0.62).lerp(rosy[k], low * (1 - grey * 0.4)).lerp(pal.NIGHT[k], night); });
      if (now.storm > 0.6 && !calm) { next -= dt; if (next < 0) { flash = 1; next = 7 + Math.random() * 6; } } flash *= exp(-dt * 5);
      post.sky({ flow, night, mist: now.mist, far: d, flash: flash * now.storm * 0.22, orb: high > -0.06 ? [0.5 + side * 0.42, 0.5 + high * 0.4 + max(0, ahead) * 0.1, 0] : [0.5 + side * 0.42, 0.84, 1], show: seen * (high > -0.06 ? low * 0.9 : night * (1 - grey * 0.8)) });
      glow.night.value = uDark.value = night; glow.lamp.color.copy(A.set('#fff1c2')).multiplyScalar(1 + night * 2.2); glow.cars.color.setScalar(mix(1, 2.6, night)); glow.pools.value = night; for (const m of glow.shows) m.visible = night > 0.02; for (const [m, v] of shiny) m.envMapIntensity = v * mix(1, 0.22, night);
      if (free !== (last !== '') || last !== String(night > 0.45)) { last = free ? String(night > 0.45) : ''; document.body.classList.toggle('night', free && night > 0.45); }
      /* seasons */
      white.value = now.cover; uWet.value = wet * (1 - now.cover); for (const g of ground) g.m.color.copy(g.base).lerp(wetTone, wet * (g.wet ?? 0)).lerp(snowy, now.cover * g.snow);
      let bare = 0; for (const [k, t] of Object.entries(trees)) { const s = season[k], want = look.studs && i < 2 | i > 10 ? ASIS.poplar : open && S.t > 0 ? LEAF[k][i] : ASIS[k]; // toy trees stay green under their snow
        s.d.lerp(B.set(want[0]), quick); s.l.lerp(B.set(want[1]), quick); s.b += (want[2] - s.b) * quick; t.dark.value.copy(s.d); t.lite.value.copy(s.l); t.bare.value = s.b; bare += s.b; } if (abs(bare - bareWas) > 0.12) { bareWas = bare; R.shadowMap.needsUpdate = true; }
      /* what falls */
      const { U, all } = fallen, tall = min(62, max(15, d * 0.42)); U.t.value = clock; U.room.value.set(tall * 1.9, tall, tall * 1.9); U.mid.value.copy(target); U.mid.value.y = target.y + tall * 0.3; U.px.value = post.res.value.y / (2 * Math.tan(look.fov * PI / 360)); U.glow.value = mix(1, 0.62, night); for (const k in all) { all[k].m.uniforms.much.value = now[k]; all[k].o.visible = now[k] > 0.02; }
    },
  };
}
