// Катери се!: залата и правилата, без рисуване.
// Всяко препятствие заема една страна на залата, а във всеки ъгъл има чекпойнт. Обикаляш по стените и стигаш до тавана
export const H = 11, SIDE = H * 2, R = .3, TALL = 1.6;
const PI = Math.PI, TAU = PI * 2, SPEED = 6, JUMP = 10.6, G = 26;
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], COR = [[-H, -H], [H, -H], [H, H], [-H, H]];
const mod = (a, b) => (a % b + b) % b, ease = x => x * x * (3 - 2 * x);

// Залата минава през всички препятствия два пъти: втория път всичко е по-бързо. f е колко бързо се движат нещата
const ALL = 'blocks ledges ladders rocks lava belt gun beams press slide roll walls discs wind zip hole vanish rope hammer movers ice door'.split(' ');
export const HALL = { id: 'hall', name: 'Цялата зала', plan: [...ALL, ...ALL.map(a => a + '+'), 'spiral'], f: 1 };
export const LEVELS = [['Първи стъпки', 'blocks ledges ladders blocks+ ledges+', .9], ['Горещата стена', 'lava blocks beams lava+ ladders', .9], ['Фабриката', 'belt press gun roll belt+ ladders', .9], ['Планината', 'rocks ladders ledges rope rocks+', 1], ['Въртележката', 'discs hammer walls roll discs+ spiral', 1], ['Бурята', 'wind ladders movers zip vanish wind+', 1],
  ['Тайната врата', 'door slide ladders hole lava door+', 1], ['Ледената кула', 'ice ladders vanish rope ice+ ledges', 1.05], ['Бързи крака', 'belt vanish rocks hole walls belt+ lava', 1.1], ['Нинджа', 'walls beams slide discs ladders walls+', 1.1], ['Голямата машина', 'press hammer gun roll belt walls wind press+', 1.1], ['Шампион', 'lava movers hole hammer walls rope vanish+ spiral', 1.15]].map(([name, p, f], i) => ({ id: 'k' + (i + 1), i, name, plan: p.split(' '), f }));

