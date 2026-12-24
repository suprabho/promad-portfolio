// The two detailed roof pieces: a Formula 1 car and a basketball, both built in code.
// The car is drawn in metres (about 5.5 long, nose towards +x) and joined into one mesh per material, so it costs few draw calls.
import * as T from './vendor/three.module.min.js';
const H = Math.PI / 2;

export function join(parts) { // one geometry from many placed ones
  const pos = [], nor = [];
  for (const g0 of parts) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
/* a smooth skin through cross-sections: [x, y centre, z centre, half width, half height, squareness] */
function loft(rows, n = 28) {
  const p = [], ix = [], at = (r, a) => { const [x, y, z, w, h, k] = r, c = Math.cos(a), s = Math.sin(a), q = 2 / k; return [x, y + Math.sign(s) * Math.abs(s) ** q * h, z + Math.sign(c) * Math.abs(c) ** q * w]; };
  for (const r of rows) for (let i = 0; i < n; i++) p.push(...at(r, (i / n) * Math.PI * 2));
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n), c = a + n, d = b + n; ix.push(a, c, b, b, c, d); }
  for (const [r, flip] of [[0, 0], [rows.length - 1, 1]]) { const m = p.length / 3; p.push(rows[r][0], rows[r][1], rows[r][2]); for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); flip ? ix.push(m, b, a) : ix.push(m, a, b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const put = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
const box = (w, h, d, ...a) => put(new T.BoxGeometry(w, h, d), ...a);
export const rod = (a, b, r = 0.018) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), g = new T.CylinderGeometry(r, r, p.distanceTo(q), 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize())); g.translate(...p.add(q).multiplyScalar(0.5).toArray()); return g; };
const plate = (pts, h, y) => { const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, z))), g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); return put(g, 0, y + h, 0, H); };
const both = (f) => [f(1), f(-1)];
/* a wing blade: thin, cambered, and swept back towards its tips */
function blade(x, y, half, chord, tilt, sweep = 0, lift = 0) {
  const rows = []; for (let i = 0; i <= 12; i++) { const s = (i / 12) * 2 - 1, a = Math.abs(s); rows.push([s * half, x - sweep * a * a, y + lift * a ** 3, chord * (1 - 0.18 * a)]); }
  const p = [], ix = [], prof = [[0.5, 0], [0.25, 0.022], [-0.1, 0.03], [-0.5, 0.012], [-0.5, 0], [-0.1, 0.006], [0.25, -0.002]], n = prof.length, c = Math.cos(tilt), t = Math.sin(tilt);
  for (const [z, x0, y0, k] of rows) for (const [u, v] of prof) p.push(x0 + (u * c + v * t) * k, y0 + (-u * t + v * c) * k * 1.2, z);
  for (let r = 0; r < 12; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + ((i + 1) % n); ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}

export function makeF1({ group, mesh, mat }) {
  const paint = mat('#f0301c', { roughness: 0.24, envMapIntensity: 0.75, side: T.DoubleSide }), white = mat('#ffffff', { roughness: 0.3, side: T.DoubleSide }), carbon = mat('#17181b', { roughness: 0.45, envMapIntensity: 0.5, side: T.DoubleSide }), rubber = mat('#1d1d1f', { roughness: 0.92, envMapIntensity: 0.1 }), metal = mat('#b9bec6', { roughness: 0.25, metalness: 0.6, envMapIntensity: 1 }), band = mat('#ffd400', { roughness: 0.7, side: T.DoubleSide }), visor = mat('#20242c', { roughness: 0.08, envMapIntensity: 1.2 });
  const red = [], pale = [], dark = [], axles = [];
  /* nose and survival cell, sidepods, engine cover with its fin */
  red.push(loft([[2.72, 0.2, 0, 0.07, 0.035, 2.4], [2.6, 0.22, 0, 0.13, 0.06, 2.6], [2.2, 0.29, 0, 0.17, 0.1, 2.8], [1.7, 0.38, 0, 0.21, 0.15, 3], [1.2, 0.44, 0, 0.26, 0.19, 3.2], [0.75, 0.46, 0, 0.32, 0.22, 3.2], [0.3, 0.45, 0, 0.36, 0.24, 3.2], [-0.3, 0.44, 0, 0.36, 0.26, 3]]));
  red.push(...both((s) => loft([[0.42, 0.42, s * 0.52, 0.23, 0.16, 4], [0.3, 0.41, s * 0.54, 0.26, 0.19, 4], [-0.1, 0.39, s * 0.54, 0.27, 0.2, 3.4], [-0.7, 0.34, s * 0.46, 0.25, 0.18, 2.8], [-1.3, 0.27, s * 0.32, 0.18, 0.13, 2.4], [-1.75, 0.22, s * 0.2, 0.09, 0.07, 2.2]])));
  red.push(loft([[-0.12, 0.86, 0, 0.12, 0.1, 2.6], [-0.25, 0.82, 0, 0.15, 0.16, 2.4], [-0.6, 0.66, 0, 0.19, 0.26, 2.1], [-1.1, 0.53, 0, 0.17, 0.25, 2], [-1.6, 0.42, 0, 0.12, 0.17, 2], [-2.05, 0.35, 0, 0.07, 0.09, 2]]));
  pale.push(put(new T.ExtrudeGeometry(new T.Shape([[-0.55, 0.86], [-1.75, 0.66], [-1.85, 0.46], [-1.2, 0.6]].map((p) => new T.Vector2(...p))), { depth: 0.025, bevelEnabled: false }), 0, 0, -0.0125));
  dark.push(loft([[-0.1, 0.87, 0, 0.09, 0.07, 2.6], [-0.09, 0.87, 0, 0.085, 0.065, 2.6]]), ...both((s) => box(0.03, 0.2, 0.36, 0.425, 0.43, s * 0.53))); // the air intakes
  /* floor, diffuser and plank */
  dark.push(plate([[0.95, 0.3], [0.7, 0.66], [0.2, 0.78], [-1.0, 0.78], [-1.25, 0.52], [-2.1, 0.5], [-2.1, -0.5], [-1.25, -0.52], [-1.0, -0.78], [0.2, -0.78], [0.7, -0.66], [0.95, -0.3]], 0.035, 0.075), ...[-0.4, -0.2, 0, 0.2, 0.4].map((z) => box(0.5, 0.16, 0.015, -2.15, 0.2, z, 0, 0, -0.28)), box(0.55, 0.02, 0.95, -2.15, 0.27, 0, 0, 0, -0.28));
  /* cockpit: opening, driver, halo and mirrors */
  dark.push(put(new T.SphereGeometry(1, 24, 12), 0, 0, 0).scale(0.46, 0.06, 0.25).translate(0.26, 0.67, 0), put(new T.TorusGeometry(0.29, 0.032, 10, 28, Math.PI * 1.16), 0.2, 0.86, 0, H, 0, -Math.PI * 0.58), rod([0.49, 0.86, 0], [0.72, 0.66, 0], 0.024), ...both((s) => rod([0.1, 0.86, s * 0.28], [-0.2, 0.72, s * 0.2], 0.03)), ...both((s) => rod([0.62, 0.62, s * 0.26], [0.6, 0.72, s * 0.5], 0.012)));
  red.push(...both((s) => box(0.07, 0.085, 0.17, 0.6, 0.74, s * 0.55)));
  const helmet = mesh(new T.SphereGeometry(0.145, 24, 18), white, 0.12, 0.79, 0), shade = mesh(new T.SphereGeometry(0.15, 24, 10, -0.95, 1.9, 1.15, 0.5), visor, 0.12, 0.79, 0); shade.rotation.y = Math.PI;
  /* front wing: four stacked blades between end plates */
  for (const [i, c] of [[0, dark], [1, red], [2, pale], [3, red]]) c.push(blade(2.62 - i * 0.13, 0.1 + i * 0.045, 0.93, 0.24, 0.1 + i * 0.13, 0.22, 0.03));
  red.push(...both((s) => plateUp([[2.6, 0.06], [2.62, 0.17], [2.2, 0.32], [1.98, 0.3], [2.0, 0.06]], s * 0.93)));
  /* rear wing, beam wing, pylon and rain light */
  red.push(blade(-2.4, 0.86, 0.48, 0.4, 0.2, 0, 0)); pale.push(blade(-2.62, 0.96, 0.48, 0.2, 0.62, 0, 0)); dark.push(blade(-2.42, 0.42, 0.42, 0.2, 0.35), ...both((s) => rod([-2.05, 0.38, s * 0.05], [-2.38, 0.86, s * 0.05], 0.022)));
  dark.push(...both((s) => plateUp([[-2.12, 0.92], [-2.74, 1.02], [-2.76, 0.6], [-2.5, 0.22], [-2.2, 0.22], [-2.16, 0.6]], s * 0.48)));
  /* wheels: rounded tyre, yellow compound band, spoked rim; and the arms that hold them */
  for (const [x, z, w, r] of [[1.62, 0.78, 0.3, 0.36], [-1.75, 0.75, 0.39, 0.365]]) { const tyre = [], rim = [], stripe = []; for (const s of [1, -1]) {
    const e = 0.05, prof = [[0.235, -w / 2 + 0.02], [r - e * 1.6, -w / 2], [r - e * 0.4, -w / 2 + e * 0.5], [r, -w / 2 + e * 1.5], [r, w / 2 - e * 1.5], [r - e * 0.4, w / 2 - e * 0.5], [r - e * 1.6, w / 2], [0.235, w / 2 - 0.02]].map((p) => new T.Vector2(...p));
    tyre.push(put(new T.LatheGeometry(prof, 40), x, r, s * z, H)); stripe.push(put(new T.RingGeometry(0.262, 0.285, 40), x, r, s * (z + w / 2 + 0.001), s > 0 ? 0 : Math.PI));
    dark.push(put(new T.CylinderGeometry(0.235, 0.235, w * 0.8, 32), x, r, s * z, H)); rim.push(put(new T.TorusGeometry(0.225, 0.014, 8, 36), x, r, s * (z + w / 2 - 0.02)), put(new T.CylinderGeometry(0.045, 0.055, 0.05, 6), x, r, s * (z + w * 0.4 + 0.03), H));
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; rim.push(rod([x, r, s * (z + w * 0.4 + 0.02)], [x + Math.cos(a) * 0.22, r + Math.sin(a) * 0.22, s * (z + w * 0.4 + 0.02)], 0.011)); }
    const f = x > 0, y1 = f ? 0.48 : 0.4, y2 = f ? 0.3 : 0.2, zi = f ? 0.18 : 0.1, zo = z - w / 2; for (const [dx, y, yo] of [[0.28, y1, r + 0.12], [-0.28, y1, r + 0.12], [0.3, y2, r - 0.12], [-0.3, y2, r - 0.12]]) dark.push(rod([x + dx, y, s * zi], [x, yo, s * zo]));
    dark.push(rod([x, y1, s * zi], [x, r - 0.1, s * zo], 0.014));
  } const a = group(...[[tyre, rubber], [rim, metal], [stripe, band]].map(([p, m]) => mesh(join(p).translate(-x, -r, 0), m))); a.position.set(x, r, 0); axles.push(a); } // both wheels of an axle turn together
  const number = mesh(new T.PlaneGeometry(0.34, 0.24), new T.MeshBasicMaterial({ map: digits(), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), 1.62, 0.55, 0); number.rotation.set(-H, 0, -H); number.castShadow = false;
  const light = mesh(new T.BoxGeometry(0.03, 0.1, 0.07), new T.MeshBasicMaterial({ color: '#ff2a1a' }), -2.42, 0.32, 0);
  const car = group(mesh(join(red), paint), mesh(join(pale), white), mesh(join(dark), carbon), ...axles, helmet, shade, number, light); car.userData = { axles, light: light.material }; return car;
}
function plateUp(pts, z) { return put(new T.ExtrudeGeometry(new T.Shape(pts.map((p) => new T.Vector2(...p))), { depth: 0.02, bevelEnabled: false }), 0, 0, z - 0.01); }
function digits() { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 180 }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = 'italic 900 170px Manrope,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('26', 122, 98); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* flat tarmac: grid slots, a chequered line, white edges and red and white kerbs */
export function makeTrack({ group, mesh, mat }) {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 560 }), g = c.getContext('2d'); g.fillStyle = '#3b3d42'; g.fillRect(0, 0, 1024, 560);
  for (let i = 0; i < 9000; i++) { const v = 40 + ((i * 7919) % 50); g.fillStyle = `rgba(${v},${v},${v + 4},.5)`; g.fillRect((i * 613.7) % 1024, (i * 331.3) % 560, 2, 2); }
  g.fillStyle = '#26272b66'; g.fillRect(0, 150, 1024, 70); g.fillRect(0, 340, 1024, 70); // the rubbered-in line
  for (const y of [0, 516]) for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff' : '#e8281c'; g.fillRect(i * 64, y, 64, 44); }
  g.fillStyle = '#fff'; g.fillRect(0, 50, 1024, 9); g.fillRect(0, 501, 1024, 9); g.fillRect(880, 120, 10, 320); g.fillRect(800, 120, 90, 10); g.fillRect(800, 430, 90, 10);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 17; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#141416'; g.fillRect(930 + i * 26, 59 + j * 26, 26, 26); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping;
  const top = mesh(new T.PlaneGeometry(6.4, 3.5), new T.MeshLambertMaterial({ map: t }), 0, 0.165, 0); top.rotation.x = -H; top.castShadow = false;
  const road = group(mesh(new T.BoxGeometry(6.4, 0.16, 3.5), mat('#2b2c30'), 0, 0.08, 0), top); road.userData = { map: t }; return road;
}

