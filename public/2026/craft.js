// The workbench for roof pieces: many real parts, each with its own colour and finish, welded into one shape so they cost one draw.
import * as T from './vendor/three.module.min.js';
import { bevel, drum, uDark, uToy } from './skin.js';
export const PI = Math.PI, H = PI / 2, TAU = PI * 2, FONT = 'Manrope, system-ui, sans-serif';

/* finishes: colour, roughness, metalness, glow */
export const F = {
  steel: ['#c3c8cc', 0.34, 0.8], chrome: ['#eceff1', 0.14, 0.95], alu: ['#d6d9db', 0.42, 0.6], iron: ['#2b2d30', 0.48, 0.45], brass: ['#d8a53a', 0.26, 0.85], copper: ['#c4713f', 0.32, 0.8],
  black: ['#1c1d1f', 0.42, 0], rubber: ['#232426', 0.88, 0], white: ['#e9e7df', 0.42, 0], cream: ['#e6dcc3', 0.6, 0], stone: ['#c9c4b6', 0.9, 0], brick: ['#a64f38', 0.88, 0], wood: ['#a26a3a', 0.58, 0], walnut: ['#5f3a22', 0.45, 0], oak: ['#c79a63', 0.6, 0], grass: ['#5e9a45', 0.95, 0], lamp: ['#fff0c0', 0.4, 0, 1],
};
export const tone = (f, colour, r = f[1], m = f[2], g = f[3]) => [colour, r, m, g];

let env = null; export const useEnv = (e) => { env = e; };
let stuff = null;
function material() { // one material for everything: each corner of each part carries its own finish
  if (stuff) return stuff; stuff = new T.MeshStandardMaterial({ vertexColors: true, envMap: env, envMapIntensity: 0.85 });
  stuff.onBeforeCompile = (s) => { s.uniforms.uDark = uDark; s.uniforms.uToy = uToy; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fin;varying vec3 vFin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFin=fin;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFin;uniform float uDark,uToy;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(vFin.x,.2,uToy);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFin.y*(1.-uToy);diffuseColor.rgb=mix(diffuseColor.rgb,max(vec3(0.),mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,1.25)),uToy);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vFin.z*mix(.35,1.5,uDark);'); };
  stuff.customProgramCacheKey = () => 'craft'; return stuff;
}
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
export const put = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)));
/* parts are [shape, finish]; the result is one mesh */
export function solid(...parts) {
  const list = flatParts(parts); let n = 0, m = 0; for (const [g] of list) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), fin = new Float32Array(n * 3), ix = new Uint32Array(m), c = new T.Color(); let v = 0, k = 0;
  for (const [g, f] of list) { const { position: p, normal: q } = g.attributes, e = v + p.count; pos.set(p.array, v * 3); nor.set(q.array, v * 3); c.set(f[0]); for (let i = v * 3; i < e * 3; i += 3) { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; fin[i] = f[1]; fin[i + 1] = f[2]; fin[i + 2] = f[3] ?? 0; } if (g.index) for (const i of g.index.array) ix[k++] = v + i; else for (let i = v; i < e; i++) ix[k++] = i; v = e; }
  const g = new T.BufferGeometry(); for (const [name, a] of [['position', pos], ['normal', nor], ['color', col], ['fin', fin]]) g.setAttribute(name, new T.BufferAttribute(a, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); const o = new T.Mesh(g, material()); o.castShadow = o.receiveShadow = true; return o;
}
const flatParts = (a) => a.flatMap((x) => (Array.isArray(x) && x[0]?.isBufferGeometry ? [x] : Array.isArray(x) ? flatParts(x) : []));

