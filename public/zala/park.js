// Сладкият парк: целият под на залата е площадка, по която се тича свободно. Тук са правилата, рисуването е в parkdraw.js
export const SWEET = ['#ff5fd2', '#45c8ff', '#ffe14a', '#4dff9d', '#ff9d2e', '#b07bff'];
// Мястото на всяка атракция [x0, x1, z0, z1]. Нищо друго не се слага вътре
export const PLOTS = [[-68, -26, -69, -43], [-10, 31, -69, -43], [54, 112, -63, -49], [-68, 86, -37, -14], [-46, -14, -8, 14], [28, 52, -8, 16], [66, 93, -9, 17], [-84, -31, 14, 56], [-28, 121, 18, 55], [-91, -72, -26, 6],
  [-91, 125, 57, 95]];   // цялата дясна страна е празна нарочно
export const freeAt = (x, z, m = 0) => PLOTS.every(([a, b, c, d]) => x < a - m || x > b + m || z < c - m || z > d + m);
export const MEMO = ['#ff4d6d', '#2f9bff', '#ffd21f', '#2fdc6a'];
const TAU = Math.PI * 2, any = n => Math.random() * n | 0;

export function park({ low, at, pad, arenas, curve, LOW }) {
  const box = (x, y, z, w, d, o = {}) => { at(x - w / 2, y, z, 0); return low(0, 0, w, d, 0, { th: .5, free: 1, ...o }); };
  const K = { P: [], spots: [], sl: [], swings: [], hatches: [], candy: [], memo: [], floor: null };
  const spot = (n, t, x, z, r, sx = x - r, sz = z) => K.spots.push({ n, t, x, z, r, sx, sz, hue: SWEET[K.spots.length % 6] });
  const sweet = (x, y, z) => K.candy.push({ i: K.candy.length, x, y, z, t: 0 });
  const slide = (pt, tube = 0) => K.sl.push(curve(pt, tube));
  const F = K.floor = box(17, 0, 11, 216, 168, { kind: 'floor' });

  // Люлки
  spot('Люлките', 'Качи се и скочи, когато летиш напред!', -29, 3, 12, -43);
  for (const z of [-4, 3, 10]) K.swings.push({ x: -37, y: 7.2, z, L: 6, a: 0, A: 0, t: 0 });

  // Повтори светлините
  spot('Повтори светлините', 'Стъпи на „Старт“', 40, 4, 9, 30.5, -3);
  [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(([u, v], i) => K.memo.push(box(40 + u, .3, 4 + v, 4.2, 4.2, { kind: 'own', memo: i, round: 1, th: .3 })));
  arenas.memo = { k: 'memo', ground: 1, x: 40, y: 0, z: 4, tiles: [] };

  // Планината: стълби, мрежа с лазер и три неонови пързалки
  spot('Сладоледената планина', 'Изкатери се и избери пързалка!', -70, 36, 11, -83, 30);
  box(-76, 5, 36, 5.5, 5.5, { lad: 5, cw: .9, hue: '#ff9fe0' }); box(-69.75, 10, 36, 5.5, 6, { lad: 5, cw: 2.4, net: 1, zap: [[-1.1, 2.6]], hue: '#8fe8ff' }); box(-62.75, 15, 36, 7, 7, { lad: 5, cw: .9, hue: '#ffe48a' });
  sweet(-76, 6.2, 37.6); sweet(-69.7, 11.2, 37.8); for (const k of [-1.6, 0, 1.6]) sweet(-63.5 + k, 16.2, 34);
  slide([[-59.5, 15, 36], [-57, 14.6, 36], [-50, 9.6, 36], [-43, 4, 36], [-37, .9, 36], [-34, .4, 36]], 1);
  slide([[-62.75, 15, 39.3], [-62.75, 14.4, 42], [-62.2, 8, 46], [-62.75, 2.2, 50.5], [-62.75, .5, 53.5], [-62.75, .4, 54.5]]);
  slide([[-69.75, 10, 33.2], [-69.75, 9.5, 31], [-70.8, 5, 25.5], [-70, 1.1, 20], [-70, .4, 17]]);

  // Дъжд от бонбони
  spot('Дъжд от бонбони', 'Стъпи на „Старт“', 80, 4, 10, 68.5, -4);
  arenas.rain = { k: 'rain', ground: 1, x: 80, y: 0, z: 4, tiles: [] };
  // Лазерната писта
  spot('Лазерната писта', 'Мини докрай, без да те хване лазер!', 82, -56, 22, 57, -62);
  box(82, .3, -56, 46, 6, { hue: '#4a3aa8', th: .3, laser: 1, haz: [{ k: 'gate', u: -17, s: .24, ph: 0 }, { k: 'line', u: -13 }, { k: 'line', u: -6.5 }, { k: 'prop', u: 0, s: 1.5, ph: 0 }, { k: 'gate', u: 5, s: .3, ph: .4 }, { k: 'line', u: 10 }, { k: 'swing', u: 14.5, s: 1.6, ph: 1 }, { k: 'gate', u: 19, s: .3, ph: .8 }] });
  for (const v of [-2, -1, 0, 1, 2]) sweet(107.5, 1, -56 + v * 1.3); sweet(72, 1.5, -56); sweet(89, 1.5, -56);

  // Шоколадовото влакче: обикаля целия парк
  spot('Шоколадовото влакче', 'Стъпи до вагончето и се дръж!', 10, 21.5, 6, 1, 19.5);
  // Релсите са овал, отделен от всичко друго
  K.track = curve([[10, .9, 25], [24, .9, 25], [40, 4, 25], [58, 9, 26], [78, 13, 25], [97, 8, 26], [111, 5, 30], [116, 8, 38], [110, 11, 47], [94, 13, 50], [74, 8, 49], [54, 4, 50], [34, 9, 49], [14, 13, 50], [-6, 8, 49], [-19, 6, 45], [-23, 5, 37], [-18, 3.4, 29], [-6, 1.6, 25], [2, .9, 25], [10, .9, 25]], 0);
  K.station = { x: 10, z: 21.6 };

  // Люкове: влизаш в един и изскачаш от друг
  for (const [x, z] of [[-60, 4], [-5, 3], [16, 0], [104, -3], [118, -30], [44, -46], [-18, -62]]) K.hatches.push({ x, z, open: 0 });
  // Пътечки с бонбони и начало на игрите
  for (let i = 0; i < 26; i++) sweet(-62 + i * 6.4, 1, i % 2 ? -10.5 : -12); for (let i = 0; i < 11; i++) sweet(59 + Math.sin(i * .8), 1, -7 + i * 2.2); for (let i = 0; i < 9; i++) sweet(Math.cos(i / 9 * TAU) * 5 + 48, 1, 38 + Math.sin(i / 9 * TAU) * 4);
  pad(F, 69 - 17, 4 - 11, { act: 'play', to: arenas.rain, hue: '#2fdc6a', name: 'Старт' }); pad(F, 32 - 17, 4 - 11, { act: 'play', to: arenas.memo, hue: '#2fdc6a', name: 'Старт' });
  for (const [x, z] of [[-68, 9], [6, 12], [110, 8], [100, -20], [42, -58], [-18, -50]]) pad(F, x - 17, z - 11, { act: 'up', hue: '#3f8bff', name: 'Нагоре' });
  return K;
}

const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c + dz * p.n, dz * p.c - dx * p.n]; };
export function parkStep(s, inp, dt) {
  const W = s.W, K = W.park; s.warp = Math.max(0, (s.warp || 0) - dt);
  for (const c of K.candy) { if (c.t > 0) { c.t -= dt; continue; } if (!s.dead && Math.hypot(c.x - s.x, (c.y - s.y - .8) * .8, c.z - s.z) < 1.3) { c.t = 25; s.candy = (s.candy || 0) + 1; s.gem = [c.x, c.y, c.z]; s.ev.push('candy'); } }
  for (const h of K.hatches) h.open = Math.max(0, h.open - dt * 1.6);
  for (const q of K.swings) if (!(s.ride && s.ride.q == q)) { q.t += dt; q.A = Math.max(0, q.A - dt * .25); q.a = Math.sin(q.t * 1.95) * q.A; }
  if (s.dead || s.slide || s.ride) return;
  // Граници
  s.x = Math.max(-90, Math.min(124, s.x)); s.z = Math.max(-72, Math.min(94, s.z));
  // Ниските неща се качват сами, без скок
  if (s.g) for (const p of W.low) if (p != s.g && p.on && p.y > s.y + .01 && p.y <= s.y + .55 && p.kind != 'spring') { const [u, v] = local(p, s.x, s.z); if (p.round ? Math.hypot(u, v) < p.w / 2 : Math.abs(u) < p.w / 2 && Math.abs(v) < p.d / 2) { s.g = p; s.y = s.lastY = p.y; break; } }
  if (s.g != s.pg) { if (s.g && s.sw != null) { const m = Math.round(Math.abs(s.x - s.sw)); s.sw = null; if (m > 2) { s.res = { k: 'swing', score: m }; s.ev.push('gend'); } } s.pg = s.g; }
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
  } else if (r.k == 'ladder') {
    // По стълбата слизаш сам, а с „напред“ се качваш обратно
    const p = r.p, e = p.w / 2 + .5, up = inp.my > .3; s.x += (p.x - p.c * e - s.x) * Math.min(1, dt * 12); s.z += (p.z - p.n * e - s.z) * Math.min(1, dt * 12); s.y += (up ? 5.4 : inp.my < -.3 ? -11 : -8) * dt; s.lastY = s.y; s.face = p.h; s.yaw = turn(s.yaw, p.h, 4 * dt); s.climb = up ? 1 : -1;
    if (s.y >= p.y) { s.ride = null; s.climb = 0; s.g = p; s.y = p.y; } else if (s.y <= 0) { s.ride = null; s.climb = 0; s.g = K.floor; s.y = s.lastY = 0; s.x -= p.c * 1.4; s.z -= p.n * 1.4; { const q = p.h + Math.PI / 2; s.yaw = s.want = s.face = Math.cos(q) * (17 - s.x) + Math.sin(q) * (36 - s.z) > 0 ? q : q + Math.PI; }   // с лице към парка, а стълбата остава отстрани
      s.warp = 1; s.ev.push('cp0'); }
  } else if (r.k == 'swing') {
    const q = r.q, w = 1.95; q.t += dt; q.A = Math.min(1.12, q.A + dt * .13); q.a = Math.sin(q.t * w) * q.A;
    s.x = q.x + Math.sin(q.a) * q.L; s.y = q.y - Math.cos(q.a) * q.L; s.z = q.z; s.lastY = s.y; s.face = 0; s.yaw = turn(s.yaw, 0, 2.5 * dt); s.pitch = q.a;
    if (inp.tap && r.t > .5) { const v = Math.cos(q.t * w) * q.A * w * q.L; s.ride = null; s.vx = Math.cos(q.a) * v * 1.35; s.vy = 8 + Math.max(0, Math.sin(q.a) * v); s.fly = 1; s.sw = q.x; s.warp = 1.2; s.ev.push('cannon'); }
  } else {
    const c = K.track, d = c.dir(r.s); r.v = Math.max(15, Math.min(38, r.v + (-d[1] * 30 + (23 - r.v) * .8) * dt)); r.s += r.v * dt; const p = c.pos(r.s);
    s.x = p[0]; s.y = p[1] + .55; s.z = p[2]; s.lastY = s.y; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 5 * dt); s.pitch = Math.asin(d[1]);
    if (r.s >= c.len - .5) { s.ride = null; s.x = K.station.x + 1; s.z = K.station.z - 2.4; s.y = .6; s.lastY = 0; s.warp = 1.5; s.ev.push('cp0'); }
  }
}
// Игрите, които започват от зелен кръг направо на пода
export function parkPlay(s, dt, finish) {
  const G = s.game, A = G.A, K = s.W.park; if (Math.hypot(s.x - A.x, s.z - A.z) > 17) return finish(s, 0);
  if (G.k == 'rain') {
    G.next = (G.next || 0) - dt; if (G.next <= 0 && G.t < 28.5) { G.next = Math.max(.28, .55 - G.t * .008); const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 9; G.orbs.push({ x: A.x + Math.cos(a) * r, y: 13, z: A.z + Math.sin(a) * r, v: 5 + Math.random() * 2.5, bad: Math.random() < .2, c: any(6) }); }
    G.orbs = G.orbs.filter(o => { o.y -= o.v * dt; if (Math.hypot(o.x - s.x, o.z - s.z) < 1.25 && o.y < s.y + 2 && o.y > s.y - .5) { G.score = Math.max(0, G.score + (o.bad ? -2 : 1)); s.gem = [o.x, o.y, o.z]; s.ev.push(o.bad ? 'yuck' : 'gorb'); return 0; } return o.y > .2; });
    if (G.t > 30) finish(s, 1);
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