/* the basketball: pebbled orange leather with the eight-panel seams, as a colour map and a height map */
let skin = null;
function leather() {
  if (skin) return skin; const W = 1024, h = 512, mk = () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: h }); return [c, c.getContext('2d')]; }, [c, g] = mk(), [d, k] = mk();
  g.fillStyle = '#b9501c'; g.fillRect(0, 0, W, h); k.fillStyle = '#555'; k.fillRect(0, 0, W, h);
  const N = 11000; for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, th = Math.acos(y), u = ((i * 0.61803398875) % 1) * W, v = (th / Math.PI) * h, r = 2.5, sx = Math.min(40, r / Math.max(0.05, Math.sin(th))); g.fillStyle = i % 3 ? '#d9692b' : '#cf5f25'; k.fillStyle = '#bbb'; for (const q of [g, k]) for (const o of u < sx ? [0, W] : u > W - sx ? [0, -W] : [0]) { q.beginPath(); q.ellipse(u + o, v, sx, r, 0, 0, 7); q.fill(); } }
  const A = g.getImageData(0, 0, W, h), B = k.getImageData(0, 0, W, h), a2 = 1, b2 = 1.9 ** 2;
  for (let j = 0; j < h; j++) { const th = ((j + 0.5) / h) * Math.PI, y = Math.cos(th), s = Math.sin(th); for (let i = 0; i < W; i++) {
    const p = (i / W) * Math.PI * 2, x = s * Math.cos(p), z = s * Math.sin(p), f = Math.abs((y * y) / a2 + (z * z) / b2 - x * x) / (2 * Math.hypot(y / a2, z / b2, x) + 1e-6), m = Math.min(Math.abs(x), Math.abs(y), f); if (m > 0.034) continue;
    const e = m < 0.026 ? 1 : (0.034 - m) / 0.008, n = (j * W + i) * 4; for (let q = 0; q < 3; q++) { A.data[n + q] = A.data[n + q] * (1 - e) + [30, 22, 20][q] * e; B.data[n + q] *= 1 - e; }
  } }
  g.putImageData(A, 0, 0); k.putImageData(B, 0, 0); const map = new T.CanvasTexture(c), bump = new T.CanvasTexture(d); map.colorSpace = T.SRGBColorSpace; map.anisotropy = bump.anisotropy = 8; return (skin = { map, bump });
}
export function makeBall({ mesh, mat }, r) {
  const { map, bump } = leather(), like = mat('#f0301c'), s = new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.6, roughness: 0.62, metalness: 0, envMap: like.envMap ?? null, envMapIntensity: 0.3 }); return mesh(new T.SphereGeometry(r, 56, 40), s, 0, r + 0.05, 0, [0.35, 0.5, -0.3]);
}
