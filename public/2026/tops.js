// Roof pieces: each one says what the project is. The look supplies `mat`, so the same pieces work in every style.
import * as T from './vendor/three.module.min.js';
import { animate } from './moves.js';
import { makeF1, makeTrack, makeBall } from './models.js';
import { makeEarth, makeSatellite, makeDish, makeBalloon, makeLens } from './props.js';
import { useEnv } from './craft.js';
import { VENUES } from './venues.js';
import { STUDIO } from './studio.js';
import { EVERYDAY } from './everyday.js';
import { covered } from './works.js';
export function makeTops({ G, mesh, group, mat, WHITE, INK, env }) {
  useEnv(env);
  const H = Math.PI / 2;
  const pieces = {
    globe: () => { const [globe, clouds, air] = makeEarth({ mesh, group }, 1.4), sat = makeSatellite({ mesh, group }), earth = group(globe, clouds, air), path = group(mesh(G.ring(2.02, 0.014), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false })), sat); earth.position.y = path.position.y = 2.1; earth.rotation.z = -0.41; return group(earth, path, mesh(G.cyl(0.7, 0.85, 0.22, 32), WHITE, 0, 0.11, 0), mesh(G.ring(0.5, 0.05), '#5cc8ff', 0, 0.24, 0, [H, 0, 0])); },
    track: () => { const kit = { group, mesh, mat }, car = makeF1(kit), g = group(makeTrack(kit), car); car.position.set(-0.05, 0.17, 0); car.scale.setScalar(0.98); return g; },
    ball: () => group(makeBall({ mesh, mat }, 1.75)),
    dish: () => makeDish({ mesh, group }),
    balloon: () => makeBalloon({ mesh, group }),
    lens: () => makeLens({ mesh, group }),
  };
  Object.assign(pieces, VENUES, STUDIO, EVERYDAY, { covered });
  return Object.fromEntries(Object.entries(pieces).map(([k, f]) => [k, (b) => animate(k, f(b), { mesh, G })])); // every piece comes with its own motion, `tick(seconds)`
}
