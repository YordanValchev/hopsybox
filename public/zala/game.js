// Неонова зала: управление, екрани и кадър. Героят и дрехите са общи с Кулата
import * as T from '../varh/three.js';
import { build, start, step, npc, local, inside, ZONES, GIFT, LOW, LEVELS, GROUPS, GAMES, TILE, toFloor } from './hall.js';
import { hall, course, at, HUE, HALO, ring, flat } from './draw.js';
import { drawMap, mapInfo } from './map.js';
import { PARTS, TABS as ALLTABS, LOCK, REW, makeHero, makePet } from '../varh/hero.js';

// Пуска площадката и връща функция, която я спира
export function run() {
const off = new AbortController(), on = (o, t, f) => o.addEventListener(t, f, { signal: off.signal }); let dead = 0;
const $ = i => document.getElementById(i), KEY = 'varh-1', KZ = 'zala-1', TABS = { ...ALLTABS }; delete TABS['Фон']; delete TABS['Животно']; TABS['Награди'] = []; HALO.opacity = .2;
const D = { a: { who: 0, ey: 0, eyc: 1, mo: 0, chk: 0, skin: 0, hair: 1, hc: 1, str: 2, hat: 0, eyes: 0, low: 3, shirt: 0, pants: 1, pat: 2, shoe: 0, shc: 1, extra: 0, pet: 1, petc: 0, bg: 0 }, best: {}, at: {}, st: {}, snd: 1, seen: 0 };
const Z = { best: 0, falls: null, gems: [], at: null, trail: 0, wins: 0, seen: 0, pets: [], pet: 0, low: 0, L: {}, tr: [], rings: [], ring: 0, gm: {} };
const load = (k, o) => { try { return Object.assign(o, JSON.parse(localStorage.getItem(k)) || {}); } catch (e) { return o; } };
{ const a = { ...D.a }; load(KEY, D); D.a = { ...a, ...D.a }; load(KZ, Z); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); localStorage.setItem(KZ, JSON.stringify(Z)); } catch (e) { } };
const clock = s => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0'), word = (n, a, b) => n + ' ' + (n == 1 ? a : b);

