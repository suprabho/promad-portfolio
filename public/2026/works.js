// Buildings with something to say about their state: scaffolding round the ones still going up, and what is left at one that closed early.
import * as T from './vendor/three.module.min.js';
import { F, PI, H, TAU, tone, solid, box, cyl, ball, ring, rod, bar, tube, print, picture, text, pill, group, at, mv, dice, glass, slab, card, face, ease, fr } from './craft.js';
const { sin, cos, max, min } = Math;

/* ---------- scaffolding ---------- */
const L = 1.55, R = 2.62, IN = 2.36, MID = 0.92; // height of a lift, and where the outer poles and the decks stand
const stripes = (g, x, y, w, h, s) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#ede23d'; g.fillRect(x, y, w, h); g.fillStyle = '#1b1c17'; for (let i = -h; i < w + h; i += s * 2) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.lineTo(x + i + h + s, y); g.lineTo(x + i + s, y + h); g.fill(); } g.restore(); };
const board = (hush) => picture(hush ? 'site-hush' : 'site', 768, 288, (g, w, h) => {
  pill(g, 0, 0, w, h, 20, '#fbfaf3'); stripes(g, 0, 0, w, 44, 26); stripes(g, 0, h - 44, w, 44, 26);
  if (hush) text(g, '?', w / 2, h / 2 + 62, 176, '#1b1c17', 800, 'center'); else { text(g, 'WORK IN', w / 2, 132, 74, '#1b1c17', 800, 'center'); text(g, 'PROGRESS', w / 2, 212, 74, '#1b1c17', 800, 'center'); }
});
const net = () => picture('net', 128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(74,140,120,.34)'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(38,92,78,.62)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });

function lift(y) { // one storey of poles, rails, planks and a ladder; every lift has the same number of corners
  const P = [], top = y + L, pole = F.steel, clip = F.iron, plank = tone(F.oak, '#c8a36c', 0.85), edge = tone(F.wood, '#ede23d', 0.6);
  for (let q = 0; q < 4; q++) {
    const s = sin(q * H), c = cos(q * H), on = (u, h, v) => [u * c + v * s, h, -u * s + v * c];
    for (const u of [-R, -MID, MID]) { P.push([rod(on(u, y, R), on(u, top + 0.72, R), 0.045, 7), pole], [box(0.13, 0.1, 0.13, ...on(u, top - 0.03, R)), clip]); P.push([rod(on(u, top - 0.05, IN - 0.2), on(u, top - 0.05, R + 0.08), 0.03, 6), pole]); }
    for (const h of [top - 0.05, top + 0.34, top + 0.68]) P.push([rod(on(-R - 0.1, h, R), on(R + 0.1, h, R), 0.032, 6), pole]);
    for (const [i, v] of [IN - 0.13, IN + 0.05].entries()) P.push([box(R * 2 - 0.3, 0.05, 0.165, ...on(i ? 0.06 : -0.06, top + 0.01, v), 0, q * H), plank]);
    P.push([box(R * 2 - 0.1, 0.15, 0.03, ...on(0, top + 0.1, R - 0.06), 0, q * H), edge]);
    P.push([rod(on(q % 2 ? -R : -MID, y + 0.08, R + 0.05), on(q % 2 ? -MID : -R, top, R + 0.05), 0.026, 6), pole]);
  }
  for (const z of [-1.95, -1.6]) P.push([rod([R + 0.16, y, z], [R + 0.05, top + 0.6, z], 0.028, 6), F.alu]);
  for (let i = 0; i < 6; i++) P.push([rod([R + 0.15 - i * 0.016, y + 0.2 + i * 0.26, -1.95], [R + 0.15 - i * 0.016, y + 0.2 + i * 0.26, -1.6], 0.02, 5), F.alu]);
  return P;
}
export function scaffold(height, hush) {
  const most = max(1, Math.round(height / L)) + 1, frame = solid(...Array.from({ length: most }, (_, i) => lift(i * L))), per = frame.geometry.index.count / most;
  const mesh = net(); mesh.wrapS = mesh.wrapT = T.RepeatWrapping; mesh.repeat.set(4, 2); mesh.needsUpdate = true;
  const sheet = new T.InstancedMesh(new T.PlaneGeometry(R + MID - 0.06, L - 0.1), new T.MeshStandardMaterial({ map: mesh, transparent: true, side: T.DoubleSide, roughness: 0.9, depthWrite: false }), most * 2), O = new T.Object3D();
  for (let i = 0; i < most; i++) { O.position.set(R + 0.035, (i + 0.5) * L, (R - MID) / 2); O.rotation.set(0, H, 0); O.updateMatrix(); sheet.setMatrixAt(i * 2, O.matrix); O.position.set((R - MID) / -2, (i + 0.5) * L, -R - 0.035); O.rotation.set(0, PI, 0); O.updateMatrix(); sheet.setMatrixAt(i * 2 + 1, O.matrix); } sheet.frustumCulled = false;
  const sign = group(solid([slab(card(2.5, 0.96, 0.06), 0.05, 0.012), F.iron]), at(print(face(2.44, 0.9, 0.05), board(hush), { rough: 0.55 }), 0, 0, 0.032)); sign.position.set(-0.75, L + 0.42, R + 0.1);
  /* on top: warning lamps, and a hoist that brings a bucket up the front */
  const lamps = mv(new T.Mesh(solid(...[[-R, -R], [R, -R], [-R, R], [R, R]].map(([x, z]) => [ball(0.085, x, 0.82, z), F.lamp])).geometry, new T.MeshBasicMaterial({ color: '#ff9a2e' })));
  const arm = mv(solid([rod([2.05, 0, R], [2.05, 1.45, R], 0.05, 8), F.iron], [bar([2.05, 1.4, R - 0.3], [2.05, 1.4, R + 0.62], 0.07), tone(F.iron, '#e8672c')], [rod([2.05, 0.85, R], [2.05, 1.36, R + 0.4], 0.025), F.iron], [cyl(0.1, 0.1, 0.05, 18, 2.05, 1.3, R + 0.55, 0, 0, H), F.chrome]));
  const rope = mv(solid([rod([0, -1, 0], [0, 0, 0], 0.014, 5), F.cream])), pail = mv(solid([cyl(0.17, 0.12, 0.26, 18, 0, -0.42, 0), tone(F.rubber, '#2f3336', 0.6)], [ring(0.17, 0.014, 0, -0.29, 0, H), F.steel], [rod([-0.16, -0.3, 0], [0, 0, 0], 0.01, 4), F.steel], [rod([0.16, -0.3, 0], [0, 0, 0], 0.01, 4), F.steel], [ball(0.13, 0, -0.33, 0, 0, 0, 0, [1, 0.5, 1]), F.stone]));
  rope.position.set(2.05, 1.22, R + 0.64); pail.position.set(2.05, 0, R + 0.64);
  const cap = group(lamps, arm, rope, pail), g = group(frame, sheet, sign, cap); let up = 1;
  g.fit = (y) => { up = min(most, max(1, Math.round(y / L))); frame.geometry.setDrawRange(0, per * up); sheet.count = up * 2; cap.position.y = up * L; return up * L + 0.9; };
  g.tick = (t) => { const u = fr(t / 11), k = ease(u / 0.38) - ease((u - 0.55) / 0.38), drop = 0.5 + (up * L + 0.1) * (1 - k); rope.scale.y = drop; pail.position.y = 1.22 - drop; pail.rotation.z = sin(t * 2.1) * 0.05 * (1 - k * 0.6); lamps.material.color.set('#ff9a2e').multiplyScalar(0.45 + 1.1 * max(0, sin(t * 3)) ** 4); };
  g.tick(3); return g;
}

/* ---------- something under a dust sheet ---------- */
export function covered() {
  const N = 120, M = 34, pos = [], ix = [], lump = (a) => 1.28 + 0.16 * cos(2 * a + 0.6) + 0.1 * cos(3 * a - 1), at2 = (a, v) => {
    const over = min(1, v / 0.42), down = max(0, (v - 0.42) / 0.58), wide = lump(a), fold = (sin(a * 9) * 0.6 + sin(a * 14 + 2) * 0.4) * (0.015 * over + 0.13 * down ** 0.8), tuck = 0.16 * Math.exp(-(((down - 0.55) / 0.13) ** 2));
    const r = wide * (sin(over * H) ** 0.8) * (1 + 0.13 * down) + fold - tuck * (down > 0 ? 1 : 0), x = cos(a) * r, z = sin(a) * r, crown = 2.35 + 0.42 * Math.exp(-((x - 0.45) ** 2 + (z + 0.2) ** 2) * 3) + 0.2 * Math.exp(-((x + 0.6) ** 2 + (z - 0.25) ** 2) * 5);
    return [x, down > 0 ? 1.93 * (1 - down) + 0.03 + 0.03 * sin(a * 9) * down : 1.96 + (crown - 1.96) * cos(over * H) ** 0.75, z]; };
  for (let i = 0; i <= M; i++) for (let j = 0; j < N; j++) pos.push(...at2((j / N) * TAU, i / M));
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N), c = a + N, d = b + N; ix.push(a, b, c, b, d, c); }
  const cloth = new T.BufferGeometry(); cloth.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cloth.setIndex(ix); cloth.computeVertexNormals();
  const cord = tube(Array.from({ length: 73 }, (_, i) => { const [x, y, z] = at2((i / 72) * TAU, 0.42 + 0.58 * 0.55), k = 1.02; return [x * k, y, z * k]; }), 0.035, 144, 6);
  const tag = picture('tag-hush', 192, 192, (g, w) => { pill(g, 0, 0, w, w, 26, '#ede23d'); text(g, '?', w / 2, 146, 150, '#1b1c17', 800, 'center'); });
  const sheet = solid([cloth, tone(F.cream, '#ece3cd', 0.92)], [cord, tone(F.wood, '#a8793f', 0.95)]), label = mv(group(solid([slab(card(0.62, 0.62, 0.08), 0.04, 0.01, 0, -0.36, 0), tone(F.wood, '#ede23d', 0.7)], [rod([0, -0.08, 0], [0, 0.06, 0], 0.012), F.wood]), at(print(face(0.6, 0.6, 0.08), tag, { rough: 0.6 }), 0, -0.36, 0.024)));
  label.position.set(0.32, 0.98, 1.3); const body = mv(group(sheet, label)), g = group(solid([box(3.3, 0.14, 3.3, 0, 0.07, 0), tone(F.wood, '#b98b55', 0.85)]), body); body.position.y = 0.14;
  /* it breathes, and now and then whatever is under there moves */
  g.move = () => (t) => { const u = fr(t / 6.5), stir = max(0, 1 - Math.abs(u - 0.5) / 0.09), b = sin(t * 1.3) * 0.008; body.scale.set(1 - b, 1 + b * 1.6 + stir * 0.05, 1 - b); body.rotation.z = sin(t * 26) * 0.022 * stir; body.rotation.y = sin(t * 17) * 0.02 * stir; label.rotation.z = sin(t * 1.9) * 0.06 + sin(t * 20) * 0.12 * stir; label.rotation.x = -0.06; }; return g;
}

