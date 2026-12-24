// До върха: правилата на играта (без рисуване). Кулата, платформите и физиката.
export const R = 14;          // колко далеч от центъра се вие пътят
export const COL = 6;         // дебелина на кулата в средата
export const PH = 1.6;        // височина на героя
const G = 32, JUMP = 12.4, SPEED = 7.6, SPRING = 19.5, FALL = 6.5;

// gap: разстояние между платформите, w: размер, n: платформи на трасе, k: скорост на движещите се неща
export const TOWERS = [
  { id: 'malka', name: 'Малката кула', gap: 1.1, w: 3.7, n: 5, k: .75, crumble: 1.5, seed: 5,
    plan: ['steps', 'zig', 'spikes', 'move', 'beam', 'spring', 'belt', 'lava', 'crumble', 'swing'] },
  { id: 'goliama', name: 'Голямата кула', gap: 1.7, w: 3, n: 6, k: 1, crumble: 1.05, seed: 12,
    plan: ['steps', 'zig', 'spikes', 'move', 'swing', 'crumble', 'spring', 'lava', 'beam', 'spin', 'belt', 'pole', 'lift', 'blink', 'swing'] },
  { id: 'zvezdi', name: 'Кулата до звездите', gap: 2.2, w: 2.5, n: 7, k: 1.2, crumble: .8, seed: 31,
    plan: ['steps', 'lava', 'swing', 'zig', 'crumble', 'spin', 'move', 'spikes', 'spring', 'pole', 'blink', 'belt', 'beam', 'lift', 'swing', 'lava', 'crumble', 'spin', 'move', 'spikes', 'pole', 'blink'] },
];
export const STAGE = {
  steps: 'Стълбата', zig: 'Наляво-надясно', move: 'Люлеещи плочки', beam: 'Тънката греда', spring: 'Трамплини',
  lava: 'Прескочи червеното', crumble: 'Бягай, падат!', spin: 'Въртележка', pole: 'Стълбчета', lift: 'Асансьори', blink: 'Ту ги има, ту ги няма',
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
    pole() { for (let i = 0; i < T.n + 2; i++) add(g * .85, 1.15, 1.7, 1.7, side() * 1.5, { round: 1, h: 2.6 }); },
    spring() { for (let i = 0; i < Math.ceil(T.n / 2); i++) { add(g * .7, .8, 2.6, 2.6, 0, { kind: 'spring', round: 1 }); add(1.4, 4.4, w * 1.35, w * 1.35, side()); } },
    lava() { for (let i = 0; i < T.n - 2; i++) {
      // Червеното е по-напред, за да не се приземяваш върху него
      const p = add(g * .8, 1.7, g > 2 ? 12 : 13, 3.2, 0, { arc: 1 });
      p.haz.push({ u: .8, w: .7, h: g > 2 ? .9 : .6, d: 3.2 });
    } },
    // Капани: шипове, които изскачат от пода, и топка, която се люлее напряко
    spikes() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .8, 1.7, 13, 3.4, 0, { arc: 1 }); for (const u of [-1.2, 2.3]) p.haz.push({ k: 'spike', u, w: 1, h: .75, d: 3.4, s: .3 * T.k, ph: rnd() }); } },
    swing() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .8, 1.7, 13, 3.4, 0, { arc: 1 }); for (const u of T.k > 1 ? [-1, 3.6] : [1]) p.haz.push({ k: 'swing', u, w: 1.1, amp: 3.1, s: 1.9 * T.k, ph: rnd() * 6 }); } },
    belt() { for (let i = 0; i < T.n - 2; i++) { const p = add(g * .7, 1.7, 11, 2.8, 0, { arc: 1, kind: 'belt', belt: 2.4 + T.k }); if (T.k > .9) p.haz.push({ u: 0, w: .7, h: .6, d: 2.8 }); } },
    crumble() { for (let i = 0; i < T.n + 1; i++) add(g * .8, 1.1, w * .95, w * .95, side() * .8, { kind: 'crumble' }); },
    blink() { for (let i = 0; i < T.n + 1; i++) add(g * .75, 1.1, w * 1.05, w * 1.05, 0, { kind: 'blink', grp: i % 2 }); },
    spin() { for (let i = 0; i < 3; i++) { add(g * .7, 1.7, 8, 8, 0, { kind: 'spin', round: 1, spin: { s: (i % 2 ? -1 : 1) * 1.15 * T.k, len: 3.9 } }); add(g * .7, 1.2, w, w); } },
  };
  cp(0, 0);
  T.plan.forEach((k, i) => { make[k](); if (i < T.plan.length - 1) cp(); });
  // Последните стъпала към средата и върхът
  const last = T.plan.length - 1;
  cp(1);
  const a = th;
  for (const r of [9.9]) { y += 1.1; P.push({ i: P.length, th: a, r, y, w: 3, d: 2.4, h: .6, kind: 'plain', stage: last, haz: [], fin: 1 }); }
  y += 1.1;
  P.push({ i: P.length, th: a, r: 0, y, w: 15, d: 15, h: 1, round: 1, kind: 'top', stage: last, haz: [], fin: 1 });
  for (const p of P) Object.assign(p, { x: 0, py: p.y, z: 0, dx: 0, dy: 0, dz: 0, on: 1, tt: 0, sh: 0 });
  for (const p of P) { place(p, 0); place(p, 0); }
  return { T, P, cps, top: y, finTh: a };
}

