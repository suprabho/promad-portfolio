// The toy brick look: studs, stacked-brick trees, chunky cars and lamps. Same slots as street.js, so city.js can swap one for the other.
import * as T from './vendor/three.module.min.js';
const H = Math.PI / 2, C = new T.Color();
const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z), cyl = (r, h, n, x = 0, y = 0, z = 0) => new T.CylinderGeometry(r, r, h, n).translate(x, y, z);

/* parts are [shape, colour, leaf], welded into one; leaf = how lit a piece of foliage is, or -1 for anything else */
function weld(parts) {
  const all = parts.map(([g, c = '#ffffff', leaf = -1]) => [g.index ? g.toNonIndexed() : g, c, leaf]), n = all.reduce((s, [g]) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), lf = new Float32Array(n * 3), uv = new Float32Array(n * 2).fill(0.03); let at = 0; // 0.03 is the plain corner of the leaf picture
  for (const [g, c, leaf] of all) { const p = g.attributes.position; pos.set(p.array, at * 3); nor.set(g.attributes.normal.array, at * 3); C.set(c); for (let i = at; i < at + p.count; i++) { C.toArray(col, i * 3); lf[i * 3] = leaf; } at += p.count; }
  const out = new T.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['leaf', lf, 3], ['uv', uv, 2]]) out.setAttribute(k, new T.BufferAttribute(a, s)); return out;
}

/* one stud, sitting on y = 0; no underside, because nobody sees it */
export const stud = (r = 0.24, h = 0.13, n = 10) => { const side = new T.CylinderGeometry(r, r, h, n, 1, true).translate(0, h / 2, 0), top = new T.CircleGeometry(r, n).rotateX(-H).translate(0, h, 0); return weld([[side], [top]]); };
const topped = (w, y, s, c, leaf) => { const q = Math.max(1, Math.round(w / s)), out = []; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) out.push([stud(s * 0.31, 0.07, 8).translate((i - (q - 1) / 2) * s, y, (j - (q - 1) / 2) * s), c, leaf]); return out; };

const trunk = (h) => [box(0.26, h, 0.26, 0, h / 2, 0), '#8a5230'];
const tier = (w, h, y, leaf) => [box(w, h, w, 0, y + h / 2, 0), '#ffffff', leaf];
const drum = (r, h, y, leaf) => [cyl(r, h, 16, 0, y + h / 2, 0), '#ffffff', leaf];
export const TREES = {
  plane: () => weld([trunk(0.75), tier(1.2, 0.36, 0.7, 0.2), tier(1.65, 0.4, 1.08, 0.5), tier(1.2, 0.36, 1.5, 0.75), tier(0.62, 0.3, 1.88, 1), ...topped(0.62, 2.18, 0.31, '#ffffff', 1), ...[-0.68, 0.68].flatMap((x) => [-0.68, -0.23, 0.23, 0.68].map((z) => [stud(0.11, 0.07, 8).translate(x, 1.48, z), '#ffffff', 0.7]))]),
  ginkgo: () => weld([trunk(0.8), drum(0.62, 0.34, 0.75, 0.25), drum(0.82, 0.4, 1.11, 0.6), drum(0.56, 0.36, 1.53, 0.9), ...topped(0.5, 1.89, 0.36, '#ffffff', 1)]),
  blossom: () => weld([trunk(0.7), drum(0.7, 0.36, 0.7, 0.3), drum(0.9, 0.36, 1.08, 0.65), drum(0.6, 0.32, 1.46, 1), ...topped(0.6, 1.78, 0.34, '#ffffff', 1)]),
  poplar: () => weld([trunk(0.5), ...[[0.72, 0.1], [0.58, 0.35], [0.44, 0.6], [0.29, 0.8], [0.15, 1]].map(([r, l], i) => drum(r, 0.38, 0.45 + i * 0.4, l)), [stud(0.08, 0.1, 8).translate(0, 2.43, 0), '#ffffff', 1]]),
};
export const makeShrub = () => weld([tier(0.5, 0.26, 0, 0.5), ...topped(0.5, 0.26, 0.25, '#ffffff', 0.9)]);
export const makeBench = () => weld([[box(1.1, 0.1, 0.36, 0, 0.3, 0), '#c98a4b'], [box(1.1, 0.3, 0.09, 0, 0.5, -0.16), '#c98a4b'], [box(0.12, 0.26, 0.32, -0.4, 0.13, 0), '#3d4650'], [box(0.12, 0.26, 0.32, 0.4, 0.13, 0), '#3d4650']]);
export const makeLamp = () => [weld([[box(0.34, 0.14, 0.34, 0, 0.07, 0)], [cyl(0.075, 2.2, 8, 0, 1.2, 0)], [box(0.95, 0.12, 0.2, 0.38, 2.34, 0)], [stud(0.07, 0.08, 8).translate(0, 2.4, 0)]]), weld([[cyl(0.17, 0.16, 12, 0.7, 2.2, 0)]])];

