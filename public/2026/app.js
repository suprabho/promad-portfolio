import { skyName, monthAt, hourName } from './sky.js';
// The page: timeline, cards and the story. The game that builds the city is in game.js, the 3D city in city.js, its look in styles.js, all words in data.js.
import { MONTHS, DISTRICTS, BUILDINGS, LINES, TOUR } from './data.js';
import { LOOK, WAY, TOY, TOY_WAY } from './styles.js';
import { X, Z, P } from './plan.js';
import { makeCity } from './city.js';
import { makeGame } from './game.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const icon = (n) => el('i', { className: 'i-' + n });
const sum = (a) => a.reduce((x, y) => x + y, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const byId = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));
const TOTAL = MONTHS.map((_, i) => sum(BUILDINGS.map((b) => (b.m ? b.m[i] : 0))));

/* ---------- plan: one lattice of plots, with wider streets between districts ---------- */
for (const b of BUILDINGS) {
  const d = DISTRICTS[b.d];
  b.col = d.at[0] + b.c[0]; b.row = d.at[1] + b.c[1];
  b.x = X(b.col) + (b.big ? P / 2 : 0); b.z = Z(b.row) + (b.big ? P / 2 : 0);
  b.total = b.m ? sum(b.m) : 0; b.color = d.color;
}

/* ---------- state ---------- */
const S = { t: 12, playing: false, sel: null, line: null, tour: -1, run: false, game: null, goal: null, rate: 0, dirty: true };

/* ---------- interface that works without 3D ---------- */
const max = Math.max(...TOTAL);
MONTHS.forEach((m, i) => { const d = el('div', { textContent: m }); d.dataset.s = m[0]; d.style.setProperty('--h', TOTAL[i] / max); $('bars').append(d); });
for (const l of LINES) {
  const b = el('button', { textContent: l.n, onclick: () => pickLine(S.line === l ? null : l) });
  b.style.setProperty('--c', l.color); b.setAttribute('aria-pressed', 'false'); l.btn = b; $('lines').append(b);
}
{
  const box = el('div'), cols = el('div', { className: 'cols' });
  const close = el('button', { className: 'close', onclick: () => $('list').close() }, icon('x')); close.setAttribute('aria-label', 'Close');
  box.append(el('h2', { textContent: 'The city directory' }), el('div', {}, el('b', { textContent: 'Behind the buildings. ' }), 'Every number represents a pull request merged in 2026. Each is counted once, against the project it changed most.'), cols);
  for (const [id, d] of Object.entries(DISTRICTS)) {
    const s = el('section'); s.style.setProperty('--c', d.color); s.append(el('h3', { textContent: d.name }), el('p', { textContent: d.note }));
    for (const b of BUILDINGS.filter((x) => x.d === id).sort((a, c) => c.total - a.total))
      s.append(el('button', { onclick: () => { $('list').close(); endTour(); if (S.t < b.start + 1) setT(12); pick(b); } }, b.n, el('span', { textContent: b.open ? 'Open' : b.plot ? 'Retired' : b.wip ? `${b.total} so far` : b.total || 'Commits only' })));
    cols.append(s);
  }
  $('list').append(close, box);
}
$('list-btn').onclick = () => $('list').showModal();
$('list').onclick = (e) => { if (e.target === $('list')) $('list').close(); };

function card(color, kind, title, ...body) {
  const c = $('card'); c.style.setProperty('--c', color);
  const x = el('button', { className: 'close', onclick: () => { endTour(); pickLine(null); pick(null); } }, icon('x')); x.setAttribute('aria-label', 'Close');
  c.replaceChildren(x, el('p', { className: 'kind', textContent: kind }), el('h2', { textContent: title }), ...body.filter(Boolean)); c.className = ''; c.hidden = false; c.scrollTop = 0; document.body.classList.add('open');
}
const hideCard = () => { $('card').hidden = true; $('card').className = ''; document.body.classList.remove('open'); };
const spark = (b) => { const s = el('div', { className: 'spark' }), h = Math.max(...b.m); b.m.forEach((v) => { const i = el('i'); i.style.setProperty('--h', v / h); s.append(i); }); return s; };

