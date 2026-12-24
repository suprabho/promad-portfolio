// Street life: trees, shrubs, benches, lamps and cars. Each kind is one shape carrying its own colours, drawn many times over.
import * as T from './vendor/three.module.min.js';
import { join, rod } from './models.js';
const { sin, cos, PI, min, max } = Math, H = PI / 2, TAU = PI * 2;
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, C = new T.Color();
const tint = (g, c) => { C.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
/* join() keeps shape only, so colours and picture positions are carried over here */
function weld(parts) { const all = parts.map((p) => (p.index ? p.toNonIndexed() : p)), g = new T.BufferGeometry(); for (const [k, size] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['leaf', 3]]) { const n = all.reduce((s, p) => s + p.attributes.position.count * size, 0), a = new Float32Array(n); let at = 0; for (const p of all) { if (p.attributes[k]) a.set(p.attributes[k].array, at); at += p.attributes.position.count * size; } g.setAttribute(k, new T.BufferAttribute(a, size)); } return g; }
const falls = (g, shade, order) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([shade, order, order < 0 ? 0 : 1], i * 3); g.setAttribute('leaf', new T.BufferAttribute(a, 3)); return g; }; // how lit it is, and when it drops
const solid = (g) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.03, 0.03); return g; }; // the plain corner of the leaf picture

