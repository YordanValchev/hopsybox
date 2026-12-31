// Climb Up!: управление, звук и екрани. Героят е общ с Паркур парк
import * as T from '../varh/three.js';
import { build, start, step, H, HALL, LEVELS } from './rules.js';
import { hallDraw } from './draw.js';
import { makeHero } from '../varh/hero.js';

const $ = i => document.getElementById(i), KEY = 'kateri-1', B = document.body;
const A0 = { who: 0, ey: 0, eyc: 1, mo: 0, chk: 0, skin: 0, hair: 1, hc: 1, str: 2, hat: 0, eyes: 0, low: 3, shirt: 0, pants: 1, pat: 2, shoe: 0, shc: 1, extra: 0, pet: 0, petc: 0, bg: 0 };
const D = { cp: 0, wins: 0, snd: 1, seen: 0, eyes: 0, L: {} }; let look0 = A0;
try { Object.assign(D, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { } try { look0 = { ...A0, ...((JSON.parse(localStorage.getItem('varh-1')) || {}).a || {}) }; } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { } };

let ac; const wake = () => { if (!D.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state != 'running') ac.resume(); } catch { } };
function tone(f, f2, d, v = .12, type = 'triangle', at = 0) { if (!D.snd || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
const tune = (a, d, g) => a.forEach((f, i) => tone(f, f, d, .14, 'triangle', i * g));
const SND = { jump: () => tone(330, 640, .16, .08), land: () => tone(170, 90, .09, .12), spring: () => tone(260, 1200, .35, .14), die: () => tone(420, 90, .4, .12, 'sawtooth'), spawn: () => tone(400, 600, .12, .07), bonk: () => tone(180, 80, .18, .18, 'square'), cp: () => tune([523, 659, 784], .18, .09), win: () => tune([523, 659, 784, 1047, 784, 1047, 1319], .3, .14), grab: () => tone(500, 760, .14, .12), load: () => tone(120, 420, 1, .08, 'sawtooth'), boom: () => { tone(140, 45, .4, .2, 'square'); tone(300, 1300, .6, .1); }, door: () => tune([440, 660], .16, .1) };

const cv = $('cv'); let gl; try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('home').innerHTML = '<p>Този браузър не може да покаже 3D игри. Опитайте с по-нов браузър или друго устройство.</p><a href="/">Всички игри</a>'; throw e; }
const sc = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 260); sc.background = new T.Color('#a9dcff'); sc.fog = new T.Fog('#d3ecff', 40, 130);
const sun = new T.DirectionalLight('#fff6e6', 1.5); sc.add(new T.HemisphereLight('#ffffff', '#dcd8f2', 2.35), sun);
try { await Promise.all([document.fonts.load('800 60px Rubik', 'Аб1'), document.fonts.load('900 60px Rubik', 'Аб1')]); } catch { }
gl.shadowMap.enabled = true; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); { const c = sun.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 1; c.far = 90; } sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; sc.add(sun.target);
// Всяко ниво е отделна зала. lv е нивото, което се играе в момента
let W, world, lv = null; function scene(l) { if (lv == l) return; if (world) { sc.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m && m.map) m.map.dispose(); }); } lv = l; W = build(l); world = hallDraw(W); sc.add(world); }
const rec = l => l == HALL ? D : D.L[l.id] = D.L[l.id] || { cp: 0, s: 0 }, open = i => !i || (D.L[LEVELS[i - 1].id] || {}).s || (D.L[LEVELS[i].id] || {}).s;
scene(HALL); const hero = makeHero(look0); hero.traverse(o => { if (o.isMesh) o.castShadow = true; }); sc.add(hero); D.cp = Math.min(D.cp, W.cps.length - 1);
const blob = new T.Mesh(new T.CircleGeometry(.45, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#10183a', transparent: true, opacity: .38, depthWrite: false })); sc.add(blob);
const NP = 140, bits = new T.InstancedMesh(new T.BoxGeometry(.17, .17, .05), new T.MeshLambertMaterial({ emissive: '#444' }), NP), bp = [], bo = new T.Object3D(); let bi = 0; bits.frustumCulled = false; sc.add(bits);
for (let i = 0; i < NP; i++) { bp.push({ l: 0 }); bits.setColorAt(i, new T.Color(['#ff5d8f', '#ffd23f', '#3ddc84', '#3fa9f5', '#9b5de5', '#ffffff'][i % 6])); }
const puff = (x, y, z, n, v, l = 1) => { while (n--) { const a = Math.random() * 6.283, q = Math.random(); Object.assign(bp[bi], { x, y, z, vx: Math.cos(a) * v * q, vy: v * (.4 + Math.random()), vz: Math.sin(a) * v * q, l, m: l, r: Math.random() * 6 }); bi = (bi + 1) % NP; } };
const drawBits = dt => { bp.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += dt * 6; } bo.position.set(p.x || 0, p.y || 0, p.z || 0); bo.rotation.set(p.r || 0, p.r || 0, 0); bo.scale.setScalar(p.l > 0 ? Math.min(1, p.l / p.m * 1.6) : 0); bo.updateMatrix(); bits.setMatrixAt(i, bo.matrix); }); bits.instanceMatrix.needsUpdate = true; };

