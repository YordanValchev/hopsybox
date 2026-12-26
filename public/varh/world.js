// До върха: правилата на играта (без рисуване). Кулата, платформите и физиката.
import { curve } from '../zala/hall.js';
import { chute } from '../zala/star.js';
export const R = 14;          // колко далеч от центъра се вие пътят
export const COL = 6;         // дебелина на кулата в средата
export const PH = 1.6;        // височина на героя
const G = 32, JUMP = 12.4, SPEED = 7.6, SPRING = 19.5, FALL = 6.5;

// gap: разстояние между платформите, w: размер, n: платформи на трасе, k: скорост на движещите се неща
export const WORLDS = ['Зеленият остров', 'Пустинята', 'Снежното царство', 'Планетата на звездите', 'Захарният свят', 'Вулканът'];
export const TOWERS = [
  { id: 'l1', look: 0, name: 'Първи стъпки', gap: 0.9, w: 4, n: 4, k: 0.6, crumble: 1.8, seed: 3,
    plan: ['steps', 'zig', 'spring', 'ladder'] },
  { id: 'l2', look: 0, name: 'Скок-подскок', gap: 1, w: 3.9, n: 4, k: 0.7, crumble: 1.7, seed: 8,
    plan: ['zig', 'spring', 'move', 'cannon', 'pole', 'ladder'] },
  { id: 'l3', look: 0, name: 'Шипове и греди', gap: 1.1, w: 3.7, n: 5, k: 0.75, crumble: 1.5, seed: 14,
    plan: ['steps', 'spikes', 'beam', 'fan', 'lava', 'spring', 'spikes'] },
  { id: 'malka', look: 0, name: 'Малката кула', gap: 1.1, w: 3.7, n: 5, k: .75, crumble: 1.5, seed: 5,
    plan: ['steps', 'zig', 'ladder', 'spikes', 'move', 'beam', 'spring', 'belt', 'turn', 'lava', 'crumble', 'swing'] },
  { id: 'l5', look: 1, name: 'Подвижни пясъци', gap: 1.3, w: 3.4, n: 5, k: 0.85, crumble: 1.3, seed: 21,
    plan: ['steps', 'crumble', 'roll', 'belt', 'move', 'cannon', 'turn'] },
  { id: 'l6', look: 1, name: 'Змийската кула', gap: 1.4, w: 3.3, n: 5, k: 0.9, crumble: 1.25, seed: 27,
    plan: ['zig', 'beam', 'ladder', 'swing', 'wheel', 'pole', 'spikes'] },
  { id: 'l7', look: 1, name: 'Слънчевият храм', gap: 1.55, w: 3.2, n: 5, k: 0.95, crumble: 1.15, seed: 33,
    plan: ['turn', 'lava', 'crush', 'blink', 'ladder', 'spin', 'laser', 'spikes'] },
  { id: 'goliama', look: 1, name: 'Голямата кула', gap: 1.7, w: 3, n: 6, k: 1, crumble: 1.05, seed: 12,
    plan: ['steps', 'zig', 'spikes', 'ladder', 'move', 'swing', 'crumble', 'spring', 'turn', 'lava', 'beam', 'spin', 'belt', 'pole', 'ladder', 'lift', 'blink', 'swing'] },
  { id: 'l9', look: 2, name: 'Ледени стъпала', gap: 1.8, w: 2.9, n: 6, k: 1.05, crumble: 1, seed: 41,
    plan: ['ice', 'blink', 'pole', 'crumble', 'fan', 'swing', 'ice', 'turn'] },
  { id: 'l10', look: 2, name: 'Северният вятър', gap: 1.95, w: 2.8, n: 6, k: 1.1, crumble: 0.95, seed: 46,
    plan: ['fan', 'belt', 'spin', 'lava', 'cannon', 'ladder', 'ice', 'swing', 'crumble'] },
  { id: 'l11', look: 2, name: 'Кристалният връх', gap: 2.05, w: 2.65, n: 6, k: 1.15, crumble: 0.9, seed: 52,
    plan: ['pole', 'spikes', 'wheel', 'lift', 'crumble', 'laser', 'blink', 'ice', 'roll', 'lava'] },
  { id: 'zvezdi', look: 3, name: 'Кулата до звездите', gap: 2.2, w: 2.5, n: 7, k: 1.2, crumble: .8, seed: 31,
    plan: ['steps', 'lava', 'swing', 'ladder', 'crumble', 'spin', 'turn', 'spikes', 'spring', 'pole', 'blink', 'belt', 'beam', 'lift', 'swing', 'ladder', 'move', 'lava', 'crumble', 'spin', 'turn', 'spikes', 'pole', 'blink'] },
  { id: 'l13', look: 3, name: 'Лунният парк', gap: 1.8, w: 2.9, n: 6, k: 1.05, crumble: 1, seed: 61,
    plan: ['wheel', 'cannon', 'laser', 'fan', 'roll', 'wheel', 'swing', 'cannon'] },
  { id: 'l14', look: 4, name: 'Захарната кула', gap: 1.7, w: 3, n: 6, k: 1, crumble: 1.05, seed: 67,
    plan: ['pole', 'fan', 'ice', 'spring', 'roll', 'wheel', 'crush', 'cannon'] },
  { id: 'l15', look: 4, name: 'Шоколадова фабрика', gap: 1.8, w: 2.9, n: 6, k: 1.05, crumble: 1, seed: 71,
    plan: ['belt', 'crush', 'cannon', 'turn', 'laser', 'ladder', 'roll', 'crush', 'fan'] },
  { id: 'l16', look: 4, name: 'Летящите бонбони', gap: 1.9, w: 2.8, n: 6, k: 1.1, crumble: 0.95, seed: 77,
    plan: ['wheel', 'lift', 'fan', 'pole', 'cannon', 'blink', 'wheel', 'ice', 'cannon'] },
  { id: 'l17', look: 4, name: 'Сладоледеният връх', gap: 2, w: 2.7, n: 6, k: 1.15, crumble: 0.95, seed: 83,
    plan: ['ice', 'roll', 'zig', 'ice', 'crush', 'wheel', 'laser', 'fan', 'crumble'] },
  { id: 'l18', look: 5, name: 'Подножието на вулкана', gap: 2, w: 2.7, n: 6, k: 1.15, crumble: 0.9, seed: 89,
    plan: ['lava', 'roll', 'crumble', 'cannon', 'spikes', 'crush', 'wheel', 'laser', 'swing'] },
  { id: 'l19', look: 5, name: 'Огнената пътека', gap: 2.1, w: 2.6, n: 6, k: 1.2, crumble: 0.85, seed: 97,
    plan: ['roll', 'laser', 'spin', 'fan', 'crush', 'pole', 'cannon', 'blink', 'roll', 'wheel'] },
  { id: 'l20', look: 5, name: 'Кралят на кулите', gap: 2.2, w: 2.5, n: 7, k: 1.25, crumble: 0.8, seed: 103,
    plan: ['crush', 'wheel', 'roll', 'fan', 'laser', 'spin', 'cannon', 'ice', 'swing', 'crumble', 'roll', 'beam', 'wheel', 'crush'] },
];
export const STAGE = {
  steps: 'Цветни стъпала', ladder: 'Катери се нагоре!', turn: 'Въртящи се плочки', zig: 'Наляво-надясно', move: 'Люлеещи плочки', beam: 'Тънката греда', spring: 'Трамплини',
  lava: 'Прескочи червеното', crumble: 'Бягай, падат!', spin: 'Въртележка', pole: 'Скачай по топките', lift: 'Асансьори', blink: 'Ту ги има, ту ги няма',
  cannon: 'Скочи в оръдието!', fan: 'Вятърът те вдига!', roll: 'Прескачай валяците!', crush: 'Мини, докато пресата е горе!', laser: 'Изчакай лазерите да изгаснат', ice: 'Хлъзгаво!', wheel: 'Виенско колело',
  spikes: 'Внимавай, шипове!', swing: 'Топки на верига', belt: 'Пътеката дърпа назад',
};