/* ---------- trees: a dense heart of leaves with leafy sprays all over it ---------- */
export function leafPicture() {
  const S = 256, c = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = c.getContext('2d'), r = dice(11); g.translate(S / 2, S / 2);
  for (let i = 0; i < 95; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 96, l = 17 + r() * 13, v = Math.round(165 + r() * 90); g.save(); g.translate(cos(a) * d, sin(a) * d); g.rotate(a + (r() - 0.5) * 2.2); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.62, l, 0); g.quadraticCurveTo(0, l * 0.62, -l, 0); g.fill(); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, S - 20, 20, 20); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function leaves(blobs, sprays, size, seed) { // blobs: [x, y, z, width, height]
  const r = dice(seed), out = [], lo = min(...blobs.map((k) => k[1] - k[4])), hi = max(...blobs.map((k) => k[1] + k[4])), N = new T.Vector3(), up = new T.Vector3(0, 0, 1), Q = new T.Quaternion(), all = blobs.reduce((s, k) => s + k[3] * (k[3] + k[4]), 0);
  for (const [x, y, z, w, h] of blobs) {
    const heart = solid(new T.IcosahedronGeometry(1, 1)); heart.scale(w * 0.68, h * 0.68, w * 0.68).translate(x, y, z); heart.computeVertexNormals(); { const p = heart.attributes.position, n = heart.attributes.normal; for (let i = 0; i < p.count; i++) { N.set((p.getX(i) - x) / w, (p.getY(i) - y) / h, (p.getZ(i) - z) / w).normalize(); n.setXYZ(i, N.x, N.y, N.z); } } out.push(falls(tint(heart, '#ffffff'), 0.22, 0.12 + r() * 0.2));
    const n = Math.round((sprays * w * (w + h)) / all); for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n, t = i * 2.39996 + seed, s = Math.sqrt(1 - v * v); N.set(cos(t) * s, v, sin(t) * s); const k = size * (0.8 + r() * 0.45), card = new T.PlaneGeometry(k, k), uv = card.attributes.uv, px = x + N.x * w * 0.95, py = y + N.y * h * 0.95, pz = z + N.z * w * 0.95;
      Q.setFromUnitVectors(up, N.clone().add(new T.Vector3((r() - 0.5) * 0.8, (r() - 0.5) * 0.8, (r() - 0.5) * 0.8)).normalize()); card.rotateZ(r() * TAU).applyQuaternion(Q).translate(px, py, pz); const m = card.attributes.normal; for (let j = 0; j < 4; j++) { m.setXYZ(j, N.x, N.y * 0.8 + 0.3, N.z); uv.setXY(j, 0.09 + uv.getX(j) * 0.88, 0.09 + uv.getY(j) * 0.88); }
      out.push(falls(tint(card, '#ffffff'), min(1, max(0, ((py - lo) / (hi - lo)) * 0.75 + r() * 0.35)), 0.02 + r() * 0.98));
    }
  } return out;
}
const bark = (h, r, c, limbs = []) => [tint(solid(new T.CylinderGeometry(r * 0.62, r, h, 7).translate(0, h / 2, 0)), c), ...limbs.map(([y, x2, y2, z2]) => tint(solid(rod([0, y, 0], [x2, y2, z2], r * 0.45)), c))].map((g) => falls(g, -1, -1));
export const TREES = { // one unit is about a storey and a half; trunks start at the ground
  plane: () => weld([...bark(1.15, 0.1, '#8b7a62', [[0.8, 0.35, 1.35, 0.1], [0.75, -0.32, 1.3, 0.15], [0.9, 0.05, 1.5, -0.35], [1, 0.12, 2.1, 0.05], [1.05, 0.5, 1.8, 0.2], [1.05, -0.5, 1.85, 0.1], [1, 0.1, 1.75, 0.5], [1.05, -0.12, 1.85, -0.5]]), ...leaves([[0, 1.95, 0, 0.62, 0.52], [0.42, 1.6, 0.12, 0.46, 0.38], [-0.4, 1.62, 0.2, 0.46, 0.4], [0.02, 1.55, -0.42, 0.46, 0.4], [0.05, 1.5, 0.45, 0.4, 0.34]], 74, 0.62, 3)]),
  poplar: () => weld([...bark(0.7, 0.075, '#75664f'), ...leaves([[0, 0.95, 0, 0.3, 0.45], [0, 1.6, 0, 0.36, 0.62], [0, 2.3, 0, 0.24, 0.6]], 46, 0.42, 5)]),
  ginkgo: () => weld([...bark(1.1, 0.075, '#a39a88', [[0.7, 0.3, 1.25, 0.05], [0.8, -0.26, 1.35, -0.1], [1, 0.08, 2.1, 0], [1, 0.3, 1.85, 0.15], [1, -0.28, 1.9, -0.05], [0.95, 0, 1.7, 0.32]]), ...leaves([[0, 1.75, 0, 0.44, 0.6], [0.3, 1.4, 0.1, 0.36, 0.34], [-0.28, 1.45, -0.12, 0.36, 0.36]], 50, 0.5, 7)]),
  blossom: () => weld([...bark(0.8, 0.075, '#5f4a42', [[0.5, 0.4, 1.05, 0.1], [0.5, -0.36, 1.1, 0.12], [0.55, 0, 1.1, -0.38], [0.7, 0.06, 1.65, 0], [0.75, 0.5, 1.4, 0.05], [0.7, -0.5, 1.4, 0.15], [0.7, 0.05, 1.4, 0.42]]), ...leaves([[0, 1.45, 0, 0.5, 0.36], [0.46, 1.2, 0.1, 0.4, 0.3], [-0.44, 1.24, 0.12, 0.4, 0.3], [0, 1.2, -0.42, 0.38, 0.28]], 74, 0.52, 9)]),
};
export const makeShrub = () => weld(leaves([[0, 0.2, 0, 0.34, 0.26], [0.32, 0.15, 0.06, 0.26, 0.2]], 16, 0.34, 13));
export const makeBench = () => weld([...[-0.1, 0, 0.1].map((z) => new T.BoxGeometry(1, 0.035, 0.075).translate(0, 0.27, z)), ...[0.4, 0.5].map((y) => new T.BoxGeometry(1, 0.075, 0.03).translate(0, y, -0.18))].map((g) => tint(g, '#b9814c')).concat([-0.4, 0.4].flatMap((x) => [new T.BoxGeometry(0.05, 0.27, 0.3).translate(x, 0.13, 0), new T.BoxGeometry(0.05, 0.36, 0.04).translate(x, 0.38, -0.2)]).map((g) => tint(g, '#24261f'))));
export const makeBin = () => weld([tint(new T.CylinderGeometry(0.13, 0.11, 0.36, 12).translate(0, 0.2, 0), '#33372f'), tint(new T.CylinderGeometry(0.145, 0.145, 0.05, 12).translate(0, 0.4, 0), '#ff5a36')]);
/* a square iron grate with soil, where a street tree meets the pavement */
export const makePit = () => weld([tint(new T.BoxGeometry(0.82, 0.05, 0.82), '#8f928a'), tint(new T.BoxGeometry(0.66, 0.06, 0.66), '#5d5142')]);

