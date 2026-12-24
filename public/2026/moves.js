// What each roof piece does all day. One entry per piece in tops.js: it takes the finished piece and returns a function of time.
// Pieces are found by their order in tops.js. Anything that travels gives up its cast shadow (shadows are only redrawn when
// the city changes) and gets a soft spot on the roof instead.
import { bevel } from './skin.js';
import * as T from './vendor/three.module.min.js';
import { LENS } from './props.js';
const H = Math.PI / 2, TAU = Math.PI * 2, { sin, cos, abs, max, min, floor, exp, PI } = Math;
const fr = (x) => x - floor(x), ease = (x) => ((x = min(1, max(0, x))), x * x * (3 - 2 * x)), hump = (x) => (x > 0 && x < 1 ? 4 * x * (1 - x) : 0), pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
export const HEADROOM = { ball: 6, covered: 3.6, dish: 4.4, globe: 4.6, balloon: 5.6, lens: 3.4, track: 3.2, plane: 4.6, dome: 5.4, crane: 5.6, clock: 4.8, star: 4.1, leaf: 4.5, flag: 5.1, chimney: 5, hex: 4.3, check: 3.9, phone: 4, billboard: 4, sign: 3.3, robot: 4, knot: 4.6, speaker: 3.7, playbtn: 4.2, box: 4.3, paper: 4.2, bowl: 4.6, dumbbell: 4.4, stadium: 3.1, vinyl: 3.6, people: 3.3, press: 3.3, gate: 3.3, frame: 3.6, swatch: 3.7, book: 3 }; // room for the name above pieces that reach up

const REST = { check: 4.2, paper: 4.4, phone: 2, browser: 1, box: 2.6, hex: 0.2, gate: 0, frame: 2.6, crane: 1, robot: 1, press: 1, playbtn: 1, people: 1, plane: 0.6, bowl: 1, star: 0.4 }; // the pose to hold when motion is switched off

let soft = null; export const softDot = () => { if (soft) return soft; const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (soft = new T.CanvasTexture(c)); };