const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function build(T) {
  const rnd = rng(T.seed), P = [], cps = [];
  let th = 0, y = 0, end = 0;     // end: ъгълът, до който стига последната платформа
  // gap напред, rise нагоре, w по пътя, d напречно, dr встрани
  const add = (gap, rise, w, d, dr = 0, o = {}) => {
    const r = R + dr; y += rise;
    th = end + (gap + w / 2) / r; end = th + w / 2 / r;
    const p = { i: P.length, th, r, y, w, d, h: .6, kind: 'plain', stage: cps.length - 1, haz: [], ...o };
    P.push(p); return p;
  };
  const cp = (rise = .8, gap = T.gap) => {
    cps.push(P.length);
    add(gap, rise, 4.6, 4.6, 0, { kind: 'cp', cp: cps.length - 1, stage: Math.min(cps.length - 1, T.plan.length - 1) });
  };
  const w = T.w, g = T.gap, side = () => (rnd() - .5) * 2;
  const make = {
    steps() { for (let i = 0; i < T.n + 1; i++) add(g * .8, 1.15, w, w, side() * .8); },
    zig() { for (let i = 0; i < T.n + 1; i++) add(g * .75, 1.05, w * .9, w * .9, (i % 2 ? 1 : -1) * (1.1 + g * .45)); },
    move() { for (let i = 0; i < T.n; i++) i % 2 ? add(g * .7, 1.1, w, w) :
      add(g * .7, 1.1, w * 1.05, w, 0, { kind: 'move', mv: { a: 'r', amp: 2.6, s: 1.15 * T.k, ph: rnd() * 6 } }); },
    lift() { for (let i = 0; i < T.n - 2; i++) i % 2 ? add(g * .7, 2.4, w, w) :
      add(g * .7, 1.9, w, w, 0, { kind: 'move', mv: { a: 'y', amp: 1.7, s: 1.1 * T.k, ph: rnd() * 6 } }); },
    beam() { for (let i = 0; i < T.n - 1; i++) add(g * .7, 1.35, 5.2, T.w * .27, (i % 2 ? 1 : -1) * .5, { kind: 'beam', arc: 1 }); },
    pole() { for (let i = 0; i < T.n + 2; i++) add(g * .85, 1.15, 1.7, 1.7, side() * 1.5, { round: 1, h: 1.7, ball: 1 }); },
    spring() { for (let i = 0; i < Math.ceil(T.n / 2); i++) { add(g * .7, .8, 2.6, 2.6, 0, { kind: 'spring', round: 1 }); add(1.4, 4.4, w * 1.35, w * 1.35, side()); } },
    lava() { for (let i = 0; i < T.n - 2; i++) {
      // Червеното е по-напред, за да не се приземяваш върху него
      const p = add(g * .8, 1.7, g > 2 ? 12 : 13, 3.2, 0, { arc: 1 });
      p.haz.push({ u: .8, w: .7, h: g > 2 ? .9 : .6, d: 3.2 });
    } },
    // Стълба: опреш ли се в нея и вървиш напред, се катериш
    ladder() { for (let i = 0; i < 2; i++) { add(g * .75, 1.1, w, w); add(.75, 5.2 + g, w * 1.15, 2.8, 0, { lad: 5.2 + g }); } add(g * .75, 1.1, w, w); },
    turn() { for (let i = 0; i < T.n; i++) add(g * .7, 1.15, w * 1.05, w * 1.05, 0, { kind: 'turn', turn: (i % 2 ? -1 : 1) * .7 * T.k }); },
    // Капани: шипове, които изскачат от пода, и топка, която се люлее напряко
    spikes() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .8, 1.7, 13, 3.4, 0, { arc: 1 }); for (const u of [-1.2, 2.3]) p.haz.push({ k: 'spike', u, w: 1, h: .75, d: 3.4, s: .3 * T.k, ph: rnd() }); } },
    swing() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .8, 1.7, 13, 3.4, 0, { arc: 1 }); for (const u of T.k > 1 ? [-1, 3.6] : [1]) p.haz.push({ k: 'swing', u, w: 1.1, amp: 3.1, s: 1.9 * T.k, ph: rnd() * 6 }); } },
    // Оръдието изстрелва точно до следващата платформа
    cannon() { for (let i = 0; i < Math.ceil(T.n / 2); i++) { add(g * .7, .8, 2.8, 2.8, 0, { kind: 'cannon', round: 1 }); add(9, 5, w * 1.5, w * 1.5, side() * .6); } },
    fan() { for (let i = 0; i < Math.ceil(T.n / 2); i++) { add(g * .6, .8, 3.6, 3.6, 0, { kind: 'fan', round: 1, fan: 7 }); add(g * .7, 5.6, w * 1.2, w * 1.2, side() * .6); } },
    roll() { for (let i = 0; i < T.n - 3; i++) { const p = add(g * .8, 1.7, 17, 3.4, 0, { arc: 1 }); p.haz.push({ k: 'roll', u: 0, len: 16, w: 1, s: .24 * T.k, ph: i * .3 }); } },
    crush() { for (let i = 0; i < T.n - 3; i++) { const p = add(g * .8, 1.7, 16, 3.4, 0, { arc: 1 }); for (const u of [-3.6, 1.2, 5.6]) p.haz.push({ k: 'crush', u, w: 2.2, d: 3.4, s: .24 * T.k, ph: rnd() }); } },
    laser() { for (let i = 0; i < T.n - 3; i++) { const p = add(g * .8, 1.7, 16, 3.4, 0, { arc: 1 }); for (const u of [-3.6, 1, 5.4]) p.haz.push({ k: 'laser', u, w: .3, s: .27 * T.k, ph: rnd() }); } },
    ice() { for (let i = 0; i < T.n - 1; i++) add(g * .65, 1.1, 6.2, 3.4, (i % 2 ? 1 : -1) * .9, { arc: 1, kind: 'ice' }); },
    wheel() { for (let i = 0; i < T.n - 4; i++) { const A = 2.7; add(g * .7, 1, w, w); const e = end, y0 = y; for (let q = 0; q < 4; q++) { end = e; y = y0; add(A + .7, 2.6, 2.7, 2.7, 0, { kind: 'move', mv: { a: 'c', amp: A, s: .75 * T.k, ph: q * 1.5708 }, alt: q }); } y = y0 + 3.6; end = e + (2 * A + 1.5 + 2.7) / R; add(0, 0, w * 1.1, w * 1.1); } },
    belt() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .7, 1.7, 11, 2.8, 0, { arc: 1, kind: 'belt', belt: 2.4 + T.k }); if (T.k > .9) p.haz.push({ u: 0, w: .7, h: .6, d: 2.8 }); } },
    crumble() { for (let i = 0; i < T.n + 1; i++) add(g * .8, 1.1, w * .95, w * .95, side() * .8, { kind: 'crumble' }); },
    blink() { for (let i = 0; i < T.n + 1; i++) add(g * .75, 1.1, w * 1.05, w * 1.05, 0, { kind: 'blink', grp: i % 2 }); },
    spin() { for (let i = 0; i < 3; i++) { add(g * .7, 1.7, 8, 8, 0, { kind: 'spin', round: 1, spin: { s: (i % 2 ? -1 : 1) * 1.15 * T.k, len: 3.9 } }); add(g * .7, 1.2, w, w); } },
  };
  cp(0, 0);
  T.plan.forEach((k, i) => { make[k](); if (i < T.plan.length - 1) cp(); });
  // Краят: златният кръг те изстрелва високо, а оттам дълга пързалка се спуска до звездата на върха
  const last = T.plan.length - 1;
  cp(1);
  const a = th;
  const fin = chute([0, y, 0], a, curve); P[P.length - 1].star = 1;
  P.push({ i: P.length, th: Math.atan2(fin.z, fin.x), r: Math.hypot(fin.x, fin.z), y: fin.y, w: 5.6, d: 5.6, h: .6, round: 1, kind: 'launch', stage: last, haz: [], fin: 1 }); const pad = P[P.length - 1];
  P.push({ i: P.length, th: a, r: 0, y, w: 15, d: 15, h: 1, round: 1, kind: 'top', stage: last, haz: [], fin: 1 });
  for (const p of P) Object.assign(p, { x: 0, py: p.y, z: 0, dx: 0, dy: 0, dz: 0, on: 1, tt: 0, sh: 0 });
  for (const p of P) { place(p, 0); place(p, 0); }
  return { T, P, cps, top: y, finTh: a, fin, pad };
}

