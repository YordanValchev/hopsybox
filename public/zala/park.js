// Сладкият парк: целият под на залата е площадка, по която се тича свободно. Тук са правилата, рисуването е в parkdraw.js
export const SWEET = ['#ff5fd2', '#45c8ff', '#ffe14a', '#4dff9d', '#ff9d2e', '#b07bff'];
// Мястото на всяка атракция [x0, x1, z0, z1]. Нищо друго не се слага вътре
export const PLOTS = [[-68, -26, -69, -43], [-10, 31, -69, -43], [54, 112, -63, -49], [-68, 86, -37, -14], [28, 52, -8, 16], [-28, 121, 18, 55], [-91, -72, -26, 6],
  [-91, 125, 57, 95]];   // до дясната стена са игрите с картините. Стълбите от чекпойнтите стъпват между тях
export const freeAt = (x, z, m = 0) => PLOTS.every(([a, b, c, d]) => x < a - m || x > b + m || z < c - m || z > d + m);
export const MEMO = ['#ff4d6d', '#2f9bff', '#ffd21f', '#2fdc6a'];
const TAU = Math.PI * 2, any = n => Math.random() * n | 0;

export function park({ low, at, pad, arenas, curve, LOW }) {
  const box = (x, y, z, w, d, o = {}) => { at(x - w / 2, y, z, 0); return low(0, 0, w, d, 0, { th: .5, free: 1, ...o }); };
  const K = { P: [], spots: [], memo: [], floor: null };
  const spot = (n, t, x, z, r, sx = x - r, sz = z) => K.spots.push({ n, t, x, z, r, sx, sz, hue: SWEET[K.spots.length % 6] });
  const F = K.floor = box(17, 0, 11, 216, 168, { kind: 'floor' });

  // Повтори светлините
  spot('Повтори светлините', 'Стъпи на „Старт“', 40, 4, 9, 30.5, -3);
  [[-3, -3], [3, -3], [3, 3], [-3, 3]].forEach(([u, v], i) => K.memo.push(box(40 + u, .3, 4 + v, 4.2, 4.2, { kind: 'own', memo: i, round: 1, th: .3 })));
  arenas.memo = { k: 'memo', ground: 1, x: 40, y: 0, z: 4, tiles: [] };

  // Лазерната писта
  spot('Лазерната писта', 'Мини докрай, без да те хване лазер!', 82, -56, 22, 57, -62);
  box(82, .3, -56, 46, 6, { hue: '#4a3aa8', th: .3, laser: 1, haz: [{ k: 'gate', u: -17, s: .24, ph: 0 }, { k: 'line', u: -13 }, { k: 'line', u: -6.5 }, { k: 'prop', u: 0, s: 1.5, ph: 0 }, { k: 'gate', u: 5, s: .3, ph: .4 }, { k: 'line', u: 10 }, { k: 'swing', u: 14.5, s: 1.6, ph: 1 }, { k: 'gate', u: 19, s: .3, ph: .8 }] });

  // Шоколадовото влакче: обикаля целия парк
  spot('Шоколадовото влакче', 'Стъпи до вагончето и се дръж!', 10, 21.5, 6, 1, 19.5);
  // Релсите са овал, отделен от всичко друго
  K.track = curve([[10, .9, 25], [24, .9, 25], [40, 4, 25], [58, 9, 26], [78, 13, 25], [97, 8, 26], [111, 5, 30], [116, 8, 38], [110, 11, 47], [94, 13, 50], [74, 8, 49], [54, 4, 50], [34, 9, 49], [14, 13, 50], [-6, 8, 49], [-19, 6, 45], [-23, 5, 37], [-18, 3.4, 29], [-6, 1.6, 25], [2, .9, 25], [10, .9, 25]], 0);
  K.station = { x: 10, z: 21.6 };

  // До дясната стена: игри, всяка с картина над нея
  const wall = (k, n, t, x) => { K.spots.push({ n, t, x, z: 82, r: 10, sx: x, sz: 82, hue: SWEET[K.spots.length % 6], pic: k }); arenas[k] = { k, ground: 1, x, y: 0, z: 82, tiles: [] }; pad(F, x - 17, 70.5 - 11, { act: 'play', to: arenas[k], hue: '#2fdc6a', name: 'Старт' }); };
  wall('lava', 'Бягай от лавата', 'Стъпи на „Старт“', -72); wall('hide', 'Криеница', 'Стъпи на „Старт“', -35);
  K.lava = [[-5.5, -4], [0, -5], [5.5, -4], [-5.5, 4], [0, 5], [5.5, 4], [0, 0]].map(([u, v], i) => box(-72 + u, 1.2, 82 + v, 3, 3, { kind: 'own', lava: i, th: 1.2 }));
  K.hide = [...Array(6).keys()].map(i => { const a = i / 6 * TAU + TAU / 12; return { a, x: -35 + Math.cos(a) * 5.6, z: 82 + Math.sin(a) * 5.6, up: 1, on: 1 }; });
  // Начало на игрите
  pad(F, 32 - 17, 4 - 11, { act: 'play', to: arenas.memo, hue: '#2fdc6a', name: 'Старт' });
  for (const [x, z] of [[-68, 9], [6, 12], [110, 8], [100, -20], [42, -58], [-18, -50]]) pad(F, x - 17, z - 11, { act: 'up', hue: '#3f8bff', name: 'Нагоре' });
  return K;
}

