import * as T from '../varh/three.js';
import { build, start, step, push, carX, MODES } from './rules.js';
import { ANIMALS, animal, vehicle, tree, star, night, glue, mesh, LIT } from './models.js';

const $ = i => document.getElementById(i), KEY = 'pat-1', Z = { who: 'hen', mode: 'calm', best: {}, snd: 1, seen: 0 };
try { Object.assign(Z, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
if (!ANIMALS.some(a => a[0] == Z.who)) Z.who = 'hen'; if (!MODES[Z.mode]) Z.mode = 'calm';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch { } };
const word = (n, a, b) => `${n} ${n == 1 ? a : b}`;

// Звук
let ac = null; const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state != 'running') ac.resume().catch(() => { }); } catch { } };
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true);
function tone(a, b, d, v = .1, ty = 'triangle', w = 0) { if (!Z.snd || !ac) return; try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + w; o.type = ty; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch { } }
const horn = () => { for (const f of [392, 494]) { tone(f, f, .16, .05, 'square'); tone(f, f, .3, .05, 'square', .2); } };

// Сцена
const cv = $('cv'), R = new T.WebGLRenderer({ canvas: cv, antialias: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 90);
R.shadowMap.enabled = true; const hemi = new T.HemisphereLight('#ffffff', '#7fa06a', 1.9), sun = new T.DirectionalLight('#fff3d6', 2.2), aim = new T.Object3D(); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 19, bottom: -15, near: 1, far: 60 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; sun.target = aim; sc.add(hemi, sun, aim); sc.fog = new T.Fog('#9fdcf5', 34, 62);
const lam = c => new T.MeshLambertMaterial({ color: c }), SLAB = new T.BoxGeometry(70, .4, 1), GR = [lam('#8fd05c'), lam('#85c653')], RD = lam('#565d78'), DASH = glue([...Array(24).keys()].map(i => ['b', [1.1, .012, .09, .005], [(i - 11.5) * 2.4, 0, 0], '#f4ecd2'])), EDGE = glue([['b', [70, .012, .08, .005], [0, 0, 0], '#f4ecd2']]), ZEB = glue([...Array(7).keys()].map(i => ['b', [.32, .014, .8, .005], [(i - 3) * .52, 0, 0], '#f4ecd2']));
const add = (g, o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
let W, S, rows = new Map(), hero, blob, deco, play = 0, pause = 0, view = 'menu', cx = 0, cz = 0, shake = 0, tipT = 0, lastHorn = 0, flagRow = 0, newRec = 0;
const bits = [], BIT = new T.BoxGeometry(.13, .13, .13);
const burst = (x, y, z, n, cs) => { for (let i = 0; i < n; i++) { const m = new T.Mesh(BIT, new T.MeshBasicMaterial({ color: cs[i % cs.length] })), a = Math.random() * 6.3; m.position.set(x, y, z); m.v = [Math.cos(a) * (1 + Math.random() * 2.4), 3 + Math.random() * 3.4, Math.sin(a) * (1 + Math.random() * 2.4)]; m.t = .7 + Math.random() * .4; sc.add(m); bits.push(m); } };
const sticker = (t, w, bg, fg) => { const k = document.createElement('canvas'); k.width = 512; k.height = 96; const g = k.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 96); g.fillStyle = fg; g.font = '900 64px Rubik,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 52); const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, w * 96 / 512).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: x })); return m; };

function makeRow(r) {
  const row = W.row(r), g = new T.Group(); g.position.z = -r; const gr = row.k == 'grass', b = new T.Mesh(SLAB, gr ? GR[(r + 99) % 2] : RD); b.receiveShadow = true; add(g, b, 0, gr ? -.2 : -.27, 0); g.row = row;
  if (gr) {
    for (const [c, k] of row.trees) { const t = tree(k); t.rotation.y = (c * 3 + r * 7) % 6; t.scale.setScalar(.88 + ((c * 13 + r * 5) % 5 + 5) % 5 * .045); add(g, t, c, 0, 0); }
    for (let c = 5; c < 16; c++) for (const k of [-1, 1]) if (((c * 31 + r * 17 + (k > 0 ? 7 : 0)) % 10 + 10) % 10 < (c == 5 ? 7 : 5)) { const t = tree(((c * 5 + r * 3 + k) % 3 + 3) % 3); t.rotation.y = c + r; add(g, t, c * k, 0, 0); }
  } else {
    const up = W.row(r + 1).k, dn = W.row(r - 1).k; add(g, new T.Mesh(up == 'road' ? DASH : EDGE, LIT), 0, -.062, up == 'road' ? -.5 : -.4); if (dn == 'grass') add(g, new T.Mesh(EDGE, LIT), 0, -.062, .4);
    g.cars = row.cars.map(q => { const o = vehicle(q.k, q.hue, q.n); if (row.dir < 0) o.rotation.y = Math.PI; add(g, o, 0, -.07, 0); return [q, o]; });
  }
  if (row.star != null && !(S && S.got.has(r))) { g.star = add(g, star(), row.star, .5, 0); }
  if (r == flagRow && r > 2) add(g, sticker('Твоят рекорд', 2.6, '#ffcb21', '#17224a'), 6.1, gr ? .012 : -.055, 0);
  sc.add(g); rows.set(r, g);
}
function scene(seed) {
  for (const g of rows.values()) sc.remove(g); rows.clear(); for (const m of bits.splice(0)) sc.remove(m);
  flagRow = Z.best[Z.mode] || 0; newRec = 0; W = build(seed, Z.mode); S = start(W); S.t = 40; setHero(); cx = 0; cz = 0;
}
function setHero() { if (hero) sc.remove(hero); hero = new T.Group(); const m = animal(Z.who); m.scale.setScalar(1.02); hero.add(m); hero.m = m; sc.add(hero); if (!deco) { deco = new T.Group(); for (let i = 0; i < 3; i++) { const s = star(); s.scale.setScalar(.45); deco.add(s); } } hero.add(deco); deco.visible = false; hero.rotation.y = 0; }

// Икони на животните
function icons() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), l = new T.DirectionalLight('#fff3d6', 2.4); r.setSize(208, 208, false); l.position.set(-2, 4, -4); s.add(new T.HemisphereLight('#ffffff', '#9fb0d0', 2.2), l); c.position.set(-1.35, 1.5, -2.9); c.lookAt(0, .47, 0);
  $('who').innerHTML = ''; for (const [k, n] of ANIMALS) { const m = animal(k); s.add(m); r.render(s, c); const b = document.createElement('button'); b.innerHTML = `<img alt="" src="${r.domElement.toDataURL()}">${n}`; b.dataset.k = k; b.onclick = () => { Z.who = k; save(); marks(); setHero(); tone(500, 760, .1); }; $('who').append(b); s.remove(m); } r.dispose(); const x = r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext();
}
function marks() { for (const b of $('who').children) b.setAttribute('aria-pressed', b.dataset.k == Z.who); for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.m == Z.mode); const r = Z.best[Z.mode]; $('rec').textContent = r ? `Рекорд: ${r}` : ''; $('snd').textContent = Z.snd ? 'Звук: да' : 'Звук: не'; }