// ---------- Звук ----------
let ac;
const wake = () => { if (!D.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state != 'running') ac.resume(); } catch (e) { } };
function tone(f, f2, d, v = .12, type = 'triangle', at = 0) {
  if (!D.snd || !ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const SND = {
  jump: () => tone(330, 640, .16, .09), land: () => tone(170, 90, .09, .12), soft: () => { }, spring: () => tone(260, 1200, .35, .14), cannon: () => { tone(140, 45, .4, .2, 'square'); tone(300, 1300, .6, .1, 'triangle', .05); },
  die: () => tone(420, 90, .4, .13, 'sawtooth'), drop: () => tone(200, 70, .25, .08, 'square'), spawn: () => tone(400, 600, .12, .07),
  cp: () => [523, 659, 784].forEach((f, i) => tone(f, f, .18, .13, 'triangle', i * .09)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, .3, .15, 'triangle', i * .14)),
  gem: () => [880, 1320].forEach((f, i) => tone(f, f * 1.02, .14, .1, 'sine', i * .07)), bonk: () => tone(180, 80, .18, .18, 'square'), break: () => [1900, 1500, 2300, 1200].forEach((f, i) => tone(f, f * .6, .16, .07, 'triangle', i * .04)), slide: () => tone(700, 160, .9, .1, 'sine'), candy: () => tone(990, 1480, .12, .08, 'sine'), kick: () => tone(190, 90, .12, .16), yuck: () => tone(240, 120, .3, .12, 'sawtooth'), hatch: () => tone(500, 110, .5, .13, 'sine'), pop: () => tone(180, 900, .3, .14), cannon: () => tone(300, 900, .3, .13), train: () => [392, 494, 587].forEach((f, i) => tone(f, f, .16, .1, 'square', i * .11)), cp0: () => tone(587, 392, .3, .1),
  crack: () => { [900, 620, 1300, 480].forEach((f, i) => tone(f, f * .4, .16, .13, 'square', i * .04)); }, burn: () => { tone(300, 50, .9, .16, 'sawtooth', .1); tone(90, 40, 1, .14, 'square', .15); },
  zap: () => { tone(1900, 140, .35, .16, 'sawtooth'); tone(200, 60, .4, .16, 'square', .22); },
  note: () => { const f = 261.63 * 2 ** ([0, 2, 4, 5, 7, 9, 11][S.note % 7] / 12 + (S.note / 7 | 0)); tone(f, f, .5, .16); },
  fall: () => tone(620, 90, .5, .11, 'sine'),
};

// ---------- Сцена ----------
const cv = $('cv'); let gl;
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('home').firstElementChild.innerHTML = '<p>Този браузър не може да покаже 3D игри. Опитайте с по-нов браузър или друго устройство.</p><a href="/">Всички игри</a>'; throw e; }
const sc = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 420); sc.background = new T.Color('#1a1145'); sc.fog = new T.Fog('#1c1048', 60, 270);
const sun = new T.DirectionalLight('#ffffff', 1.7); sun.position.set(-.35, 1, .5); sc.add(new T.HemisphereLight('#ffffff', '#8f7bff', 1.9), sun);
const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o }), TINT = HUE.concat('#ffffff');
const W0 = build(1), room = hall(); sc.add(room); let W, world, S = null, lv = null;
function scene() { if (world) { sc.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } W = build(1 + Math.random() * 1e6 | 0, lv); world = course(W); sc.add(world); }
// Петно под героя: показва къде ще кацне
const blob = new T.Mesh(new T.CircleGeometry(.46, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#10183a', transparent: true, opacity: .4, depthWrite: false })); sc.add(blob);
// Светещи кръгове около героя: награди от нивата
const RINGS = [['Без кръг'], ['Син кръг', '#38b6ff'], ['Розов кръг', '#ff4fc8'], ['Зелен кръг', '#3dff8a'], ['Златен кръг', '#ffd23f'], ['Лилав кръг', '#b07bff'], ['Двоен кръг', '#5affea', 1], ['Дъгов кръг', '#ff4d6d', 1]];
const aM = flat('#ffffff', { fog: false }), aH = flat('#ffffff', { transparent: true, opacity: .4, blending: 2, depthWrite: false }), aura = [0, 1].map(() => { const o = new T.Group(); o.add(new T.Mesh(ring(.72, .045), aM), new T.Mesh(ring(.72, .14), aH)); sc.add(o); return o; });
function auraMove(t, x, y, z) { const r = RINGS[Z.ring], see = Z.ring && hero.visible && !(!S && document.body.dataset.v == 'hero' && (tab == 'Лице' || tab == 'Коса')); aura.forEach((o, i) => { o.visible = !!see && (!i || !!r[2]); if (!o.visible) return; o.position.set(x, y + .75 + Math.sin(t * 2.4 + i * 3.1) * (r[2] ? .5 : .3), z); o.rotation.set(Math.sin(t * 1.7 + i * 2) * .16, 0, Math.cos(t * 1.7 + i * 2) * .16); }); if (see) { if (Z.ring == 7) aM.color.setHSL(t * .25 % 1, 1, .62); else aM.color.set(r[1]); aH.color.copy(aM.color); } }
// Конфети и дъга
const NP = 160, bits = new T.InstancedMesh(new T.BoxGeometry(.16, .16, .05), new T.MeshLambertMaterial({ emissive: '#444' }), NP), bp = [], bo = new T.Object3D(); let bi = 0;
bits.frustumCulled = false; sc.add(bits);
for (let i = 0; i < NP; i++) { bp.push({ l: 0 }); bits.setColorAt(i, new T.Color(TINT[i % 8])); }
const RAIN = ['#ff4d6d', '#ff9f1c', '#ffd23f', '#3ddc84', '#3fa9f5', '#9b5de5'].map(c => new T.Color(c));
function puff(x, y, z, n, v, l = 1, c) { while (n--) { const p = bp[bi], a = Math.random() * 6.283, q = Math.random(); Object.assign(p, { x, y, z, vx: Math.cos(a) * v * q, vy: v * (.4 + Math.random()), vz: Math.sin(a) * v * q, l, m: l, r: Math.random() * 6, g: 1 }); if (c) { bits.setColorAt(bi, c); bits.instanceColor.needsUpdate = true; } bi = (bi + 1) % NP; } }
function drawBits(dt) { for (let i = 0; i < NP; i++) { const p = bp[i]; if (p.l > 0) { p.l -= dt; p.vy -= 9 * dt * p.g; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += dt * 6 * p.g; } bo.position.set(p.x || 0, p.y || 0, p.z || 0); bo.rotation.set(p.r || 0, p.r || 0, 0); bo.scale.setScalar(p.l > 0 ? Math.min(1, p.l / p.m * 1.6) * (p.k || 1) : 0); bo.updateMatrix(); bits.setMatrixAt(i, bo.matrix); } bits.instanceMatrix.needsUpdate = true; }

let hero; const dress = () => { for (const o of [hero, pet]) if (o) o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } }); if (hero) sc.remove(hero); hero = makeHero(D.a); sc.add(hero); if (pet) sc.remove(pet); pet = makePet(Z.pet, D.a.petc); sc.add(pet); };
// Животното върви по следите на героя. Стъпките помнят платформата си, защото тя може да се движи
let pet, trail = [], pr = 0; const pp = new T.Vector3(), pt = new T.Vector3();
const spot = (o, v) => o.p ? v.set(o.p.x + o.x, o.p.y + o.y, o.p.z + o.z) : v.set(o.x, o.y, o.z);
function petMove(dt, t) {
  if (!Z.pet) return;
  const mark = () => S.g ? { p: S.g, x: S.x - S.g.x, y: S.y - S.g.y, z: S.z - S.g.z } : { x: S.x, y: S.y, z: S.z };
  if (!trail.length) { const f = S.face, m = mark(); trail.push({ ...m, x: m.x - Math.cos(f) * .9 + Math.sin(f) * .7, z: m.z - Math.sin(f) * .9 - Math.cos(f) * .7 }, m); spot(trail[0], pp); pr = f; }
  if (!S.dead) { spot(trail[trail.length - 1], pt); if (Math.hypot(pt.x - S.x, pt.y - S.y, pt.z - S.z) > .1) trail.push(mark()); }
  let i = trail.length - 1, len = 0, a = spot(trail[i], new T.Vector3()), b = new T.Vector3();
  while (i > 0 && len < 1.25) { i--; spot(trail[i], b); len += a.distanceTo(b); a.copy(b); }
  while (i < trail.length - 1 && (trail[i].p ? !trail[i].p.on : S.g)) i++;   // не чака във въздуха
  if (i > 60) { trail.splice(0, i - 30); i = 30; }
  spot(trail[i], pt); const ox = pp.x, oz = pp.z; pp.lerp(pt, 1 - Math.exp(-dt * 16));
  const sp = Math.hypot(pp.x - ox, pp.z - oz) / dt; if (sp > .8) pr += Math.atan2(Math.sin(Math.atan2(pp.z - oz, pp.x - ox) - pr), Math.cos(Math.atan2(pp.z - oz, pp.x - ox) - pr)) * Math.min(1, dt * 14);
  pet.visible = hero.visible; pet.position.copy(pp); pet.rotation.y = Math.PI / 2 - pr; pet.userData.move(dt, Math.min(1, sp / 5), !trail[i].p, t);
}

