// Неонова зала: правилата на играта (без рисуване). Трасето, препятствията и физиката
export const PH = 1.6, G = 32, JUMP = 12.4, SPEED = 7.6, SPRING = 19.5, FALL = 9;
export const HALL = { cx: 17, cz: 11, x: 108, z: 84, y: 84 };   // среда, половин дължина, половин ширина, височина
export const ZONES = [
  ['Лавата', 'Скачай от блок на блок!'], ['Големият часовник', 'Не докосвай светещите стрелки!'], ['Стълби и решетки', 'Залепи се и дръж напред'],
  ['Бягащият под', 'Тичай, без да спираш!'], ['Врати и стъкла', 'Гледай откъде минават другите'], ['Пързалките', 'Стъпи в началото и дръж се!'], ['Греди и топки', 'Върви бавно, по средата'],
];
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function build(seed = 1) {
  const P = [], gems = [], spins = [], slides = [], cps = [], rnd = rng(seed), PI = Math.PI;
  let x = 0, y = 0, z = 0, h = 0, zone = 0;
  const at = (a, b, c, d) => { x = a; y = b; z = c; h = d; };
  // gap: разстояние напред, dy: нагоре, w: по пътя, d: напреки, side: надясно
  const add = (gap, dy, w, d, side = 0, o = {}) => {
    y += dy; const c = Math.cos(h), n = Math.sin(h), f = gap + w / 2;
    const p = { i: P.length, x: x + c * f - n * side, y, z: z + n * f + c * side, c, n, h, w, d, th: .7, kind: 'plain', zone, haz: [], on: 1, dx: 0, dy: 0, dz: 0, ...o };
    p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; P.push(p); if (!o.off) { x += c * (gap + w); z += n * (gap + w); } return p;
  };
  const cp = (gap = 1.4, dy = 0, dir, s = 7) => { const p = add(gap, dy, s, s, 0, { kind: 'cp', cp: cps.length, th: 1 }); cps.push(p.i); if (dir != null) { p.dir = dir; h = dir; x = p.x + Math.cos(h) * s / 2; z = p.z + Math.sin(h) * s / 2; } return p; };
  const gem = (p, u = 0, v = 0, up = 1.2) => gems.push({ i: gems.length, x: p.x + p.c * u - p.n * v, y: p.y + up, z: p.z + p.n * u + p.c * v, p: p.mv ? p : null });
  // Тайна пътека: плочките се виждат чак когато приближиш
  const secret = (p, side, n = 3, dy = .5) => { let q; for (let i = 1; i <= n; i++) { const v = side * (p.d / 2 + 1.1 + (i - 1) * 3.5 + 1.2); q = { ...p, i: P.length, x: p.x - p.n * v, z: p.z + p.c * v, y: p.y + dy * i, w: i == n ? 3.4 : 2.4, d: 2.4, th: .4, kind: 'ghost', haz: [], cp: undefined, main: 0 }; q.x0 = q.x; q.y0 = q.y; q.z0 = q.z; P.push(q); } gem(q, -.8); gem(q, .8); };
  const corner = (dir, dy = .6) => { add(1.5, dy, 3.4, 3.4); add(1.5, dy, 3.4, 3.4); return cp(1.5, dy, dir); };

  // 1. Лавата
  at(-78, 7, -50, 0); const c0 = cp(0, 0, 0, 8);
  for (let i = 0; i < 4; i++) { const p = add(1.8, .3, 3.3, 3.3, (i % 2 ? 1 : -1) * 1.2); if (i == 2) gem(p); }
  for (let i = 0; i < 2; i++) add(1.6, .2, 11, 3.6, 0, { haz: [{ k: 'line', u: -3.4 }, { k: 'line', u: 3.4 }] });
  for (let i = 0; i < 3; i++) add(1.7, .4, 3.4, 3.4, 0, { mv: { a: 'v', amp: 2.2, s: 1.1, ph: i * 2 } });
  secret(cp(), -1);
  for (let i = 0; i < 6; i++) { const p = add(2, .45, 2.5, 2.5, Math.sin(i * 1.4) * 1.8, { round: 1 }); if (i == 3) gem(p); }
  add(1.4, .2, 3, 3, 0, { kind: 'spring', round: 1 }); add(1.8, 5, 4.4, 4.4);
  add(4.4, -1, 3.8, 3.8, 0, { mv: { a: 'u', amp: 2.6, s: 1, ph: 0 } });
  for (let i = 0; i < 2; i++) add(i ? 1.8 : 4.4, 0, 11, 3.4, 0, { haz: [{ k: 'line', u: -3.4 }, { k: 'line', u: 3.4 }] });
  add(1.8, 0, 3.4, 3.4, -1); add(1.8, 0, 3.4, 3.4, 1);
  cp(1.6, .3, PI / 2); corner(PI);

  // 2. Големият часовник: дългите стрелки се въртят, прескачай ги
  zone = 1; P[cps[cps.length - 1]].zone = 1;
  const spin = (q, hands, up = .45) => { const s = { x: q.x, y: q.y + up, z: q.z, hands, zone }; spins.push(s); return s; };
  for (let i = 0; i < 3; i++) { const p = add(1.6, .3, 11, 11, 0, { round: 1, hub: 1 }); spin(p, i < 1 ? [{ len: 4.9, s: 1.3, ph: 0 }] : i < 2 ? [{ len: 4.9, s: -.95, ph: 1, two: 1 }] : [{ len: 4.9, s: 1.15, ph: 0, two: 1 }]); gem(p, 0, 4.2); }
  secret(cp(), 1);
  { const L = []; for (let i = 0; i < 8; i++) L.push(add(1.6, .1, 2.9, 2.9, (i % 2 ? 1 : -1) * .7)); const m = L[4], q = { x: m.x - m.c * 2.2 - m.n * 4.6, y: L[4].y, z: m.z - m.n * 2.2 + m.c * 4.6 }; const s = spin(q, [{ len: 19, s: .62, ph: 0, two: 1 }, { len: 12, s: -.95, ph: 1.4 }]); s.big = 1; gem(L[5]); }
  add(1.6, .2, 24, 3.6, 0, { haz: [{ k: 'prop', u: -7, s: 1.5, ph: 0 }, { k: 'prop', u: 0, s: -1.8, ph: 1 }, { k: 'prop', u: 7, s: 2.1, ph: 2 }] });
  add(1.8, .2, 3.4, 3.4, 1); add(1.8, .2, 3.4, 3.4, -1); add(1.8, .2, 3.4, 3.4, 1);
  cp(1.6, .3, PI / 2); corner(0);

  // 3. Стълби и решетки
  zone = 2; P[cps[cps.length - 1]].zone = 2;
  const climb = (up, cw, o = {}) => add(.75, up, 5.5, Math.max(5, cw * 2 + 1), 0, { lad: up, cw, ...o });
  climb(5, .75); add(1.6, .3, 3.4, 3.4, 1); climb(7, 3.4, { net: 1, zap: [[-1.4, 2.4], [1.5, 4.6]] }); 
  add(1.6, .3, 3.2, 3.2, -1.2, { mv: { a: 'v', amp: 1.6, s: 1, ph: 0 } }); secret(cp(1.8), -1);
  climb(5.5, .75); { const p = climb(4.5, .75); gem(p, 1, 1.8); }
  add(1.7, .2, 3.4, 3.4, 1); add(1.7, .2, 3.4, 3.4, -1);
  climb(8, 4.4, { net: 1, zap: [[-2.6, 2], [0, 3.8], [2.6, 5.6], [-2.6, 6]] }); cp(1.6);
  for (let i = 0; i < 5; i++) { const p = add(1.8, .3, 3.2, 3.2, (i % 2 ? 1 : -1) * 1.3); if (i == 2) gem(p); }
  climb(5, .75); for (let i = 0; i < 4; i++) add(1.9, -.2, 3.4, 3.4, i % 2 ? -1 : 1);
  add(1.8, 0, 11, 3.6, 0, { haz: [{ k: 'line', u: -3.4 }, { k: 'line', u: 3.4 }] }); add(1.8, 0, 3.4, 3.4);
  cp(1.6, .2, PI / 2); corner(PI, 0);

  // 4. Бягащият под: плочките изчезват под краката ти
  zone = 3; P[cps[cps.length - 1]].zone = 3;
  const van = (gap, w, side, dy = 0) => add(gap, dy, w, w, side, { kind: 'vanish', th: .45 });
  for (let i = 0; i < 9; i++) van(1.1, 3, 0);
  { const p = cp(1.4); secret(p, 1, 4, .3); }
  for (let i = 0; i < 10; i++) { const p = van(1.3, 2.9, Math.sin(i * .9) * 2.4, .1); if (i == 5) gem(p); }
  secret(cp(1.4), -1);
  for (let i = 0; i < 12; i++) { const p = van(i % 4 == 3 ? 2.2 : 1.4, 2.7, (i % 2 ? 1 : -1) * 1.3, .1); if (i == 7) gem(p); }
  cp(1.5, .2, PI / 2); corner(0, 0);

  // 5. Врати и стъкла: другите играчи знаят пътя
  zone = 4; P[cps[cps.length - 1]].zone = 4;
  const D3 = add(.6, 0, 40, 12.5, 0, { kind: 'doors', walls: [-12, 0, 12].map(u => ({ u, ok: rnd() * 3 | 0, open: 0, hit: 9, bad: -1 })) });
  gem(D3, 6, 5.2); gem(D3, -6, -5.2); secret(cp(1.2), 1);
  const glass = []; for (let i = 0; i < 10; i++) { const ok = rnd() < .5 ? -1 : 1, r = []; for (const s of [-1, 1]) { const p = add(1.3, 0, 2.7, 2.7, s * 1.75, { kind: 'glass', th: .16, ok: s == ok ? 1 : 0, off: s < 0 ? 1 : 0, main: s == ok ? 1 : 0, row: i }); r.push(p); } glass.push(r.find(p => p.ok)); }
  gem(glass[5]); const gEnd = cp(1.4, 0);
  for (let i = 0; i < 4; i++) add(1.7, 0, 3.4, 3.4, i % 2 ? 1 : -1);
  const s0 = cp(1.6, .3, PI / 2);

  // 6. Пързалките: стъпваш в началото и летиш до следващия чекпойнт
  zone = 5; s0.zone = 5; s0.sl = 0;
  const X = s0.x, Y = s0.y, Z = s0.z;
  slides.push(curve([[X, Y, Z + 2.6], [X, Y - .3, Z + 6], [X - 3, Y - 2, Z + 14], [X - 16, Y - 5, Z + 19], [X - 28, Y - 7.5, Z + 11], [X - 42, Y - 10, Z + 13], [X - 50, Y - 12.5, Z + 25], [X - 40, Y - 15, Z + 32], [X - 29, Y - 17, Z + 25], [X - 38, Y - 19, Z + 15], [X - 54, Y - 20.6, Z + 17], [X - 64, Y - 21.4, Z + 20], [X - 70, Y - 21.6, Z + 20]], 0));
  at(X - 68, Y - 22.6, Z + 20, PI); const s1 = cp(0, 0, PI, 9); s1.sl = 1;
  { const a = s1.x - 3.4, b = s1.y, c = s1.z, pt = [[a, b, c], [a - 4, b - .4, c]]; for (let i = 0; i <= 13; i++) { const q = -PI / 2 + i * PI / 4, R = 8.5; pt.push([a - 12 - Math.sin(q + PI / 2) * R, b - 1.4 - i * .92, c - 8 + Math.cos(q + PI / 2) * R]); } const l = pt[pt.length - 1]; pt.length -= 0; pt.push([l[0] - 9, l[1] - 1.4, l[2] + 7], [a - 32, l[1] - 2.8, c + 8], [a - 40, l[1] - 3.4, c + 9], [a - 46, l[1] - 3.6, c + 9]); slides.push(curve(pt, 1)); const e = pt[pt.length - 1]; at(e[0] + 2.5, e[1] - 1, e[2], PI); }
  for (const [s, t] of [[0, .3], [0, .62], [1, .3], [1, .75]]) { const q = slides[s].pos(t * slides[s].len); gems.push({ i: gems.length, x: q[0], y: q[1] + 1, z: q[2] }); }
  cp(0, 0, PI / 2, 9); add(1.5, 0, 3.4, 3.4); add(1.5, 0, 3.4, 3.4);
  // 7. Греди и топки
  zone = 6; cp(1.5, 0, 0);
  const beam = (w, side = 0, o = {}) => add(.4, 0, w, .75, side, { kind: 'beam', th: .5, hi: 1, ...o });
  beam(12); add(.4, 0, 3.6, 3.6); { const p = beam(13, 0, { haz: [{ k: 'swing', u: -2.5, s: 1.5, ph: 0, d: 5 }, { k: 'swing', u: 3.5, s: 1.7, ph: 2, d: 5 }] }); gem(p, .5, 0, 1.2); }
  secret(cp(.4), 1);
  const ball = (gap, w, side, dy = 0, o = {}) => add(gap, dy, w, w, side, { kind: 'ball', round: 1, hi: 1, ...o });
  for (let i = 0; i < 6; i++) { const p = ball(1.7, 3 - i * .08, Math.sin(i * 1.3) * 1.4, .15); if (i == 3) gem(p); }
  cp(1.6);
  for (let i = 0; i < 3; i++) ball(1.9, 2.6, 0, .1, { mv: { a: i % 2 ? 'y' : 'v', amp: i % 2 ? .8 : 1.6, s: 1.1, ph: i } });
  beam(9, 0); { add(.4, 0, 3.4, 3.4); beam(8, 0); }
  for (let i = 0; i < 5; i++) { const p = ball(1.9, 2.5, (i % 2 ? 1 : -1) * 1.2, .1); if (i == 2) gem(p); }
  cp(1.6);
  { const k = add(1.4, .3, 16, 4, 0, { kind: 'bridge' }); }
  const top = add(.0, 0, 15, 15, 0, { kind: 'top', round: 1, th: 1.4 });

  for (const p of P) if (p.main == null) p.main = 1;
  const W = { P, gems, spins, slides, cps, glass, doors: D3, top, seed };
  W.route = P.filter(p => p.main); W.route.forEach((p, i) => p.ri = i);
  // Пътят на другите играчи: през верните врати, после по верните стъкла
  const wp = [], L = (p, u, v = 0) => [p.x + p.c * u - p.n * v, p.y, p.z + p.n * u + p.c * v];
  wp.push([...L(D3, -19.5, 0), 0]); for (const w of D3.walls) { const v = (w.ok - 1) * 3.6; wp.push([...L(D3, w.u - 2.2, v), 0], [...L(D3, w.u + 1.6, v), 0]); }
  wp.push([...L(D3, 18.6), 0]); const mid = P[glass[0].i - 1].kind == 'cp' ? P[glass[0].i - 1] : P[cps[P.findIndex(p => p.kind == 'glass') && cps.findIndex(i => i > D3.i)]];
  wp.push([...L(mid, -2.4), 1], [...L(mid, 2.9), 0]); for (const p of glass) wp.push([...L(p, 0), 1]); wp.push([...L(gEnd, -1.6), 1], [...L(gEnd, 2.6), 0]);
  let t = 0; W.walk = wp.map((q, i) => { if (i) { const a = wp[i - 1], d = Math.hypot(q[0] - a[0], q[2] - a[2]); t += q[3] ? .62 : d / 6; } const o = { t, q }; t += q[3] ? .28 : 0; return o; }); W.walkT = t + 1;
  return W;
}
// Къде е друг играч в момент t
export function npc(W, t) {
  const L = W.walk; t = (t % W.walkT + W.walkT) % W.walkT; let i = 1; while (i < L.length - 1 && t > L[i].t) i++;
  const a = L[i - 1], b = L[i], t0 = a.t + (a.q[3] ? .28 : 0), k = Math.max(0, Math.min(1, (t - t0) / (b.t - t0))), j = b.q[3];
  return { x: a.q[0] + (b.q[0] - a.q[0]) * k, y: a.q[1] + (j ? Math.sin(k * Math.PI) * 1.3 : 0), z: a.q[2] + (b.q[2] - a.q[2]) * k, face: Math.atan2(b.q[2] - a.q[2], b.q[0] - a.q[0]), run: k > 0 && k < 1 && !j ? 1 : 0, air: j && k > 0 && k < 1 ? 1 : 0, done: t > L[L.length - 1].t };
}
// Гладка крива през точки, с еднаква стъпка по дължината
function curve(pt, tube) {
  const S = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pt.length - 1; i++) { const g = j => pt[Math.max(0, Math.min(pt.length - 1, j))]; for (let k = 0; k < 24; k++) S.push([0, 1, 2].map(n => cr(g(i - 1)[n], g(i)[n], g(i + 1)[n], g(i + 2)[n], k / 24))); }
  S.push(pt[pt.length - 1]); const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2]));
  const len = L[L.length - 1], pos = s => { s = Math.max(0, Math.min(len, s)); let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; L[m] <= s ? a = m : b = m; } const k = (s - L[a]) / (L[b] - L[a] || 1); return [0, 1, 2].map(n => S[a][n] + (S[b][n] - S[a][n]) * k); };
  const dir = s => { const a = pos(s - .4), b = pos(s + .4), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [0, 1, 2].map(n => (b[n] - a[n]) / l); };
  return { len, pos, dir, tube };
}
export const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.c + dz * p.n, dz * p.c - dx * p.n]; };
export const inside = (p, u, v, m = .28) => p.round ? Math.hypot(u, v) < p.w / 2 + m * .7 : Math.abs(u) < p.w / 2 + m && Math.abs(v) < p.d / 2 + m;
export const ballAt = (h, t) => Math.sin(t * h.s + h.ph) * 3.2;
export const propAt = (h, t) => t * h.s + h.ph;
const dA = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), turn = (a, b, m) => a + Math.max(-m, Math.min(m, dA(a, b)));
const place = (p, t) => { const m = p.mv, q = Math.sin(t * m.s + m.ph) * m.amp, x = p.x, y = p.y, z = p.z; p.x = p.x0 + (m.a == 'u' ? p.c * q : m.a == 'v' ? -p.n * q : 0); p.z = p.z0 + (m.a == 'u' ? p.n * q : m.a == 'v' ? p.c * q : 0); p.y = p.y0 + (m.a == 'y' ? q : 0); p.dx = p.x - x; p.dy = p.y - y; p.dz = p.z - z; };