/* ---------- lamps: a tapered pole and an arm that leans out over the road (towards +x) ---------- */
export function makeLamp() { // [ironwork, glass]
  const bend = new T.CatmullRomCurve3([[0, 1.9, 0], [0.03, 2.2, 0], [0.2, 2.42, 0], [0.5, 2.5, 0], [0.78, 2.48, 0]].map((p) => new T.Vector3(...p)));
  return [join([new T.CylinderGeometry(0.11, 0.14, 0.1, 10).translate(0, 0.05, 0), new T.CylinderGeometry(0.075, 0.09, 0.42, 10).translate(0, 0.3, 0), new T.CylinderGeometry(0.036, 0.055, 1.45, 8).translate(0, 1.2, 0), new T.TorusGeometry(0.06, 0.018, 6, 12).rotateX(H).translate(0, 0.52, 0), new T.TubeGeometry(bend, 12, 0.032, 7), new T.CylinderGeometry(0.055, 0.17, 0.1, 14).translate(0.78, 2.47, 0), new T.CylinderGeometry(0.03, 0.03, 0.06, 8).translate(0.78, 2.54, 0)]), new T.SphereGeometry(0.135, 14, 8, 0, TAU, H, H).scale(1, 0.7, 1).translate(0.78, 2.42, 0)];
}