function pick(b, quiet) {
  S.sel = b;
  if (!b) { if (!S.line && S.tour < 0) hideCard(); S.dirty = true; return; }
  if (!quiet) {
    const d = DISTRICTS[b.d];
    card(d.color, `${b.kind}, ${d.name}`, b.n,
      b.who && el('p', { className: 'who' }, el('b', { textContent: 'For ' + b.who[0].toLowerCase() + b.who.slice(1) }), el('span', { textContent: b.gap })),
      el('p', { textContent: b.what }),
      b.note && el('p', { className: 'note' }, ...(b.wip || b.shut ? [icon(b.wip ? 'hat' : 'bulb')] : []), b.note),
      !b.who && b.why && el('p', { className: 'why', textContent: b.why }),
      b.total > 0 && spark(b),
      b.total > 0 && el('small', {}, el('span', { textContent: 'Jan' }), el('span', { textContent: `${b.total} merged pull requests` }), el('span', { textContent: 'Dec' })),
      b.made.length > 0 && el('ul', {}, ...b.made.map((t) => el('li', { textContent: t }))));
  }
  city?.fly(b); S.dirty = true;
}
function pickLine(l, quiet) {
  S.line = l; for (const x of LINES) x.btn.setAttribute('aria-pressed', String(x === l));
  if (l) l.btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  city?.line(l);
  if (!l) { if (!S.sel && S.tour < 0) hideCard(); return; }
  if (quiet) return;
  if (S.tour >= 0) endTour();
  if (S.t < 12) setT(12);
  S.sel = null;
  card(l.color, `Train line, ${l.s.length} stops`, l.n, el('p', { textContent: l.t }),
    el('div', { className: 'stops' }, ...l.s.map((id) => el('button', { textContent: byId[id].n, onclick: () => pick(byId[id]) }))));
  city?.home();
}

/* ---------- the ending: December's numbers, and a way to see it again or pass it on ---------- */
const facts = () => el('div', { className: 'facts' }, ...[[sum(TOTAL).toLocaleString('en-US'), 'merged pull requests'], [12, 'months'], [Object.keys(DISTRICTS).length, 'neighbourhoods']].map(([n, t]) => el('div', {}, el('b', { textContent: n }), t)));
async function share(text, button) {
  const url = document.querySelector('link[rel=canonical]')?.href, words = button.lastChild; // only the page on the website has an address to pass on
  if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url ? `${text} ${url}` : text); words.textContent = 'Copied, ready to paste'; } catch { words.textContent = 'Copying is blocked here'; }
}
function encore() {
  const send = el('button', { onclick: () => share(`A year in code. A city in hindsight. ${sum(TOTAL).toLocaleString('en-US')} merged pull requests, as a city you can walk around.`, send) }, icon('share'), el('span', { textContent: 'Share the city' }));
  return el('div', { className: 'acts' }, el('button', { onclick: () => $('play').click() }, icon('again'), el('span', { textContent: 'Replay the year' })), send);
}
S.arrived = () => { if (S.mode === 'city') tour(TOUR.length - 1); }; // the year has played through to December

/* ---------- the story: read straight through, or told between drops by the game, which passes `run` ---------- */
function tour(i, run) {
  S.tour = i; S.run = !!run; const s = TOUR[i], b = s.b ? byId[s.b] : null, last = i === TOUR.length - 1, from = i ? TOUR[i - 1].m : 0; stop(); setT(s.m); city?.grow();
  pickLine(s.line ? LINES.find((l) => l.id === s.line) : null, true);
  const prev = el('button', { onclick: () => tour(i - 1), disabled: !i }, icon('prev')); prev.setAttribute('aria-label', 'Back');
  const next = el('button', { className: 'main', onclick: run ? run.go : () => (last ? (endTour(), hideCard(), city?.home()) : tour(i + 1)) }, run ? run.label : last ? 'Explore the city' : 'Next', icon(run?.crane ? 'crane' : 'next'));
  S.sel = b;
  card(b ? b.color : 'var(--acc)', s.k, s.t, s.end && facts(), el('p', { textContent: s.x }), s.q && el('p', { className: 'quote', textContent: s.q }), s.bye && el('p', { textContent: s.bye }), run?.kept && el('p', { className: 'kept', textContent: run.kept }),
    s.end && !run && encore(),
    el('div', { className: 'go' }, ...(run ? [] : [prev]), el('span', { textContent: run ? run.step : `${i + 1} of ${TOUR.length}` }), next));
  if (s.end) $('card').className = 'end';
  if (run) { $('card').querySelector('.close').remove(); next.focus({ preventScroll: true }); }
  b ? city?.fly(b, s.az ?? (innerWidth < 700 ? 0.42 : 0.92)) : city?.home(); S.dirty = true;
  if (city && !calm && s.m > from) { S.goal = s.m; S.rate = (s.m - from) / 2.2; setT(from); } // the months in between build as you arrive
}
function build(to, secs) { stop(); if (calm) return setT(to); S.goal = to; S.rate = (to - S.t) / secs; }
function leaveStop() { const m = TOUR[S.tour]?.m; stop(); if (m != null) setT(m); S.tour = -1; S.run = false; S.sel = null; pickLine(null, true); hideCard(); } // back to the crane, with the city as far as it has got
function tick(dt) { if (S.goal == null) return; const g = S.goal; const t = S.t + dt * S.rate, done = S.rate < 0 ? t <= g : t >= g; setT(done ? g : t); if (done) S.goal = null; }
function endTour() { if (S.tour < 0) return; S.run = false; S.goal = null; S.tour = -1; if (S.t < 12) setT(12); S.sel = null; pickLine(null, true); }
$('tour-btn').onclick = () => { pick(null); tour(0); };
$('home-btn').onclick = () => { endTour(); pickLine(null); S.sel = null; hideCard(); city?.home(); };

