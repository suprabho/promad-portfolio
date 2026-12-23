// The game that builds the city: a crane swings each month over a glass tower, and you drop it.
// Height is how many pull requests were merged that month. Overhang is sliced off. A perfect drop wins that month's landmark.
// The first time through, the story in data.js (TOUR) is told between drops: after the last month of a chapter the camera leaves
// the crane for the city, that chapter's months rise there, and a card tells it. "Stack again" is the game alone.
// A month that misses is lost, but the year goes on, so everyone reaches the end of the story.
import { bevel } from './skin.js';
import { stud } from './bricks.js';
import * as T from './vendor/three.module.min.js';
import { MONTHS, DISTRICTS, BUILDINGS, TOUR } from './data.js';

const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const sum = (a) => a.reduce((x, y) => x + y, 0), num = (n) => Math.round(n).toLocaleString('en-US');
const TOTAL = MONTHS.map((_, i) => sum(BUILDINGS.map((b) => b.m?.[i] ?? 0))), ALL = sum(TOTAL), MOST = Math.max(...TOTAL);
const busiest = (i) => BUILDINGS.filter((b) => b.m?.[i]).sort((a, b) => b.m[i] - a.m[i]);
const COLOR = MONTHS.map((_, i) => { // the district that did the most that month
  const by = {}; for (const b of BUILDINGS) if (b.m?.[i]) by[b.d] = (by[b.d] || 0) + b.m[i];
  const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0]; return top ? DISTRICTS[top].color : '#fff1d6';
});
const PRIZE = []; for (let i = 1; i < 12; i++) PRIZE[i] = busiest(i).find((b) => !PRIZE.includes(b)); // one landmark a month, never the same twice

const SITE = 96, W0 = 9, FLOOR = 0.62, BASE = 1.5, REACH = 10.5, PERFECT = 0.45, THIN = 6.5;
const tall = (i) => Math.max(0.62, TOTAL[i] / 46);

