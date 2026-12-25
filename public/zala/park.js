// Сладкият парк: целият под на залата е площадка, по която се тича свободно. Тук са правилата, рисуването е в parkdraw.js
export const SWEET = ['#ff5fd2', '#45c8ff', '#ffe14a', '#4dff9d', '#ff9d2e', '#b07bff'];
export const MEMO = ['#ff4d6d', '#2f9bff', '#ffd21f', '#2fdc6a'];
const TAU = Math.PI * 2, any = n => Math.random() * n | 0;

export function park({ low, at, pad, arenas, curve, LOW }) {
  const box = (x, y, z, w, d, o = {}) => { at(x - w / 2, y, z, 0); return low(0, 0, w, d, 0, { th: .5, free: 1, ...o }); };
  const K = { P: [], spots: [], sl: [], swings: [], hatches: [], walls: [], candy: [], keys: [], memo: [], floor: null };
  const spot = (n, t, x, z, r, sx = x - r, sz = z) => K.spots.push({ n, t, x, z, r, sx, sz, hue: SWEET[K.spots.length % 6] });
  const sweet = (x, y, z) => K.candy.push({ i: K.candy.length, x, y, z, t: 0 });
  const slide = (pt, tube = 0) => K.sl.push(curve(pt, tube));
  const F = K.floor = box(17, 0, 11, 216, 168, { kind: 'floor' });

  // 1. Батути от маршмелоу
  spot('Подскачащи маршмелоута', 'Скачай по тях и хващай бонбоните!', -72, 3, 11);
  for (let i = 0; i < 9; i++) { const x = -77 + i % 3 * 5, z = -2 + (i / 3 | 0) * 5; box(x, .5, z, 3.4, 3.4, { kind: 'spring', round: 1, pow: i == 4 ? 25 : 17, hue: i % 2 ? '#ff9fe0' : '#ffffff', soft: 1 }); sweet(x, i == 4 ? 9 : 4.6, z); }
  box(-63, 7, 3, 4.5, 4.5, { round: 1, hue: '#b0e6ff' }); sweet(-63, 8.2, 3); sweet(-62, 8.2, 4);

  // 2. Люлки
  spot('Люлките', 'Качи се и скочи, когато летиш напред!', -40, 3, 11, -53);
  for (const z of [-4, 3, 10]) K.swings.push({ x: -47, y: 7.2, z, L: 6, a: 0, A: 0, t: 0 });

  // 3. Пиано
  spot('Пианото', 'Стъпвай по клавишите!', 0, 3, 13, -14.5, -3);
  for (let i = 0; i < 14; i++) K.keys.push(box(-12.4 + i * 2.05, .35, 3, 1.95, 9, { kind: 'key', key: i, hue: `hsl(${i * 25},95%,64%)`, th: .35 }));

  // 4. Футбол с гигантска дъвка
  spot('Футбол', 'Избутай топката във вратата!', 40, 3, 14, 26.5, -7);
  K.ball = { x: 38, z: 3, y: 1, r: 1, vx: 0, vz: 0, x0: 38, z0: 3, x1: 27, x2: 53, z1: -6, z2: 12, rx: 0, rz: 0, goals: 0, wait: 0 };

  // 5. Повтори светлините
  spot('Повтори светлините', 'Стъпи на „Старт“', 74, 3, 9, 64.5, -4);
  [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(([u, v], i) => K.memo.push(box(74 + u, .3, 3 + v, 4.2, 4.2, { kind: 'own', memo: i, round: 1, th: .3 })));
  arenas.memo = { k: 'memo', ground: 1, x: 74, y: 0, z: 3, tiles: [] };

  // 6. Въртележка с понички
  spot('Въртележката с понички', 'Скочи върху поничка!', 106, 3, 10, 95);
  for (let i = 0; i < 6; i++) { const p = box(106 + Math.cos(i / 6 * TAU) * 7, 1.2, 3 + Math.sin(i / 6 * TAU) * 7, 3.6, 3.6, { round: 1, hue: SWEET[i], th: .9, donut: 1, mv: { a: 'o', cx: 106, cz: 3, r: 7, amp: .45, s: .45, ph: i / 6 * TAU } }); p.y0 = 1.2; }
  K.carousel = { x: 106, z: 3 };

  // 7. Планината: стълби, мрежа с лазер и три неонови пързалки
  spot('Сладоледената планина', 'Изкатери се и избери пързалка!', -70, 36, 11, -83, 30);
  box(-76, 5, 36, 5.5, 5.5, { lad: 5, cw: .9, hue: '#ff9fe0' }); box(-69.75, 10, 36, 5.5, 6, { lad: 5, cw: 2.4, net: 1, zap: [[-1.1, 2.6]], hue: '#8fe8ff' }); box(-62.75, 15, 36, 7, 7, { lad: 5, cw: .9, hue: '#ffe48a' });
  sweet(-76, 6.2, 37.6); sweet(-69.7, 11.2, 37.8); for (const k of [-1.6, 0, 1.6]) sweet(-63.5 + k, 16.2, 34);
  { const t = [[-59.5, 15, 36], [-57, 14.7, 36]]; for (let i = 1; i <= 16; i++) { const a = i * Math.PI / 4; t.push([-57 + Math.sin(a) * 6, 14.7 - i * .79, 30 + Math.cos(a) * 6]); } t.push([-50, 1.1, 36], [-45, .5, 36], [-43, .4, 36]); slide(t, 1); }
  slide([[-62.75, 15, 39.3], [-62.75, 14.6, 42], [-59, 11.6, 47], [-67, 8, 51], [-60, 4.4, 56], [-64, 1.4, 62], [-64, .4, 67]]);
  slide([[-69.75, 10, 33.2], [-69.75, 9.6, 31], [-74, 6.6, 27], [-67, 3.4, 23.5], [-70, .9, 18.5], [-70, .4, 15.5]]);

  // 8. Дъжд от бонбони
  spot('Дъжд от бонбони', 'Стъпи на „Старт“', -28, 36, 10, -39.5, 30);
  arenas.rain = { k: 'rain', ground: 1, x: -28, y: 0, z: 36, tiles: [] };
  // 9. Курабийките
  spot('Хвани курабийката', 'Стъпи на „Старт“', 6, 36, 10, -6, 30);
  K.holes = [[0, 0], [5, 0], [-5, 0], [2.6, 5], [-2.6, 5], [2.6, -5], [-2.6, -5]].map(([u, v]) => [6 + u, 36 + v]);
  arenas.ginger = { k: 'ginger', ground: 1, x: 6, y: 0, z: 36, tiles: [] };

  // 10. Лабиринт
  spot('Бонбоненият лабиринт', 'Съкровището е в средата!', 42, 36, 14, 27, 30.5);
  { const N = 7, S = 3.7, X = 42 - N * S / 2, Z = 36 - N * S / 2, open = new Set(), seen = new Set(['0,3']), st = [[0, 3]]; let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    while (st.length) { const [i, j] = st[st.length - 1], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(a + ',' + b)); if (!o.length) { st.pop(); continue; } const q = o[r() * o.length | 0]; seen.add(q + ''); open.add([[i, j], q].map(String).sort().join('|')); st.push(q); }
    open.add('2,3|3,3').add('4,3|5,3');   // малко по-лесно
    const w = (x, z, a, b) => K.walls.push({ x, z, w: a, d: b, h: 1.9 });
    for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) {
      if (!(i == 0 && j == 3) && (i == 0 || i == N || !open.has([[i - 1, j], [i, j]].map(String).sort().join('|')))) w(X + i * S, Z + (j + .5) * S, .4, S + .4);
      if (i == 0 || i == N || !open.has([[j, i - 1], [j, i]].map(String).sort().join('|'))) w(X + (j + .5) * S, Z + i * S, S + .4, .4);
    }
    for (const [u, v] of [[0, 0], [.9, .5], [-.9, .5], [0, -.9]]) sweet(42 + u, 1, 36 + v); sweet(X + S * .5, 1, Z + S * .5); sweet(X + S * 6.5, 1, Z + S * 6.5); sweet(X + S * 6.5, 1, Z + S * .5); }

  // 11. Тройната пързалка
  spot('Тройната пързалка', 'Коя е най-бърза?', 100, 36, 13, 82, 27);
  box(88, 9, 36, 5.5, 15, { lad: 9, cw: .9, hue: '#c9a6ff' }); sweet(88, 10.2, 31); sweet(88, 10.2, 41);
  slide([[90.5, 9, 30.5], [93, 8.6, 30.5], [97, 5.4, 30.5], [101, 5.8, 30.5], [105, 2.4, 30.5], [109, 2.5, 30.5], [113, .5, 30.5], [116, .4, 30.5]]);
  slide([[90.5, 9, 36], [93, 8.6, 36], [98, 6.4, 38], [103, 4, 34], [108, 1.7, 37.5], [113, .5, 36], [116, .4, 36]], 1);
  slide([[90.5, 9, 41.5], [93, 8.6, 41.5], [100, 7, 42], [106, 5.6, 47], [101, 4.2, 52], [95, 2.8, 47], [101, 1.4, 42.8], [110, .5, 43], [114, .4, 43]]);

  // 12. Виенско колело
  spot('Виенското колело', 'Скочи в кабинката и се качи горе!', 36, 78, 9, 25, 74);
  K.wheel = { x: 36, y: 8.3, z: 78, r: 7.2, s: .24 };
  for (let i = 0; i < 8; i++) box(36 + Math.cos(i / 8 * TAU) * 7.2, 8.3, 78, 3, 3.4, { hue: SWEET[i % 6], th: .4, gond: 1, mv: { a: 'w', cx: 36, cy: 8.3, r: 7.2, s: .24, ph: i / 8 * TAU } });

  // 13. Лазерната писта
  spot('Лазерната писта', 'Мини докрай, без да те хване лазер!', 82, -56, 22, 57, -62);
  box(82, .3, -56, 46, 6, { hue: '#4a3aa8', th: .3, laser: 1, haz: [{ k: 'gate', u: -17, s: .24, ph: 0 }, { k: 'line', u: -13 }, { k: 'line', u: -6.5 }, { k: 'prop', u: 0, s: 1.5, ph: 0 }, { k: 'gate', u: 5, s: .3, ph: .4 }, { k: 'line', u: 10 }, { k: 'swing', u: 14.5, s: 1.6, ph: 1 }, { k: 'gate', u: 19, s: .3, ph: .8 }] });
  for (const v of [-2, -1, 0, 1, 2]) sweet(107.5, 1, -56 + v * 1.3); sweet(72, 1.5, -56); sweet(89, 1.5, -56);

  // 14. Тортата: скачаш от етаж на етаж и се пускаш
  spot('Тортата', 'Качи се до свещичката!', 78, 82, 10, 67, 78);
  [[8.5, 1.7, '#ffb3d9'], [5.8, 3.6, '#fff0c9'], [3.2, 5.5, '#b98cff']].forEach(([r, y, hue]) => box(78, y, 82, r * 2, r * 2, { round: 1, hue, th: 1.9 })); K.cake = { x: 78, z: 82 };
  for (let i = 0; i < 5; i++) sweet(78 + Math.cos(i * 1.257) * 7, 2.9, 82 + Math.sin(i * 1.257) * 7); sweet(78, 6.7, 80); 
  slide([[80.6, 5.5, 82], [82.5, 5.2, 82], [87, 3.6, 80], [92, 2, 83], [97, .6, 81], [100, .4, 81]]);

  // 15. Шоколадовото влакче: обикаля целия парк
  spot('Шоколадовото влакче', 'Стъпи до вагончето и се дръж!', -2, 62, 7, -9, 66);
  K.track = curve([[-2, .9, 60], [8, .9, 60], [20, 2.4, 61], [32, 6.5, 65], [50, 11, 68], [70, 13, 68], [90, 9.5, 68], [106, 5, 66], [117, 7, 56], [120, 12, 38], [116, 14.5, 22], [100, 10, 18.5], [82, 4.5, 19], [62, 9, 19.5], [44, 13, 19], [24, 6, 19.5], [4, 3.4, 18.5], [-16, 9, 19], [-40, 14, 19.5], [-64, 10, 15], [-82, 6, 20], [-87, 9, 36], [-85, 13, 54], [-74, 14, 72], [-60, 12, 80], [-48, 9.5, 74], [-54, 7.5, 64], [-64, 6, 72], [-54, 4.6, 82], [-38, 3, 78], [-24, 1.6, 66], [-12, .9, 60.5], [-2, .9, 60]], 0);
  K.station = { x: -2, z: 62.6 };

  // Люкове: влизаш в един и изскачаш от друг
  for (const [x, z] of [[-55, 19.5], [-20, 14], [21, 15], [58, 14], [90, 13], [-48, 52], [22, 54], [62, 56], [112, 56], [-84, -8], [44, -40], [116, -30], [-26, 84], [8, 84]]) K.hatches.push({ x, z, open: 0 });
  // Пътечки с бонбони и начало на игрите
  for (let i = 0; i < 26; i++) sweet(-62 + i * 6.4, 1, i % 2 ? -9.5 : -11); for (let i = 0; i < 12; i++) sweet(-20 + i * 2.6, 1, 50 + Math.sin(i * .8) * 1.5); for (let i = 0; i < 9; i++) sweet(Math.cos(i / 9 * TAU) * 4 + 8, 1, 74 + Math.sin(i / 9 * TAU) * 4);
  pad(F, -39 - 17, 36 - 11, { act: 'play', to: arenas.rain, hue: '#2fdc6a', name: 'Старт' }); pad(F, -5.5 - 17, 36 - 11, { act: 'play', to: arenas.ginger, hue: '#2fdc6a', name: 'Старт' }); pad(F, 66 - 17, 3 - 11, { act: 'play', to: arenas.memo, hue: '#2fdc6a', name: 'Старт' });
  for (const [x, z] of [[-86, -22], [8, 68], [60, 62], [96, -14], [20, -38]]) pad(F, x - 17, z - 11, { act: 'up', hue: '#3f8bff', name: 'Нагоре' });
  return K;
}