/* ---------- time ---------- */
function setT(t) {
  S.t = clamp(t, 0, 12); $('month').value = S.t;
  const i = Math.min(11, Math.floor(S.t)), f = S.t - i;
  $('count').textContent = Math.round(sum(TOTAL.slice(0, i)) + TOTAL[i] * f).toLocaleString('en-US');
  $('when').textContent = 'by ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][monthAt(S.t)];
  $('month').setAttribute('aria-valuetext', $('count').textContent + ' merged ' + $('when').textContent);
  [...$('bars').children].forEach((d, k) => d.style.setProperty('--f', clamp(S.t - k, 0, 1) * 100 + '%'));
  $('sky').textContent = skyName(S.t, S.hour ?? 10); S.dirty = true;
}
/* the hour: drag it, or tap the sun or moon to let half a day go by */
S.hour = 10; const dark = (h) => h < 6 || h >= 18.6;
function setHour(h) { S.hour = clamp(h, 0, 24) % 24; $('hour').value = h; $('clock').textContent = hourName(h); $('sky').textContent = skyName(S.t, S.hour); $('hour').setAttribute('aria-valuetext', hourName(h)); $('sun').replaceChildren(icon(dark(S.hour) ? 'moon' : S.hour < 7.5 || S.hour > 16.8 ? 'dusk' : 'sun')); $('sun').setAttribute('aria-label', dark(S.hour) ? 'Switch to day' : 'Switch to night'); }
$('hour').oninput = (e) => { S.sweep = false; setHour(+e.target.value); };
$('sun').onclick = () => { S.sweep = true; setHour(dark(S.hour) ? 10 : 21.5); };
const playIcon = () => { $('play').replaceChildren(icon(S.playing ? 'pause' : 'play')); $('play').setAttribute('aria-label', S.playing ? 'Pause' : 'Play the year'); };
function stop() { S.playing = false; S.goal = null; playIcon(); }
$('month').oninput = (e) => { const v = +e.target.value; stop(); if (S.tour >= 0) { endTour(); hideCard(); } setT(v); };
$('play').onclick = () => {
  if (S.playing) return stop();
  endTour(); pickLine(null); S.sel = null; hideCard(); city?.home();
  if (S.t >= 12) setT(0);
  S.playing = true; playIcon();
};
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('list').open && !S.game && !S.run) { endTour(); pickLine(null); pick(null); } });

/* ---------- the city ---------- */
let city = null;
$('lines-btn').onclick = () => { const on = $('lines').hidden; $('lines').hidden = !on; $('lines-btn').setAttribute('aria-pressed', String(on)); if (!on) pickLine(null); };
let toy = location.hash === '#toy';
function dress() { document.body.dataset.look = toy ? 'toy' : 'aura'; for (const [k, v] of Object.entries((toy ? TOY_WAY : WAY).ui)) document.documentElement.style.setProperty('--' + k, v); for (const b of bricks) b.setAttribute('aria-checked', String(toy)); }
const bricks = [...document.querySelectorAll('.brick')], wear = () => city.load(toy ? TOY : LOOK, toy ? TOY_WAY : WAY); dress();
setT(12);
/* the preloader covers the page while the city is made. Each step first lets the browser show its words */
const veil = $('loader'), painted = () => new Promise((r) => { const t = setTimeout(r, 300); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); }); // the timer is for a tab in the background, which draws no frames
const say = (words) => { veil.querySelector('p').textContent = words; veil.classList.remove('done'); return painted(); };
const reveal = async () => { await painted(); await painted(); await painted(); veil.classList.add('done'); }; // by now the first frames are on screen
await say('Paving the streets…');
try { city = makeCity({ S, $, calm, sum, clamp, byId, setT, stop, pick, endTour, nextWay: () => {}, tick }); await say('Giving every project an address…'); wear(); } catch (e) { console.error(e); city = null; $('list').showModal(); }
const game = city && makeGame({ S, $, share, el, icon, city, calm, setT, build, pick, hideCard, tour, leaveStop, stopCity: () => { stop(); endTour(); pickLine(null); S.sel = null; hideCard(); } });
if (!game) document.body.dataset.mode = S.mode = 'city';
say('Turning on the lights…').then(reveal);
/* toy bricks: the same city, month, hour and view, built again in the other look */
let changing = false;
for (const b of bricks) b.onclick = () => {
  if (!city || changing) return; changing = true; toy = !toy; dress(); document.body.classList.add('changing'); say(toy ? 'Swapping in the toy bricks…' : 'Putting the glass back…');
  setTimeout(async () => { wear(); game.relook(); city.line(S.line); await reveal(); if (S.mode === 'city') city.again(); document.body.classList.remove('changing'); changing = false; }, calm ? 60 : 480); // once the preloader has faded in
};
if (!city) for (const b of bricks) b.hidden = true;
window.__city = { game, S, city, setT, pick, pickLine, tour, byId, LINES };