export function makeGame({ S, $, el, icon, city, calm, setT, build, pick, hideCard, tour, leaveStop, stopCity }) {
  const { cam, ctl, canvas, R } = city; const O = new T.Object3D(); let C, mesh, group, stone, wallMat, tops, earth, site, tower, garden, loose, rope, hook;
  const phone = () => innerWidth <= 700, INK = '#2b2727';

  /* everything on the building site, made again whenever the look of the city changes */
  function lay() {
  C = city.parts(); ({ mesh, group, stone, wallMat, tops, earth } = C); site = new T.Group(); site.position.z = SITE; C.world.add(site);

  /* one light covers the city and the building site */
  C.sun.position.z += SITE / 2; C.sun.target.position.z = SITE / 2; Object.assign(C.sun.shadow.camera, { left: -84, right: 84, top: 112, bottom: -112, near: 1, far: 300 }); C.sun.shadow.camera.updateProjectionMatrix();

  /* the site: a round green with the January base in the middle */
  const cyl = (r, h, c, y) => mesh(new T.CylinderGeometry(r, r, h, 72), c, 0, y, 0);
  site.add(cyl(21, 1.1, stone(C.studded ? earth.edge : '#ece8da'), -0.95), cyl(20.4, 0.3, stone(C.studded ? earth.grass : '#e9ecd6'), -0.3), cyl(9.4, 0.12, stone(earth.road), -0.1),
    mesh(bevel(W0 + 1.6, 0.8, W0 + 1.6), stone('#e6e1d2'), 0, 0.35, 0), mesh(bevel(W0, BASE - 0.7, W0), stone('#f1ede0'), 0, 0.75 + (BASE - 0.75) / 2 - 0.02, 0));
  tower = new T.Group(); garden = new T.Group(); loose = new T.Group(); site.add(tower, garden, loose);
  rope = mesh(new T.CylinderGeometry(0.07, 0.07, 1, 6), INK); hook = mesh(bevel(1.3, 0.45, 1.3), '#ff5a36'); loose.add(rope, hook);
  if (C.studded) { const at = []; for (let x = -20; x <= 20; x++) for (let z = -20; z <= 20; z++) { const r = Math.hypot(x, z); if (r < 19.8 && r > 9.8) at.push([x, z]); } const im = new T.InstancedMesh(stud(0.29, 0.14, 8), stone(earth.grass), at.length); at.forEach(([x, z], k) => { O.position.set(x, -0.15, z); O.updateMatrix(); im.setMatrixAt(k, O.matrix); }); im.receiveShadow = true; im.frustumCulled = false; site.add(im); }
  still(rope); still(hook); rope.visible = hook.visible = false;
  }
  const still = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; }; lay(); // shadows are only redrawn when something lands

  /* a month: fluted glass floors under a pale roof */
  function block(i, w, d) {
    const h = tall(i), n = Math.max(1, Math.round(h / FLOOR)), hf = (h - 0.16) / n, g = new T.Group();
    const m = wallMat({ wall: COLOR[i], glass: C.studded ? '#ffffff' : COLOR[i], mode: C.studded ? 3 : 2, pane: [0.75, hf * 2], n: Math.max(1, Math.round(Math.max(w, d) / 0.75)), max: n, seed: i + 2 });
    const floors = new T.InstancedMesh(new T.BoxGeometry(w - 0.12, hf, d - 0.12), m, n); for (let k = 0; k < n; k++) { O.position.set(0, -h / 2 + (k + 0.5) * hf, 0); O.updateMatrix(); floors.setMatrixAt(k, O.matrix); }
    floors.castShadow = floors.receiveShadow = true; floors.frustumCulled = false;
    const roof = '#' + new T.Color(COLOR[i]).lerp(new T.Color('#f1ede0'), C.studded ? 0 : 0.62).getHexString();
    g.add(floors, mesh(bevel(w, 0.16, d, 0.045), stone(roof), 0, h / 2 - 0.08, 0)); g.own = m; g.month = i; g.w = w; g.d = d;
    if (C.studded) { const s = 0.9, a = Math.floor(w / s), b = Math.floor(d / s), im = new T.InstancedMesh(stud(0.28, 0.14), C.mat(roof), a * b); for (let k = 0; k < a * b; k++) { O.position.set(((k % a) - (a - 1) / 2) * s, h / 2, (Math.floor(k / a) - (b - 1) / 2) * s); O.updateMatrix(); im.setMatrixAt(k, O.matrix); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); }
    return g;
  }
  const bin = (g) => { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.own?.dispose(); };
  const empty = (g) => { for (const c of [...g.children]) bin(c); };
  const shade = () => { R.shadowMap.needsUpdate = true; };

  /* ---------- saved on this device only ---------- */
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('build-2026') || '{}'); } catch {}
  const save = () => { try { localStorage.setItem('build-2026', JSON.stringify(saved)); } catch {} };

  /* ---------- sound: short synthesised notes ---------- */
  let audio = null; const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319];
  function note(f, len = 0.2, type = 'triangle', vol = 0.08, wait = 0, to = f) {
    if (saved.mute) return;
    try {
      audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.02);
    } catch {}
  }
  const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch {} };
  const paintSound = () => { $('sound-btn').replaceChildren(icon(saved.mute ? 'mute' : 'sound')); $('sound-btn').setAttribute('aria-pressed', String(!saved.mute)); };
  $('sound-btn').onclick = () => { saved.mute = !saved.mute; save(); paintSound(); note(523); }; paintSound();

  /* ---------- the months along the bottom ---------- */
  const bars = MONTHS.map((m, i) => { const t = el('span', { textContent: m }); t.dataset.s = m[0]; const b = el('button', { onclick: () => month(i) }, t); b.setAttribute('aria-label', `${FULL[i]}: ${TOTAL[i]} merged`); b.style.setProperty('--h', TOTAL[i] / MOST); b.style.setProperty('--c', COLOR[i]); $('months').append(b); return b; });
  const press = (i) => bars.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  const say = (title, text = '') => $('say').replaceChildren(...(title ? [el('b', { textContent: title }), text] : []));
  const pop = (t) => { const p = $('pop'); p.textContent = t; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); };

  function panel(color, kind, title, close, ...body) {
    const k = $('card'), x = el('button', { className: 'close', onclick: close }, icon('x')); x.setAttribute('aria-label', 'Close'); k.style.setProperty('--c', color);
    k.replaceChildren(x, el('p', { className: 'kind', textContent: kind }), el('h2', { textContent: title }), ...body.filter(Boolean)); k.hidden = false; k.scrollTop = 0; document.body.classList.add('open'); city.shift();
  }
  const act = (text, fn, main, ic) => el('button', { className: main ? 'main' : '', onclick: fn }, ...(ic ? [icon(ic)] : []), text);

  /* what a month was about: open it from the bars, before or after a game */
  let result = null;
  function month(i) {
    if (mode === 'play' || mode === 'story') return; press(i); const list = busiest(i);
    panel(COLOR[i], result ? `${num(result.kept[i])} of ${TOTAL[i]} kept` : 'Month by month', `${FULL[i]}: ${TOTAL[i]} merged`, () => { press(-1); result ? over() : (hideCard(), city.shift()); },
      !list.length && el('p', { textContent: 'Nothing was merged yet. The first projects began straight in code, so January is the base of the tower.' }),
      list.length > 0 && el('ul', {}, ...list.slice(0, 3).map((b) => el('li', {}, el('b', {}, b.n, el('span', { textContent: b.m[i] })), b.what))),
      list.length > 3 && el('p', { textContent: `${list.length - 3} more ${list.length === 4 ? 'project' : 'projects'} moved that month.` }),
      result && el('div', { className: 'acts' }, act('Back to your score', () => { press(-1); over(); }), act('Stack again', () => play(false), true, 'again')));
  }

  /* ---------- the game ---------- */
  let mode = 'city', i = 0, base = BASE, under, cur = null, swing = 0, wait = 0, streak = 0, ended = false, sink = 0, shake = 0, kept, prizes; const falling = [], fx = [], landing = [];
  let eye = 10, dist = 190, turn = 0.6, shown = 0;
  let story = true, told = -1, ch = 0, from = null, spin = 0, since = 0; // story: tell it this time; told: last month a chapter followed; ch: first month of this chapter
  const setMode = (m) => { mode = m; spin = 0; since = performance.now(); document.body.dataset.mode = m; S.mode = m; $('score').hidden = m !== 'play'; if (m !== 'story') site.visible = m !== 'city'; if (m !== 'play') $('pop').classList.remove('go'); };
  const total = () => sum(kept), hasStop = (m) => TOUR.findIndex((s, k) => k && s.m === m);
  function enter() { if (S.game !== api && !calm) from = { p: cam.position.clone(), t: ctl.target.clone(), a: 0 }; S.game = api; ctl.enabled = false; } // glide from wherever the camera is

  function clear() { empty(tower); empty(garden); for (const f of falling) bin(f.g); falling.length = landing.length = 0; for (const f of fx) bin(f.g); fx.length = 0; if (cur) { bin(cur.g); cur = null; } rope.visible = hook.visible = false; base = BASE; }
  const paintBars = () => bars.forEach((b, k) => { b.style.setProperty('--f', (TOTAL[k] ? (kept[k] / TOTAL[k]) * 100 : 0) + '%'); b.classList.toggle('now', mode === 'play' && k === i && !ended); b.classList.toggle('star', prizes.has(k)); });

  /* the opening picture: the whole year, already built */
  function show() {
    stopCity(); setT(12); const first = !S.game && mode === 'city' && !kept; enter(); if (first) from = null; clear(); result = null; ended = false; sink = 0; setMode('start'); press(-1); say('');
    kept = [...TOTAL]; prizes = new Set(); for (let k = 1; k < 12; k++) { const g = block(k, W0, W0); g.position.y = base + tall(k) / 2; tower.add(g); base += tall(k); award(k, true); } prizes.clear(); paintBars(); shade(); city.shift(first);
    aim(1);
  }
  function play(tell) {
    if (S.game !== api) stopCity(); enter(); story = tell; told = -1; ch = 0;
    hideCard(); press(-1); result = null; ended = false; i = 0; streak = 0; under = { x: 0, z: 0, w: W0, d: W0 }; kept = TOTAL.map(() => 0); prizes = new Set(); shown = 0; $('score').firstChild.textContent = '0';
    setMode('play'); $('score').lastChild.textContent = saved.best ? `Best ${num(saved.best)}` : `of ${num(ALL)} kept`; canvas.focus({ preventScroll: true });
    say('January is the base', phone() ? 'Tap anywhere to drop each month on the one below.' : 'Click or press space to drop each month on the one below.'); paintBars(); city.shift();
    build(0, 0.9); // the city sinks back to bare ground with the tower
    if (tower.children.length) { sink = 0.7; note(330, 0.6, 'triangle', 0.06, 0, 110); } else { clear(); shade(); } wait = 1.7;
  }

  /* ---------- between drops: the city goes up, and the story is told ---------- */
  function visit(k) {
    const s = TOUR[k], more = TOUR[k + 1], stay = more?.m === s.m, opened = performance.now(); let mine_ = '';
    if (told !== i) { // first card after the drops: what the visitor kept of these months
      const all = sum(TOTAL.slice(ch, i + 1)), mine = Math.round(sum(kept.slice(ch, i + 1))), won = [...prizes].filter((p) => p >= ch).length;
      mine_ = mine === all ? `You kept all ${num(all)}` : `You kept ${num(mine)} of ${num(all)}`; mine_ += won ? `, and won ${won === 1 ? 'a landmark' : won + ' landmarks'}.` : '.'; told = i; ch = i + 1;
      while (falling.length) bin(falling.pop().g); setMode('story'); S.game = null; ctl.enabled = true; setTimeout(() => { if (mode === 'story') site.visible = false; }, 700); if (calm) site.visible = false; say(''); paintBars();
      for (const [n, f] of [392, 523, 659].entries()) note(f, 0.5, 'triangle', 0.05, n * 0.12);
    }
    const names = more && !stay ? (more.m - s.m > 1 ? MONTHS : FULL).slice(s.m, more.m) : [];
    tour(k, { kept: mine_, crane: names.length > 0, step: `${i + 1} of 12 months`, label: names.length ? 'Stack ' + names.join(' and ') : more ? 'Next' : 'Wrap the year',
      go: () => { if (performance.now() - opened < 700) return; stay ? visit(k + 1) : more ? resume() : (leaveStop(), finish(true)); } }); // the short wait ignores a tap meant for the crane
  }
  function resume() { leaveStop(); enter(); setMode('play'); canvas.focus({ preventScroll: true }); paintBars(); city.shift(); bars[i].classList.remove('now'); bars[i + 1].classList.add('now'); say(`${FULL[i + 1]} is next`); wait = 1.5; }
  function next() {
    if (story && told !== i) { const k = hasStop(i + 1); if (k > 0) return visit(k); }
    if (i === 11) return finish(); i++;
    const g = still(block(i, under.w, under.d)), b = busiest(i)[0]; loose.add(g); cur = { g, h: tall(i), ax: i % 2 ? 'x' : 'z', from: i % 4 < 2 ? 1 : -1 }; swing = 0; place(); rope.visible = hook.visible = true;
    say(`${FULL[i]}: ${TOTAL[i]} merged`, `Busiest: ${b.n}, ${b.m[i]}. ${b.what}`); paintBars(); note(196, 0.12, 'sine', 0.05, 0, 262);
  }
  function place() { // tall months are heavier, so they swing slower
    const speed = (1.3 + i * 0.07) * (1 - Math.min(0.22, cur.h / 32)); cur.g.position.set(under.x, base + cur.h / 2 + 1.2, under.z); cur.g.position[cur.ax] += Math.cos(swing * speed) * cur.from * REACH;
    const top = base + 1.2 + cur.h; hook.position.set(cur.g.position.x, top + 0.25, cur.g.position.z); rope.scale.y = 60; rope.position.set(hook.position.x, top + 30.4, hook.position.z);
  }
  function toss(w, d, x, y, z, ax, s) { const g = still(block(i, w, d)); g.position.set(x, y, z); loose.add(g); falling.push({ g, ax, s, v: 0 }); }
  function drop() {
    if (mode !== 'play' || ended || !cur) return;
    const { g, h, ax } = cur, side = ax === 'x' ? 'w' : 'd', off = g.position[ax] - under[ax], lap = under[side] - Math.abs(off), y = base + h / 2, dir = Math.sign(off) || 1, at = g.position.clone();
    bin(g); cur = null; rope.visible = hook.visible = false;
    if (lap < 1.6) { // missed, or too thin a sliver to stand: the month is lost, and the next one gets a floor wide enough to land on
      toss(under.w, under.d, at.x, at.y, at.z, ax, dir); note(220, 0.7, 'sawtooth', 0.05, 0, 60); buzz(120); streak = 0; under = { ...under, w: Math.max(THIN, under.w), d: Math.max(THIN, under.d) };
      say(`You lost ${FULL[i]}`, `All ${TOTAL[i]} went over the side. The year goes on.`); paintBars(); grown(); wait = 1.4; return;
    }
    const now = { ...under }, perfect = Math.abs(off) < PERFECT;
    if (perfect) { streak++; if (streak > 1) for (const k of ['w', 'd']) now[k] = Math.min(W0, now[k] + 0.8); }
    else { streak = 0; now[side] = lap; now[ax] += off / 2; const cut = Math.abs(off), edge = now[ax] + dir * (lap + cut) / 2; ax === 'x' ? toss(cut, under.d, edge, at.y, under.z, ax, dir) : toss(under.w, cut, under.x, at.y, edge, ax, dir); }
    const s = block(i, now.w, now.d); s.position.set(now.x, y + 1.2, now.z); tower.add(s); landing.push({ g: s, y, t: 0, h, perfect, i, w: now.w, d: now.d });
    kept[i] = TOTAL[i] * ((now.w * now.d) / (W0 * W0)); under = now; base += h; wait = 0.5;
  }
  function land(l) {
    grown(); shade(); shake = calm ? 0 : Math.min(0.55, l.h * 0.08); note(130 - l.h * 7, 0.22, 'sine', 0.16, 0, 50); buzz(l.perfect ? 25 : 12); paintBars();
    if (!l.perfect) return;
    const g = new T.Mesh(new T.BoxGeometry(l.w, 0.12, l.d), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); g.position.set(l.g.position.x, l.y - l.h / 2, l.g.position.z); g.own = g.material; loose.add(g); fx.push({ g, t: 0 });
    for (const k of [0, 2, 4]) note(SCALE[Math.min(SCALE.length - 1, streak + k)], 0.4, 'triangle', 0.07, k * 0.045);
    pop(streak > 1 ? `Perfect × ${streak}` : 'Perfect'); award(l.i);
  }
  const grown = () => { if (!story) build(i + 1, 0.6); }; // with no story to wait for, the city keeps pace behind the crane
  function award(k, quiet) { // a landmark for the garden, set out in an arc facing the camera
    const b = PRIZE[k], a = 0.62 + ((k - 6) / 11) * 5.1, g = tops[b.roof](b), s = b.big ? 0.72 : 1; prizes.add(k);
    const p = group(mesh(new T.CylinderGeometry(2.3, 2.3, 0.25, 36), '#fff1d6', 0, 0, 0), g); g.position.y = 0.12; g.rotation.y = 0.6; g.scale.setScalar(s); p.position.set(Math.sin(a) * 14.6, -0.05, Math.cos(a) * 14.6); p.month_ = k; garden.add(p);
    if (!quiet) { p.scale.setScalar(0.01); fx.push({ grow: p, t: 0 }); say(`You won the ${b.n} landmark`, b.what); wait = 0.85; }
  }
  function finish(visited) {
    ended = true; if (visited) enter(); const score = Math.round(total()), record = score > (saved.best || 0); if (record) saved.best = score; save();
    result = { score, record, kept: [...kept], prizes: prizes.size, lost: kept.filter((v, k) => k && !v).length }; [523, 659, 784, 1047, 1319].forEach((f, k) => note(f, 0.6, 'triangle', 0.08, k * 0.09));
    setMode('over'); say(''); paintBars(); over();
  }
  function over() {
    const { score, record, prizes: n, lost } = result, share = score / ALL;
    const title = share > 0.93 ? 'Almost nothing lost' : share > 0.6 ? 'The year is standing' : 'Thin, but standing';
    const copy = act('Copy score', async () => { const t = `"My year of building, wrapped": I kept ${num(score)} of ${num(ALL)} pieces of work and won ${n} of 11 landmarks.`; try { await navigator.clipboard.writeText(t); copy.lastChild.textContent = 'Copied'; } catch { copy.lastChild.textContent = 'Copying is blocked here'; } }, false, 'copy');
    panel(COLOR[11], record ? 'Your best so far' : `Your best is ${num(saved.best)}`, title, leave, el('div', { className: 'big', textContent: num(score) }),
      el('p', { textContent: `of ${num(ALL)} pieces of work kept, with ${n} of 11 landmarks won.${lost ? ` ${lost} ${lost === 1 ? 'month' : 'months'} went over the side.` : ''}` }), el('p', { textContent: 'Tap a month below to see what was built.' }),
      el('div', { className: 'acts' }, act('Explore the city', () => explore(), true), act('Stack again', () => play(false), false, 'again'), copy));
  }
  /* the city has a new look: put the same tower and landmarks back on a new site */
  function relook() {
    const was = tower.children.map((g) => [g.month, g.w, g.d, g.position.clone()]), won = garden.children.map((p) => p.month_), seen = site.visible, had = new Set(prizes);
    falling.length = landing.length = fx.length = 0; cur = null; lay(); site.visible = seen;
    for (const [k, w, d, p] of was) { const g = block(k, w, d); g.position.copy(p); tower.add(g); } for (const k of won) award(k, true); prizes = had; shade();
  }
  const leave = () => { if (S.run) leaveStop(); hideCard(); show(); };
  function away() { if (S.run) leaveStop(); hideCard(); S.game = null; from = null; setMode('city'); ctl.enabled = true; clear(); shade(); setT(12); }
  function explore(b) { away(); b ? pick(b) : city.home(); }

  /* ---------- every frame ---------- */
  const look = new T.Vector3();
  function aim(k, step = 0) {
    const small = phone(), height = base + 5, playing = mode === 'play' && !ended;
    const want = playing ? [base + (small ? 0.5 : 0.2), small ? 150 : 112, 0.66] : mode === 'start' ? [small ? 27 : 14, small ? 268 : 165, 0.6] : [height * 0.46 - 1, Math.max(small ? 210 : 130, height * (small ? 11 : 5)), 0.6];
    eye += (want[0] - eye) * k; dist += (want[1] - dist) * k; turn += (want[2] + spin + (mode === 'start' && !calm ? Math.sin(performance.now() / 2600) * 0.09 : 0) - turn) * k; // the opening picture sways a little
    const x = mode === 'start' && !small ? -8 : 0, up = playing ? 0.42 : 0.3; look.set(x * Math.cos(turn), eye, SITE - x * Math.sin(turn)); ctl.target.copy(look);
    cam.position.set(look.x + Math.sin(turn) * Math.cos(up) * dist, eye + Math.sin(up) * dist, look.z + Math.cos(turn) * Math.cos(up) * dist); if (shake > 0.01) cam.position.y += Math.sin(performance.now() / 18) * shake; cam.lookAt(look);
    if (from) { // arriving from the city
      from.a = Math.min(1, from.a + step / 1.5); const e = from.a < 0.5 ? 4 * from.a ** 3 : 1 - (-2 * from.a + 2) ** 3 / 2; cam.position.lerpVectors(from.p, cam.position, e); ctl.target.lerpVectors(from.t, look, e); cam.lookAt(ctl.target); if (from.a === 1) from = null;
    }
  }
  function frame(dt) { // answers whether the game still holds the camera: a story stop lets go of it part way through
    if (sink > 0) { sink -= dt; const k = Math.max(0.001, sink / 0.7); tower.scale.y = k * k; garden.scale.setScalar(k); if (sink <= 0) { empty(tower); empty(garden); tower.scale.y = 1; garden.scale.setScalar(1); base = BASE; shade(); } }
    if (wait > 0 && !landing.length && !(sink > 0)) { wait -= dt; if (wait <= 0 && mode === 'play' && !ended) { next(); if (S.game !== api) return false; } }
    if (cur) { swing += dt; place(); }
    for (const l of [...landing]) { l.t += dt / 0.13; l.g.position.y = l.y + 1.2 * (1 - Math.min(1, l.t * l.t)); if (l.t >= 1) { landing.splice(landing.indexOf(l), 1); land(l); } }
    for (const f of [...falling]) { f.v += dt * 34; f.g.position.y -= f.v * dt; f.g.position[f.ax] += f.s * dt * 4; f.g.rotation[f.ax === 'x' ? 'z' : 'x'] += (f.ax === 'x' ? -1 : 1) * f.s * dt * 1.5; if (f.g.position.y < -6) { falling.splice(falling.indexOf(f), 1); bin(f.g); } }
    for (const f of [...fx]) { f.t += dt / 0.55; const k = Math.min(1, f.t); if (f.grow) { f.grow.scale.setScalar(Math.max(0.01, 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2)); } else { f.g.scale.set(1 + k * 0.7, 1, 1 + k * 0.7); f.g.material.opacity = 1 - k; } if (k === 1) { fx.splice(fx.indexOf(f), 1); f.grow ? shade() : bin(f.g); } }
    shake *= Math.exp(-dt * 9); if (!calm) garden.children.forEach((p, k) => p.children[1]?.tick?.(performance.now() / 1000 + k * 1.37)); // the landmarks you won move too
    if (mode === 'play') { const t = total(); shown += (t - shown) * Math.min(1, dt * 9); if (Math.abs(t - shown) < 0.6) shown = t; $('score').firstChild.textContent = num(shown); }
    aim(calm || from ? 1 : 1 - Math.exp(-dt * 2.6), dt); return S.game === api;
  }

  addEventListener('keydown', (e) => { if (S.run && e.key === 'Escape') return leave(); if (S.game !== api || e.repeat || $('list').open) return; if (e.key === 'Escape') { if (mode !== 'start') leave(); } else if ((e.code === 'Space' || e.code === 'Enter') && mode === 'play' && !e.target.closest?.('button')) { e.preventDefault(); drop(); } });
  /* touching the picture: drops a block in play; on the opening and the score it turns the tower, starts the game, opens a month or enters the city */
  const ray = new T.Raycaster(), spot = new T.Vector2(), hit3 = new T.Vector3(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), resting = () => S.game === api && (mode === 'start' || mode === 'over'); let held = null;
  function target(e) {
    spot.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ray.setFromCamera(spot, cam);
    const t = ray.intersectObjects([tower, garden], true)[0]; if (t) { let o = t.object; while (o.month == null && o.parent) o = o.parent; return mode === 'start' ? () => play(true) : o.month != null ? () => month(o.month) : null; }
    const b = city.at(e); if (b) return () => explore(b);
    return ray.ray.intersectPlane(ground, hit3) && Math.abs(hit3.x) < 36 && Math.abs(hit3.z) < 48 ? () => explore() : null;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (S.game !== api || !e.isPrimary) return; if (resting()) { held = { x: e.clientX, spin, moved: false }; return; }
    if (cur) drop(); else if (mode === 'play' && !(sink > 0) && (i === 0 || told === i)) wait = Math.min(wait, 0.05); // an eager tap brings the next month in at once
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!resting()) { if (S.game === api) canvas.classList.remove('hit'); return; }
    if (held && e.isPrimary) { const dx = e.clientX - held.x; if (Math.abs(dx) > 8) held.moved = true; if (held.moved) spin = held.spin - dx * 0.006; } else if (e.pointerType === 'mouse') canvas.classList.toggle('hit', !!target(e));
  });
  addEventListener('pointerup', (e) => { const h = held; if (!h || !e.isPrimary) return; held = null; if (!h.moved && resting() && performance.now() - since > 700) target(e)?.(); });
  addEventListener('pointercancel', () => { held = null; });
  $('go').onclick = $('play-btn').onclick = () => play(true); $('city-btn').onclick = () => explore(); $('read-btn').onclick = () => { away(); tour(0); }; $('quit-btn').onclick = leave;

  const api = { relook, frame, play, show, explore, drop, month, get state() { return { mode, i, base, cur, under, ended, score: kept && total(), prizes: prizes?.size }; } };
  show(); return api;
}