export function build(lv = HALL) {
  const W = { P: [], cps: [], zones: [], solids: [], rocks: [], presses: [], fans: [], hammers: [], walls: [], ropes: [], zips: [], guns: [], clings: [], doors: [], bars: [] };
  let k = 0, y = 0, zone = -1, f = 1;
  // Рамка на страната: u е по стената, v е навътре към средата на залата. Стената е отляво
  const at = (u, v, q = k) => { const [a, b] = DIR[q % 4], [x, z] = COR[q % 4]; return [x + a * u - b * v, z + b * u + a * v]; };
  const frame = (q = k) => ({ c: DIR[q % 4][0], n: DIR[q % 4][1] });
  const box = (u, v, Y, w, d, o = {}) => { const [x, z] = at(u, v); return { x, z, y: Y, w, d, ...frame(), zone, ...o }; };
  const add = (u, v, w, d, dy = 0, o = {}) => { y += dy; const p = { ...box(u, v, y, w, d), i: W.P.length, th: .45, kind: 'block', on: 1, main: 1, dx: 0, dy: 0, dz: 0, da: 0, u, v, k, ...o }; p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; W.P.push(p); return p; };
  const cp = (dy, o = {}) => { const p = add(2, 2, 4, 4, dy, { kind: 'cp', cp: W.cps.length, th: .7, zone: zone + 1, ...o }); W.cps.push(p); return p; };
  const bar = (u, v, d) => W.bars.push(box(u, v, y, .3, d, { h: .5 }));
  const defs = {}, Z = (id, name, tip, fn, turn = 1) => defs[id] = [name, tip, fn, turn];

  W.lv = lv; W.floor = add(H, H, SIDE, SIDE, 0, { kind: 'floor', main: 0, zone: 0 });
  cp(0, { ground: 1 });

  Z('blocks', 'Блокчета по стената', 'Скачай от блок на блок!', () => { for (let i = 0; i < 6; i++) add(5.2 + i * 2.4, 1, 1.7, 1.9, .85); cp2(.85); });
  Z('ledges', 'Тънки первази', 'Дръж се близо до стената', () => { for (let i = 0; i < 5; i++) add(5.6 + i * 2.7, .4, 1.9, .8, .8, { kind: 'ledge', th: .22 }); cp2(.8); });
  Z('ladders', 'Стълби по стената', 'Залепи се за стълбата и дръж напред', () => { ladder(5.7, 4.5); add(9.2, 1.1, 1.8, 2, .6); ladder(12.4, 5); add(16, 1.1, 1.8, 2, .5); cp2(.6); });
  Z('rocks', 'Търкалящи се камъни', 'Отмествай се настрани!', () => { const y0 = y; for (let i = 0; i < 6; i++) add(5.17 + i * 2.33, 1.8, 2.36, 3.6, .8, { kind: 'stair', th: 1.2 }); const y1 = y; for (let i = 0; i < 2; i++) W.rocks.push({ f: box(0, 0, 0, 0, 0), k, u0: 4, u1: 18, y0: y0 + .4, y1: y1 + .4, v: i % 2 ? .95 : 2.65, ph: i / 2, sp: 3.2 * f, r: .75, zone }); cp2(.8); });
  Z('lava', 'Редуване с лава', 'Прескачай червените', () => { for (let i = 0; i < 4; i++) { add(5.1 + i * 3.5, 1, 1.5, 1.9, .85); if (i < 3) { add(6.85 + i * 3.5, 1, 1.35, 1.9, .3, { kind: 'lava', main: 0 }); y -= .3; } } cp2(.85); });
  Z('belt', 'Движеща се лента', 'Лентата те връща назад. Тичай!', () => { add(7.4, 1.8, 6.6, 3, .5, { kind: 'belt', bu: -3 * f, bv: 0 }); bar(6.7, 1.8, 3); add(14.6, 1.8, 6.4, 3, .9, { kind: 'belt', bu: -3.2 * f, bv: 0 }); bar(14.4, 1.8, 3); cp2(.6); });
  Z('gun', 'Оръдие', 'Влез в оръдието!', () => { const p = add(6.5, 2, 3.6, 3.6, .6, { kind: 'gun' }); gunTo(p, 9); }, 2);
  Z('beams', 'Греди от стена до стена', 'Скачай от греда на греда', () => { for (let i = 0; i < 5; i++) add(5.5 + i * 2.65, H, .75, SIDE, .85, { kind: 'beam', th: .4, stay: 2 }); cp2(.85); });
  Z('press', 'Преса, която смачква', 'Мини, когато се вдигне', () => { add(11, 1.8, 13.4, 3.2, .5, { kind: 'road' }); [7, 11, 15].forEach((u, i) => W.presses.push(box(u, 1.8, y, 2, 3.2, { ph: i * .34, T: 3 / f, base: y }))); cp2(.6); });
  Z('slide', 'Плочки, които влизат в стената', 'Скачай, когато плочката излезе', () => { for (let i = 0; i < 6; i++) add(5.2 + i * 2.35, 1.1, 1.75, 2.2, .8, i % 3 == 2 ? {} : { kind: 'slide', ph: i * -.13, D: 2.2, T: 4.6 / Math.min(1.1, f) }); cp2(.8); });
  Z('roll', 'Въртящ се цилиндър', 'Тичай срещу въртенето', () => { add(7.4, 1.8, 6, 1.7, .7, { kind: 'roll', bu: 0, bv: 1.9 * f, th: 1.7 }); add(14.4, 1.8, 6, 1.7, .9, { kind: 'roll', bu: 0, bv: -1.9 * f, th: 1.7 }); cp2(.7); });
  Z('walls', 'Скачане между стени', 'Дръж скок и отскачай от стените!', () => {
    add(6.4, 1.7, 5, 3.2, .3, { kind: 'road', stay: 6.6 }); const b = y, u0 = 5.2, u1 = 7.9; W.solids.push(box(u0 - .25, 1.7, b + 2.5, .5, 3.4, { y1: b + 9, slab: 1 }), box(u1 + .25, 1.7, b - .4, .5, 3.4, { y1: b + 7, slab: 1 }));
    W.clings.push({ k, u0, u1, y0: b + .3, y1: b + 9, y2: b + 6.9 }); add(9.9, 1.7, 3.6, 3.2, 7.02); add(13.6, 1.1, 1.8, 2, .8); add(16.3, 1.1, 1.6, 2, .8); cp2(.7); });
  Z('discs', 'Кръгли стъпала, които се въртят', 'Скочи, преди да те завърти', () => { [5.9, 9.4, 12.9, 16.2].forEach((u, i) => i % 2 ? add(u, 2, 3.2, 1.1, .85, { kind: 'plank', spin: (i > 2 ? -1 : 1) * f }) : add(u, 2, 2.6, 2.6, .85, { kind: 'disc', round: 1, spin: (i ? -1.7 : 1.7) * f })); cp2(.85); });
  Z('wind', 'Вятър, който те бута', 'Изчакай вятърът да спре', () => { add(11, 1.7, 13.4, 1.8, .6, { kind: 'road' }); [7, 11, 15].forEach((u, i) => W.fans.push(box(u, 0, y, 3.4, 9, { ph: i * .3, T: 3.6 / f }))); cp2(.6); });
  Z('zip', 'Въжена линия', 'Скочи от трамплина и се хвани за въжето', () => { add(6, 1.8, 2.6, 2.6, .4, { kind: 'spring', round: 1, pow: 17.5 }); const p = add(9.8, 2, 3.4, 3.6, 5, { kind: 'zip' }); const a = [p.x, y + 2.3, p.z], q = at(2, 2, k + 2), b = [q[0], y - 1.2 + 2.3, q[1]]; W.zips.push({ a, b, p, zone }); y -= 1.2; k += 2; cp(0); k -= 2; }, 2);
  Z('hole', 'Стена с дупка', 'Застани срещу дупката', () => { add(11, 1.8, 13.6, 3.4, .5, { kind: 'road' }); for (let i = 0; i < 2; i++) W.walls.push({ k, i, y, u0: 4.6, u1: 17.6, sp: 2.6 * f, zone, f: box(0, 0, 0, 0, 0) }); cp2(.6); });
  Z('vanish', 'Стъпала, които изчезват', 'Не спирай!', () => { for (let i = 0; i < 6; i++) add(5.2 + i * 2.35, 1.4, 1.75, 1.75, .85, { kind: 'vanish', tt: 0, life: .8 / f }); cp2(.85); });
  Z('rope', 'Люлеене на въже', 'Хвани въжето, после скочи', () => { const [x, z] = at(8, 1.9); W.ropes.push({ x, z, y: y + 7.6, L: 5.7, A: .5, w: 1.75, ...frame(), zone }); add(12.9, 1.9, 2, 2.8, .4); add(15.9, 1.4, 1.8, 2, .85); cp2(.85); });
  Z('hammer', 'Въртящ се чук', 'Прескачай чука', () => { [7.3, 14.4].forEach((u, i) => { const p = add(u, 3.15, 6, 6, .8, { kind: 'arena', round: 1, stay: 2 }); W.hammers.push({ x: p.x, z: p.z, y, len: 1.9, w: (i ? -1.35 : 1.15) * f, zone }); }); cp2(.8); });
  Z('movers', 'Подвижни блокчета', 'Изчакай и скочи', () => { for (let i = 0; i < 5; i++) add(5.4 + i * 2.75, 1.2, 1.9, 2, .85, { kind: 'move', mv: i % 2 ? 'y' : 'v', amp: i % 2 ? .7 : .9, ph: i * 1.3, sp: 1.3 * f }); cp2(.85); });
  Z('ice', 'Хлъзгав лед', 'Полека, хлъзга се!', () => { add(7.3, 1.6, 6, 2, .5, { kind: 'ice' }); add(14.6, 1.6, 6, 1.7, .8, { kind: 'ice' }); cp2(.6); });
  Z('door', 'Бутон, който отваря врата', 'Стъпи на червения бутон', () => { add(11, 1.8, 13.4, 3.2, .5, { kind: 'road' }); [[7.4, 10.4, 3.8], [13.1, 15.4, 2]].forEach(([b, d, w]) => { const p = add(b, 5, 2, 2, .7, { kind: 'button', main: 0 }); y -= .7; W.doors.push({ ...box(d, 1.6, y, .4, 3.2, { y1: y + 3.4 }), p, u: d, open: 0, k, top: box(d, 3.2 + w / 2, y - 1, .4, w, { y1: y + 4.6 }) }); }); cp2(.6); });
  // Накрая: през средата и по спиралата около стълба
  Z('spiral', 'Спирала около стълба', 'Последно! Нагоре до върха', () => {
    const [cx, cz] = COR[k % 4], a0 = Math.atan2(cz, cx), put = (r, a, w, dy, o) => { const p = add(0, 0, w, w, dy, { round: 1, ...o }); p.x = p.x0 = Math.cos(a) * r; p.z = p.z0 = Math.sin(a) * r; return p; };
    put(8.9, a0, 1.7, .7); put(6.4, a0, 1.7, .8); W.pole = { y0: y - 3 }; for (let i = 0; i < 15; i++) put(3.7, a0 + i * PI / 4, 1.8, .85, { kind: 'spiral' });
    W.top = put(0, 0, 5, 1, { kind: 'top', th: .6 }); W.pole.y1 = y - .6; });

  for (const id of lv.plan) { const [name, tip, fn, turn] = defs[id.replace('+', '')]; f = lv.f * (id.endsWith('+') ? 1.25 : 1); zone++; W.zones.push({ id: id.replace('+', ''), name, tip, k, y }); fn(); k += turn; }
  if (!W.top) { W.top = W.cps.pop(); W.top.kind = 'top'; delete W.top.cp; }   // нивата свършват в последния ъгъл

  function cp2(dy) { k++; cp(dy); k--; }
  function ladder(u, L) { const b = add(u, 1.4, 3, 2.6, .4, { kind: 'base', face: 1 }); add(u, 1.2, 3, 2.4, L, { kind: 'block', lad: L }); b.want = Math.atan2(-b.c, b.n); return b; }
  function gunTo(p, dy) { y += dy; k += 2; const t = cp(0); k -= 2; W.guns.push({ p, x: p.x, y: p.y, z: p.z, to: t, zone }); }

  W.route = W.P.filter(p => p.main); W.route.forEach((p, i) => { p.ri = i; const q = W.route[i + 1]; if (p.want == null) p.want = q ? Math.atan2(q.z0 - p.z0, q.x0 - p.x0) : 0; });
  W.height = W.top.y; move(W, 0, 0, null); return W;
}