// Екрани
function menu() { view = 'menu'; play = pause = 0; scene(7 + (Math.random() * 1e6 | 0)); $('menu').hidden = false; $('end').hidden = $('hud').hidden = true; tip(''); marks(); }
function go() { document.activeElement && document.activeElement.blur(); view = 'play'; scene(Math.random() * 1e9 | 0); play = 1; pause = 0; $('menu').hidden = $('end').hidden = true; $('hud').hidden = false; hud(); tip(matchMedia('(pointer:coarse)').matches ? 'Докосни, за да скочиш напред.\nПлъзни пръст, за да завиеш.' : 'Скачай със стрелките!', 4); }
function tip(t, s = 2) { $('tip').textContent = t; tipT = t ? s : 0; }
const HEART = c => `<svg width="22" height="20" viewBox="0 0 22 20"><path d="M11 19C-4 8 3-2 11 4c8-6 15 4 0 15z" fill="${c}"/></svg>`, STAR = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 1l3 6.500 7 .800-5.200 4.800 1.400 7L11 16.600 4.800 20.100l1.400-7L1 8.300l7-.800z" fill="#ffcb21"/></svg>';
function hud() { $('n').textContent = S.best; $('st').innerHTML = STAR + S.stars; $('lv').innerHTML = [...Array(MODES[Z.mode].lives).keys()].map(i => HEART(i < S.lives ? '#ff4d5e' : '#ffffff40')).join(''); $('lv').hidden = MODES[Z.mode].lives < 2; }
function card(h, p, b, f) { $('eh').textContent = h; $('ep').textContent = p; $('e1').textContent = b; $('e1').onclick = f; $('end').hidden = false; $('e1').focus({ preventScroll: true }); }
const stop = () => { if (view != 'play' || pause || !play || S.over) return; pause = 1; card('Пауза', `Стигна до ред ${S.best}.`, 'Продължи', cont); }, cont = () => { pause = 0; $('end').hidden = true; $('e1').blur(); };
function over() { play = 0; const o = Z.best[Z.mode] || 0, b = S.best > o; if (b) Z.best[Z.mode] = S.best; save(); card(b ? 'Нов рекорд!' : 'Край на играта', `Мина ${word(S.best, 'ред', 'реда')} и събра ${word(S.stars, 'звезда', 'звезди')}.${b ? '' : `\nРекордът ти е ${o}.`}`, 'Пак!', go); if (b) [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, .1, 'triangle', i * .12)); }
$('go').onclick = go; $('e2').onclick = menu; $('pz').onclick = stop; $('snd').onclick = () => { Z.snd = Z.snd ? 0 : 1; save(); marks(); tone(600, 900, .12); };
for (const b of $('mode').children) b.onclick = () => { Z.mode = b.dataset.m; save(); marks(); tone(500, 760, .1); };
document.addEventListener('visibilitychange', () => document.hidden && stop());