/* cars, nose towards +x: [painted body, everything else, lights] */
function car({ long, high = 0.24, cab, studs, extra = [], load = [] }) {
  const L = long / 2, W = 0.7, top = 0.13 + high, [a, b, up] = cab, mid = (a + b) / 2, wide = b - a;
  return [weld([[box(long, high, W, 0, 0.13 + high / 2, 0)], [box(wide, 0.09, W - 0.04, mid, top + up + 0.045, 0)], ...[a + 0.05, b - 0.05].flatMap((x) => [-1, 1].map((s) => [box(0.08, up, 0.08, x, top + up / 2, s * (W / 2 - 0.06))])), ...load,
    ...studs.flatMap((x) => [-0.17, 0.17].map((z) => [stud(0.09, 0.06, 8).translate(x, top, z)])), ...[mid - 0.14, mid + 0.14].flatMap((x) => [-0.17, 0.17].map((z) => [stud(0.09, 0.06, 8).translate(x, top + up + 0.09, z)]))]),
    weld([[box(wide - 0.08, up, W - 0.14, mid, top + up / 2, 0), '#20303c'], [box(long - 0.1, 0.1, W - 0.12, 0, 0.11, 0), '#3d4650'], ...[-1, 1].flatMap((s) => [-1, 1].flatMap((e) => [[new T.CylinderGeometry(0.17, 0.17, 0.14, 14).rotateX(H).translate(e * L * 0.6, 0.17, s * 0.33), '#1c1d1f'], [new T.CylinderGeometry(0.08, 0.08, 0.02, 10).rotateX(H).translate(e * L * 0.6, 0.17, s * 0.41), '#dfe4e8']])), ...extra]),
    weld([-1, 1].flatMap((s) => [[box(0.05, 0.1, 0.14, L, 0.27, s * 0.22), '#fff3c4'], [box(0.05, 0.1, 0.14, -L, 0.27, s * 0.22), '#ff3b2e']]))];
}
export const CARS = {
  saloon: () => car({ long: 1.6, cab: [-0.45, 0.25, 0.2], studs: [0.42, 0.65, -0.62] }),
  hatch: () => car({ long: 1.3, cab: [-0.6, 0.15, 0.22], studs: [0.32, 0.53] }),
  taxi: () => car({ long: 1.6, cab: [-0.45, 0.25, 0.2], studs: [0.42, 0.65, -0.62], extra: [[box(0.12, 0.1, 0.3, -0.1, 0.72, 0), '#ffffff'], ...Array.from({ length: 10 }, (_, i) => [-1, 1].map((s) => [box(0.08, 0.05, 0.015, -0.36 + i * 0.08, 0.27 + (i % 2) * 0.05, s * 0.355), '#1b1c17'])).flat()] }),
  van: () => car({ long: 1.76, cab: [0.12, 0.62, 0.24], studs: [0.74], load: [[box(0.98, 0.44, 0.7, -0.39, 0.59, 0)], ...[-0.72, -0.39, -0.06].flatMap((x) => [-0.17, 0.17].map((z) => [stud(0.09, 0.06, 8).translate(x, 0.81, z)]))], extra: [-1, 1].map((s) => [box(0.8, 0.12, 0.015, -0.39, 0.58, s * 0.355), '#e3342b']) }),
};