// Другите играчи: показват верните врати и стъкла
const mates = [0, 1].map(i => { const r = n => Math.random() * n | 0, o = makeHero({ ...D.a, who: i, hair: i ? 5 : 7, hc: 2 + r(4), str: 1 + r(5), low: i ? 1 : 2, shirt: i ? 4 : 3, pants: r(8), pat: 3 + r(2), extra: 0, hat: 0, eyes: 0, skin: r(4), shoe: 0, shc: r(8) }); o.visible = false; sc.add(o); return o; });

// ---------- Управление ----------
const inp = { mx: 0, my: 0, jump: false, tap: false, cam: 0 }, keys = {}; let pit = 0, joy = null, look = null, idle = 0;
const playing = () => document.body.dataset.v == 'play' && $('end').hidden && $('mapb').hidden;
const KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j' };
on(window, 'keydown', e => {
  if (e.code == 'Escape' && !$('mapb').hidden) return mapShow(0);
  if (e.code == 'KeyM' && S && document.body.dataset.v == 'play' && $('end').hidden && !S.won) return mapShow($('mapb').hidden);
  if (e.code == 'Escape' && document.body.dataset.v == 'play' && !S.won) return $('end').hidden ? pause() : resume();
  const k = KM[e.code]; if (!k || !playing()) return; e.preventDefault(); document.body.dataset.k = 1; if (k == 'j' && !keys.j) inp.tap = true; keys[k] = 1;
});
on(window, 'keyup', e => { const k = KM[e.code]; if (k) keys[k] = 0; });
const jel = $('joy'), nub = jel.firstElementChild;
const home = () => { jel.style.left = 'calc(92px + env(safe-area-inset-left))'; jel.style.top = 'calc(100% - 92px - env(safe-area-inset-bottom))'; nub.style.transform = ''; };
home();
cv.addEventListener('pointerdown', e => {
  if (!playing()) return; e.preventDefault();
  if (e.pointerType != 'mouse') delete document.body.dataset.k;
  try { cv.setPointerCapture(e.pointerId); } catch (x) { }
  if (e.pointerType != 'mouse' && e.clientX < innerWidth * .52 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; jel.style.left = e.clientX + 'px'; jel.style.top = e.clientY + 'px'; }
  else look = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
cv.addEventListener('pointermove', e => {
  if (joy && e.pointerId == joy.id) {
    let x = e.clientX - joy.x, y = e.clientY - joy.y; const l = Math.hypot(x, y), m = 46;
    if (l > m) { x *= m / l; y *= m / l; }
    nub.style.transform = `translate(${x}px,${y}px)`; const f = l < 7 ? 0 : 1;
    joy.mx = x / m * f; joy.my = -y / m * f;
  }
  if (look && e.pointerId == look.id) { inp.cam += (e.clientX - look.x) * .006; pit = Math.max(-.5, Math.min(.7, pit + (e.clientY - look.y) * .004)); look.x = e.clientX; look.y = e.clientY; idle = 0; }
});
const up = e => { if (joy && e.pointerId == joy.id) { joy = null; home(); } if (look && e.pointerId == look.id) look = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, up);
const jb = $('jmp'); let jd = 0;
jb.addEventListener('pointerdown', e => { e.preventDefault(); try { jb.setPointerCapture(e.pointerId); } catch (x) { } jd = 1; inp.tap = true; jb.classList.add('on'); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(t, () => { jd = 0; jb.classList.remove('on'); });
for (const el of [cv, jb]) for (const t of ['touchstart', 'touchmove', 'contextmenu']) el.addEventListener(t, e => { if (document.body.dataset.v == 'play') e.preventDefault(); }, { passive: false });
const release = () => { for (const k in keys) keys[k] = 0; joy = look = null; jd = 0; jb.classList.remove('on'); home(); };

// ---------- Екрани ----------
let tipT = 0; const TR = [['Без следа', 0], ['Искри', 6], ['Дъга', 14], ['Огън', 24], ['Розова следа', ['#ff5fd2', '#ffb0ec']], ['Златна следа', ['#ffd23f', '#fff0a8']], ['Ледена следа', ['#7ff6ff', '#ffffff']], ['Зелена следа', ['#4dff9d', '#d0ffe4']], ['Лилава следа', ['#b07bff', '#e6d4ff']], ['Неонова следа', ['#ff5fd2', '#5affea', '#ffe14a', '#4dff9d']]], TC = TR.map(r => Array.isArray(r[1]) ? r[1].map(c => new T.Color(c)) : 0);
// Награда за всяко ниво: p животно (ред в GIFT), t следа, r кръг
const PRIZE = 't4 p0 r1 p1 t5 r2 p2 t6 p3 r3 t7 p4 r4 t8 p5 r5 t9 r6 r7 p6'.split(' ').map(s => [s[0], +s.slice(1)]);
const prName = i => { const [a, k] = PRIZE[i]; return (a == 'p' ? GIFT[k][1] : a == 't' ? TR[k][0] : RINGS[k][0]).toLowerCase(); }, prFrom = (a, k) => PRIZE.findIndex(p => p[0] == a && p[1] == k) + 1;
const rec = t => Z.L[t.id] = Z.L[t.id] || {}, starsOf = t => (Z.L[t.id] || {}).s || 0, opened = i => !i || starsOf(LEVELS[i - 1]) || LEVELS.slice(i).some(t => starsOf(t) || (Z.L[t.id] || {}).at), crystals = () => Z.gems.length + LEVELS.reduce((a, t) => a + ((Z.L[t.id] || {}).g || 0), 0);
const starRow = n => `<span class="st" role="img" aria-label="${n} от 3 звезди">` + [0, 1, 2].map(k => `<svg viewBox="-15 -15 30 30"><path fill="${k < n ? '#ffd23f' : '#ffffff'}" stroke="#1c2a55" stroke-width="2.500" stroke-linejoin="round" d="m0-13 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/></svg>`).join('') + '</span>';
const view = v => { document.body.dataset.v = v; scrollTo(0, 0); for (const i of ['home', 'hero']) $(i).scrollTop = 0; size(); };
const tip = (t, s = 2.8, c = '') => { $('tip').textContent = t; $('tip').style.color = c; $('tip').style.opacity = 1; tipT = s; };
// o: докъде е стигнала, t: нивото; без ниво е цялата зала
function play(o, t = null) {
  wake(); lv = t; scene(); S = start(W, o ? Math.min(o.c, W.cps.length - 1) : 0); if (o) { S.time = o.t; S.falls = o.f; for (const g of o.g) S.got.add(g); } else if (lv) rec(lv).at = null; else Z.at = null;
  for (let i = 0; i <= S.cp; i++) world.userData.flag(i);
  inp.cam = 0; pit = 0; trail = []; release(); $('end').hidden = true; view('play'); snap = 1; zn = -1;
  const touch = matchMedia('(pointer:coarse)').matches; if (!touch) document.body.dataset.k = 1; else delete document.body.dataset.k;
  if (!Z.seen) { zn = 0; tip(touch ? 'Плъзни вляво, за да тичаш.\nНатисни стрелката, за да скочиш!' : 'Тичай със стрелките.\nСкачай с интервал!', 6); Z.seen = 1; } else if (lv) secTip(); save();
}
const secTip = () => { zn = S.zone; tip(W.P[W.cps[S.cp]].tip || '', 3.2); };
let zn = -1, present = ''; function card(h, p, a, fa, b, fb) { release(); $('es').hidden = true; $('eh').textContent = h; $('ep').textContent = p; $('e1').textContent = a; $('e1').onclick = fa; $('e2').textContent = b; $('e2').onclick = fb; $('end').hidden = false; }
const resume = () => { wake(); $('end').hidden = true; last = 0; };
const pause = () => card('Пауза', S.zone == LOW ? ZONES[LOW][0] : lv ? `Ниво ${lv.i + 1}: ${lv.name}` : `Зона ${S.zone + 1}: ${ZONES[S.zone][0]}`, 'Продължи', resume, 'Отначало', () => play(null, lv));
function mapShow(v) { release(); if (v) { const [h, l] = mapInfo(S, Z.gm); $('mh').textContent = h; $('ml').innerHTML = l; } $('mapb').hidden = !v; if (v) { drawMap($('mbig'), S, T0, 1); $('mx').focus({ preventScroll: true }); } else last = 0; }
$('map').onclick = () => { if (playing() && !S.won) mapShow(1); $('map').blur(); }; $('mx').onclick = () => mapShow(0); $('mapb').onclick = e => { if (e.target == $('mapb')) mapShow(0); };
$('pz').onclick = pause; $('pod').onclick = () => { if (playing()) toFloor(S); $('pod').blur(); }; $('e3').onclick = () => menu();
on(document, 'visibilitychange', () => { if (document.hidden && playing() && !S.won) pause(); });
function wonL() {
  const r = rec(lv), t = lv, next = LEVELS[t.i + 1], n = S.falls ? S.falls <= 5 ? 2 : 1 : 3, first = !r.s, best = first || S.time < r.b; if (best) r.b = S.time; r.s = Math.max(r.s || 0, n); r.g = Math.max(r.g || 0, S.got.size); r.at = null;
  if (first) award(t.i); save(); if (first) dress();
  const goal = n == 3 ? 'Без нито едно падане!' : n == 2 ? 'Мини без падане за 3 звезди.' : 'Мини с най-много 5 падания за 2 звезди.';
  card(next ? `Ниво ${t.i + 1} е минато!` : 'Мина всички нива!', `Време ${clock(S.time)}${S.falls ? ', ' + word(S.falls, 'падане', 'падания') : ''}. Кристали: ${S.got.size} от ${W.gems.length}. ${goal}${first ? ` Награда: ${prName(t.i)}!` : best ? ' Нов рекорд!' : ''}`, next ? 'Следващо ниво' : 'Пак!', () => play(null, next || t), next ? 'Мини го пак' : 'Виж наградите', () => next ? play(null, t) : rewards());
  $('es').innerHTML = starRow(n); $('es').hidden = false;
}
// Наградата се слага веднага
function award(i) { const [a, k] = PRIZE[i]; if (a == 'p') gift(k, 1); else if (a == 't') { if (!Z.tr.includes(k)) Z.tr.push(k); Z.trail = k; } else { if (!Z.rings.includes(k)) Z.rings.push(k); Z.ring = k; } }
const rewards = () => { tab = 'Награди'; menu(); opts(); view('hero'); };
function won() {
  if (lv) return wonL();
  const rec = !Z.best || S.time < Z.best; if (rec) Z.best = S.time; Z.wins++; Z.at = null; save();
  const n = gift(6, 1); if (n) dress();
  card('Мина цялата зала!', `${n ? `Подарък: ${n}! ` : ''}Време ${clock(S.time)}${S.falls ? ', ' + word(S.falls, 'падане', 'падания') : ', без нито едно падане'}. Кристали: ${S.got.size} от ${W.gems.length}.${rec ? ' Нов рекорд!' : ''}`, 'Пак!', () => play(), 'Облечи героя', () => { menu(); opts(); view('hero'); });
}
// Подарък: ново животно, което веднага тръгва след теб
const isNew = k => !Z.pets.includes(GIFT[k][0]);
function gift(k, quiet) { if (!isNew(k)) return 0; Z.pets.push(GIFT[k][0]); Z.pet = GIFT[k][0]; save(); if (!quiet) { dress(); trail = []; SND.win(); } return GIFT[k][1]; }
function menu() {
  S = null; $('end').hidden = true; const cur = Math.max(0, LEVELS.findIndex((t, i) => opened(i) && !starsOf(t))); lv = LEVELS[cur]; scene(); world.userData.flag(0); view('home');
  $('go').textContent = Z.at ? 'Продължи' : 'Влез'; $('go').onclick = () => play(Z.at); $('re').hidden = !Z.at; $('re').onclick = () => play();
  $('info').textContent = `${Z.at ? `Стигна до чекпойнт ${Z.at.c + 1} от ${W0.cps.length}` : '7 зони една след друга'}${Z.best ? ', рекорд ' + clock(Z.best) : ''}`;
  $('tw').innerHTML = `<p id="sum">Звезди: <b>${LEVELS.reduce((a, t) => a + starsOf(t), 0)} от ${LEVELS.length * 3}</b>, кристали: <b>${crystals()}</b></p>` + LEVELS.map((t, i) => {
    const r = Z.L[t.id] || {}, o = r.at, ok = opened(i), n = t.plan.length;
    return `${i % 4 ? '' : `<h2>${GROUPS[i / 4]}</h2>`}<div class="tw w${[2, 5, 0, 3, 4][i / 4 | 0]}${ok ? '' : ' no'}${i == cur ? ' cur' : ''}"><span class="num">${i + 1}</span>
<div><b>${t.name}</b><small>${o ? `Стигна до чекпойнт ${o.c + 1}` : n + ' трасета'}${r.b ? ', рекорд ' + clock(r.b) : ''}</small><small>${r.s ? 'Спечелено' : 'Награда'}: ${prName(i)}</small>${r.s ? starRow(r.s) : ''}</div>
<button class="${ok ? 'big' : 'soft'}" id="go-${t.id}" ${ok ? '' : 'disabled'}>${ok ? o ? 'Продължи' : r.s ? 'Пак' : 'Играй' : 'Заключено'}</button>${o ? `<button class="soft re" id="re-${t.id}">Започни отначало</button>` : ''}</div>`;
  }).join('');
  LEVELS.forEach(t => { const o = (Z.L[t.id] || {}).at; $('go-' + t.id).onclick = () => play(o || null, t); if (o) $('re-' + t.id).onclick = () => play(null, t); });
}
// Раздел „Награди“: животни, следи и светещи кръгове
function prizes() {
  const cap = t => t[0].toUpperCase() + t.slice(1), row = (h, a, L, now, ok, why) => `<div><h2>${h}</h2><div class="ch">` + L.map(([n, t]) => { const y = ok(n); return `<button class="tx" data-z="${a}" data-i="${n}" id="z-${a}-${n}" aria-pressed="${now == n}" ${y ? '' : 'disabled'}>${cap(t)}${y ? '' : ': ' + why(n)}</button>`; }).join('') + '</div></div>';
  const gm = Object.keys(GAMES).filter(k => Z.gm[k]).map(k => `${GAMES[k][0]}: <b>${Z.gm[k]}</b>`).join('<br>');
  return (gm ? `<div><h2>Рекорди от парка</h2><p>${gm}</p></div>` : '') + row('Животно', 'pet', [[0, 'Без животно'], ...GIFT], Z.pet, n => !n || Z.pets.includes(n), n => { const k = GIFT.findIndex(g => g[0] == n), l = prFrom('p', k); return l ? 'ниво ' + l : 'краят на трасето в Сладкия парк'; })
    + row('Светещ кръг', 'ring', RINGS.map((r, i) => [i, r[0]]), Z.ring, n => !n || Z.rings.includes(n), n => 'ниво ' + prFrom('r', n))
    + row('Следа, докато тичаш', 'trail', TR.map((r, i) => [i, r[0]]), Z.trail, n => n < 4 ? crystals() >= TR[n][1] : Z.tr.includes(n), n => n < 4 ? TR[n][1] + ' кристала' : 'ниво ' + prFrom('t', n));
}
const COLS = ['skin', 'eyc', 'hc', 'shirt', 'pants', 'shc', 'petc'];
const NIV = Object.keys(REW), locked = (k, i) => LOCK[k] && LOCK[k][i] && !D.best[LOCK[k][i]] && LOCK[k][i];
let tab = 'Герой';
function opts() {
  const rob = D.a.who == 2, skip = k => rob && k == 'skin' || k == 'eyc' && D.a.ey == 2 || k == 'petc' && !D.a.pet || k == 'shc' && D.a.shoe > 2 || k == 'pants' && D.a.low == 3 && 0;
  if (rob && (tab == 'Коса' || tab == 'Лице')) tab = 'Герой';
  $('tabs').innerHTML = Object.keys(TABS).filter(n => !(rob && (n == 'Коса' || n == 'Лице'))).map((n, i) => `<button id="t-${i}" data-t="${n}" aria-pressed="${n == tab}">${n}</button>`).join('');
  if (tab == 'Награди') { $('opt').innerHTML = prizes(); return; }
  $('opt').innerHTML = TABS[tab].filter(k => !skip(k)).map(k => { const [n, l] = PARTS[k]; return `<div><h2>${n}</h2><div class="ch">${l.map((v, i) => {
    const lk = locked(k, i), at = `data-k="${k}" data-i="${i}" id="o-${k}-${i}" aria-pressed="${D.a[k] == i}"`;
    return COLS.includes(k) ? `<button class="sw" style="background:${v}" aria-label="${n} ${i + 1}" ${at}></button>` : `<button class="tx" ${at} ${lk ? 'disabled' : ''}>${v}${lk ? `: награда от Кулата, ниво ${NIV.indexOf(lk) + 1}` : ''}</button>`; }).join('')}</div></div>`; }).join('');
}
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; opts(); } };
$('opt').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.z) { Z[b.dataset.z] = +b.dataset.i; save(); opts(); $(b.id).focus({ preventScroll: true }); dress(); hop = 1; wake(); SND.jump(); return; } const k = b.dataset.k; const i = +b.dataset.i;
  if (k == 'who' && D.a.who != i) { Object.assign(D.a, i == 1 ? { hair: 5, str: 1, low: 0, shirt: 2, pants: 7, pat: 3 } : { hair: 1, str: 2, low: 3, shirt: 0, pants: 1, pat: 2 }, { who: i }); save(); opts(); dress(); hop = 1; wake(); SND.jump(); return; }
  D.a[k] = i; opts(); const n = $(b.id); if (n) n.focus({ preventScroll: true }); save(); dress(); hop = 1; wake(); SND.jump(); };
