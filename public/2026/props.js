// The realistic roof pieces with painted surfaces: the earth, the soccer ball and its stadium, and the satellite dish.
import { bevel } from './skin.js';
import * as T from './vendor/three.module.min.js';
import { COAST } from './coast.js';
import { join, rod } from './models.js';
const { sin, cos, abs, sqrt, min, max, PI } = Math, H = PI / 2, TAU = PI * 2, once = {};
const keep = (k, f) => (once[k] ??= f()); // pictures are painted once and shared
const paper = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
const skin = (c, colour = true) => { const t = new T.CanvasTexture(c); if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const dice = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- the earth ---------- */
const W = 2048, D = W / 360, X = (lon) => (lon + 180) * D, Y = (lat) => (90 - lat) * D;
const dab = (g, lon, lat, rx, ry, rgb, a) => { g.save(); g.translate(X(lon), Y(lat)); g.scale(rx * D, ry * D); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${rgb},${a})`); r.addColorStop(0.55, `rgba(${rgb},${a * 0.7})`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
const landPath = () => { const p = new Path2D(); for (const r of COAST) for (const w of [-1800, 0, 1800]) { let x = w, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p[i ? 'lineTo' : 'moveTo'](X(x / 5), Y(y / 5)); } p.closePath(); } return p; }; // drawn three times over, so land that crosses the date line joins up
const earthMap = () => keep('earth', () => {
  const [c, g] = paper(W, W / 2), land = landPath(), R = dice(7), sea = g.createLinearGradient(0, 0, 0, W / 2);
  for (const [k, v] of [[0, '#5f9fd6'], [0.2, '#1c5fb4'], [0.5, '#1550a8'], [0.8, '#174f9f'], [1, '#6fa9d8']]) sea.addColorStop(k, v); g.fillStyle = sea; g.fillRect(0, 0, W, W / 2);
  g.lineJoin = 'round'; for (const [w, a] of [[34, 0.1], [22, 0.14], [12, 0.22], [6, 0.35]]) { g.strokeStyle = `rgba(92,205,226,${a})`; g.lineWidth = w; g.stroke(land); } // shallow water along the coasts
  g.fillStyle = '#4f9a48'; g.fill(land); g.save(); g.clip(land);
  for (const [lon, lat, rx, ry] of [[-60, -5, 26, 15], [22, 0, 18, 11], [112, 2, 30, 13], [-85, 14, 14, 8], [103, 20, 16, 10]]) dab(g, lon, lat, rx, ry, '30,122,58', 0.95); // rainforest
  for (const [lon, lat, rx, ry] of [[10, 23, 30, 13], [-6, 22, 20, 12], [30, 23, 16, 12], [46, 23, 16, 13], [58, 32, 18, 9], [65, 43, 24, 9], [100, 42, 24, 8], [134, -25, 20, 12], [-110, 34, 13, 11], [-69, -24, 7, 16], [-69, -42, 7, 10], [20, -24, 11, 10], [71, 27, 9, 7]]) dab(g, lon, lat, rx, ry, '226,190,120', 1); // desert
  for (const lat of [62, 66]) for (let lon = -170; lon < 180; lon += 20) dab(g, lon, lat, 22, 9, '92,138,96', 0.6); // northern forest and tundra
  for (let lon = -180; lon <= 180; lon += 15) { dab(g, lon, 78, 20, 10, '244,249,252', 0.9); dab(g, lon, -80, 20, 16, '248,251,253', 1); }
  for (const [lon, lat, rx, ry] of [[-41, 74, 20, 15], [-44, 65, 12, 8], [86, 32, 13, 4], [-72, -48, 4, 7]]) for (let k = 0; k < 2; k++) dab(g, lon, lat, rx, ry, '247,250,252', 0.95); // ice and high mountains
  for (let i = 0; i < 1500; i++) dab(g, R() * 360 - 180, R() * 150 - 65, 1 + R() * 3, 0.7 + R() * 2, R() < 0.5 ? '18,60,30' : '255,240,190', 0.13); g.restore();
  g.strokeStyle = 'rgba(255,248,215,.55)'; g.lineWidth = 1.4; g.stroke(land); return skin(c);
});
const seaShine = () => keep('shine', () => { const [c, g] = paper(1024, 512); g.fillStyle = '#005000'; g.fillRect(0, 0, 1024, 512); g.scale(0.5, 0.5); g.fillStyle = '#00d800'; g.fill(landPath()); return skin(c, false); });
const cloudMap = () => keep('cloud', () => {
  const [c, g] = paper(1024, 512), R = dice(23); g.scale(0.5, 0.5); const bands = [[0, 9, 0.8], [48, 13, 1], [-50, 12, 1.1], [22, 16, 0.35], [-22, 16, 0.4]];
  for (const [lat, spread, much] of bands) for (let i = 0; i < 15 * much; i++) { const lon = R() * 360 - 180, a = lat + (R() - 0.5) * spread * 2, lean = (R() - 0.5) * 0.9, long = 8 + R() * 22; for (let k = 0; k < 26; k++) { const u = R() - 0.5, wide = 1 / max(0.35, cos((a * PI) / 180)); const x = lon + u * long * wide, y = a + u * long * lean + (R() - 0.5) * 5 + sin(u * 5) * 3, s = (1 - abs(u) * 1.5) * (1.6 + R() * 3); if (s > 0.3) for (const w of [-360, 0, 360]) if (abs(x + w) < 200) dab(g, x + w, y, s * 2.5 * wide, s * 0.75, '255,255,255', 0.36); } }
  return skin(c);
});
export function makeEarth({ mesh, group }, r) { // returns [globe, clouds, air]
  const m = new T.MeshStandardMaterial({ map: earthMap(), roughnessMap: seaShine(), roughness: 1, metalness: 0 }), cloud = new T.MeshLambertMaterial({ map: cloudMap(), transparent: true, depthWrite: false });
  const air = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float k; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); k = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float k; void main(){ gl_FragColor = vec4(.62,.88,1., pow(max(k,0.),2.6)*.85); }' });
  return [mesh(new T.SphereGeometry(r, 56, 40), m), mesh(new T.SphereGeometry(r * 1.018, 48, 32), cloud), mesh(new T.SphereGeometry(r * 1.05, 40, 28), air)];
}
export const makeSatellite = ({ mesh, group }) => group(mesh(bevel(0.2, 0.2, 0.26), '#ffd83d'), mesh(join([-1, 1].flatMap((s) => [0.24, 0.46].map((x) => new T.BoxGeometry(0.2, 0.02, 0.24).translate(s * x, 0, 0)))), '#2b56c9'), mesh(new T.CylinderGeometry(0.012, 0.012, 1.1, 6), '#ffffff', 0, 0, 0, [0, 0, H]), mesh(new T.ConeGeometry(0.09, 0.08, 14, 1, true), '#ffffff', 0, -0.16, 0));

/* ---------- football ---------- */
const soccerSkin = () => keep('soccer', () => { // twelve black five-sided panels among twenty white six-sided ones, with stitched seams
  const g = (1 + sqrt(5)) / 2, pent = [], hex = [], unit = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); };
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const v of [[0, a, b * g], [a, b * g, 0], [b * g, 0, a]]) pent.push(unit(v)); for (const v of [[0, a / g, b * g], [a / g, b * g, 0], [b * g, 0, a / g]]) hex.push(unit(v)); for (const d of [-1, 1]) hex.push(unit([a, b, d])); }
  const faces = [...pent.map((v) => [...v, 1 / 2.327]), ...hex.map((v) => [...v, 1 / 2.267])], w = 1024, h = 512, [c, q] = paper(w, h), [c2, q2] = paper(w, h), A = q.createImageData(w, h), B = q2.createImageData(w, h);
  for (let j = 0; j < h; j++) { const th = ((j + 0.5) / h) * PI, y = cos(th), s = sin(th); for (let i = 0; i < w; i++) { const ph = (i / w) * TAU, x = -cos(ph) * s, z = sin(ph) * s; let one = 0, two = 0, at = 0; for (let k = 0; k < 32; k++) { const f = faces[k], v = (x * f[0] + y * f[1] + z * f[2]) * f[3]; if (v > one) { two = one; one = v; at = k; } else if (v > two) two = v; }
    const gap = (one - two) * 2.3, seam = min(1, max(0, (gap - 0.008) / 0.012)), o = (j * w + i) * 4, base = at < 12 ? [26, 27, 30] : [250, 250, 247]; for (let k = 0; k < 3; k++) { A.data[o + k] = base[k] * seam + 70 * (1 - seam); B.data[o + k] = 255 * min(1, sqrt(max(0, gap) / 0.12)); } A.data[o + 3] = B.data[o + 3] = 255; } }
  q.putImageData(A, 0, 0); q2.putImageData(B, 0, 0); return { map: skin(c), bump: skin(c2, false) };
});
export const makeSoccer = ({ mesh }, r) => { const { map, bump } = soccerSkin(); return mesh(new T.SphereGeometry(r, 36, 26), new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.2, roughness: 0.42 })); };

/* ---------- the satellite dish ---------- */
const panels = () => keep('panels', () => { const [c, g] = paper(1024, 128); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 1024, 128); g.strokeStyle = '#b9bcc0'; g.lineWidth = 4; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 128); g.stroke(); } g.lineWidth = 3; for (const y of [44, 88]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } return skin(c); });
export function makeDish({ mesh, group }) { // [base, head]; the head turns, and the bowl in it (head.children[1]) tips
  const R = 1.55, F = 0.92, z = (r) => (r * r) / (4 * F), line = (o) => Array.from({ length: 15 }, (_, i) => new T.Vector2((i / 14) * R, z((i / 14) * R) - o));
  const face = new T.LatheGeometry(line(0), 48).rotateX(H), back = new T.LatheGeometry(line(0.05), 48).rotateX(H), rib = [], leg = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = [0.35, 0.8, 1.2, R].map((r) => [cos(a) * r, sin(a) * r, z(r) - 0.1]); for (let k = 0; k < 3; k++) rib.push(rod(p[k], p[k + 1], 0.035)); }
  for (let i = 0; i < 3; i++) { const a = H + (i / 3) * TAU; leg.push(rod([cos(a) * 1.25, sin(a) * 1.25, z(1.25)], [cos(a) * 0.1, sin(a) * 0.1, F + 0.12], 0.028)); }
  const bowl = group(mesh(face, new T.MeshStandardMaterial({ map: panels(), roughness: 0.4, side: T.DoubleSide })), mesh(back, new T.MeshStandardMaterial({ color: '#d5d8db', roughness: 0.6, side: T.DoubleSide })), mesh(new T.TorusGeometry(R, 0.05, 10, 56), '#ff5a36', 0, 0, z(R) - 0.02), mesh(join(rib), '#1b1c17'), mesh(join(leg), '#1b1c17'),
    mesh(new T.CylinderGeometry(0.16, 0.1, 0.24, 18), '#ffffff', 0, 0, F + 0.1, [H, 0, 0]), mesh(new T.SphereGeometry(0.13, 18, 14), '#ff5a36', 0, 0, F + 0.27), mesh(new T.CylinderGeometry(0.4, 0.3, 0.34, 24), '#1b1c17', 0, 0, -0.22, [H, 0, 0]));
  bowl.position.set(0, 1.85, 0.12);
  const arms = join([-1, 1].flatMap((s) => [rod([s * 0.5, 0.62, -0.25], [s * 0.42, 1.85, -0.1], 0.1), rod([s * 0.3, 1.85, -0.1], [s * 0.54, 1.85, -0.1], 0.15)]));
  const head = group(group(mesh(arms, '#ffffff'), mesh(new T.CylinderGeometry(0.68, 0.72, 0.2, 32), '#ffffff', 0, 0.6, -0.12)), bowl);
  return group(group(mesh(new T.CylinderGeometry(0.62, 0.95, 0.42, 32), '#1b1c17', 0, 0.21, -0.12), mesh(new T.CylinderGeometry(0.6, 0.62, 0.1, 32), '#ff5a36', 0, 0.46, -0.12)), head);
}

/* ---------- the hot-air balloon ---------- */
const silk = () => keep('silk', () => { const w = 1024, h = 512, [c, g] = paper(w, h), n = 16, s = w / n; for (let i = 0; i < n; i++) { const x = i * s; g.fillStyle = ['#ff5a36', '#fff7ea', '#ffc62e', '#fff7ea'][i % 4]; g.fillRect(x, 0, s + 1, h); const d = g.createLinearGradient(x, 0, x + s, 0); d.addColorStop(0, 'rgba(90,30,0,.26)'); d.addColorStop(0.3, 'rgba(255,255,255,.12)'); d.addColorStop(0.7, 'rgba(255,255,255,.04)'); d.addColorStop(1, 'rgba(90,30,0,.26)'); g.fillStyle = d; g.fillRect(x, 0, s, h); }
  g.fillStyle = '#d8401f'; g.fillRect(0, 236, w, 44); g.fillStyle = '#fff7ea'; for (let i = 0; i < 32; i++) { g.beginPath(); g.moveTo(i * 32, 280); g.lineTo(i * 32 + 16, 240); g.lineTo(i * 32 + 32, 280); g.fill(); } g.strokeStyle = 'rgba(70,25,0,.22)'; g.lineWidth = 2; for (let y = 32; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } return skin(c); });
const wicker = () => keep('wicker', () => { const [c, g] = paper(256, 128); g.fillStyle = '#7a4a22'; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#c98d4e' : '#a76d35'; g.beginPath(); g.ellipse(x * 16 + 8, y * 8 + 4, 9, 3.2, 0, 0, TAU); g.fill(); } return skin(c); });
export function makeBalloon({ mesh, group }) { // [balloon: silk, basket, ropes, rail, burner, flame], [clouds]
  const line = [[0.3, 0], [0.36, 0.16], [0.66, 0.62], [1.02, 1.12], [1.24, 1.62], [1.26, 2.05], [1.06, 2.5], [0.66, 2.82], [0.22, 2.96], [0, 2.98]].map((p) => new T.Vector2(...p)), pts = new T.SplineCurve(line).getPoints(30), bag = new T.LatheGeometry(pts, 96), p = bag.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + 0.035 * abs(sin(a * 8)) - 0.02; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } bag.computeVertexNormals();
  const ropes = [], legs = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; ropes.push(rod([sin(a) * 0.31, 1.0, cos(a) * 0.31], [Math.sign(sin(a)) * 0.21, 0.4, Math.sign(cos(a)) * 0.21], 0.009)); } for (const x of [-1, 1]) for (const z of [-1, 1]) legs.push(rod([x * 0.2, 0.36, z * 0.2], [x * 0.12, 0.72, z * 0.12], 0.018));
  const cloth = new T.MeshStandardMaterial({ map: silk(), roughness: 0.62, side: T.DoubleSide, emissive: '#ff9a3c', emissiveIntensity: 0, emissiveMap: silk() }), up = mesh(bag, cloth, 0, 1, 0);
  const b = group(up, mesh(new T.CylinderGeometry(0.27, 0.23, 0.38, 4, 1).rotateY(PI / 4), new T.MeshStandardMaterial({ map: wicker(), roughness: 0.9 }), 0, 0.19, 0), mesh(join(ropes), '#4a3420'), mesh(join([...legs, new T.TorusGeometry(0.265, 0.03, 6, 4).rotateX(H).rotateY(PI / 4 + H).translate(0, 0.39, 0)]), '#5a3216'), mesh(join([new T.CylinderGeometry(0.07, 0.1, 0.12, 14).translate(0, 0.74, 0), new T.TorusGeometry(0.12, 0.014, 6, 20).rotateX(H).translate(0, 0.7, 0)]), '#8c9298'), mesh(new T.ConeGeometry(0.075, 0.5, 12), new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.9, depthWrite: false }), 0, 1.04, 0));
  const puff = (k) => mesh(join([[0, 0, 0, 0.34], [0.36, -0.05, 0.05, 0.26], [-0.36, -0.06, 0, 0.24], [0.12, 0.17, -0.05, 0.25], [-0.62, -0.1, 0.05, 0.13], [0.64, -0.1, 0, 0.14]].map(([x, y, z, r]) => new T.SphereGeometry(r * k, 14, 10).scale(1, 0.8, 1).translate(x * k, y * k, z * k))), '#ffffff'); return group(b, group(puff(1), puff(0.7)));
}

/* ---------- the investigator's lens over a case file ---------- */
const caseFile = () => keep('case', () => {
  const w = 1024, h = 820, [c, g] = paper(w, h), r = dice(31); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1c17'; g.fillRect(56, 54, 300, 26); g.fillStyle = '#8b6be8'; g.fillRect(56, 98, 190, 12);
  for (let i = 0; i < 15; i++) { g.fillStyle = 'rgba(40,42,36,.72)'; let x = 56; while (x < 400) { const l = 16 + r() * 62; g.fillRect(x, 150 + i * 25, min(l, 410 - x), 7); x += l + 9; } } g.fillStyle = 'rgba(255,221,40,.7)'; g.fillRect(50, 242, 270, 17); g.fillStyle = '#1b1c17'; g.fillRect(140, 318, 190, 17);
  g.strokeStyle = '#2f3b6b'; g.lineWidth = 6.2; g.lineCap = 'round'; const fx = 690, fy = 250; for (let i = 1; i < 14; i++) { const R = i * 12.5; for (let k = 0; k < 3; k++) { const a = r() * TAU, len = 1.5 + r() * 1.5; g.beginPath(); for (let u = 0; u <= 30; u++) { const q = a + (u / 30) * len, e = 1 + 0.06 * sin(q * 3 + i * 0.5); g.lineTo(fx + cos(q) * R * 0.83 * e, fy + sin(q) * R * 1.14 * e + (sin(q) > 0 ? R * 0.1 : 0)); } g.stroke(); } } // a fingerprint
  g.strokeStyle = '#e23b22'; g.lineWidth = 7; g.beginPath(); g.ellipse(fx + 4, fy + 8, 196, 226, 0.12, 0, TAU); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(520, 520, 400, 250); g.strokeStyle = '#c9c2b0'; g.lineWidth = 3; g.strokeRect(520, 520, 400, 250); const sky = g.createLinearGradient(0, 535, 0, 750); sky.addColorStop(0, '#93bfe0'); sky.addColorStop(1, '#f6d9b8'); g.fillStyle = sky; g.fillRect(536, 536, 368, 214); for (let i = 0; i < 11; i++) { const bh = 50 + r() * 120, x = 536 + i * 33.5; g.fillStyle = i % 2 ? '#4c5470' : '#6d7596'; g.fillRect(x, 750 - bh, 33, bh); g.fillStyle = '#ffe08a'; for (let y = 758 - bh; y < 742; y += 14) for (let k = 0; k < 3; k++) if (r() > 0.4) g.fillRect(x + 5 + k * 9, y, 4, 6); }
  g.fillStyle = '#1b1c17'; g.fillRect(56, 580, 220, 12); for (let i = 0; i < 40; i++) g.fillRect(56 + i * 9, 620, r() > 0.5 ? 6 : 3, 90); g.strokeStyle = '#e23b22'; g.lineWidth = 6; g.strokeRect(300, 556, 150, 48); g.fillStyle = '#e23b22'; g.font = '800 30px sans-serif'; g.fillText('OPEN', 332, 591); return skin(c);
});
const LW = 3.9, LD = 3.12, LIFT = 0.62; export const LENS = { lift: LIFT, r: 0.92 };
export function makeLens({ mesh, group }) { // desk: [page, page edge, shade, glass tool: [glass, rim, handle, ferrule]]
  const R = LENS.r, page = mesh(new T.PlaneGeometry(LW, LD).rotateX(-H), new T.MeshLambertMaterial({ map: caseFile() }), 0, 0.035, 0);
  const glass = new T.ShaderMaterial({ uniforms: { map: { value: caseFile() }, at: { value: new T.Vector2() }, size: { value: new T.Vector2(LW, LD) }, lift: { value: LIFT }, r: { value: R }, lit: { value: 1 } }, vertexShader: 'varying vec3 p,eye;void main(){p=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec2 at,size;uniform float lift,r,lit;varying vec3 p,eye;
      vec3 page(vec2 q){vec2 u=q/size+.5;vec3 c=texture2D(map,vec2(u.x,1.-u.y)).rgb;vec2 e=step(abs(q),size*.5);return mix(vec3(.86,.84,.93),c,e.x*e.y);}
      void main(){vec3 d=normalize(p-eye),m=normalize(-eye);float k=length(p.xz)/r,k2=k*k;vec2 mid=at+m.xz*(lift/max(.6,-m.y))*.3,off=p.xz/(2.1-.75*k2*k2);
        vec3 c=vec3(page(mid+off*1.012).r,page(mid+off).g,page(mid+off*.988).b);
        vec3 n=normalize(vec3(p.x*.62,1.,p.z*.62));float f=pow(max(0.,1.-abs(dot(n,-d))),3.);vec3 h=reflect(d,n);
        float soft=smoothstep(.10,.0,abs(h.x-.12)-.17)*smoothstep(.10,.0,abs(h.z+.42)-.13)*step(0.,h.y);
        c*=mix(1.03,.74,smoothstep(.8,1.,k));c=mix(c,vec3(.86,.95,1.),f*.55+.035);c+=soft*.6;c+=vec3(.5,.62,.7)*smoothstep(.9,.96,k)*smoothstep(1.,.965,k)*.5;gl_FragColor=vec4(c*lit,1.);}` });
  const dome = new T.SphereGeometry(1, 40, 12, 0, TAU, 0, H).scale(R, 0.13, R), steel = new T.MeshStandardMaterial({ color: '#e3e6ea', roughness: 0.18, metalness: 0.55 }), brass = new T.MeshStandardMaterial({ color: '#e0b155', roughness: 0.28, metalness: 0.5 }), wood = new T.MeshStandardMaterial({ color: '#4a2a1a', roughness: 0.32 });
  const rim = new T.LatheGeometry([[R - 0.02, -0.1], [R + 0.07, -0.1], [R + 0.1, -0.06], [R + 0.1, 0.06], [R + 0.07, 0.1], [R - 0.02, 0.1], [R - 0.035, 0], [R - 0.02, -0.1]].map((p) => new T.Vector2(...p)), 64), grip = new T.LatheGeometry([[0, 0], [0.075, 0], [0.085, 0.08], [0.105, 0.3], [0.13, 0.75], [0.135, 1.05], [0.11, 1.3], [0.06, 1.38], [0, 1.39]].map((p) => new T.Vector2(...p)), 24);
  const turn = (g) => g.rotateZ(-H).translate(R + 0.42, 0, 0).rotateY(-0.75), tool = group(mesh(dome, glass), mesh(rim, steel), mesh(turn(grip), wood), mesh(turn(join([new T.CylinderGeometry(0.06, 0.05, 0.4, 16).translate(0, -0.18, 0), new T.CylinderGeometry(0.095, 0.095, 0.1, 20).translate(0, 0.02, 0), new T.CylinderGeometry(0.075, 0.075, 0.05, 20).translate(0, -0.1, 0)])), brass)); tool.position.y = LIFT;
  const desk = group(page, mesh(bevel(LW + 0.16, 0.06, LD + 0.16), '#8b6be8', 0, 0, 0), tool); desk.position.set(0, 0.5, 0); desk.rotation.x = 0.24; return group(desk, mesh(bevel(3.4, 0.7, 0.14), '#1b1c17', 0, 0.42, -1.25), mesh(bevel(3.4, 0.14, 0.14), '#1b1c17', 0, 0.07, 1.35));
}