export function place(p, t) {
  let r = p.r, y = p.y;
  if (p.mv) { const s = Math.sin(t * p.mv.s + p.mv.ph) * p.mv.amp; p.mv.a == 'r' ? r += s : y += s; }
  const x = Math.cos(p.th) * r, z = Math.sin(p.th) * r;
  p.dx = x - p.x; p.dy = y - p.py; p.dz = z - p.z; p.x = x; p.py = y; p.z = z;
}
// Колко са излезли шиповете (0 до 1) и къде е топката
export const spike = (h, t) => { const q = (t * h.s + h.ph) % 1; return q < .5 ? 0 : q < .56 ? .15 : q < .6 ? (q - .56) / .04 : q < .95 ? 1 : (1 - q) / .05; };
export const ballAt = (h, t) => Math.sin(t * h.s + h.ph) * h.amp;
const BL = 4;
export const blink = (p, t, k) => { const q = ((t * k / BL + p.grp * .5) % 1 + 1) % 1; return q < .66 ? q > .5 ? 2 : 1 : 0; }; // 2: предупреждава, 0: няма я

export function start(W, cp = 0) {
  const s = { W, t: 0, time: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: null, coyote: 0, buf: 0, cp, yaw: 0, face: 0, ev: [], dead: 0, won: 0, falls: 0, lastY: 0 };
  spawn(s); return s;
}
export function spawn(s) {
  const p = s.W.P[s.W.cps[s.cp]];
  Object.assign(s, { x: p.x, y: p.py, z: p.z, vx: 0, vy: 0, vz: 0, g: p, lastY: p.py, dead: 0, buf: 0 });
  s.yaw = s.face = heading(s);
  for (const q of s.W.P) if (q.kind == 'crumble') { q.on = 1; q.tt = 0; q.sh = 0; }
}
// Посоката "напред": по спиралата, а накрая към средата
export function heading(s) {
  const fin = s.g && s.g.fin || s.g && s.g.cp == s.W.cps.length - 1;
  if (fin) return Math.atan2(-Math.sin(s.W.finTh), -Math.cos(s.W.finTh));
  const a = Math.atan2(s.z, s.x); return Math.atan2(Math.cos(a), -Math.sin(a));
}
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const turn = (a, b, m) => { let d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-m, Math.min(m, d)); };

// Къде е точка спрямо платформа: u по пътя, v навън
export function local(p, x, z) {
  if (p.arc) return [turnTo(p.th, Math.atan2(z, x)) * p.r, Math.hypot(x, z) - p.r];  // извита платформа
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.th), n = Math.sin(p.th);
  return [-dx * n + dz * c, dx * c + dz * n];
}
export const inside = (p, u, v, m = .28) => p.round ? Math.hypot(u, v) < p.w / 2 + m * .7 : Math.abs(u) < p.w / 2 + m && Math.abs(v) < p.d / 2 + m;