export function start(W, cp = 0) {
  const s = { W, t: 0, time: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: null, coyote: 0, buf: 0, cp, yaw: 0, face: 0, ev: [], dead: 0, won: 0, falls: 0, lastY: 0, hold: 1, calm: 0, climb: 0, slide: null, safe: null, got: new Set(), zone: 0, hi: 0 };
  for (const p of W.P) if (p.mv) place(p, 0); spawn(s); return s;
}
// Връща героя там, откъдето е паднал: на последната платформа, преди капана. В началото и при „Продължи“ е на чекпойнта
export function spawn(s) {
  const c = s.W.P[s.W.cps[s.cp]], o = s.safe || { p: c, u: 0, v: 0 }, p = o.p, h = p.dir == null ? p.h : p.dir, cl = (x, m) => Math.max(-m, Math.min(m, x));
  let u = 0, v = 0;
  if (!s.safe) { const a = h - p.h; u = -Math.cos(a) * .8; v = -Math.sin(a) * .8; }
  else if (p.haz.length || p.hub) { const b = p.haz.filter(q => q.u + 1.2 < o.u).pop(); u = b ? b.u + 1.5 : -p.w / 2 + 1; }
  else if (p.kind != 'ball') { u = cl(o.u, Math.max(0, p.w / 2 - .9)); v = p.kind == 'beam' ? 0 : cl(o.v, Math.max(0, p.d / 2 - .9)); if (p.walls) for (const w of p.walls) if (Math.abs(u - w.u) < 1.4) u = w.u + (o.u < w.u ? -1.4 : 1.4); }
  Object.assign(s, { x: p.x + p.c * u - p.n * v, y: p.y, z: p.z + p.n * u + p.c * v, vx: 0, vy: 0, vz: 0, g: p, lastY: p.y, dead: 0, buf: 0, climb: 0, hold: 1, calm: 0, slide: null, zone: p.zone, hi: 0, safe: { p, u, v } });
  s.yaw = s.face = s.want = h; for (const q of s.W.P) if (q.kind == 'vanish') { q.on = 1; q.tt = 0; }
}
const die = (s, fell) => { if (s.dead || s.won) return; s.dead = .6; s.falls++; s.g = null; s.climb = 0; if (!fell) s.vy = 8; s.vx = s.vz = 0; s.ev.push(fell ? 'fall' : 'die'); };