/* ---------- closed early ---------- */
/* A shutter over the door and a plaque on the wall. On the pavement, the little shops that opened since, all selling the same thing. */
export function closed(w) {
  const z = w / 2, P = [[box(1.34, 0.66, 0.06, 0, 0.4, z + 0.2), tone(F.steel, '#8d9296', 0.5)], [box(1.44, 0.1, 0.12, 0, 0.72, z + 0.2), F.iron], ...[-0.7, 0.7].map((x) => [box(0.07, 0.68, 0.1, x, 0.41, z + 0.2), F.iron]), ...Array.from({ length: 8 }, (_, i) => [box(1.3, 0.035, 0.035, 0, 0.13 + i * 0.075, z + 0.235), F.steel]), [box(0.12, 0.13, 0.06, 0, 0.17, z + 0.27), F.brass], [ring(0.045, 0.012, 0, 0.25, z + 0.27), F.steel]];
  const word = picture('plaque', 640, 640, (g, w) => { g.fillStyle = '#1d4f9e'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, w / 2, 288, 0, TAU); g.stroke(); text(g, 'CLOSED EARLY', w / 2, 178, 46, '#fff', 800, 'center'); text(g, 'Built', w / 2, 284, 92, '#fff', 800, 'center'); text(g, 'before', w / 2, 376, 92, '#fff', 800, 'center'); text(g, 'its time', w / 2, 468, 92, '#fff', 800, 'center'); text(g, '2026', w / 2, 540, 46, '#fff', 800, 'center'); });
  const plaque = group(solid([cyl(0.98, 0.98, 0.09, 56, 0, 0, 0, H), tone(F.iron, '#173f80', 0.3)], [ring(0.96, 0.035, 0, 0, 0.045), F.brass], ...[0, 1, 2, 3].map((i) => [cyl(0.03, 0.03, 0.03, 10, cos(i * H + PI / 4) * 0.88, sin(i * H + PI / 4) * 0.88, 0.06, H), F.brass])), at(print(new T.CircleGeometry(0.93, 56), word, { rough: 0.3 }), 0, 0, 0.05)); plaque.position.set(0, 1.98, z + 0.13);
  const g = group(solid(...P), plaque), lids = [], sign = (i) => picture('stall' + i, 320, 96, (c, w, h) => { pill(c, 0, 0, w, h, 14, '#ffffff'); text(c, ['Kits!', 'New kits!', 'More kits!'][i], w / 2, 66, 54, '#1b1c17', 800, 'center'); });
  [['#ff5a36', -1.75, 3.0, 0], ['#2f9e6b', 1.55, 3.02, 0], ['#8b6be8', 3.0, 0.7, H]].forEach(([c, x, zz, turn], i) => {
    const kraft = tone(F.wood, '#c99b66', 0.92), S = [[box(0.92, 0.36, 0.44, 0, 0.18, 0), tone(F.wood, '#f3ead6', 0.7)], [box(1.0, 0.05, 0.52, 0, 0.385, 0), F.oak], ...[-0.44, 0.44].map((q) => [rod([q, 0.4, 0.2], [q, 1.02, 0.2], 0.02), F.iron]), ...[-0.44, 0.44].map((q) => [rod([q, 0.4, -0.2], [q, 1.16, -0.2], 0.02), F.iron]), ...Array.from({ length: 6 }, (_, k) => [box(0.172, 0.035, 0.68, -0.43 + k * 0.172, 1.08, 0.03, 0.27), tone(F.cream, k % 2 ? '#ffffff' : c, 0.8)]), ...[-0.24, 0.1].map((q) => [box(0.24, 0.16, 0.2, q, 0.49, 0.03), kraft])];
    const lid = mv(solid([box(0.25, 0.02, 0.2, 0, 0, 0.1), kraft])); lid.position.set(0.1, 0.575, -0.07); lids.push(lid); const s = group(solid(...S), lid, at(print(new T.PlaneGeometry(0.8, 0.24), sign(i), { rough: 0.6, cut: true }), 0, 0.2, 0.226)); s.position.set(x, 0.02, zz); s.rotation.y = turn; g.add(s); });
  g.tick = (t) => lids.forEach((l, i) => { const u = fr(t / 3.2 + i * 0.37); l.rotation.x = -1.7 * (ease(u * 7) - ease((u - 0.6) * 7)); }); g.tick(1); return g;
}