// Управление: пръст вляво тича, вдясно върти камерата; на компютър стрелки и интервал
let S = null, joy = null, look = null, jd = 0, pit = 0, idle = 0, last = 0, acc = 0, T0 = 0, snap = 1, tipT = 0, zn = -1; const inp = { mx: 0, my: 0, jump: false, tap: false, cam: 0 }, keys = {};
const playing = () => B.dataset.v == 'play' && $('end').hidden, KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j' };
addEventListener('keydown', e => { if (e.code == 'KeyV' && playing()) return $('eye').click(); if (e.code == 'Escape' && B.dataset.v == 'play' && !S.won) return $('end').hidden ? pause() : resume(); const k = KM[e.code]; if (!k || !playing()) return; e.preventDefault(); B.dataset.k = 1; if (k == 'j' && !keys.j) inp.tap = true; keys[k] = 1; });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) keys[k] = 0; });
const jel = $('joy'), nub = jel.firstElementChild, jhome = () => { jel.style.left = 'calc(92px + env(safe-area-inset-left))'; jel.style.top = 'calc(100% - 92px - env(safe-area-inset-bottom))'; nub.style.transform = ''; }; jhome();
cv.addEventListener('pointerdown', e => { if (!playing()) return; e.preventDefault(); if (e.pointerType != 'mouse') delete B.dataset.k; try { cv.setPointerCapture(e.pointerId); } catch { } if (e.pointerType != 'mouse' && e.clientX < innerWidth * .52 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; jel.style.left = e.clientX + 'px'; jel.style.top = e.clientY + 'px'; } else look = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointermove', e => {
  if (joy && e.pointerId == joy.id) { let x = e.clientX - joy.x, y = e.clientY - joy.y; const l = Math.hypot(x, y), m = 46; if (l > m) { x *= m / l; y *= m / l; } nub.style.transform = `translate(${x}px,${y}px)`; const f = l < 7 ? 0 : 1; joy.mx = x / m * f; joy.my = -y / m * f; }
  if (look && e.pointerId == look.id) { inp.cam += (e.clientX - look.x) * .006; pit = Math.max(-.5, Math.min(.7, pit + (e.clientY - look.y) * .004)); look.x = e.clientX; look.y = e.clientY; idle = 0; }
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => { if (joy && e.pointerId == joy.id) { joy = null; jhome(); } if (look && e.pointerId == look.id) look = null; });
const jb = $('jmp'); jb.addEventListener('pointerdown', e => { e.preventDefault(); try { jb.setPointerCapture(e.pointerId); } catch { } jd = 1; inp.tap = true; jb.classList.add('on'); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(t, () => { jd = 0; jb.classList.remove('on'); });
for (const el of [cv, jb]) for (const t of ['touchstart', 'touchmove', 'contextmenu']) el.addEventListener(t, e => { if (B.dataset.v == 'play') e.preventDefault(); }, { passive: false });
const release = () => { for (const k in keys) keys[k] = 0; joy = look = null; jd = 0; jb.classList.remove('on'); jhome(); };

// Екрани
const tip = (t, s = 3) => { $('tip').textContent = t; $('tip').style.opacity = 1; tipT = s; }, view = v => { B.dataset.v = v; size(); };
function play(l, cp) { wake(); scene(l); const R = rec(l); if (!cp) R.f = 0; S = start(W, cp); S.falls = R.f || 0; R.cp = cp; save(); world.userData.flag(cp); inp.cam = 0; pit = 0; zn = -1; snap = 1; last = 0; hud = ''; release(); $('end').hidden = true; const touch = matchMedia('(pointer:coarse)').matches; if (touch) delete B.dataset.k; else B.dataset.k = 1; view('play'); if (!D.seen) { D.seen = 1; save(); zn = 0; tip(touch ? 'Плъзни вляво, за да тичаш.\nНатисни стрелката, за да скочиш!' : 'Тичай със стрелките.\nСкачай с интервал!', 6); } }
// Два изгледа: зад героя или през очите му
function eyes() { $('eye').textContent = D.eyes ? 'През очите' : 'Зад героя'; $('eye').setAttribute('aria-label', 'Изглед: ' + $('eye').textContent + '. Смени го'); }
$('eye').onclick = () => { D.eyes = D.eyes ? 0 : 1; save(); eyes(); snap = 1; pit = 0; tip(D.eyes ? 'Гледаш през очите на героя' : 'Гледаш зад героя', 1.6); $('eye').blur(); }; eyes();
function card(h, p, a, fa, b, fb) { release(); $('es')?.remove(); $('eh').textContent = h; $('ep').textContent = p; $('e1').textContent = a; $('e1').onclick = fa; $('e2').textContent = b; $('e2').onclick = fb; $('end').hidden = false; $('e1').focus({ preventScroll: true }); }
const resume = () => { wake(); $('end').hidden = true; last = 0; }, pause = () => card('Пауза', `${S.zone + 1}. ${W.zones[Math.min(S.zone, W.zones.length - 1)].name}`, 'Продължи', resume, 'Към началото', menu);
$('pz').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden && playing() && !S.won) pause(); });
const STAR = n => `<span class="st" role="img" aria-label="${n} от 3 звезди">` + [0, 1, 2].map(k => `<svg viewBox="-15 -15 30 30"><path fill="${k < n ? '#ffb800' : '#fff'}" stroke="#1d2350" stroke-width="2.500" stroke-linejoin="round" d="m0-13 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/></svg>`).join('') + '</span>';
function menu() {
  S = null; $('end').hidden = true; scene(HALL); world.userData.flag(D.cp); const n = W.zones.length;
  $('go').textContent = D.cp ? 'Продължи' : 'Качвай се!'; $('go').onclick = () => play(HALL, D.cp); $('re').hidden = !D.cp; $('re').onclick = () => play(HALL, 0);
  $('info').textContent = D.cp ? `Стигна до ${D.cp + 1} от ${n}: ${W.zones[D.cp].name}` : D.wins ? 'Стигна до върха! Можеш ли пак?' : `${n} препятствия едно след друго, чак до тавана`;
  $('zs').innerHTML = LEVELS.map((l, i) => { const r = D.L[l.id] || {}, ok = open(i); return `<div class="lv${ok ? '' : ' no'}"><b class="num">${i + 1}</b><div><strong>${l.name}</strong><small>${r.cp ? `Стигна до ${r.cp + 1} от ${l.plan.length}` : l.plan.length + ' препятствия'}</small>${r.s ? STAR(r.s) : ''}</div><button class="${ok ? 'big' : 'soft'}" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? r.cp ? 'Продължи' : r.s ? 'Пак' : 'Играй' : 'Заключено'}</button></div>`; }).join(''); view('home');
}
$('zs').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { const l = LEVELS[b.dataset.i]; play(l, (D.L[l.id] || {}).cp || 0); } };
$('snd').checked = !!D.snd; $('snd').onchange = e => { D.snd = e.target.checked ? 1 : 0; save(); wake(); SND.cp(); };