export function place(p, t) {
  let r = p.r, y = p.y;
  if (p.mv && p.mv.a == 'c') { const q = t * p.mv.s + p.mv.ph; if (p.th0 == null) p.th0 = p.th; p.th = p.th0 + Math.cos(q) * p.mv.amp / p.r; y += Math.sin(q) * p.mv.amp; }
  else if (p.mv) { const s = Math.sin(t * p.mv.s + p.mv.ph) * p.mv.amp; p.mv.a == 'r' ? r += s : y += s; }
  const x = Math.cos(p.th) * r, z = Math.sin(p.th) * r;
  p.dx = x - p.x; p.dy = y - p.py; p.dz = z - p.z; p.x = x; p.py = y; p.z = z;
}
// Колко са излезли шиповете (0 до 1) и къде е топката
export const spike = (h, t) => { const q = (t * h.s + h.ph) % 1; return q < .5 ? 0 : q < .56 ? .15 : q < .6 ? (q - .56) / .04 : q < .95 ? 1 : (1 - q) / .05; };
// Търкалящата се топка идва насреща; пресата: колко е високо над пода; лазерът: 0 спи, 1 предупреждава, 2 свети
export const rollAt = (h, t) => h.u + h.len / 2 - (t * h.s + h.ph) % 1 * h.len;
export const crushAt = (h, t) => { const q = (t * h.s + h.ph) % 1; return q < .5 ? 3 : q < .6 ? 3 - (q - .5) * 3 : q < .64 ? 2.7 * (1 - (q - .6) / .04) : q < .78 ? 0 : (q - .78) / .22 * 3; };
export const laserAt = (h, t) => { const q = (t * h.s + h.ph) % 1; return q < .48 ? 0 : q < .58 ? 1 : 2; };
export const ballAt = (h, t) => Math.sin(t * h.s + h.ph) * h.amp;
const BL = 4;
export const blink = (p, t, k) => { const q = ((t * k / BL + p.grp * .5) % 1 + 1) % 1; return q < .66 ? q > .5 ? 2 : 1 : 0; }; // 2: предупреждава, 0: няма я