// inp: mx (надясно), my (напред), jump (задържан), tap (натиснат току-що), cam (завъртане на камерата)
export function step(s, inp, dt) {
  const { P, T, cps } = s.W;
  s.t += dt;
  for (const p of P) {
    if (p.mv) place(p, s.t);
    if (p.kind == 'crumble' && p.tt) {
      p.tt += dt; p.sh = p.on ? p.tt / T.crumble : 0;
      if (p.on && p.tt > T.crumble) { p.on = 0; s.ev.push('drop'); if (s.g == p) s.g = null; }
      if (!p.on && p.tt > T.crumble + 2.5) { p.on = 1; p.tt = 0; p.sh = 0; }
    }
    if (p.kind == 'blink') { p.st = blink(p, s.t, T.k * .85); p.on = p.st ? 1 : 0; if (!p.on && s.g == p) s.g = null; }
    if (p.spin) p.ang = s.t * p.spin.s;
  }
  if (s.dead) { s.dead -= dt; s.vy -= G * dt; s.y += s.vy * dt; if (s.dead <= 0) { spawn(s); s.ev.push('spawn'); } return; }
  if (s.won) { s.won += dt; }
  else s.time += dt;
  if (s.g) { s.x += s.g.dx; s.y = s.g.py; s.z += s.g.dz; }
  if (s.g && s.g.belt) { const q = Math.atan2(s.z, s.x), k = s.g.belt * dt; s.x += Math.sin(q) * k; s.z -= Math.cos(q) * k; }
  s.yaw = turn(s.yaw, heading(s), 2.6 * dt);
  const a = s.yaw + (inp.cam || 0), fx = Math.cos(a), fz = Math.sin(a);
  let wx = 0, wz = 0;
  if (!s.won) { wx = (fx * inp.my - fz * inp.mx) * SPEED; wz = (fz * inp.my + fx * inp.mx) * SPEED; }
  const acc = (s.g ? 70 : 42) * dt, ex = wx - s.vx, ez = wz - s.vz, el = Math.hypot(ex, ez);
  if (el > acc) { s.vx += ex / el * acc; s.vz += ez / el * acc; } else { s.vx = wx; s.vz = wz; }
  if (Math.hypot(wx, wz) > .5) s.face = turn(s.face, Math.atan2(wz, wx), 14 * dt);
  s.coyote = s.g ? .12 : s.coyote - dt;
  s.buf = inp.tap ? .14 : s.buf - dt;
  if ((s.buf > 0 || inp.jump) && s.coyote > 0 && !s.won) { s.vy = JUMP; s.g = null; s.coyote = 0; s.buf = 0; s.ev.push('jump'); }
  s.x += s.vx * dt; s.z += s.vz * dt;
  const prev = s.y;
  if (!s.g) { s.vy = Math.max(s.vy - G * dt, -28); s.y += s.vy * dt; }
  // Кулата в средата е твърда
  const rr = Math.hypot(s.x, s.z), top = s.W.top;
  if (rr < COL + .5 && s.y < top - .6) { const k = (COL + .5) / (rr || 1); s.x *= k; s.z *= k; }
  // Стъпване върху платформа
  let g = null;
  for (const p of P) {
    if (!p.on || Math.abs(p.py - s.y) > 9) continue;
    const [u, v] = local(p, s.x, s.z);
    if (!inside(p, u, v)) continue;
    if (s.y - p.py < 1.6 && s.y - p.py > -PH) {
      for (const h of p.haz) {
        if (Math.abs(u - h.u) > h.w / 2 + .2 || s.y < p.py - .3) continue;
        if (h.k == 'swing') { if (Math.abs(v - ballAt(h, s.t)) < .75 && s.y < p.py + 1.5) return die(s); }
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
  if (s.y < s.lastY - FALL && !s.won) die(s, 1);
}
function land(s, p) {
  s.y = p.py; s.lastY = p.py;
  if (p.kind == 'spring') { s.vy = SPRING; s.g = null; s.coyote = 0; p.hit = s.t; s.ev.push('spring'); return; }
  s.ev.push(s.vy < -8 ? 'land' : 'soft'); s.vy = 0; s.g = p;
  if (p.kind == 'crumble' && !p.tt) p.tt = .001;
  if (p.cp > s.cp) { s.cp = p.cp; s.ev.push('cp'); }
  if (p.kind == 'top' && !s.won) { s.won = .001; s.ev.push('win'); }
}
function die(s, fell) { s.dead = .55; s.falls++; s.g = null; if (!fell) s.vy = 8; s.vx = s.vz = 0; s.ev.push('die'); }