const stars = () => S.falls ? S.falls <= 5 ? 2 : 1 : 3;
function won() {
  const next = lv != HALL && LEVELS[lv.i + 1], l = lv, f = S.falls ? `${S.falls} ${S.falls == 1 ? 'падане' : 'падания'}` : 'без нито едно падане';
  if (l == HALL) card('Стигна до върха!', `Мина всичките ${W.zones.length} препятствия, изкачи се на ${Math.round(W.height)} метра, ${f}!`, 'Още веднъж!', () => play(HALL, 0), 'Към началото', menu);
  else { card(next ? `Ниво ${l.i + 1} е минато!` : 'Мина всички нива!', (f[0].toUpperCase() + f.slice(1)) + (stars() < 3 ? '. Без падане са 3 звезди.' : '!'), next ? 'Следващо ниво' : 'Към началото', next ? () => play(next, 0) : menu, 'Мини го пак', () => play(l, 0)); $('ep').insertAdjacentHTML('beforebegin', `<div id="es">${STAR(stars())}</div>`); }
}
function events() {
  for (const e of S.ev) {
    (SND[e] || (() => { }))();
    if (e == 'cp') { rec(lv).cp = S.cp; rec(lv).f = S.falls; save(); world.userData.flag(S.cp); puff(S.x, S.y + 1, S.z, 34, 5.5); }
    if (e == 'die') puff(S.x, S.y + .8, S.z, 16, 4, .8); if (e == 'land') puff(S.x, S.y, S.z, 5, 1.6, .4); if (e == 'boom') { puff(S.x, S.y + 1.5, S.z, 40, 7); }
    if (e == 'spawn') { inp.cam = 0; snap = .5; } if (e == 'door') tip('Вратата се отвори! Бързо!', 1.8); if (e == 'grab' && S.mode && S.mode.k == 'rope') tip('Скочи, когато полетиш напред!', 1.8);
    if (e == 'win') { tipT = 0; $('tip').style.opacity = 0; release(); const R = rec(lv); R.cp = 0; if (lv == HALL) D.wins++; else R.s = Math.max(R.s || 0, stars()); save(); }
  }
  S.ev.length = 0; if (S.zone != zn && S.g && !S.dead && !S.won) { zn = S.zone; const z = W.zones[zn]; if (z) tip(`${zn + 1}. ${z.name}\n${z.tip}`, 3.6); }
}
const cp3 = new T.Vector3(), lk3 = new T.Vector3(), v3 = new T.Vector3(), w3 = new T.Vector3(); let cw = 0, ch = 0, hud = '', roll = 0;
function size() { const r = $('stage').getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h || w == cw && h == ch) return; cw = w; ch = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
new ResizeObserver(size).observe($('stage'));
function draw(dt) {
  const t = S ? S.t : T0, tall = cam.aspect < 1; let hx, hy, hz;
  if (S) {
    hx = S.x; hy = S.y - (S.pop || 0); hz = S.z; const m = S.mode && S.mode.k, sp = Math.hypot(S.vx, S.vz), run = S.g ? Math.min(1, sp / 6) : 0; hero.visible = !(S.dead && S.dead < .12) && !(m == 'gun' && !S.mode.go);
    hero.position.set(hx, hy, hz); hero.rotation.order = 'YXZ'; hero.rotation.set(0, Math.PI / 2 - S.face, 0); if (S.dead) hero.rotation.z = (.7 - S.dead) * 9; if (m == 'gun') { roll += dt * 9; hero.rotation.x = roll; } else roll = 0; if (S.lock && S.cool) hero.rotation.x = -.6;
    hero.userData.move(dt, { run: run < .1 ? 0 : run, air: !S.g && !S.won && !S.climb && !m, climb: S.climb || (m == 'rope' || m == 'zip' ? .3 : 0) || (S.wall ? .3 : 0), vy: S.vy, cheer: S.won, t: T0 });
    let by = -99; for (const p of W.P) if (p.on && p.y <= hy + .3 && p.y > by && Math.hypot(p.x - hx, p.z - hz) < (p.w + p.d) / 2) { const dx = hx - p.x, dz = hz - p.z, u = dx * p.c + dz * p.n, v = dz * p.c - dx * p.n; if (p.round ? Math.hypot(u, v) < p.w / 2 : Math.abs(u) < p.w / 2 && Math.abs(v) < p.d / 2) by = p.y; }
    blob.visible = by > -99 && !S.dead && !m; blob.position.set(hx, by + .05, hz); blob.scale.setScalar(Math.max(.5, 1 - (hy - by) * .06));
    const a = S.yaw + inp.cam + (S.climb || S.wall ? 0 : tall ? .08 : .22), d = (tall ? 8.8 : 8) * (S.won ? 1.3 : 1) + (m == 'gun' ? 3 : 0), e = .27 + pit;
    // Камерата не минава през стените: ако отзад няма място, се вдига нагоре и гледа отгоре
    const L = H - .45, bx = -Math.cos(a) * d * Math.cos(e), bz = -Math.sin(a) * d * Math.cos(e), lim = (p, b) => Math.abs(b) < .01 ? 1 : Math.max(0, ((b > 0 ? L : -L) - p) / b), f = Math.min(1, lim(hx, bx), lim(hz, bz)), m2 = 1 - f; v3.set(hx + bx * f, hy + 1.4 + d * Math.sin(e) + m2 * d * .6, hz + bz * f); 
    w3.set(hx + Math.cos(a) * (1.6 + m2 * 1.6), hy + (tall ? 1.5 : 2.15) - m2 * 1.7, hz + Math.sin(a) * (1.6 + m2 * 1.6)); if (S.climb) w3.y += 1.2; if (S.won) w3.set(W.top.x, W.top.y + 2.4, W.top.z);
  } else {
    const p = W.cps[0]; hx = p.x + .3; hy = 0; hz = p.z + .6; hero.visible = true; hero.position.set(hx, hy, hz); hero.rotation.set(0, .75 + Math.sin(T0 * .6) * .25, 0); hero.userData.move(dt, { t: T0 }); blob.visible = true; blob.scale.setScalar(1); blob.position.set(hx, .05, hz); const wide = !tall && innerWidth >= 900;
    const f = tall ? 1.15 : wide ? 1.1 : .8; v3.set(hx + 5.2 * f, 1.5, hz + 5.6 * f); w3.set(hx + (wide ? .6 : .3), tall ? 2.1 : 2.3, hz);
  }
  // През очите: камерата е в главата, а героят не се вижда
  const fp = S && D.eyes && !S.won; if (fp) { const a = S.yaw + inp.cam, e = -.12 - pit * 1.3 + (S.climb ? .5 : 0), y = hy + 1.5 - (S.dead ? .5 : 0); hero.visible = false; v3.set(hx + Math.cos(a) * .12, y, hz + Math.sin(a) * .12); w3.set(v3.x + Math.cos(a) * Math.cos(e) * 4, y + Math.sin(e) * 4, v3.z + Math.sin(a) * Math.cos(e) * 4); cp3.copy(v3); lk3.copy(w3); }
  sun.target.position.set(hx, hy, hz); sun.position.set(hx - 9, hy + 34, hz + 12);
  if (snap == 1) { cp3.copy(v3); lk3.copy(w3); } cp3.lerp(v3, snap ? 1 : 1 - Math.exp(-dt * 9)); { const L = H - .3; cp3.x = Math.max(-L, Math.min(L, cp3.x)); cp3.z = Math.max(-L, Math.min(L, cp3.z)); } lk3.lerp(w3, snap ? 1 : 1 - Math.exp(-dt * 12)); snap = 0;
  cam.position.copy(cp3); const fv = fp ? (tall ? 84 : 74) : S ? (tall ? 68 : 60) : 58; cam.fov += (fv - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); cam.lookAt(lk3); if (window.CAM) { cam.position.set(...CAM[0]); cam.lookAt(...CAM[1]); }
  world.userData.tick(t, S, cam.position); drawBits(dt); gl.render(sc, cam);
}
function tick(dt) {
  T0 += dt;
  if (S && playing()) {
    inp.mx = joy ? joy.mx || 0 : (keys.r || 0) - (keys.l || 0); inp.my = joy ? joy.my || 0 : (keys.u || 0) - (keys.d || 0); const l = Math.hypot(inp.mx, inp.my); if (l > 1) { inp.mx /= l; inp.my /= l; } inp.jump = !!(jd || keys.j);
    if (!look) { idle += dt; if (idle > .9 && l > .2) { const k = Math.exp(-dt * 1.6); inp.cam = Math.atan2(Math.sin(inp.cam), Math.cos(inp.cam)) * k; pit *= k; } }
    for (acc += dt; acc >= 1 / 120; acc -= 1 / 120) { step(S, inp, 1 / 120); inp.tap = false; }
    events(); if (tipT > 0 && (tipT -= dt) <= 0) $('tip').style.opacity = 0;
    if (S.won) { if (Math.random() < dt * 7) { const a = Math.random() * 6.283; puff(W.top.x + Math.cos(a) * 3, S.y + 3, W.top.z + Math.sin(a) * 3, 16, 6, 1.6); } if (S.won > 3.2) won(); }
    const h = Math.min(W.zones.length, S.zone + 1) + '/' + W.zones.length, m = Math.max(0, Math.round(S.y)); if (h + m != hud) { hud = h + m; $('hz').textContent = h; $('hm').textContent = m + ' м'; $('prog').firstElementChild.style.height = Math.min(100, m / W.height * 100) + '%'; }
  }
  draw(dt);
}
let frame = ms => { requestAnimationFrame(frame); const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; tick(dt); };
menu(); if (location.hash == '#test') window.G = { tick, play, HALL, LEVELS, D, get S() { return S; }, get W() { return W; }, inp, keys, stop() { frame = () => { }; }, snap() { snap = 1; } };
B.dataset.ok = 1; requestAnimationFrame(frame);