const loc = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c + dz * p.n, dz * p.c - dx * p.n]; };
export const local = loc;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), turn = (a, b, m) => a + Math.max(-m, Math.min(m, wrap(b - a)));
export const uv = (k, u, v) => { const [a, b] = DIR[k % 4], [x, z] = COR[k % 4]; return [x + a * u - b * v, z + b * u + a * v]; };
export const toUV = (k, x, z) => { const [a, b] = DIR[k % 4], [X, Z] = COR[k % 4], dx = x - X, dz = z - Z; return [dx * a + dz * b, dz * a - dx * b]; };
// Движенията следват часовника, затова са еднакви всеки път
export const pressAt = (q, t) => { const f = mod(t / q.T + q.ph, 1); return f < .52 ? 3 : f < .57 ? 3 * (1 - (f - .52) / .05) : f < .72 ? 0 : 3 * ease((f - .72) / .28); };
export const fanAt = (q, t) => mod(t / q.T + q.ph, 1) < .5 ? 1 : 0;
export const rockAt = (q, t) => { const L = q.u1 - q.u0, d = mod(t * q.sp / L + q.ph, 1), u = q.u1 - d * L, [x, z] = uv(q.k, u, q.v); return { x, z, y: q.y0 + (q.y1 - q.y0) * (u - q.u0) / L + q.r, d }; };
export const wallAt = (q, t) => { const L = q.u1 - q.u0, f = t * q.sp / L + q.i / 2, cyc = Math.floor(f); return { u: q.u1 - (f - cyc) * L, hole: [1, 0, 2, 0, 1, 2, 1, 2, 0][mod(cyc * 2 + q.i * 3, 9)] }; };
export const ropeAt = (q, t) => { const a = q.A * Math.sin(t * q.w), s = Math.sin(a) * q.L; return { x: q.x + q.c * s, y: q.y - Math.cos(a) * q.L, z: q.z + q.n * s, a, v: q.A * q.w * Math.cos(t * q.w) * q.L }; };