// Управление
const KEYS = { ArrowUp: 'U', KeyW: 'U', Space: 'U', ArrowDown: 'D', KeyS: 'D', ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R' }, act = a => { if (view == 'play' && play && !pause) push(S, a); };
addEventListener('keydown', e => { if (view != 'play') return; if (e.code == 'Escape' || e.code == 'KeyP') { pause ? cont() : stop(); return; } const a = KEYS[e.code]; if (a && play && !pause) { e.preventDefault(); if (!e.repeat || !S.hop && !S.q.length) act(a); } });
let tp = null; cv.addEventListener('pointerdown', e => { tp = { x: e.clientX, y: e.clientY, id: e.pointerId, d: 0 }; });
const swipe = e => { if (!tp || tp.d || e.pointerId != tp.id) return; const x = e.clientX - tp.x, y = e.clientY - tp.y; if (Math.max(Math.abs(x), Math.abs(y)) < 26) return; tp.d = 1; act(Math.abs(x) > Math.abs(y) ? x < 0 ? 'L' : 'R' : y < 0 ? 'U' : 'D'); };
addEventListener('pointermove', swipe); addEventListener('pointerup', e => { if (tp && !tp.d && e.pointerId == tp.id) act('U'); tp = null; }); addEventListener('pointercancel', () => tp = null);

function events() {
  for (const e of S.ev.splice(0)) {
    if (e == 'hop') { tone(360, 560, .08, .06); if (tipT > 1 && S.best) tipT = 1; } if (e == 'bump') tone(170, 120, .08, .07);
    if (e == 'row') { hud(); if (flagRow && S.best == flagRow + 1 && !newRec) { newRec = 1; tip('Нов рекорд!', 1.8); [659, 784, 1047].forEach((f, i) => tone(f, f, .16, .09, 'triangle', i * .1)); burst(S.x, 1, -S.z, 26, ['#ffcb21', '#ff4d5e', '#2f86ff', '#21b87a']); } else if (S.best % 25 == 0) { tip(`${S.best} реда!`, 1.6); [523, 784].forEach((f, i) => tone(f, f, .16, .09, 'triangle', i * .1)); } }
    if (e == 'star') { const g = rows.get(S.r); if (g && g.star) { g.remove(g.star); g.star = null; } hud(); tone(880, 1320, .13, .1, 'sine'); burst(S.x, .6, -S.z, 9, ['#ffcb21', '#fff3b8']); }
    if (e == 'hit') { hud(); shake = 1; horn(); tone(300, 80, .35, .12, 'sawtooth'); burst(S.x, .5, -S.z, 18, ['#ffffff', '#ffe9a0', '#ff9d2e']); tip(S.lives ? ['Опа!', 'Бибип!', 'Внимавай!'][S.lives % 3] : S.hitK == 'truck' ? 'Камион!' : S.hitK == 'bus' ? 'Автобус!' : S.hitK == 'tractor' ? 'Трактор!' : 'Кола!', 1.2); }
    if (e == 'back') tone(420, 700, .16, .08); if (e == 'over') over();
  }
}
// Ден, залез, нощ
const DAY = [['#9fdcf5', '#ffffff', 1.9, '#fff3d6', 2.2, 0], ['#ffb98a', '#ffd9c4', 1.5, '#ff9d5c', 2.1, .25], ['#27306e', '#8fa0ff', 1.05, '#aebcff', .75, 1], ['#ffc7b8', '#ffe6dc', 1.6, '#ffd0a0', 1.9, .2]], c1 = new T.Color(), c2 = new T.Color(), mix = (a, b, k, o) => o.copy(c1.set(a)).lerp(c2.set(b), k);
sc.background = new T.Color();
function sky(r) { const u = r / 40 % 4, i = u | 0, k = Math.max(0, (u - i - .6) / .4), a = DAY[i], b = DAY[(i + 1) % 4], n = j => a[j] + (b[j] - a[j]) * k; mix(a[0], b[0], k, sc.background); sc.fog.color.copy(sc.background); mix(a[1], b[1], k, hemi.color); hemi.intensity = n(2); mix(a[3], b[3], k, sun.color); sun.intensity = n(4); night(n(5)); }

let VW = 0, VH = 0; function size() { const w = innerWidth, h = innerHeight; if (w == VW && h == VH) return; VW = w; VH = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
let T0 = 0;
function draw(dt) {
  size(); T0 += dt; const f = 1 - Math.exp(-dt * 7), tz = Math.max(S.z, S.best - 5); cx += (S.x * .55 - cx) * f; cz += (tz - cz) * (1 - Math.exp(-dt * 5));
  const a = VW / VH, k = a < .62 ? 1.42 : a < 1 ? 1.24 : 1; cam.position.set(cx + 3.2 * k, 14.5 * k, -cz + 10.2 * k); shake = Math.max(0, shake - dt * 2.6); if (shake) cam.position.x += Math.sin(T0 * 70) * shake * .22; cam.lookAt(cx + .25, 0, -cz - 2.6 * k);
  aim.position.set(cx, 0, -cz - 3); sun.position.set(cx - 9, 19, -cz + 6); aim.updateMatrixWorld();
  const lo = Math.floor(cz) - 9, hi = Math.floor(cz) + 25; for (const [r, g] of rows) if (r < lo || r > hi) { sc.remove(g); rows.delete(r); } for (let r = lo; r <= hi; r++) if (!rows.has(r)) makeRow(r);
  for (const g of rows.values()) { if (g.cars) for (const [q, o] of g.cars) { o.position.x = carX(g.row, q, S.t); o.position.y = -.07 + Math.abs(Math.sin(S.t * 9 + q.o)) * .015; } if (g.star) { g.star.rotation.y = T0 * 2.4; g.star.position.y = .52 + Math.sin(T0 * 3) * .07; } }
  // Животното: скок, завъртане, а при удар се търкулва и му се вие свят
  const onRoad = W.row(Math.round(S.z)).k == 'road' ? -.07 : 0; let d = S.face - hero.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); hero.rotation.y += d * Math.min(1, dt * 20); const p = S.hop ? S.hop.p : 1, q = S.hop ? Math.sin(p * Math.PI) : 0; const m = hero.m;
  if (S.down) { const u = Math.min(1, (1.25 - S.down) / .55); const o = S.to; hero.position.set(o.x0 + (o.c - o.x0) * u, Math.sin(u * Math.PI) * 2.6, -(o.z0 + (o.r - o.z0) * u)); m.rotation.set(0, 0, -(S.hitDir || 1) * u * Math.PI * 2); m.scale.set(1.02, 1.02 * (u == 1 ? .8 + Math.sin(T0 * 9) * .03 : 1), 1.02); deco.visible = u == 1; deco.children.forEach((s, i) => { const a = T0 * 5 + i * 2.09; s.position.set(Math.cos(a) * .42, 1.15, Math.sin(a) * .42); s.rotation.y = a; }); hero.visible = true; }
  else { hero.position.set(S.x, onRoad + S.y, -S.z); m.rotation.set(0, 0, 0); const br = S.hop ? 0 : Math.sin(T0 * 4) * .015; m.scale.set(1.02 - q * .08, 1.02 + q * .14 + br, 1.02 - q * .08); deco.visible = false; hero.visible = !(S.safe > 0 && Math.sin(T0 * 28) > .3); }
  for (let i = bits.length; i--;) { const b = bits[i]; b.t -= dt; b.v[1] -= 13 * dt; b.position.x += b.v[0] * dt; b.position.y = Math.max(.05, b.position.y + b.v[1] * dt); b.position.z += b.v[2] * dt; b.scale.setScalar(Math.max(0, Math.min(1, b.t * 2.5))); if (b.t <= 0) { sc.remove(b); b.material.dispose(); bits.splice(i, 1); } }
  if (tipT > 0 && (tipT -= dt) <= 0) $('tip').textContent = '';
  sky(Math.max(0, cz)); R.render(sc, cam);
}
function tick(dt) { if (!pause) { if (view == 'play' && play) { for (let n = Math.ceil(dt / .017), i = 0; i < n; i++) step(S, dt / n); events(); } else S.t += dt; } draw(pause ? 0 : dt); }
let last = 0, still = 0; const frame = t => { if (still) return; requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tick(dt); };
icons(); menu(); requestAnimationFrame(frame);
if (location.hash.includes('test')) window.G = { tick, go, get S() { return S; }, get W() { return W; }, set still(v) { still = v; }, get cam() { return cam; }, set sc(v) { scene(v); }, info: () => R.info.render.calls };