const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c + dz * p.n, dz * p.c - dx * p.n]; };
export function parkStep(s, inp, dt) {
  const W = s.W, K = W.park, t = s.t; s.warp = Math.max(0, (s.warp || 0) - dt);
  for (const c of K.candy) { if (c.t > 0) { c.t -= dt; continue; } if (!s.dead && Math.hypot(c.x - s.x, (c.y - s.y - .8) * .8, c.z - s.z) < 1.3) { c.t = 25; s.candy = (s.candy || 0) + 1; s.gem = [c.x, c.y, c.z]; s.ev.push('candy'); } }
  for (const h of K.hatches) h.open = Math.max(0, h.open - dt * 1.6);
  for (const q of K.swings) if (!(s.ride && s.ride.q == q)) { q.t += dt; q.A = Math.max(0, q.A - dt * .25); q.a = Math.sin(q.t * 1.95) * q.A; }
  // Топката
  { const b = K.ball, d = Math.hypot(b.x - s.x, b.z - s.z); if (b.wait > 0 && (b.wait -= dt) <= 0) Object.assign(b, { x: b.x0, z: b.z0, vx: 0, vz: 0 });
    if (!s.ride && !s.slide && d < b.r + .45 && s.y < 1.9) { const nx = (b.x - s.x) / (d || 1), nz = (b.z - s.z) / (d || 1), v = Math.max(8, Math.hypot(s.vx, s.vz) * 1.9); if (b.vx * nx + b.vz * nz < v) { b.vx = nx * v; b.vz = nz * v; if (!b.kick || t - b.kick > .3) s.ev.push('kick'); b.kick = t; } }
    const f = Math.exp(-dt * .9); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.z += b.vz * dt; b.rx += b.vz * dt; b.rz -= b.vx * dt;
    const goal = Math.abs(b.z - 3) < 3.2; if (b.z < b.z1 + b.r) { b.z = b.z1 + b.r; b.vz = Math.abs(b.vz) * .8; } if (b.z > b.z2 - b.r) { b.z = b.z2 - b.r; b.vz = -Math.abs(b.vz) * .8; }
    if (!b.wait && goal && (b.x > b.x2 || b.x < b.x1)) { b.goals++; b.wait = 1.6; s.goals = b.goals; s.gem = [b.x, 1.5, b.z]; s.ev.push('goal'); }
    if (!goal && !b.wait) { if (b.x < b.x1 + b.r) { b.x = b.x1 + b.r; b.vx = Math.abs(b.vx) * .8; } if (b.x > b.x2 - b.r) { b.x = b.x2 - b.r; b.vx = -Math.abs(b.vx) * .8; } }
    if (b.x < b.x1 - 1.5) { b.x = b.x1 - 1.5; b.vx = 0; } if (b.x > b.x2 + 1.5) { b.x = b.x2 + 1.5; b.vx = 0; } }
  if (s.dead || s.slide || s.ride) return;
  // Граници и стени
  s.x = Math.max(-90, Math.min(124, s.x)); s.z = Math.max(-72, Math.min(94, s.z));
  s.hi2 = 0;
  if (s.y < 1.8) for (const w of K.walls) { const dx = s.x - w.x, dz = s.z - w.z, a = w.w / 2 + .42 - Math.abs(dx), b = w.d / 2 + .42 - Math.abs(dz); if (a > 0 && b > 0) { if (a < b) s.x += Math.sign(dx) * a; else s.z += Math.sign(dz) * b; } }
  if (Math.abs(s.x - 42) < 13.4 && Math.abs(s.z - 36) < 13.4) s.hi2 = 1;
  // Ниските неща се качват сами, без скок
  if (s.g) for (const p of W.low) if (p != s.g && p.on && p.y > s.y + .01 && p.y <= s.y + .55 && p.kind != 'spring') { const [u, v] = local(p, s.x, s.z); if (p.round ? Math.hypot(u, v) < p.w / 2 : Math.abs(u) < p.w / 2 && Math.abs(v) < p.d / 2) { s.g = p; s.y = s.lastY = p.y; break; } }
  if (s.g != s.pg) { if (s.g && s.g.kind == 'key') { s.note = s.g.key; s.g.hit = t; s.ev.push('note'); } if (s.g && s.sw != null) { const m = Math.round(Math.abs(s.x - s.sw)); s.sw = null; if (m > 2) { s.res = { k: 'swing', score: m }; s.ev.push('gend'); } } s.pg = s.g; }
  // Къде сме
  const sp = K.spots.find(q => Math.hypot(q.x - s.x, q.z - s.z) < q.r); if (sp && sp != s.spot && !s.game) { s.spot = sp; s.ev.push('spot'); }
  if (!s.g && s.vy > 0) return;
  for (const c of K.sl) { const q = c.pos(0); if (Math.hypot(q[0] - s.x, q[2] - s.z) < 1.25 && Math.abs(q[1] - s.y) < .8) { s.slide = { c, s: 0, v: 7, lat: 0 }; s.g = null; s.ev.push('slide'); return; } }
  if (s.g && s.g.kind == 'floor' && !s.game) {
    if (!s.warp) for (const h of K.hatches) if (Math.hypot(h.x - s.x, h.z - s.z) < .95) { s.ride = { k: 'hatch', h, t: 0 }; h.open = 1; s.g = null; s.ev.push('hatch'); return; }
    for (const q of K.swings) if (!s.warp && Math.abs(q.x + Math.sin(q.a) * q.L - s.x) < .9 && Math.abs(q.z - s.z) < 1.1) { q.A = Math.max(.35, q.A); s.ride = { k: 'swing', q, t: 0 }; s.g = null; s.ev.push('spring'); return; }
    if (!s.warp && Math.hypot(K.station.x - s.x, K.station.z - s.z) < 1.3) { s.ride = { k: 'train', s: 0, v: 3 }; s.g = null; s.ev.push('train'); return; }
  }
}
const turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function parkRide(s, inp, dt) {
  const r = s.ride, K = s.W.park; r.t = (r.t || 0) + dt; s.vx = s.vz = s.vy = 0; s.open = 1; s.calm = 0; s.hold = 0;
  if (r.k == 'hatch') {
    s.x += (r.h.x - s.x) * Math.min(1, dt * 14); s.z += (r.h.z - s.z) * Math.min(1, dt * 14); s.y = -6 * r.t * r.t * 2; r.h.open = 1;
    if (r.t > .55) { let o; do o = K.hatches[any(K.hatches.length)]; while (o == r.h); o.open = 1.6; s.ride = null; s.x = o.x; s.z = o.z; s.y = .1; s.lastY = 0; s.vy = 15.5; s.warp = 1.8; const f = s.face; s.vx = Math.cos(f) * 3; s.vz = Math.sin(f) * 3; s.ev.push('pop'); }
  } else if (r.k == 'swing') {
    const q = r.q, w = 1.95; q.t += dt; q.A = Math.min(1.12, q.A + dt * .13); q.a = Math.sin(q.t * w) * q.A;
    s.x = q.x + Math.sin(q.a) * q.L; s.y = q.y - Math.cos(q.a) * q.L; s.z = q.z; s.lastY = s.y; s.face = 0; s.yaw = turn(s.yaw, 0, 2.5 * dt); s.pitch = q.a;
    if (inp.tap && r.t > .5) { const v = Math.cos(q.t * w) * q.A * w * q.L; s.ride = null; s.vx = Math.cos(q.a) * v * 1.35; s.vy = 8 + Math.max(0, Math.sin(q.a) * v); s.fly = 1; s.sw = q.x; s.warp = 1.2; s.ev.push('cannon'); }
  } else {
    const c = K.track, d = c.dir(r.s); r.v = Math.max(8, Math.min(27, r.v + (-d[1] * 24 + (14 - r.v) * .7) * dt)); r.s += r.v * dt; const p = c.pos(r.s);
    s.x = p[0]; s.y = p[1] + .55; s.z = p[2]; s.lastY = s.y; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 3.2 * dt); s.pitch = Math.asin(d[1]);
    if (r.s >= c.len - .5) { s.ride = null; s.x = K.station.x + 1; s.z = K.station.z + 2.2; s.y = .6; s.lastY = 0; s.warp = 1.5; s.ev.push('cp0'); }
  }
}
// Игрите, които започват от зелен кръг направо на пода
export function parkPlay(s, dt, finish) {
  const G = s.game, A = G.A, K = s.W.park; if (Math.hypot(s.x - A.x, s.z - A.z) > 17) return finish(s, 0);
  if (G.k == 'rain') {
    G.next = (G.next || 0) - dt; if (G.next <= 0 && G.t < 28.5) { G.next = Math.max(.28, .55 - G.t * .008); const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 9; G.orbs.push({ x: A.x + Math.cos(a) * r, y: 13, z: A.z + Math.sin(a) * r, v: 5 + Math.random() * 2.5, bad: Math.random() < .2, c: any(6) }); }
    G.orbs = G.orbs.filter(o => { o.y -= o.v * dt; if (Math.hypot(o.x - s.x, o.z - s.z) < 1.25 && o.y < s.y + 2 && o.y > s.y - .5) { G.score = Math.max(0, G.score + (o.bad ? -2 : 1)); s.gem = [o.x, o.y, o.z]; s.ev.push(o.bad ? 'yuck' : 'gorb'); return 0; } return o.y > .2; });
    if (G.t > 30) finish(s, 1);
  } else if (G.k == 'ginger') {
    if (!G.up || G.t > G.off) { let i; do i = any(K.holes.length); while (G.up && G.up.i == i); G.up = { i, t0: G.t, x: K.holes[i][0], z: K.holes[i][1] }; G.off = G.t + Math.max(1.1, 2.1 - G.score * .045); }
    if (Math.hypot(G.up.x - s.x, G.up.z - s.z) < 1.4 && s.y < 2) { G.score++; s.gem = [G.up.x, 1.2, G.up.z]; s.ev.push('gorb'); G.off = G.t; }
    if (G.t > 30) { G.up = null; finish(s, 1); }
  } else {
    // Първо показва реда, после чака същия ред от играча
    if (!G.seq) { G.seq = [any(4)]; G.mode = 0; G.at = G.t + .4; G.i = 0; }
    if (G.mode == 0) { const k = (G.t - G.at) / Math.max(.42, .75 - G.seq.length * .03), i = Math.floor(k); G.lit = k >= 0 && k - i < .7 && i < G.seq.length ? G.seq[i] : -1; if (k >= 0 && i != G.last && i < G.seq.length) { G.last = i; s.note = [0, 2, 4, 7][G.seq[i]]; s.ev.push('note'); } if (i >= G.seq.length) { G.mode = 1; G.i = 0; G.lit = -1; G.at = G.t; G.on = s.g; G.last = -1; } }
    else {
      const p = s.g && s.g.memo != null ? s.g : null; if (G.lit >= 0 && G.t > G.dim) G.lit = -1;
      if (s.g && s.g != G.on) { G.on = s.g; if (p) { G.at = G.t; if (p.memo == G.seq[G.i]) { G.lit = p.memo; G.dim = G.t + .35; s.note = [0, 2, 4, 7][p.memo]; s.ev.push('note'); if (++G.i == G.seq.length) { G.score++; let n; do n = any(4); while (n == G.seq[G.seq.length - 1]); G.seq.push(n); G.mode = 0; G.at = G.t + 1.1; s.gem = [s.x, s.y + 1.5, s.z]; s.ev.push('gorb'); } } else { G.lit = -1; return finish(s, 0); } } }
      if (G.t - G.at > 9) finish(s, 0);
    }
  }
}