/* shapes */
export const box = (w, h, d, ...at) => put(bevel(w, h, d), ...at);
/* small round things get fewer sides: nobody can count them */
const sides = (r, n) => Math.min(n, r < 0.04 ? 6 : r < 0.08 ? 9 : r < 0.2 ? 16 : r < 0.5 ? 26 : 99);
export const cyl = (a, b, h, n = 28, ...at) => put(drum(a, b, h, sides(Math.max(a, b), n)), ...at);
export const ball = (r, ...at) => put(new T.SphereGeometry(r, sides(r, 22), Math.ceil(sides(r, 22) * 0.7)), ...at);
export const ring = (r, t, ...at) => put(new T.TorusGeometry(r, t, t < 0.015 ? 3 : t < 0.03 ? 5 : 8, r < 0.12 ? 12 : r < 0.3 ? 20 : r < 0.5 ? 26 : 44), ...at);
export const turn = (pts, n = 40, ...at) => put(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), n), ...at); // profile from the bottom outside upwards
export const tube = (pts, r, n = 24, k = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, k);
const A = new T.Vector3(), B = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
export const rod = (a, b, r = 0.02, k = 6) => { A.set(...a); B.set(...b); const g = new T.CylinderGeometry(r, r, A.distanceTo(B), k, 1, r < 0.05); g.applyQuaternion(Q.setFromUnitVectors(UP, B.clone().sub(A).normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
export const bar = (a, b, w, h = w) => { A.set(...a); B.set(...b); const g = new T.BoxGeometry(w, A.distanceTo(B), h); g.applyQuaternion(Q.setFromUnitVectors(UP, B.clone().sub(A).normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
export function card(w, h, r) { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -H, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, H); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, H, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; }
export const slab = (shape, depth, b = 0.03, ...at) => put(new T.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, b - depth / 2), ...at);
/* a flat face with a picture on it, cut to rounded corners */
export function face(w, h, r = 0) { if (!r) return new T.PlaneGeometry(w, h); const g = new T.ShapeGeometry(card(w, h, r), 8), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; }

/* pictures, drawn once and kept; redrawn when the page's own typeface arrives */
const kept = new Map(); let waiting = false;
export function picture(key, w, h, draw) {
  if (kept.has(key)) return kept.get(key); const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const go = () => { g.save(); g.clearRect(0, 0, w, h); draw(g, w, h); g.restore(); t.needsUpdate = true; for (const c of t.copies ?? []) c.needsUpdate = true; }; go(); t.redraw = go; kept.set(key, t);
  if (!waiting && document.fonts?.load) { waiting = true; Promise.all(['500', '800'].map((n) => document.fonts.load(n + ' 40px Manrope'))).then(() => kept.forEach((x) => x.redraw())).catch(() => {}); } return t;
}
export const text = (g, s, x, y, size, colour, weight = 800, align = 'left') => { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = colour; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
export const pill = (g, x, y, w, h, r, colour) => { g.fillStyle = colour; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const lines = (g, x, y, w, n, gap, size, colour, last = 0.6) => { for (let i = 0; i < n; i++) pill(g, x, y + i * gap, w * (i === n - 1 ? last : 1 - ((i * 37) % 11) / 60), size, size / 2, colour); };
/* printed, matt surfaces, and screens, which light up at night */
export function print(geo, map, { rough = 0.7, both = false, cut = false, more = {} } = {}) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: rough, envMap: env, envMapIntensity: 0.4, side: both ? T.DoubleSide : T.FrontSide, transparent: cut, ...more })); m.castShadow = false; m.receiveShadow = true; return m; }
export function screen(geo, map, power = 0.55) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: power, roughness: 0.12, envMap: env, envMapIntensity: 0.5, color: '#8c8c8c' })); m.castShadow = false; return m; }
export function glass(geo, colour = '#dff1f6', opacity = 0.28, rough = 0.06) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: colour, roughness: rough, metalness: 0.1, envMap: env, envMapIntensity: 1.3, transparent: true, opacity, depthWrite: false })); m.castShadow = false; return m; }
export const group = (...m) => { const g = new T.Group(); g.add(...m.flat()); return g; };
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const mv = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; }; // anything that moves gives up its cast shadow
export const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const fr = (x) => x - Math.floor(x), ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x)), hump = (x) => (x > 0 && x < 1 ? 4 * x * (1 - x) : 0), mix = (a, b, k) => a + (b - a) * k;