// inp: mx (надясно), my (напред), jump (задържан), tap (натиснат току-що), cam (завъртане на камерата)
export function step(s, inp, dt) {
  const { P, W } = { P: s.W.P, W: s.W }; s.t += dt;
  if (s.hold && !s.dead && (Math.abs(inp.mx) + Math.abs(inp.my) > .15 || inp.jump || inp.tap)) { s.hold = 0; s.calm = 1; if (s.g && s.g.kind == 'vanish') s.g.tt = .001; }
  s.calm = Math.max(0, s.calm - dt); const calm = s.hold || s.calm > 0;
  for (const p of P) {
    if (p.mv) place(p, s.t);
    if (p.tt) { p.tt += dt; if (p.on && p.tt > (p.kind == 'glass' ? .05 : .5)) { p.on = 0; s.ev.push(p.kind == 'glass' ? 'break' : 'drop'); if (s.g == p) s.g = null; } if (!p.on && p.kind == 'vanish' && p.tt > 2.8) { p.on = 1; p.tt = 0; } }
  }
  for (const w of W.doors.walls) { w.hit += dt; }
  for (let k = 0; k < 2; k++) { const n = npc(W, s.t + k * W.walkT / 2), [u, v] = local(W.doors, n.x, n.z); for (const w of W.doors.walls) { const near = Math.abs(u - w.u) < 1.3 && Math.abs(n.y - W.doors.y) < 2; if (near) w.open = 1; } }
  for (const w of W.doors.walls) w.open = Math.max(0, w.open - dt * 1.1);
  if (s.dead) { s.dead -= dt; s.vy -= G * dt; s.y += s.vy * dt; if (s.dead <= 0) { spawn(s); s.ev.push('spawn'); } return; }
  if (s.won) s.won += dt; else s.time += dt;

  // Кристалите
  if (!s.won) for (const g of W.gems) if (!s.got.has(g.i)) { const o = g.p ? [g.p.x - g.p.x0, g.p.y - g.p.y0, g.p.z - g.p.z0] : [0, 0, 0]; if (Math.hypot(g.x + o[0] - s.x, (g.y + o[1] - s.y - .8) * .8, g.z + o[2] - s.z) < 1.25) { s.got.add(g.i); s.ev.push('gem'); s.gem = [g.x, g.y, g.z]; } }

  // Пързалка: води сама, с пръст се накланяш наляво и надясно
  if (s.slide) {
    const o = s.slide, c = o.c; o.v = Math.min(19, o.v + 16 * dt); o.s += o.v * dt; o.lat += (inp.mx * 1.15 - o.lat) * Math.min(1, dt * 5);
    const q = c.pos(o.s), d = c.dir(o.s), l = Math.hypot(d[0], d[2]) || 1, rx = -d[2] / l, rz = d[0] / l;
    s.x = q[0] + rx * o.lat; s.z = q[2] + rz * o.lat; s.y = q[1] + .12 + o.lat * o.lat * .3; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 3.4 * dt); s.lastY = s.y; s.g = null; s.pitch = Math.asin(d[1]);
    if (o.s >= c.len) { s.slide = null; s.vx = d[0] * 9; s.vz = d[2] * 9; s.vy = 2.5; s.ev.push('jump'); }
    return;
  }
  if (s.g) { s.x += s.g.dx; s.y = s.g.y; s.z += s.g.dz; }
  const next = s.g && (s.g.dir == null ? s.g.h : s.g.dir); if (s.g) { s.want = next; s.hi = s.g.hi ? 1 : 0; s.zone = s.g.zone; }
  s.yaw = turn(s.yaw, s.want, 2.2 * dt);
  const a = s.yaw + (inp.cam || 0), fx = Math.cos(a), fz = Math.sin(a); let wx = 0, wz = 0;
  if (!s.won) { wx = (fx * inp.my - fz * inp.mx) * SPEED; wz = (fz * inp.my + fx * inp.mx) * SPEED; }
  const acc = (s.g ? 70 : 42) * dt, ex = wx - s.vx, ez = wz - s.vz, el = Math.hypot(ex, ez);
  if (el > acc) { s.vx += ex / el * acc; s.vz += ez / el * acc; } else { s.vx = wx; s.vz = wz; }
  if (Math.hypot(wx, wz) > .5) s.face = turn(s.face, Math.atan2(wz, wx), 14 * dt);

  // Катерене: залепваш се за стълбата и държиш напред
  s.climb = 0;
  for (const p of P) if (p.lad && s.y < p.y - .02 && s.y > p.y - p.lad - .6) {
    const [u, v] = local(p, s.x, s.z), e = -p.w / 2; if (Math.abs(v) > p.cw + .5 || u < e - .95 || u > e + .5) continue;
    const push = wx * p.c + wz * p.n, lat = wz * p.c - wx * p.n; if (s.g && push < 1) break;
    if (p.zap && !calm) for (const [zv, zy] of p.zap) if (Math.abs(v - zv) < .95 && s.y + .8 > p.y - p.lad + zy - .75 && s.y + .8 < p.y - p.lad + zy + .75) return die(s);
    s.climb = push > 1 ? 1 : push < -1 ? -1 : .01; s.g = null; s.vy = 0; s.coyote = 0; s.y += (push > 1 ? 5.4 : push < -1 ? -4 : 0) * dt; s.lastY = s.y;
    const back = u - (e - .5), l = p.net ? lat * .55 : -v * 4; s.x -= p.c * back; s.z -= p.n * back; s.vx = -p.n * l; s.vz = p.c * l;
    if (p.net && Math.abs(v) > p.cw && Math.sign(l) == Math.sign(v)) s.vx = s.vz = 0;
    s.face = turn(s.face, p.h, 14 * dt);
    if (s.y >= p.y - .02) { s.y = p.y + .03; s.vy = 3; s.vx = p.c * 5; s.vz = p.n * 5; s.climb = 0; }
    break;
  }
  s.coyote = s.g ? .12 : s.coyote - dt; s.buf = inp.tap ? .14 : s.buf - dt;
  if ((s.buf > 0 || inp.jump) && s.coyote > 0 && !s.won) { s.vy = JUMP; s.g = null; s.coyote = 0; s.buf = 0; s.ev.push('jump'); }
  // Върху топка трябва да пазиш равновесие
  if (s.g && s.g.kind == 'ball' && !calm) { const dx = s.x - s.g.x, dz = s.z - s.g.z; s.x += dx * 1.1 * dt; s.z += dz * 1.1 * dt; }
  s.x += s.vx * dt; s.z += s.vz * dt; const prev = s.y;
  if (!s.g && !s.climb) { s.vy = Math.max(s.vy - G * dt, -28); s.y += s.vy * dt; }

  let g = null;
  for (const p of P) {
    if (!p.on || Math.abs(p.y - s.y) > 9 || Math.abs(p.x - s.x) + Math.abs(p.z - s.z) > p.w + p.d + 4) continue;
    let [u, v] = local(p, s.x, s.z);
    if (p.walls && s.y > p.y - .5 && Math.abs(v) < p.d / 2 + 1) for (const w of p.walls) {
      const vd = (w.ok - 1) * 3.6, thru = Math.abs(v - vd) < 1.25;
      if (thru) { if (Math.abs(u - w.u) < 1.2) w.open = 1; }
      else if (Math.abs(u - w.u) < .55) { const sd = u < w.u ? -1 : 1, nu = w.u + sd * .56; if (sd < 0 && w.hit > .5 && s.vx * p.c + s.vz * p.n > 2) { w.hit = 0; w.bad = Math.max(0, Math.min(2, Math.round(v / 3.6) + 1)); s.ev.push('bonk'); s.vx = -p.c * 6; s.vz = -p.n * 6; } s.x += p.c * (nu - u); s.z += p.n * (nu - u); u = nu; }
    }
    if (p.kind == 'bridge' && s.y < p.y + 2 && Math.abs(v) > p.d / 2 - .35 && Math.abs(v) < p.d / 2 + .4 && Math.abs(u) < p.w / 2) { const m = Math.sign(v) * (p.d / 2 - .35); s.x += -p.n * (m - v); s.z += p.c * (m - v); v = m; }
    if (!inside(p, u, v, p.kind == 'beam' ? .22 : .28) && !(p.haz.length && Math.abs(u) < p.w / 2)) continue;
    if (!calm) for (const q of p.haz) {
      const near = Math.abs(u - q.u);
      if (q.k == 'line') { if (near < .28 && s.y < p.y + .5 && s.y > p.y - .3 && Math.abs(v) < p.d / 2 + .3) return die(s); }
      else if (q.k == 'swing') { if (near < .75 && Math.abs(v - ballAt(q, s.t)) < .8 && Math.abs(s.y - p.y) < 1.6) return die(s); }
      else if (q.k == 'prop' && near < .32 && s.y > p.y - .5) { const an = propAt(q, s.t); for (let b = 0; b < 2; b++) { const w = an + b * Math.PI, by = p.y + 3.4 - s.y - .8, dx = Math.sin(w), dy = -Math.cos(w), k = v * dx + -by * dy; if (k > 0 && k < 3.5 && Math.abs(v * dy - -by * dx) < .62) return die(s); } }
    }
    if (!inside(p, u, v, p.kind == 'beam' ? .22 : .28)) continue;
    if (s.g == p) { g = p; break; }
    if (!s.g && s.vy <= 0 && prev >= p.y - Math.max(0, p.dy) - .4 && s.y <= p.y) g = p;
  }
  // Стрелките на часовника
  if (!calm && !s.won) for (const q of W.spins) if (s.y < q.y + .22 && s.y + PH > q.y) { const dx = s.x - q.x, dz = s.z - q.z, r = Math.hypot(dx, dz); for (const b of q.hands) if (r < b.len + .2 && r > .4) { const w = s.t * b.s + b.ph, k = dx * Math.cos(w) + dz * Math.sin(w), o = Math.abs(dz * Math.cos(w) - dx * Math.sin(w)); if (o < .42 && (b.two || k > 0)) return die(s); } }
  if (g && g != s.g) {
    s.y = g.y; s.lastY = g.y;
    if (g.kind == 'spring') { s.vy = SPRING; s.g = null; s.coyote = 0; g.hit = s.t; s.ev.push('spring'); }
    else {
      s.ev.push(s.vy < -8 ? 'land' : 'soft'); s.vy = 0; s.g = g;
      if ((g.kind == 'vanish' || g.kind == 'glass' && !g.ok) && !g.tt) g.tt = .001; if (g.kind == 'glass' && g.ok) g.lit = 1;
      if (g.cp > s.cp) { s.cp = g.cp; s.ev.push('cp'); }
    }
  } else if (!g && s.g) { s.g = null; s.vy = 0; }
  if (s.g && !(s.g.kind == 'glass' && !s.g.ok)) { const [u, v] = local(s.g, s.x, s.z); s.safe = { p: s.g, u, v }; }
  if (s.g && s.g.sl != null && s.g.cp == s.cp) { const c = W.slides[s.g.sl], q = c.pos(0); if (Math.hypot(q[0] - s.x, q[2] - s.z) < 1.5) { const d = c.dir(1); s.slide = { c, s: 0, v: 7, lat: 0 }; s.zone = 5; s.ev.push('slide'); } }
  if (s.g && s.g.kind == 'top' && !s.won && Math.hypot(s.x - s.g.x, s.z - s.g.z) < 2.6) { s.won = .001; s.ev.push('win'); }
  if (!s.won && (s.y < s.lastY - FALL || s.y < 1.4)) die(s, 1);
}