export function start(W, cp = 0) {
  const s = { W, t: 0, time: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: null, coyote: 0, buf: 0, cp, yaw: 0, face: 0, ev: [], dead: 0, won: 0, falls: 0, lastY: 0, safe: null, hold: 1, calm: 0, climb: 0 };
  spawn(s); return s;
}
// Връща героя там, откъдето е паднал: на последната платформа, преди капана
export function spawn(s) {
  const c = s.W.P[s.W.cps[s.cp]], o = s.safe || { p: c, u: 0, v: 0 }, p = o.p; let u = 0, v = 0;
  if (p.haz.length || p.spin || p.belt) { const b = p.haz.filter(h => h.k != 'roll' && h.u + 1.3 < o.u).pop(); u = b ? b.u + 1.4 : -p.w / 2 + 1; }
  else if (!p.turn) { const cl = (x, m) => Math.max(-m, Math.min(m, x)); u = cl(o.u, Math.max(0, p.w / 2 - .8)); v = cl(o.v, Math.max(0, p.d / 2 - .8)); }
  const a = p.th + u / p.r, n = Math.sin(p.th), k = Math.cos(p.th);
  const [x, z] = p.arc ? [Math.cos(a) * (p.r + v), Math.sin(a) * (p.r + v)] : [p.x - n * u + k * v, p.z + k * u + n * v];
  Object.assign(s, { x, y: p.py, z, vx: 0, vy: 0, vz: 0, g: p, lastY: p.py, slide: null, dive: 0, dead: 0, buf: 0, climb: 0, hold: 1, calm: 0, safe: { p, u, v } });
  s.yaw = s.face = heading(s);
  for (const q of s.W.P) { if (q.kind == 'crumble') { q.on = 1; q.tt = 0; q.sh = 0; } }
}
// Посоката "напред": по спиралата, а накрая към средата
export function heading(s) {
  if (s.g && s.g.kind == 'launch') return s.W.fin.h;
  // Помни се и във въздуха, иначе камерата се върти при всеки скок към върха
  if (s.g) s.fin = !!(s.g.fin || s.g.cp == s.W.cps.length - 1);
  if (s.fin) return Math.atan2(-Math.sin(s.W.finTh), -Math.cos(s.W.finTh));
  const a = Math.atan2(s.z, s.x); return Math.atan2(Math.cos(a), -Math.sin(a));
}
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const turn = (a, b, m) => { let d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-m, Math.min(m, d)); };