$('dress').onclick = () => { opts(); view('hero'); }; $('ok').onclick = () => { wake(); D.made = 1; save(); menu(); };
$('rnd').onclick = () => { for (const k in PARTS) { do D.a[k] = Math.random() * PARTS[k][1].length | 0; while (locked(k, D.a[k])); } save(); dress(); opts(); hop = 1; wake(); SND.spring(); };
$('snd').checked = !!D.snd; $('snd').onchange = e => { D.snd = e.target.checked ? 1 : 0; save(); wake(); SND.cp(); };

// ---------- Кадър ----------
let lie = 0, mapT = 0, last = 0, acc = 0, snap = 1, hop = 0, T0 = 0, hiK = 0, cw = 0, ch = 0, hud = ''; const cp3 = new T.Vector3(), lk3 = new T.Vector3(), v3 = new T.Vector3(), w3 = new T.Vector3();
function size() { const r = $('stage').getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h || w == cw && h == ch) return; cw = w; ch = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (last) gl.render(sc, cam); }
const ro = new ResizeObserver(size); ro.observe($('stage'));
const FIRE = ['#ffe14a', '#ff9d2e', '#ff5a2e'].map(c => new T.Color(c)), SPARK = ['#ffffff', '#7ff6ff'].map(c => new T.Color(c));
// Какво пише на екрана по време на малка игра
let gs = ''; const gText = (k, n) => k == 'rope' ? 'Издържа ' + word(n, 'секунда', 'секунди') : word(n, 'кръг', 'кръга');
function gameTip() {
  const G = S.game; if (!G || S.dead) return; const n = Math.floor(G.score), x = G.t < 0 ? GAMES[G.k][2] + (G.t > -3 ? '\n' + Math.ceil(-G.t) : '') : G.k == 'lava' ? (G.ph == 3 ? 'Падна в лавата!' : G.ph == 2 ? 'Лава!' : `Качи се на зеленото!\n${Math.max(1, Math.ceil(G.end - G.t)) || ''}`) : G.k == 'hide' ? (G.ph == 3 ? 'Роботът те видя!' : G.ph == 2 ? 'Не мърдай!' : `Скрий се!\n${Math.max(1, Math.ceil(G.end - G.t)) || ''}`) : G.k == 'memo' ? (G.mode ? 'Сега ти!' : 'Гледай…') + `\nКръг ${n + 1}` : G.k == 'rope' ? word(n, 'секунда', 'секунди') : `Тичай на ${TILE[G.col || 0][0]}!\nКръг ${n + 1}`;
  if (x != gs) { gs = x; tip(x, 60, G.k == 'tiles' && G.t > 0 ? TILE[G.col || 0][1] : ''); }
}
function events() {
  for (const e of S.ev) {
    (SND[e] || (() => { }))();
    if (e == 'cp') { world.userData.flag(S.cp); puff(S.x, S.y + 1, S.z, 30, 5.5); const now = { c: S.cp, t: S.time, f: S.falls, g: [...S.got] }; if (lv) { rec(lv).at = now; save(); secTip(); continue; } Z.at = now; save(); const z = W.P[W.cps[S.cp]].zone; if (z == zn) tip('Чекпойнт!', 1.3); else if (z > 0) { const n = gift(z - 1); if (n) { present = `Подарък: ${n}!`; puff(S.x, S.y + 2, S.z, 60, 8, 1.4); } } }
    if (e == 'gem') { puff(...S.gem, 12, 3.5, .7, SPARK[1]); const A = lv ? rec(lv).at : Z.at; if (lv) rec(lv).g = Math.max(rec(lv).g || 0, S.got.size); else if (!Z.gems.includes([...S.got].pop())) Z.gems.push([...S.got].pop()); if (A) A.g = [...S.got]; save(); }
    if (e == 'prize') { const n = gift(LOW); puff(W.lend.x, S.y + 2, W.lend.z, 60, 8, 1.4); tip(n ? `Подарък: ${n}!` : 'Мина трасето!', 3.4); }
    if (e == 'dive' || e == 'back') SND.slide();
    if (e == 'gstart') { SND.spring(); gs = ''; }
    if (e == 'gorb') { SND.gem(); puff(...S.gem, 14, 4, .7, SPARK[1]); }
    if (e == 'gcall') SND.cp();
    if (e == 'goal') { SND.win(); puff(...S.gem, 60, 8, 1.3); tip(`ГОЛ!\n${word(S.goals, 'гол', 'гола')}`, 2.4); }
    if (e == 'zap') { puff(...S.gem, 26, 4.5, .8, new T.Color('#ff2040')); $('fl').animate?.([{ opacity: .4 }, { opacity: 0 }], 220); }
    if (e == 'burn') { puff(S.x, .6, S.z, 40, 6, 1.1, FIRE[1]); puff(S.x, .6, S.z, 20, 8, 1.2, FIRE[0]); }
    if (e == 'alarm') SND.yuck();
    if (e == 'yuck') puff(...S.gem, 8, 3, .6, new T.Color('#ff2040'));
    if (e == 'pop') { snap = 1; trail = []; puff(S.x, .5, S.z, 24, 6, .8); }
    if (e == 'ladder') tip('Слизаш по стълбата', 2);
    if (e == 'lock') tip('Първо мини трасето\nс лазерите!', 2.6);
    if (e == 'cp0') { snap = 1; lie = 0; trail = []; }
    if (e == 'spot') tip(`${S.spot.n}\n${S.spot.t}`, 3);
    if (e == 'gend') { const { k, score } = S.res, o = Z.gm[k] || 0, b = score > o; if (b) Z.gm[k] = score; save(); tip(`${gText(k, score)}${b ? '\nНов рекорд!' : `\nРекорд: ${o}`}`, 5); if (b) { SND.win(); puff(S.x, S.y + 2, S.z, 50, 7, 1.3); } }
    if (e == 'bonk') tip('Не е тази врата!', 1.4);
    if (e == 'land') puff(S.x, S.y, S.z, 4, 1.6, .4);
    if (e == 'die') { puff(S.x, S.y + .8, S.z, 16, 4, .8); $('fl').animate?.([{ opacity: .55 }, { opacity: 0 }], 260); }
    if (e == 'die' || e == 'fall') { const A = lv ? rec(lv).at : Z.at; if (A) A.f = S.falls; }
    if (e == 'spawn') { inp.cam = 0; snap = .5; trail = []; }
    if (e == 'win') { tipT = 0; $('tip').style.opacity = 0; release(); }
  }
  S.ev.length = 0;
  if (S.zone != zn && !S.dead && !S.game && !(S.slide && S.slide.air)) { zn = S.zone; if (!lv || zn == LOW) tip(present ? present + '\n' + ZONES[zn][0] : ZONES[zn].join('\n'), present ? 4 : 3.4); present = ''; }
}
function draw(t, dt) {
  const ti = S ? S.t : t; room.userData.tick(t); let hx, hy, hz; const tall = cam.aspect < 1;
  if (S) {
    hx = S.x; hy = S.y; hz = S.z; const sp = Math.hypot(S.vx, S.vz), run = S.g ? Math.min(1, sp / 6) : 0;
    hero.visible = !(S.dead && S.dead < .12) && !(S.calm > 0 && Math.sin(t * 40) > .3); hero.position.set(hx, hy, hz); hero.rotation.order = 'YXZ'; hero.rotation.set(0, Math.PI / 2 - S.face, 0); if (S.dead) hero.rotation.z = (.6 - S.dead) * 9;
    // Уцелен от робота: пада по гръб и после става
    lie += ((S.hit && S.down > .35 ? 1 : 0) - lie) * Math.min(1, dt * (S.hit ? 11 : 7)); if (lie > .01) { hero.rotation.x = -1.5 * lie; hero.position.y += .22 * lie; }
    if (S.sink) { hero.position.y -= S.sink; hero.rotation.z = Math.sin(t * 16) * .12; }
    if (S.ride) { hero.rotation.x = S.ride.k == 'train' ? -S.pitch : 0; }
    if (S.slide && !S.slide.air) { hero.rotation.x = -.95 - S.pitch; hero.rotation.z = -S.slide.lat * .25; }
    hero.userData.move(dt, { run: run < .1 ? 0 : run, air: !S.g && !S.won && !S.climb && !S.ride, climb: S.climb, vy: S.slide ? 0 : S.vy, cheer: S.won, t });
    if ((sp > 2 || S.slide) && !S.dead) { const put = (c, y, l, o) => { bits.setColorAt(bi, c); bits.instanceColor.needsUpdate = true; Object.assign(bp[bi], { x: hx, y: hy + y, z: hz, vx: 0, vy: 0, vz: 0, l, m: l, r: 0, g: 0 }, o); bi = (bi + 1) % NP; };
      if (D.a.extra == 4 || Z.trail == 2) RAIN.forEach((c, k) => put(c, .35 + k * .13, .4)); else if (Z.trail == 1 && Math.random() < .5) put(SPARK[Math.random() * 2 | 0], Math.random() * 1.2, .6, { vy: .6, r: Math.random() * 6 }); else if (Z.trail == 3) put(FIRE[Math.random() * 3 | 0], .15 + Math.random() * .4, .45, { vy: 1.6, vx: Math.random() - .5, vz: Math.random() - .5 }); else if (TC[Z.trail] && Math.random() < .8) { const L = TC[Z.trail]; put(L[Math.random() * L.length | 0], .1 + Math.random() * .9, .65, { vy: .5, r: Math.random() * 6 }); } }
    petMove(dt, t);
  } else {
    const p = W.P[0], f = p.h, hv2 = document.body.dataset.v == 'hero' ? tab : ''; hop = Math.max(0, hop - dt * 1.9); hx = p.x; hy = p.y + Math.sin(hop * Math.PI) * .9; hz = p.z;
    hero.visible = true; hero.position.set(hx, hy, hz); hero.rotation.set(0, Math.PI / 2 - f + Math.PI + Math.sin(t * .6) * .35 * (hv2 == 'Коса' ? 0 : 1) + (hv2 == 'Коса' ? t * .8 : 0) + (1 - Math.cos(hop * Math.PI)) * 3.1416, 0); hero.userData.move(dt, { t, air: hop > .05, vy: 0 });
    if (Z.pet) { pet.visible = hv2 != 'Лице' && hv2 != 'Коса'; pet.position.set(hx - .4, p.y + Math.sin(hop * Math.PI) * .5, hz + (Z.pet == 5 ? 1.35 : .95)); pet.rotation.y = -Math.PI / 2 + .3; pet.userData.move(dt, 0, hop > .05, t); }
  }
  auraMove(t, hx, hy, hz);
  mates.forEach((o, k) => { const d = W.mate, on = S && d && Math.hypot(d.x - S.x, d.z - S.z) < 95 && Math.abs(d.y - S.y) < 25; o.visible = !!on; if (!on) return; const n = npc(W, ti + k * W.walkT / 2); o.position.set(n.x, n.y, n.z); o.rotation.y = Math.PI / 2 - n.face; o.userData.move(dt, { run: n.run, air: n.air, vy: 0, t, cheer: n.done ? 1 : 0 }); });
  let by = -99; for (const p of W.P) if (p.on && p.y <= hy + .3 && p.y > by && hy - p.y < 16 && (p.kind == 'floor' ? S && S.zone == LOW : Math.abs(p.x - hx) < 22 && Math.abs(p.z - hz) < 22)) { const [u, v] = local(p, hx, hz); if (inside(p, u, v, .1)) by = p.y; }
  blob.visible = by > -99 && !(S && (S.dead || S.slide)); blob.position.set(hx, by + .06, hz); blob.scale.setScalar(Math.max(.55, 1 - (hy - by) * .07));
  if (S) {
    // Над гредите и топките камерата се вдига, за да се вижда къде ще стъпиш
    hiK += ((S.hi && !S.slide ? 1 : 0) - hiK) * Math.min(1, dt * 2.5);
    const a = S.yaw + inp.cam + (tall ? .16 : .1) * (1 - hiK) * (S.slide ? 0 : 1), d = (tall ? 8.6 : 7.8) * (S.won ? 1.35 : 1) + (S.slide ? -.6 : 0), e = .42 + pit + hiK * .42 + (S.slide ? -.02 : 0), ey = S.g || S.dead || S.slide ? hy : Math.max(hy, S.lastY - 1.5);
    v3.set(hx - Math.cos(a) * d * Math.cos(e), ey + 1.5 + d * Math.sin(e), hz - Math.sin(a) * d * Math.cos(e));
    w3.set(hx + Math.cos(a) * 2.2, ey + 1.7 - hiK * .6, hz + Math.sin(a) * 2.2); if (S.won) w3.set(W.top.x, W.top.y + 2.6, W.top.z);
  } else {
    const p = W.P[0], hv = document.body.dataset.v == 'hero', z = hv && (tab == 'Лице' || tab == 'Коса'), d = z ? 2.35 : hv ? 4.1 : 6.4;
    v3.set(p.x - d, p.y + (z ? 1.75 : hv ? 1.7 : 1.5), p.z + .25); w3.set(p.x, p.y + (z ? 1.62 : hv ? 1.08 : 2.3), p.z + (z ? 0 : .25));
  }
  if (!(cp3.x + lk3.x < 1e9)) snap = 1;
  const k = snap ? 1 : 1 - Math.exp(-dt * 11); if (snap == 1) { cp3.copy(v3); lk3.copy(w3); } cp3.lerp(v3, k); lk3.lerp(w3, snap ? 1 : 1 - Math.exp(-dt * 13)); snap = 0;
  cam.position.copy(cp3); const fv = S ? (tall ? 66 : 57) + (S.slide ? 9 : 0) : 50; cam.fov += (fv - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); cam.lookAt(lk3);
  world.userData.tick(t, ti, S, cp3); drawBits(dt); gl.render(sc, cam);
}
const GEM = '<svg width="18" height="20" viewBox="0 0 18 20"><path fill="#5ff4ff" stroke="#fff" stroke-width="1.500" d="M9 1l7 9-7 9-7-9z"/></svg> ';
let frame = ms => { if (dead) return; requestAnimationFrame(frame); const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; tick(dt); };
function tick(dt) {
  T0 += dt;
  if (S && playing()) {
    inp.mx = joy ? joy.mx || 0 : (keys.r || 0) - (keys.l || 0); inp.my = joy ? joy.my || 0 : (keys.u || 0) - (keys.d || 0);
    const l = Math.hypot(inp.mx, inp.my); if (l > 1) { inp.mx /= l; inp.my /= l; } inp.jump = !!(jd || keys.j);
    if (!look) { idle += dt; if (idle > .9 && l > .2) { const k = Math.exp(-dt * 1.6); inp.cam = Math.atan2(Math.sin(inp.cam), Math.cos(inp.cam)) * k; pit *= k; } }
    if (S.open && S.zone == LOW) { S.yaw += inp.cam; S.want = S.yaw; inp.cam = 0; }
    for (acc += dt; acc >= 1 / 120; acc -= 1 / 120) { step(S, inp, 1 / 120); inp.tap = false; }
    events(); gameTip(); if (tipT > 0 && (tipT -= dt) <= 0) $('tip').style.opacity = 0;
    if (S.won) { if (Math.random() < dt * 7) { const a = Math.random() * 6.283; puff(W.top.x + Math.cos(a) * 4, S.y + 3, W.top.z + Math.sin(a) * 4, 16, 6, 1.6); } if (S.won > 3) won(); }
    const h = `${S.cp + 1}/${W.cps.length}`, g = S.got.size, c = clock(S.time); if (h + g + c + S.zone != hud) { hud = h + g + c + S.zone; $('hs').textContent = h; $('pod').hidden = S.zone == LOW; $('hg').innerHTML = GEM + g; $('ht').textContent = c; const pr = S.cp / (W.cps.length - 1) * 100; $('prog').firstElementChild.style.height = pr + '%'; const b = $('prog').lastElementChild; b.style.bottom = pr + '%'; b.style.background = HUE[S.zone]; }
  }
  if (S && document.body.dataset.v == 'play' && (mapT -= dt) <= 0) { mapT = .08; const b = !$('mapb').hidden; drawMap($(b ? 'mbig' : 'mini'), S, T0, b); }
  draw(T0, dt);
}
{ const z = Z.wins ? 7 : Z.at && Z.at.c < W0.cps.length ? W0.P[W0.cps[Z.at.c]].zone : 0; for (let k = 0; k < z; k++) gift(k, 1); }
dress(); menu(); if (!D.made) { opts(); view('hero'); }
if (location.hash.includes('test')) window.G = { tick, play, start, get S() { return S; }, get W() { return W; }, set still(v) { frame = () => { }; }, snap() { snap = 1; } };
size(); requestAnimationFrame(frame);
return () => { dead = 1; off.abort(); ro.disconnect(); S = null; gl.dispose(); if (gl.forceContextLoss) gl.forceContextLoss(); if (ac) ac.close().catch(() => { }); };
}