function move(W, t, dt) {
  for (const p of W.P) {
    const x = p.x, y = p.y, z = p.z;
    if (p.mv) { const q = Math.sin(t * p.sp + p.ph) * p.amp; if (p.mv == 'y') p.y = p.y0 + q; else { p.x = p.x0 - p.n * (q + p.amp * .4); p.z = p.z0 + p.c * (q + p.amp * .4); } }
    if (p.kind == 'slide') { const f = mod(t / p.T + p.ph, 1), e = f < .62 ? 1 : f < .7 ? 1 - ease((f - .62) / .08) : f < .9 ? 0 : ease((f - .9) / .1); p.e = e; p.warn = f > .5 && f < .62; p.d = Math.max(.05, p.D * e); const v = p.d / 2; p.x = p.x0 + p.n * (p.v - v); p.z = p.z0 - p.c * (p.v - v); p.on = e > .4 ? 1 : 0; }
    if (p.spin) { p.da = p.spin * dt; const a = t * p.spin + p.i; if (p.kind == 'plank') { p.c = Math.cos(a); p.n = Math.sin(a); } p.a = a; }
    if (p.tt) { p.tt += dt; if (p.on && p.tt > p.life) { p.on = 0; } if (p.tt > 3.2) { p.tt = 0; p.on = 1; } }
    if (p.kind != 'slide') { p.dx = p.x - x; p.dz = p.z - z; } p.dy = p.y - y;
  }
}