// Къде е точка спрямо платформа: u по пътя, v навън
export function local(p, x, z) {
  if (p.arc) return [turnTo(p.th, Math.atan2(z, x)) * p.r, Math.hypot(x, z) - p.r];  // извита платформа
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.th), n = Math.sin(p.th);
  const u = -dx * n + dz * c, v = dx * c + dz * n;
  if (p.turn) { const a = p.ang || 0, k = Math.cos(a), m = Math.sin(a); return [u * k + v * m, -u * m + v * k]; }
  return [u, v];
}
export const inside = (p, u, v, m = .28) => p.round ? Math.hypot(u, v) < p.w / 2 + m * .7 : Math.abs(u) < p.w / 2 + m && Math.abs(v) < p.d / 2 + m;

// inp: mx (надясно), my (напред), jump (задържан), tap (натиснат току-що), cam (завъртане на камерата)
export function step(s, inp, dt) {
  const { P, T, cps } = s.W;
  s.t += dt;
  // След връщане чака спокойно, докато играчът тръгне, и още малко след това нищо не го удря
  if (s.hold && !s.dead && (Math.abs(inp.mx) + Math.abs(inp.my) > .15 || inp.jump || inp.tap)) { s.hold = 0; s.calm = 1; if (s.g && s.g.kind == 'crumble') s.g.tt = .001; }
  s.calm = Math.max(0, s.calm - dt); const calm = s.hold || s.calm > 0;
  for (const p of P) {
    if (p.mv) place(p, s.t);
    if (p.turn) p.ang = s.t * p.turn;
    if (p.kind == 'crumble' && p.tt) {
      p.tt += dt; p.sh = p.on ? p.tt / T.crumble : 0;
      if (p.on && p.tt > T.crumble) { p.on = 0; s.ev.push('drop'); if (s.g == p) s.g = null; }
      if (!p.on && p.tt > T.crumble + 2.5) { p.on = 1; p.tt = 0; p.sh = 0; }
    }
    if (p.kind == 'blink') { p.st = blink(p, s.t, T.k * .85); if (calm && s.safe && s.safe.p == p) p.st = s.hold ? 1 : 2; p.on = p.st ? 1 : 0; if (!p.on && s.g == p) s.g = null; }
    if (p.spin) p.ang = s.t * p.spin.s;
  }
  if (s.dead) { s.dead -= dt; s.vy -= G * dt; s.y += s.vy * dt; if (s.dead <= 0) { spawn(s); s.ev.push('spawn'); } return; }
  if (s.won) { s.won += dt; }
  else s.time += dt;
  // Звездната пързалка (и полетът до нея) водят сами
  if (s.slide) {
    const o = s.slide, c = o.c; o.v = o.air ? c.len / o.air * (.35 + 1.3 * Math.sin(Math.PI * Math.min(1, o.s / c.len + .02))) : Math.min(19, o.v + 16 * dt); o.s += o.v * dt; o.lat = o.air ? 0 : o.lat + (inp.mx * 1.15 - o.lat) * Math.min(1, dt * 5);
    const q = c.pos(o.s), d = c.dir(o.s), l = Math.hypot(d[0], d[2]) || 1; s.x = q[0] - d[2] / l * o.lat; s.z = q[2] + d[0] / l * o.lat; s.y = q[1] + .12 + o.lat * o.lat * .3; s.lastY = s.y; s.g = null; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 3.4 * dt); s.pitch = Math.asin(d[1]);
    if (o.s >= c.len) { s.slide = null; s.vx = s.vz = s.vy = 0; if (o.air) { s.g = s.W.pad; s.yaw = s.face = s.W.fin.h; s.ev.push('soft'); } else { s.g = P[P.length - 1]; s.fin = 1; s.y = s.lastY = s.g.py; s.won = .001; s.ev.push('win'); } }
    return;
  }
  { const p = s.g; s.dive = p && p.star && !s.won && Math.hypot(s.x - p.x, s.z - p.z) < 1.35 ? (s.dive || 0) + dt : 0;
    if (s.dive > .5) { const b = s.W.pad, k = t => [s.x + (b.x - s.x) * t, 0, s.z + (b.z - s.z) * t], y = s.y, Y = b.py, q = (t, h) => { const o = k(t); o[1] = h; return o; }; s.dive = 0; s.slide = { c: curve([[s.x, y, s.z], q(.08, y + 5), q(.4, y + (Y - y) * .75), q(.8, Y + 5), q(1, Y + 3), q(1, Y)], 0), s: 0, v: 0, lat: 0, air: 2.6 }; s.g = null; s.ev.push('dive'); return; }
    if (p && p.kind == 'launch') { s.slide = { c: s.W.fin.c, s: 0, v: 7, lat: 0 }; s.g = null; s.ev.push('slide'); return; } }
  if (s.g) { s.x += s.g.dx; s.y = s.g.py; s.z += s.g.dz; }
  if (s.g && s.g.turn) { const q = -s.g.turn * dt, dx = s.x - s.g.x, dz = s.z - s.g.z, c = Math.cos(q), n = Math.sin(q); s.x = s.g.x + dx * c - dz * n; s.z = s.g.z + dx * n + dz * c; }
  s.fly = s.g ? 0 : Math.max(0, (s.fly || 0) - dt);
  if (s.g && s.g.belt && !s.hold) { const q = Math.atan2(s.z, s.x), k = s.g.belt * dt; s.x += Math.sin(q) * k; s.z -= Math.cos(q) * k; }
  s.yaw = turn(s.yaw, heading(s), (s.fin ? 1.5 : 2.6) * dt);
  const a = s.yaw + (inp.cam || 0), fx = Math.cos(a), fz = Math.sin(a);
  let wx = 0, wz = 0;
  if (!s.won) { wx = (fx * inp.my - fz * inp.mx) * SPEED; wz = (fz * inp.my + fx * inp.mx) * SPEED; }
  const acc = s.fly ? 0 : (s.g ? s.g.kind == 'ice' ? 11 : 70 : 42) * dt, ex = wx - s.vx, ez = wz - s.vz, el = Math.hypot(ex, ez);
  if (s.fly) { } else if (el > acc) { s.vx += ex / el * acc; s.vz += ez / el * acc; } else { s.vx = wx; s.vz = wz; }
  if (Math.hypot(wx, wz) > .5) s.face = turn(s.face, Math.atan2(wz, wx), 14 * dt);
  // Катерене
  s.climb = 0;
  for (const p of P) if (p.lad && s.y < p.y - .02 && s.y > p.y - p.lad - .6) {
    const [u, v] = local(p, s.x, s.z), e = -p.w / 2, tx = -Math.sin(p.th), tz = Math.cos(p.th);
    if (Math.abs(v) > 1.25 || u < e - .95 || u > e + .5) continue;
    const push = wx * tx + wz * tz; if (s.g && push < 1) break;
    const lat = (s.vx * tz - s.vz * tx) * .5, back = Math.max(0, u - (e - .5));
    s.climb = push > 1 ? 1 : push < -1 ? -1 : .01; s.g = null; s.vy = 0; s.coyote = 0; s.y += (push > 1 ? 5.2 : push < -1 ? -4 : 0) * dt; s.lastY = s.y;
    s.x -= tx * back; s.z -= tz * back; s.vx = tz * lat; s.vz = -tx * lat; s.face = turn(s.face, Math.atan2(tz, tx), 14 * dt);
    if (s.y >= p.y - .02) { s.y = p.y + .03; s.vy = 3; s.vx = tx * 5; s.vz = tz * 5; s.climb = 0; }
    break;
  }
  // Вятърът: вдига до височината на следващата платформа и държи там
  s.wind = 0;
  if (!s.hold) for (const p of P) if (p.fan && Math.abs(p.py - s.y) < 12) { const h = s.y - p.py, [u, v] = local(p, s.x, s.z); if (h > -.1 && h < p.fan + 1.5 && Math.hypot(u, v) < p.w / 2 + .1) { const q = Math.max(-3, Math.min(9, (p.fan - h) * 4)); s.g = null; s.coyote = 0; s.buf = 0; s.wind = 1; s.vy += Math.max(-60 * dt, Math.min(70 * dt, q + G * dt - s.vy)); } }
  s.coyote = s.g ? .12 : s.coyote - dt;
  s.buf = inp.tap ? .14 : s.buf - dt;
  if ((s.buf > 0 || inp.jump) && s.coyote > 0 && !s.won && !s.wind) { s.vy = JUMP; s.g = null; s.coyote = 0; s.buf = 0; s.ev.push('jump'); }
  s.x += s.vx * dt; s.z += s.vz * dt;
  const prev = s.y;
  if (!s.g && !s.climb) { s.vy = Math.max(s.vy - G * dt, -28); s.y += s.vy * dt; }
  // Кулата в средата е твърда
  const rr = Math.hypot(s.x, s.z), top = s.W.top;
  if (rr < COL + .5 && s.y < top - .6) { const k = (COL + .5) / (rr || 1); s.x *= k; s.z *= k; }
  // Стъпване върху платформа
  let g = null;
  for (const p of P) {
    if (!p.on || Math.abs(p.py - s.y) > 9) continue;
    const [u, v] = local(p, s.x, s.z);
    if (!inside(p, u, v)) continue;
    if (!calm && s.y - p.py < 1.6 && s.y - p.py > -PH) {
      for (const h of p.haz) {
        if (h.k == 'roll') { const ru = rollAt(h, s.t); if (Math.abs(ru - h.u) < h.len / 2 - 1.2 && Math.abs(u - ru) < .64 && s.y < p.py + .98) return die(s); continue; }
        if (Math.abs(u - h.u) > h.w / 2 + .2 || s.y < p.py - .3) continue;
        if (h.k == 'crush') { if (crushAt(h, s.t) < 1.45) return die(s); }
        else if (h.k == 'laser') { if (laserAt(h, s.t) == 2 && s.y < p.py + 1.7) return die(s); }
        else if (h.k == 'swing') { if (Math.abs(v - ballAt(h, s.t)) < .75 && s.y < p.py + 1.5) return die(s); }
        else if (s.y < p.py + h.h - .08 && (h.k != 'spike' || spike(h, s.t) > .5)) return die(s);
      }
      if (p.spin && !s.won) {
        const lu = u * Math.cos(p.ang) + v * Math.sin(p.ang), lv = -u * Math.sin(p.ang) + v * Math.cos(p.ang);
        if (Math.abs(lu) < p.spin.len && Math.abs(lv) < .42 && s.y < p.py + .62 && s.y > p.py - .3) return die(s);
      }
    }
    if (s.g == p) { g = p; break; }
    if (!s.g && s.vy <= 0 && prev >= p.py - Math.max(0, p.dy) - .4 && s.y <= p.py) { g = p; }
  }
  if (g && g != s.g) land(s, g);
  else if (!g && s.g) { s.g = null; s.vy = 0; }
  if (s.g && s.g.kind != 'spring') { const [u, v] = local(s.g, s.x, s.z); s.safe = { p: s.g, u, v }; }
  if (s.g && s.g.kind == 'top' && !s.won && Math.hypot(s.x, s.z) < 2.3) { s.won = .001; s.ev.push('win'); }
  if (s.y < s.lastY - FALL && !s.won) die(s, 1);
}
function land(s, p) {
  s.y = p.py; s.lastY = p.py;
  if (p.kind == 'spring') { s.vy = SPRING; s.g = null; s.coyote = 0; p.hit = s.t; s.ev.push('spring'); return; }
  if (p.kind == 'cannon') { const q = s.W.P[p.i + 1], T = 1.2; s.fly = T; s.vy = (q.py - p.py + G * T * T / 2) / T + .15; s.vx = (q.x - s.x) / T; s.vz = (q.z - s.z) / T; s.face = Math.atan2(s.vz, s.vx); s.lastY = q.py; s.g = null; s.coyote = 0; p.hit = s.t; s.ev.push('cannon'); return; }
  s.ev.push(s.vy < -8 ? 'land' : 'soft'); s.vy = 0; s.g = p;
  if (p.kind == 'crumble' && !p.tt && !s.hold) p.tt = .001;
  if (p.cp > s.cp) { s.cp = p.cp; s.ev.push('cp'); }
}
function die(s, fell) { s.dead = .55; s.falls++; s.g = null; if (!fell) s.vy = 8; s.vx = s.vz = 0; s.ev.push('die'); }