let wisp = null; const smoke = () => { if (wisp) return wisp; const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = c.getContext('2d'); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = R() * TAU, d = R() * 34, x = 64 + cos(a) * d, y = 64 + sin(a) * d, r = 10 + R() * 18, q = g.createRadialGradient(x, y, 0, x, y, r), v = 205 + floor(R() * 50); q.addColorStop(0, `rgba(${v},${v},${v},.3)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return (wisp = new T.CanvasTexture(c)); };

export function animate(roof, g, { mesh, G }) {
  const move = g.move ?? MOVES[roof]; if (!move) return g; const c = [...g.children], still = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
  const clear = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide });
  const add = (o, to = g) => { still(o); to.add(o); return o; };
  const kit = {
    g, c, add, clear,
    piece: (geo, color, x = 0, y = 0, z = 0, r, to) => add(mesh(geo, color, x, y, z, r), to),
    pivot(parts, x = 0, y = 0, z = 0) { const p = new T.Group(); p.position.set(x, y, z); for (const m of parts) { m.position.sub(p.position); p.add(m); } return add(p); }, // turn or move several parts together
    own(m) { m.material = m.material.clone(); return m.material; },
    glow(m, color) { const k = kit.own(m); k.emissive?.set(color); return (v) => { k.emissiveIntensity = v; }; },
    halo(color, size, x, y, z, to) { const s = new T.Sprite(new T.SpriteMaterial({ map: softDot(), color, transparent: true, depthWrite: false })); s.position.set(x, y, z); s.scale.setScalar(size); add(s, to); return (v, k = 1) => { s.material.opacity = v; s.visible = v > 0.02; s.scale.setScalar(size * k); }; },
    spot(r) { const m = new T.Mesh(new T.PlaneGeometry(r * 2.6, r * 2.6), new T.MeshBasicMaterial({ map: softDot(), color: '#2a1a10', transparent: true, depthWrite: false })); m.rotation.x = -H; m.position.y = 0.06; m.renderOrder = -1; add(m); return (v, k = 1) => { m.material.opacity = v; m.scale.setScalar(k); }; },
    ripples(n, color, x, y, z, reach, every, flat = true, to) { // rings that spread and fade
      const geo = new T.RingGeometry(0.86, 1, 40), all = Array.from({ length: n }, () => { const m = add(new T.Mesh(geo, clear(color)), to); m.position.set(x, y, z); if (flat) m.rotation.x = -H; return m; });
      return (t, k = 1) => all.forEach((m, i) => { const u = fr(t / every + i / n); m.scale.setScalar(max(0.01, reach * (0.15 + u * 0.85))); m.material.opacity = (1 - u) ** 1.5 * 0.85 * k; m.visible = k > 0.01; });
    },
    puffs(n, color, x, y, z, { size = 0.5, rise = 2.4, drift = 0.5, life = 3.2, alpha = 0.85 } = {}, to) { // steam and smoke: soft, ragged clouds that thin out as they climb
      const all = Array.from({ length: n * 2 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: smoke(), color, transparent: true, depthWrite: false, rotation: i * 1.9 })); return add(s, to); });
      return (t, k = 1) => all.forEach((m, i) => { const u = fr(t / life + i / n / 2); m.position.set(x + sin(u * 4 + i * 2.1) * drift * u, y + rise * u, z + cos(u * 3 + i * 1.7) * drift * u); m.scale.setScalar(size * (0.9 + u * 3)); m.material.rotation = i * 1.9 + u * (i % 2 ? 1.2 : -1.2); m.material.opacity = alpha * 0.75 * k * min(1, u * 7) * (1 - u) ** 1.3; m.visible = m.material.opacity > 0.015; });
    },
  };
  kit.halo.map = softDot(); g.tick = move(kit); g.tick(REST[roof] ?? 0); return g;
}

/* a ball or pin that lands: height, squash and which bounce, from a list of bounce heights */
function bouncer(heights, quick) { const spans = heights.map((h) => quick * Math.sqrt(h)), all = spans.reduce((a, b) => a + b, 0); return (t) => { let u = (((t % all) + all) % all), i = 0; while (u > spans[i]) u -= spans[i++]; const f = u / spans[i], near = min(u, spans[i] - u); return { y: heights[i] * hump(f), squash: exp(-near * 22), since: u, i }; }; }
/* cloth: each point swings more the further it is from the pole */
function cloth(m, from, span, amp, speed) { const p = m.geometry.attributes.position, rest = p.array.slice(); return (t) => { for (let i = 0; i < p.count; i++) { const x = rest[i * 3] + m.position.x, a = max(0, (x - from) / span), w = x * 2.7 - t * speed; p.array[i * 3 + 2] = rest[i * 3 + 2] + sin(w) * amp * a; p.array[i * 3 + 1] = rest[i * 3 + 1] + sin(w * 0.7 + 1) * amp * 0.25 * a; } p.needsUpdate = true; m.geometry.computeVertexNormals(); }; }

const MOVES = {
  /* the world turns, and a satellite goes round it */
  globe: ({ c, glow, halo }) => { const [globe, clouds] = c[0].children, [, sat] = c[1].children, aura = halo('#a5e4ff', 4.9, 0, 2.1, 0), lit = glow(c[3], '#38b6ff'); c[0].traverse((m) => { if (m !== globe) m.castShadow = false; }); c[1].traverse((m) => { m.castShadow = false; });
    return (t) => { globe.rotation.y = t * 0.35; clouds.rotation.y = t * 0.47; c[0].position.y = 2.1 + sin(t * 1.1) * 0.07; c[1].rotation.set(H - 0.45, 0.3, t * 0.12); const a = t * 0.9; sat.position.set(cos(a) * 2.02, sin(a) * 2.02, 0); sat.rotation.set(0, 0, a); const b = 0.5 + 0.5 * sin(t * 2.2); lit(0.3 + b * 0.7); aura(0.5 + b * 0.12); }; },
  /* the car waits for the lights, launches with tyre smoke, races while the track streams under it, and brakes back on to its grid slot */
  track: ({ c, puffs, halo }) => { const [road, car] = c, { map } = road.userData, { axles, light } = car.userData, x0 = car.position.x, y0 = car.position.y, smoke = puffs(6, '#ffffff', -2.1, 0.35, 0, { size: 0.5, rise: 1.1, drift: 1.3, life: 0.9, alpha: 0.8 }), brake = halo('#ff3020', 1.6, -2.5, 0.5, 0), LAP = 9, RUN = 10;
    return (t) => { const u = (((t % LAP) + LAP) % LAP), go = min(1, max(0, (u - 1.6) / 6)), d = go * go * go * (go * (go * 6 - 15) + 10) * RUN * 6.4, pull = go > 0 && go < 1 ? sin(go * TAU) : 0, rev = u < 1.6 ? 1 : 0;
      map.offset.x = d / 6.4; for (const a of axles) a.rotation.z = -d / 0.36; const fast = hump(go); car.position.set(x0 + pull * 0.28, y0 + (rev * 0.014 + fast * 0.008) * sin(t * 70), fast * 0.12 * sin(t * 1.9)); car.rotation.set(0, fast * 0.03 * cos(t * 1.9), pull * 0.018);
      smoke(t, go > 0.02 && go < 0.32 ? 1 - go * 3 : rev * 0.12); const stopping = go > 0.55 && go < 1 ? 1 : 0; light.color.set(stopping || (rev && fr(t * 3) > 0.5) ? '#ff2a1a' : '#5a0f0a'); brake(stopping * 0.8); }; },
  /* a dribble: big bounce, smaller ones, then again, with a squash on every landing */
  ball: ({ c, pivot, spot, ripples }) => { const p = pivot([c[0]], 0, 0.05, 0), hop = bouncer([2.7, 1.5, 0.8, 0.35], 0.66), shade = spot(1.5), hit = ripples(1, '#ffffff', 0, 0.1, 0, 2.6, 0.5); return (t) => { const b = hop(t); p.position.y = 0.05 + b.y; p.scale.set(1 + b.squash * 0.13, 1 - b.squash * 0.2, 1 + b.squash * 0.13); c[0].rotation.set(0.35 + t * 1.1, 0.5 + t * 0.5, -0.3); shade(0.75 - b.y * 0.2, 1 - b.y * 0.12); hit(b.since, b.since < 0.45 && b.i < 3 ? 0.7 - b.i * 0.2 : 0); }; },
  /* the dish sweeps the sky and picks up a signal */
  dish: ({ c, glow, halo, clear, add }) => { const [, bowl] = c[1].children, tip = bowl.children[6], lit = glow(tip, '#ff3a1a'), aura = halo('#ff8a60', 1.3, 0, 0, 1.22, bowl), geo = new T.TorusGeometry(1, 0.028, 8, 44), waves = [0, 1, 2].map(() => add(new T.Mesh(geo, clear('#ffffff')), bowl)); c[1].traverse((m) => { m.castShadow = false; });
    return (t) => { c[1].rotation.y = 0.45 + sin(t * 0.45) * 0.75; bowl.rotation.x = -0.55 + sin(t * 0.7) * 0.13; const b = fr(t / 0.8) < 0.3 ? 1 : 0; lit(b * 1.2); aura(0.12 + b * 0.65); waves.forEach((m, i) => { const u = fr(t / 2.4 + i / 3); m.position.z = 1.25 + u * 1.5; m.scale.set(0.2 + u * 0.75, 0.2 + u * 0.75, 1); m.material.opacity = min(1, u * 6) * (1 - u) * 0.9; }); }; },
  /* the balloon drifts and turns on the breeze; the burner roars and the silk lights up from inside, and it rises */
  balloon: ({ c, halo, spot }) => { const [b, clouds] = c, flame = b.children[5], silk = b.children[0].material, aura = halo('#ffb84a', 1.1, 0, 1, 0, b), shade = spot(1), [one, two] = clouds.children; for (const o of c) o.traverse((m) => { m.castShadow = false; }); return (t) => { const u = fr(t / 5), burn = u < 0.3 ? min(1, u * 14, (0.3 - u) * 14) : 0, flick = 0.85 + 0.15 * sin(t * 43); b.position.set(sin(t * 0.42) * 0.62, 0.75 + sin((t / 5) * TAU - 1.7) * 0.32, cos(t * 0.31) * 0.42); b.rotation.set(sin(t * 0.9) * 0.035, t * 0.22, cos(t * 0.42) * -0.06); flame.visible = burn > 0.02; flame.scale.set(1, max(0.01, burn * flick), 1); flame.position.y = 0.8 + 0.25 * burn * flick; aura(burn * 0.75, 0.9 + flick * 0.2); silk.emissiveIntensity = burn * 0.3; shade(0.42 - (b.position.y - 0.75) * 0.3, 1); const a = t * 0.16; one.position.set(cos(a) * 2.15, 2.5, sin(a) * 2.15); two.position.set(cos(a + 2.7) * 2.3, 1.35, sin(a + 2.7) * 2.3); }; },
  /* the lens moves from clue to clue, enlarging whatever is under it */
  lens: ({ c }) => { const tool = c[0].children[2], glass = tool.children[0].material, stops = [[0.72, -0.5], [-0.75, -0.75], [-0.7, 0.35], [0.75, 0.75]]; tool.traverse((m) => { m.castShadow = false; }); return (t) => { const n = floor(t / 2.6), k = ease(fr(t / 2.6) * 1.9), at = (i) => stops[((i % 4) + 4) % 4], a = at(n), b = at(n + 1), x = a[0] + (b[0] - a[0]) * k + sin(t * 1.7) * 0.05, z = a[1] + (b[1] - a[1]) * k + cos(t * 1.3) * 0.05; tool.position.set(x, LENS.lift, z); glass.uniforms.at.value.set(x, z); }; },
};