export function start(W, cp = 0) { const s = { W, t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, want: 0, face: 0, g: null, cp, ev: [], dead: 0, won: 0, coy: 0, buf: 0, lock: 0, mode: null, held: 0, falls: 0, zone: 0, fresh: 0 }; spawn(s); return s; }
function spawn(s) { const p = s.W.cps[s.cp]; for (const q of s.W.P) if (q.kind == 'vanish') { q.tt = 0; q.on = 1; } Object.assign(s, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: p, mode: null, dead: 0, lock: 0, yaw: p.want, want: p.want, face: p.want, zone: p.zone, climb: 0, wall: 0, wait: 0, cool: 0 }); }
const die = s => { if (s.dead || s.won) return; s.dead = .7; s.falls++; s.mode = null; s.g = null; s.vy = Math.max(s.vy, 6); s.vx *= .2; s.vz *= .2; s.ev.push('die'); };
const knock = (s, vx, vz) => { if (s.cool > 0) return; s.cool = .7; s.lock = .45; s.vx = vx; s.vz = vz; s.vy = 6; s.g = null; s.mode = null; s.ev.push('bonk'); };
export const inside = (p, x, z, m = .26) => { const [u, v] = loc(p, x, z); return p.round ? Math.hypot(u, v) < p.w / 2 + m * .7 : Math.abs(u) < p.w / 2 + m && Math.abs(v) < p.d / 2 + m; };