const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c + dz * p.n, dz * p.c - dx * p.n]; };
export function parkStep(s, inp, dt) {
  const W = s.W, K = W.park; s.warp = Math.max(0, (s.warp || 0) - dt);
  if (s.dead || s.slide || s.ride) return;
  // Граници
  s.x = Math.max(-90, Math.min(124, s.x)); s.z = Math.max(-72, Math.min(94, s.z));
  // Ниските неща се качват сами, без скок
  if (s.g) for (const p of W.low) if (p != s.g && p.on && p.y > s.y + .01 && p.y <= s.y + .55 && p.kind != 'spring') { const [u, v] = local(p, s.x, s.z); if (p.round ? Math.hypot(u, v) < p.w / 2 : Math.abs(u) < p.w / 2 && Math.abs(v) < p.d / 2) { s.g = p; s.y = s.lastY = p.y; break; } }
  // Стените в криеницата са плътни
  for (const q of K.hide) if (q.on && s.y < 2.4) { const c = Math.cos(q.a), n = Math.sin(q.a), dx = s.x - q.x, dz = s.z - q.z, u = dx * c + dz * n, v = dz * c - dx * n; if (Math.abs(u) < .75 && Math.abs(v) < 2.1) { const m = (u < 0 ? -.75 : .75) - u; s.x += c * m; s.z += n * m; } }
  for (const p of K.lava) if (p.on && s.y < 1.1 && s.g != p) { const dx = s.x - p.x, dz = s.z - p.z, r = p.w / 2 + .3; if (Math.abs(dx) < r && Math.abs(dz) < r) { if (Math.abs(dx) > Math.abs(dz)) s.x = p.x + Math.sign(dx) * r; else s.z = p.z + Math.sign(dz || 1) * r; } }
  // Подаръкът: пуска само този, който е минал трасето поред. s.run е докъде си стигнал, без да стъпваш на пода, а s.tk е най-доброто.
  // Паднеш ли, можеш да продължиш от предишната голяма площадка
  if (s.g) { const p = s.g; if (p.kind == 'floor') s.run = -1; else if (p.tk != null) { if (!p.tk) s.run = 0; else if (p.tk == s.run + 1 || p.tk < s.tk) s.run = p.tk; s.tk = Math.max(s.tk, s.run); } }
  s.gift = s.prize || s.run >= 5 ? 1 : 0;
  if (!s.gift) { const p = W.lend, [u, v] = local(p, s.x, s.z), a = p.w / 2 + .5, b = p.d / 2 + .5; if (Math.abs(u) < a && Math.abs(v) < b && s.y < p.y + 7) {
    const U = a - Math.abs(u) < b - Math.abs(v), m = U ? (u < 0 ? -a : a) - u : 0, n = U ? 0 : (v < 0 ? -b : b) - v; s.x += p.c * m - p.n * n; s.z += p.n * m + p.c * n; if (s.g == p) s.g = null; if (!(s.lock > s.t)) { s.lock = s.t + 3; s.ev.push('lock'); } } }
  // Къде сме
  const sp = K.spots.find(q => Math.hypot(q.x - s.x, q.z - s.z) < q.r); if (sp && sp != s.spot && !s.game) { s.spot = sp; s.ev.push('spot'); }
  if (!s.g && s.vy > 0) return;
  if (s.g && s.g.kind == 'floor' && !s.game) {
    if (!s.warp && Math.hypot(K.station.x - s.x, K.station.z - s.z) < 1.3) { s.ride = { k: 'train', s: 0, v: 3 }; s.g = null; s.ev.push('train'); return; }
  }
}
const turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function parkRide(s, inp, dt) {
  const r = s.ride, K = s.W.park; r.t = (r.t || 0) + dt; s.vx = s.vz = s.vy = 0; s.open = 1; s.calm = 0; s.hold = 0;
  if (r.k == 'ladder') {
    // По стълбата само се слиза
    const p = r.p, e = p.w / 2 + .5, fast = inp.my < -.3; s.x += (p.x - p.c * e - s.x) * Math.min(1, dt * 12); s.z += (p.z - p.n * e - s.z) * Math.min(1, dt * 12); s.y += (fast ? -11 : -8) * dt; s.lastY = s.y; s.face = p.h; s.yaw = turn(s.yaw, p.h, 4 * dt); s.climb = -1;
    if (s.y <= 0) { s.ride = null; s.climb = 0; s.g = K.floor; s.y = s.lastY = 0; s.x -= p.c * 1.4; s.z -= p.n * 1.4; { const q = p.h + Math.PI / 2; s.yaw = s.want = s.face = Math.cos(q) * (17 - s.x) + Math.sin(q) * (36 - s.z) > 0 ? q : q + Math.PI; }   // с лице към парка, а стълбата остава отстрани
      s.warp = 1; s.ev.push('cp0'); }
  } else {
    const c = K.track, d = c.dir(r.s); r.v = Math.max(15, Math.min(38, r.v + (-d[1] * 30 + (23 - r.v) * .8) * dt)); r.s += r.v * dt; const p = c.pos(r.s);
    s.x = p[0]; s.y = p[1] + .55; s.z = p[2]; s.lastY = s.y; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 5 * dt); s.pitch = Math.asin(d[1]);
    if (r.s >= c.len - .5) { s.ride = null; s.x = K.station.x + 1; s.z = K.station.z - 2.4; s.y = .6; s.lastY = 0; s.warp = 1.5; s.ev.push('cp0'); }
  }
}
// Загуби: връща се пред зеления кръг, с лице към играта
function back(s, A, finish) { finish(s, 0); const q = s.W.dives.find(d => d.to == A), z = q.z - 3.2, a = Math.atan2(A.z - z, A.x - q.x); Object.assign(s, { x: q.x, z, y: 0, lastY: 0, vx: 0, vy: 0, vz: 0, g: s.W.park.floor, down: 0, hit: 0, sink: 0, dive: 0, yaw: a, want: a, face: a }); s.ev.push('cp0'); }
// Игрите, които започват от зелен кръг направо на пода
export function parkPlay(s, dt, finish) {
  const G = s.game, A = G.A, K = s.W.park; if (Math.hypot(s.x - A.x, s.z - A.z) > 17) { K.hide.forEach(q => q.on = 1); K.lava.forEach(p => { p.on = 1; p.br = 0; }); return finish(s, 0); }
  if (G.k == 'lava') {
    // Кръг: светват сигурните блокове. Грешен блок се чупи под краката, а накрая лавата залива всичко друго
    const on = K.lava.findIndex(p => p.on && s.g == p), burn = () => { G.ph = 3; G.at = G.t; s.down = 1.9; s.ev.push('burn'); };
    if (!G.ph) { K.lava.forEach(p => { p.on = 1; p.br = 0; }); const n = G.score < 3 ? 3 : G.score < 7 ? 2 : 1; let a; do a = K.lava.map((_, i) => i).sort(() => Math.random() - .5).slice(0, n); while (G.ok && n == 1 && a[0] == G.ok[0]); G.ok = a; G.was = on; G.ph = 1; G.at = G.t; G.end = G.t + Math.max(2.3, 5 - G.score * .22); s.note = 4; s.ev.push('note'); }
    else if (G.ph < 3) {
      if (on != G.was && s.g) G.was = -1;   // блокът, на който те е заварил новият кръг, не се чупи веднага
      if (on >= 0 && !G.ok.includes(on) && on != G.was) { const p = K.lava[on]; p.on = 0; p.br = s.t || .01; s.g = null; s.vy = -1; s.x += (p.x - s.x) * .4; s.z += (p.z - s.z) * .4; s.vx = s.vz = 0; s.gem = [p.x, p.y, p.z]; s.ev.push('crack'); return burn(); }
      if (G.ph == 1 && G.t > G.end) { G.ph = 2; G.end = G.t + 1.5; s.ev.push('alarm'); }
      else if (G.ph == 2) {
        const safe = G.ok.some(i => { const p = K.lava[i]; return s.y > .7 && Math.abs(s.x - p.x) < p.w / 2 + .35 && Math.abs(s.z - p.z) < p.d / 2 + .35; }); if (!safe) return burn();
        if (G.t > G.end) { G.score++; G.ph = 0; s.gem = [s.x, s.y + 1.5, s.z]; s.ev.push('gorb'); }
      }
    } else { s.sink = Math.max(0, G.t - G.at - .3) * 1.5; if (G.t - G.at > 1.8) { K.lava.forEach(p => { p.on = 1; p.br = 0; }); back(s, A, finish); } }
  } else if (G.k == 'hide') {
    // Кръг: част от стените потъват, роботът брои и после поглежда навсякъде
    if (!G.ph) { const n = G.score < 3 ? 3 : G.score < 7 ? 2 : 1, a = K.hide.map((_, i) => i).sort(() => Math.random() - .5); let up = a.slice(0, n); if (n == 1 && K.hide[up[0]].on && G.score) up = [a[1]]; K.hide.forEach((q, i) => q.on = up.includes(i) ? 1 : 0); G.ph = 1; G.at = G.t; G.end = G.t + Math.max(2.6, 5 - G.score * .2); s.note = 2; s.ev.push('note'); }
    else if (G.ph == 1 && G.t > G.end) { G.ph = 2; G.end = G.t + 1.4; s.ev.push('alarm'); }
    else if (G.ph == 2) {
      const d = Math.hypot(s.x - A.x, s.z - A.z), a = Math.atan2(s.z - A.z, s.x - A.x), hid = d > 6 && d < 12.5 && s.y < 1 && K.hide.some(q => q.on && Math.abs(Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a))) < .34);
      if (!hid) { G.ph = 3; G.end = G.t + 2.1; G.shot = 0; s.down = 2.3; return; }   // видя те: обръща се, стреля и падаш
      if (G.t > G.end) { G.score++; G.ph = 0; s.gem = [s.x, s.y + 1.5, s.z]; s.ev.push('gorb'); }
    } else if (G.ph == 3) {
      if (!G.shot && G.end - G.t < 1.6) { G.shot = G.t; s.hit = 1; s.gem = [s.x, s.y + 1, s.z]; s.ev.push('zap'); }
      if (G.t > G.end) {   // връща се пред зеления кръг, с лице към играта
        K.hide.forEach(q => q.on = 1); back(s, A, finish); return;
      }
    }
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