/* ---------- cars, nose towards +x: [painted body, everything else, lights] ---------- */
const side = (pts, wheels, r, w, bevel) => { // a body cut from its side view, with arches over the wheels
  const s = new T.Shape(), y0 = 0.13; s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p); for (const x of [...wheels].sort((a, b) => b - a)) { s.lineTo(x + r, y0); s.absarc(x, y0, r, 0, PI, false); } s.closePath();
  return new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -w / 2 + bevel);
};
const taper = (x0, x1, a0, a1, y0, y1, w0, w1) => { const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0, f = p.getX(i) > 0; p.setXYZ(i, top ? (f ? a1 : a0) : f ? x1 : x0, top ? y1 : y0, Math.sign(p.getZ(i)) * (top ? w1 : w0) / 2); } g.computeVertexNormals(); return g; };
const wheel = (x, z, r) => [tint(new T.CylinderGeometry(r, r, 0.09, 16).rotateX(H).translate(x, r, z), '#1a1b1d'), tint(new T.CylinderGeometry(r * 0.58, r * 0.58, 0.096, 10).rotateX(H).translate(x, r, z), '#b8bdc2'), tint(new T.CylinderGeometry(r * 0.2, r * 0.2, 0.104, 8).rotateX(H).translate(x, r, z), '#4a4e52')];
function car({ long: L, wide: W, belt, body, cabin, roof, wheels, r = 0.125, extra = [] }) {
  const [x0, x1, a0, a1, y1] = cabin, box = (w, h, d, x, y, z, c) => tint(new T.BoxGeometry(w, h, d).translate(x, y, z), c), n = L / 2;
  const paint = join([side(body, wheels, r + 0.03, W, 0.03), taper(a0 - 0.015, a1 + 0.015, a0 + 0.02, a1 - 0.03, y1 - 0.012, y1 + 0.025, W * 0.78, W * 0.7), ...roof.flatMap((x) => [-1, 1].map((s) => rod([x[0], belt, s * W * 0.445], [x[1], y1, s * W * 0.385], 0.017))), ...[-1, 1].map((s) => new T.BoxGeometry(0.06, 0.045, 0.05).translate(x1 - 0.12, belt + 0.03, s * (W / 2 + 0.03)))]);
  const trim = weld([tint(taper(x0, x1, a0, a1, belt - 0.01, y1, W * 0.88, W * 0.76), '#17212b'), ...wheels.flatMap((x) => [-1, 1].flatMap((s) => wheel(x, s * (W / 2 - 0.045), r))), box(0.03, 0.05, W * 0.8, n - 0.005, 0.16, 0, '#24272a'), box(0.03, 0.05, W * 0.8, -n + 0.005, 0.17, 0, '#24272a'), box(0.012, 0.05, 0.17, n + 0.012, 0.2, 0, '#f4f4ef'), box(0.012, 0.05, 0.17, -n - 0.012, 0.22, 0, '#ffd83d'), ...extra]);
  const lights = weld([-1, 1].flatMap((s) => [box(0.03, 0.055, 0.13, n - 0.004, belt - 0.1, s * W * 0.34, '#fff6d6'), box(0.03, 0.055, 0.12, -n + 0.004, belt - 0.07, s * W * 0.36, '#ff2a1c')])); return [paint, trim, lights];
}
export const CARS = {
  saloon: () => car({ long: 1.56, wide: 0.66, belt: 0.36, wheels: [-0.48, 0.48], body: [[-0.75, 0.13], [-0.75, 0.3], [-0.74, 0.36, -0.68, 0.36], [0.28, 0.36], [0.7, 0.33, 0.74, 0.24], [0.75, 0.13]], cabin: [-0.6, 0.36, -0.38, 0.1, 0.56], roof: [[-0.6, -0.38], [0.36, 0.1], [-0.12, -0.14]] }),
  hatch: () => car({ long: 1.32, wide: 0.66, belt: 0.4, wheels: [-0.4, 0.4], body: [[-0.63, 0.13], [-0.63, 0.34], [-0.62, 0.4, -0.58, 0.4], [0.28, 0.4], [0.6, 0.37, 0.62, 0.27], [0.63, 0.13]], cabin: [-0.6, 0.36, -0.5, 0.12, 0.64], roof: [[-0.6, -0.5], [0.36, 0.12], [-0.1, -0.12]] }),
  taxi: () => { const t = CARS.saloon(); t[1] = weld([t[1], tint(new T.BoxGeometry(0.1, 0.07, 0.26).translate(-0.14, 0.615, 0), '#ffffff'), ...Array.from({ length: 12 }, (_, i) => [-1, 1].map((s) => tint(new T.BoxGeometry(0.06, 0.04, 0.012).translate(-0.34 + i * 0.06, 0.27 + (i % 2) * 0.04, s * 0.333), '#1b1c17'))).flat()]); return t; },
  van: () => car({ long: 1.72, wide: 0.7, belt: 0.42, wheels: [-0.52, 0.55], body: [[-0.83, 0.13], [-0.83, 0.74], [-0.83, 0.8, -0.77, 0.8], [0.18, 0.8], [0.22, 0.8, 0.22, 0.76], [0.24, 0.42], [0.76, 0.38, 0.8, 0.28], [0.83, 0.13]], cabin: [0.15, 0.6, 0.15, 0.3, 0.72], roof: [[0.6, 0.3]], extra: [tint(new T.BoxGeometry(0.62, 0.05, 0.012).translate(-0.3, 0.6, 0.352), '#ff5a36'), tint(new T.BoxGeometry(0.62, 0.05, 0.012).translate(-0.3, 0.6, -0.352), '#ff5a36')] }),
};