// inp: mx надясно, my напред, jump задържан скок, tap натиснат току-що, cam завъртане на камерата
export function step(s, inp, dt) {
  const W = s.W; s.t += dt; move(W, s.t, dt); const t = s.t;
  for (const d of W.doors) d.open = Math.max(0, d.open - dt);
  if (s.dead) { s.dead -= dt; s.vy -= G * dt; s.y += s.vy * dt; s.x += s.vx * dt; s.z += s.vz * dt; if (s.dead <= 0) { spawn(s); s.ev.push('spawn'); } return; }
  if (s.won) s.won += dt; if (s.pop) { s.pop *= Math.exp(-dt * 14); if (s.pop < .01) s.pop = 0; }
  s.lock = Math.max(0, s.lock - dt); s.cool = Math.max(0, s.cool - dt); s.coy = s.g ? .12 : s.coy - dt; s.buf = inp.tap ? .14 : s.buf - dt; s.climb = 0; s.wall = 0;
  if (s.mode) return ride(s, inp, dt);

  // Земята носи героя
  const g0 = s.g; if (g0) { s.x += g0.dx; s.y = g0.y; s.z += g0.dz; if (g0.spin) { const a = g0.da, c = Math.cos(a), n = Math.sin(a), x = s.x - g0.x, z = s.z - g0.z; s.x = g0.x + x * c - z * n; s.z = g0.z + x * n + z * c; s.face += a; }
    if (g0.bu != null) { const m = g0.bu * dt, q = g0.bv * dt; s.x += g0.c * m - g0.n * q; s.z += g0.n * m + g0.c * q; } if (g0.want != null) s.want = g0.want; if (g0.kind != 'floor') s.zone = g0.zone; }
  s.yaw = turn(s.yaw, s.want, 2.4 * dt);
  const a = s.yaw + (inp.cam || 0), fx = Math.cos(a), fz = Math.sin(a), wx = s.won ? 0 : (fx * inp.my - fz * inp.mx) * SPEED, wz = s.won ? 0 : (fz * inp.my + fx * inp.mx) * SPEED;
  const acc = (s.lock ? 0 : s.g ? s.g.kind == 'ice' ? 6.5 : 70 : 40) * dt, ex = wx - s.vx, ez = wz - s.vz, el = Math.hypot(ex, ez);
  if (el > acc) { s.vx += ex / el * acc; s.vz += ez / el * acc; } else { s.vx = wx; s.vz = wz; }
  if (Math.hypot(wx, wz) > .5) s.face = turn(s.face, Math.atan2(wz, wx), 14 * dt);

  // Стълби
  for (const p of W.P) if (p.lad && s.y < p.y - .02 && s.y > p.y - p.lad - .3) {
    const [u, v] = toUV(p.k, s.x, s.z); if (Math.abs(u - p.u) > 1 || v > 1.15) continue;
    const push = wx * p.n - wz * p.c; if (s.g && push < 1) break;   // към стената
    s.climb = push > .8 || inp.jump ? 1 : push < -1 ? -1 : .01; s.g = null; s.vy = 0; s.y += (s.climb == 1 ? 5 : s.climb < 0 ? -4 : 0) * dt; s.vx = s.vz = 0; const [X, Z] = uv(p.k, u + (p.u - u) * Math.min(1, dt * 9), .45); s.x = X; s.z = Z; s.want = Math.atan2(-p.c, p.n); s.face = turn(s.face, s.want, 14 * dt);
    if (push < -1 && s.y < p.y - p.lad + .1) s.climb = 0; if (s.y >= p.y - .03) { s.y = p.y; s.g = p; s.climb = 0; const [q, w] = uv(p.k, p.u, 1); s.x = q; s.z = w; s.want = p.want; } return;
  }
  if ((s.buf > 0 || inp.jump) && s.coy > 0 && !s.won) { s.vy = JUMP; s.g = null; s.coy = 0; s.buf = 0; s.ev.push('jump'); }

  // Вятър
  for (const f of W.fans) if (fanAt(f, t) && s.y > f.y - .5 && s.y < f.y + 3) { const [u, v] = loc(f, s.x, s.z); if (Math.abs(u) < 1.7 && v < 6) { s.x -= f.n * 4.4 * dt; s.z += f.c * 4.4 * dt; } }

  s.x += s.vx * dt; s.z += s.vz * dt; const prev = s.y; if (!s.g) { s.vy = Math.max(s.vy - G * dt, -26); s.y += s.vy * dt; }
  const L = H - R; s.x = Math.max(-L, Math.min(L, s.x)); s.z = Math.max(-L, Math.min(L, s.z));

  // Отскачане между две стени
  if (!s.g) for (const c of W.clings) if (s.y > c.y0 && s.y < c.y1) {
    let [u, v] = toUV(c.k, s.x, s.z); if (u < c.u0 || u > c.u1 || v > 3.6) continue; v = Math.max(.3, Math.min(3.1, v)); [s.x, s.z] = uv(c.k, u, v);
    const w = u < c.u0 + R + .08 ? -1 : u > c.u1 - R - .08 && s.y < c.y2 ? 1 : 0; s.want = Math.atan2(-DIR[c.k % 4][0], DIR[c.k % 4][1]); if (!w) { s.held = 0; continue; } s.wall = w; s.vy = Math.max(s.vy, -1.5); s.held += dt;
    if (s.buf > 0 || inp.jump && s.held > .07) { const [a, b] = DIR[c.k % 4]; s.vx = -w * a * 7; s.vz = -w * b * 7; s.vy = 10.4; s.lock = s.y > c.y2 - 1.8 && w < 0 ? .5 : .3; s.buf = 0; s.held = 0; s.face = Math.atan2(s.vz, s.vx); s.ev.push('jump'); }
  }
  // Твърди неща: стени и врати
  const solid = (b, y0, y1) => { if (s.y > y1 - .1 || s.y + TALL < y0) return 0; const [u, v] = loc(b, s.x, s.z), pu = b.w / 2 + R - Math.abs(u), pv = b.d / 2 + R - Math.abs(v); if (pu <= 0 || pv <= 0) return 0; const m = pu < pv ? [Math.sign(u || 1) * pu, 0] : [0, Math.sign(v || 1) * pv]; s.x += b.c * m[0] - b.n * m[1]; s.z += b.n * m[0] + b.c * m[1]; return 1; };
  for (const b of W.solids) solid(b, b.y, b.y1);
  for (const d of W.doors) { solid(d.top, d.top.y, d.top.y1); if (!d.open) solid(d, d.y, d.y1); if (s.g == d.p && Math.hypot(d.p.x - s.x, d.p.z - s.z) < .95) { if (d.open < 6.5) s.ev.push('door'); d.open = 7; } }
  for (const q of W.walls) if (s.zone == q.zone && s.y > q.y - .5 && s.y < q.y + 2.4) { const w = wallAt(q, t); for (let i = 0; i < 3; i++) if (i != w.hole) { const [x, z] = uv(q.k, w.u, .75 + i * 1.12); solid({ x, z, c: q.f.c, n: q.f.n, w: .5, d: 1.12 - .24 }, q.y, q.y + 2.5); } }
  for (const q of W.presses) { const h = pressAt(q, t), [u, v] = loc(q, s.x, s.z); if (Math.abs(u) < q.w / 2 && Math.abs(v) < q.d / 2 + .2 && s.y > q.y - .3 && s.y < q.y + 3 && h < 1.4) { if (h < 1.2 && Math.abs(u) < q.w / 2 - .1) return die(s); } if (h < 1.4) solid(q, q.y + h, q.y + h + 1.4); }
  for (const q of W.rocks) { const o = rockAt(q, t), cy = Math.max(s.y + .3, Math.min(s.y + 1.3, o.y)); if (Math.hypot(o.x - s.x, o.y - cy, o.z - s.z) < q.r + .28) knock(s, -q.f.c * 6, -q.f.n * 6); }
  for (const q of W.hammers) {
    const h = s.y - q.y, dx = s.x - q.x, dz = s.z - q.z, l = Math.hypot(dx, dz) || .01; if (h < -.3 || h > 3) continue; if (l < .7) { s.x = q.x + dx / l * .7; s.z = q.z + dz / l * .7; }   // стълбът в средата е твърд
    const a = t * q.w, k = dx * Math.cos(a) + dz * Math.sin(a), o = dz * Math.cos(a) - dx * Math.sin(a); if (h < .8 && Math.abs(Math.abs(k) - q.len) < .62 && Math.abs(o) < .8) { const g = Math.sign(q.w); knock(s, -dz / l * g * 7 + dx / l * 3, dx / l * g * 7 + dz / l * 3); }
  }
  for (const q of W.bars) { const [u, v] = loc(q, s.x, s.z); if (Math.abs(u) < .32 && Math.abs(v) < q.d / 2 && s.y < q.y + q.h && s.y > q.y - .5) return die(s); }

  // Ниските стъпала се качват с ходене, без скок
  if (s.g && Math.hypot(wx, wz) > 1) { const l = Math.hypot(wx, wz), X = s.x + wx / l * .22, Z = s.z + wz / l * .22; for (const p of W.P) if (p != s.g && p.on && p.kind != 'lava' && p.kind != 'spring' && p.y > s.y + .01 && p.y < s.y + .97 && inside(p, X, Z, .2)) { s.pop = p.y - s.y + (s.pop || 0); s.x = X; s.z = Z; s.y = p.y; s.g = p; if (p.cp > s.cp) { s.cp = p.cp; s.ev.push('cp'); } if (p.kind == 'vanish' && !p.tt) p.tt = .001; if (p.kind == 'top' && !s.won) { s.won = .001; s.ev.push('win'); } break; } }
  // Къде стъпва
  let g = null; for (const p of W.P) if (p.on && (!g || p.y >= g.y) && s.vy <= 0 && (s.g == p || prev >= p.y - Math.max(0, p.dy) - .35 && s.y <= p.y) && inside(p, s.x, s.z)) g = p;
  if (g) {
    if (g.kind == 'lava' || s.cp && g.kind == 'floor' || g.zone < s.cp && g.y < W.cps[s.cp].y - 2.5) return die(s);   // паднал е на по-долно място
    if (g != s.g) {
      s.ev.push(s.vy < -9 ? 'land' : 'soft'); s.y = g.y; s.vy = 0; s.g = g; s.lock = 0;
      if (g.kind == 'spring') { s.vy = g.pow; s.g = null; s.coy = 0; g.hit = t; s.want = g.want; s.ev.push('spring'); return; }
      if (g.kind == 'vanish' && !g.tt) g.tt = .001;
      if (g.cp > s.cp) { s.cp = g.cp; s.ev.push('cp'); }
      if (g.kind == 'top' && !s.won) { s.won = .001; s.ev.push('win'); }
    }
  } else if (s.g) { s.g = null; s.vy = 0; }

  // Въже, въжена линия и оръдие
  if (!s.g && !s.cool) for (const q of W.ropes) { const o = ropeAt(q, t); if (Math.hypot(o.x - s.x, o.z - s.z) < 1.25 && Math.abs(o.y - s.y - 1.3) < 1.5) { s.mode = { k: 'rope', q, t: 0 }; s.ev.push('grab'); return; } }
  for (const q of W.zips) if (s.g == q.p && Math.hypot(q.a[0] - s.x, q.a[2] - s.z) < 1.1) { s.mode = { k: 'zip', q, d: 0, v: 2 }; s.g = null; s.ev.push('grab'); return; }
  for (const q of W.guns) if (s.g == q.p) { if (Math.hypot(q.x - s.x, q.z - s.z) < 1) { s.mode = { k: 'gun', q, t: 0 }; s.g = null; s.ev.push('load'); return; } }
  if (s.y < W.cps[s.cp].y - 6 || s.y < -1) die(s);
}
function ride(s, inp, dt) {
  const m = s.mode, q = m.q; s.vx = s.vz = s.vy = 0; m.t = (m.t || 0) + dt;
  if (m.k == 'rope') {
    const o = ropeAt(q, s.t); const f = Math.min(1, dt * 14); s.x += (o.x - s.x) * f; s.y += (o.y - 1.35 - s.y) * f; s.z += (o.z - s.z) * f; s.want = Math.atan2(q.n, q.c); s.face = turn(s.face, s.want, 8 * dt); s.yaw = turn(s.yaw, s.want, 2 * dt);
    if (inp.tap && m.t > .2) { const v = o.v * 1.15 + 1.2; s.vx = q.c * v; s.vz = q.n * v; s.vy = 9.2; s.lock = .2; s.cool = .8; s.mode = null; s.ev.push('jump'); }
  } else if (m.k == 'zip') {
    const d = [0, 1, 2].map(i => q.b[i] - q.a[i]), L = Math.hypot(...d); m.v = Math.min(11, m.v + 7 * dt); m.d += m.v * dt; const f = Math.min(1, m.d / L); s.x = q.a[0] + d[0] * f; s.y = q.a[1] + d[1] * f - 2 - Math.sin(f * PI) * .7; s.z = q.a[2] + d[2] * f; s.want = s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.want, 5 * dt);
    if (f >= 1) { s.mode = null; s.lock = 0; }
  } else {
    const b = q.to, w = Math.atan2(b.z - q.z, b.x - q.x); s.want = s.face = w; s.yaw = turn(s.yaw, w, 5 * dt);
    if (m.t < 1.1) { s.x = q.x; s.z = q.z; s.y = q.y + .4; return; } if (!m.go) { m.go = 1; s.ev.push('boom'); }
    const T = 1.9, f = Math.min(1, (m.t - 1.1) / T); s.x = q.x + (b.x - q.x) * f; s.z = q.z + (b.z - q.z) * f; s.y = q.y + 1.5 + (b.y - q.y - 1.5) * f + 4 * 4.5 * f * (1 - f); if (f >= 1) { s.mode = null; s.y = b.y + .05; }
  }
}
