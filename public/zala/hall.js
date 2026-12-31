// Неонова зала: правилата на играта (без рисуване). Трасето, препятствията и физиката. Сладкият парк на пода е в park.js
import { freeAt, park, parkStep, parkRide, parkPlay } from './park.js';
import { starSlide } from './star.js';
export const PH = 1.6, G = 32, JUMP = 12.4, SPEED = 7.6, SPRING = 19.5, FALL = 9;
export const HALL = { cx: 17, cz: 11, x: 108, z: 84, y: 84 };   // среда, половин дължина, половин ширина, височина
export const ZONES = [
  ['Блокчетата', 'Скачай от блок на блок!'], ['Големият часовник', 'Не докосвай светещите стрелки!'], ['Стълби и решетки', 'Залепи се и дръж напред'],
  ['Бягащият под', 'Тичай, без да спираш!'], ['Врати и стъкла', 'Гледай откъде минават другите'], ['Пързалките', 'Стъпи в началото и дръж се!'], ['Греди и топки', 'Върви бавно, по средата'], ['Сладкият парк', 'Тичай накъдето искаш и играй!'],
];
export const LOW = 7;   // номерът на Долния парк, той не е част от трасето
// Подаръци: животно в края на всяка зона, а последното е от края на Долния парк [номер, име]
export const GIFT = [[1, 'коте'], [2, 'кученце'], [3, 'зайче'], [4, 'пиленце'], [7, 'лисиче'], [8, 'панда'], [5, 'дракон'], [6, 'еднорог']];
// Малките игри на пода: име, цвят, какво се прави
export const GAMES = { orbs: ['Лов на светлинки', '#ffd23f', 'Събери колкото можеш за 30 секунди!'], rope: ['Лазерно въже', '#ff4040', 'Прескачай лазера! Той става все по-бърз'],
  memo: ['Повтори светлините', '#8affc0', 'Гледай реда и после стъпи по същия начин!'],
  lava: ['Бягай от лавата', '#ff7a2f', 'Качи се на зеления блок, преди да дойде лавата!'], hide: ['Криеница', '#b9a2ff', 'Скрий се зад стена, преди роботът да погледне!'] };
export const TILE = [['червено', '#ff3b4e'], ['синьо', '#2f7dff'], ['жълто', '#ffd21f'], ['зелено', '#2fdc6a'], ['лилаво', '#a45bff']];
// Нивата. g: разстояние между платформите, w: ширина, k: бързина на препятствията, n: брой, plan: трасетата едно след друго
export const GROUPS = ['Светещият вход', 'Часовниците', 'Висините', 'Стъклата и гредите', 'Неоновото небе'];
export const LEVELS = [
  ['Първи светлини', 1.2, 4, .7, 4, 'blocks round spring'],
  ['Цветните блокчета', 1.3, 3.9, .7, 4, 'round blocks lines ladder'],
  ['Жужащите лазери', 1.4, 3.7, .75, 4, 'lines movers gates blocks lines'],
  ['Първата пързалка', 1.4, 3.6, .8, 4, 'ladder spring slide round movers'],
  ['Тик-так', 1.5, 3.5, .8, 5, 'clock blocks lines clock'],
  ['Въртящите се лъчи', 1.5, 3.4, .85, 5, 'props climb round clock movers'],
  ['Голямата стрелка', 1.6, 3.3, .85, 5, 'ladder bigclock lines spring'],
  ['Часовниковата кула', 1.6, 3.2, .9, 5, 'clock net gates props movers bigclock'],
  ['Нагоре по мрежата', 1.7, 3.2, .9, 5, 'net blocks ladder net round'],
  ['Бягащите плочки', 1.7, 3.1, .9, 5, 'vanish lines vanishz clock round'],
  ['Люлеещите се топки', 1.8, 3.1, .95, 5, 'swing ladder balls gates movers swing'],
  ['Спиралата', 1.8, 3, .95, 5, 'net spring spiral vanish clock'],
  ['Трите врати', 1.8, 3, 1, 5, 'blocks doors props climb swing round'],
  ['Стъкленият път', 1.8, 2.9, 1, 5, 'round glass bounce vanish net lines'],
  ['Тънките греди', 1.9, 2.9, 1, 6, 'beam balls swing slide beam'],
  ['Разбърканите стъкла', 1.9, 2.8, 1, 6, 'lines glass climb bigclock vanishz spiral'],
  ['Лазерната буря', 1.9, 2.8, 1.05, 6, 'lines props gates clock net bigclock swing'],
  ['Топки в небето', 2, 2.7, 1.05, 6, 'balls beam bounce ballmove round spring balls'],
  ['Без спиране', 2, 2.7, 1.1, 6, 'vanish gates lines vanishz slide vanish clock'],
  ['Неоновият шампион', 2.1, 2.6, 1.15, 6, 'props net gates doors bigclock spiral ballmove vanishz bounce swing'],
].map(([name, g, w, k, n, plan], i) => ({ id: 'z' + (i + 1), i, name, g, w, k, n, plan: plan.split(' ') }));
const SEC = {
  blocks: [0, 'Скачай от блок на блок!'], round: [0, 'Малки кръгчета: цели се в средата'], lines: [0, 'Прескачай червените лазери!'], movers: [0, 'Изчакай ги да дойдат до теб'], spring: [0, 'Стъпи на пружината!'],
  clock: [1, 'Прескачай въртящите се лъчи!'], bigclock: [1, 'Пази се от дългата стрелка!'], props: [1, 'Мини, когато лъчът се вдигне'], gates: [0, 'Мини, когато лазерите изгаснат!'], bounce: [0, 'От батут на батут!'], climb: [2, 'Катери се все по-нагоре!'], ladder: [2, 'Залепи се за стълбата и дръж напред'], net: [2, 'Заобикаляй червените плочки'],
  vanish: [3, 'Тичай, без да спираш!'], vanishz: [3, 'Тичай и завивай!'], doors: [4, 'Гледай откъде минават другите'], glass: [4, 'Кои стъкла са здрави? Гледай другите'], slide: [5, 'Стъпи в началото и дръж се!'], spiral: [5, 'Стъпи в началото и дръж се!'],
  beam: [6, 'Върви бавно, по средата'], balls: [6, 'Стой в средата на топката'], ballmove: [6, 'Тези топки се движат!'], swing: [6, 'Мини, когато топката се отмести'],
};
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function build(seed = 1, lv = null) {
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

  const spin = (q, hands, up = .45) => { const s = { x: q.x, y: q.y + up, z: q.z, hands, zone }; spins.push(s); return s; };
  const climb = (up, cw, o = {}) => add(.75, up, 5.5, Math.max(5, cw * 2 + 1), 0, { lad: up, cw, ...o });
  const van = (gap, w, side, dy = 0) => add(gap, dy, w, w, side, { kind: 'vanish', th: .45 });
  const beam = (w, side = 0, o = {}) => add(.4, 0, w, .75, side, { kind: 'beam', th: .5, hi: 1, ...o });
  const ball = (gap, w, side, dy = 0, o = {}) => add(gap, dy, w, w, side, { kind: 'ball', round: 1, hi: 1, ...o });
  const doors = (w, U) => { const p = add(.6, 0, w, 12.5, 0, { kind: 'doors', walls: U.map(u => ({ u, ok: rnd() * 3 | 0, open: 0, hit: 9, bad: -1 })) }); gem(p, 6, 5.2); gem(p, -6, -5.2); return p; };
  // Разбъркани стъкла: четири места на ред, част от тях празни. Здравият път криволичи и е различен всяка игра.
  // Има и здрави стъкла встрани, от които няма накъде
  const glass = [], glasses = GR => {
  let lane; do { lane = []; for (let i = 0, l = 1 + (rnd() * 2 | 0), same = 0; i < GR; i++) {
    lane.push(l); const left = GR - 2 - i, o = [-1, 0, 1].map(k => l + k).filter(k => k >= 0 && k < 4 && (k != l || same < 1) && !(left < 1 && (k < 1 || k > 2)));
    const n = o[rnd() * o.length | 0]; same = n == l ? same + 1 : 0; l = n;
  } } while (new Set(lane).size < 4 || lane.some((l, i) => i > 2 && l == lane[i - 2] && lane[i - 1] == lane[i - 3] && l != lane[i - 1]));   // без ляво-дясно, ляво-дясно
  let extra = null;
  for (let i = 0; i < GR; i++) {
    const ok = lane[i], next = lane[i + 1] == null ? ok : lane[i + 1], prev = i ? lane[i - 1] : ok, show = [0, 1, 2, 3].filter(k => k == ok || rnd() < (Math.abs(k - prev) < 2 ? .92 : .6));
    if (show.length < 2) show.push(ok < 2 ? ok + 1 : ok - 1);
    show.forEach((k, q) => {
      const g = k != ok && Math.abs(k - next) > 1 && Math.abs(k - ok) > 1 && rnd() < .6, w = 2.25 + rnd() * .6, d = 2.25 + rnd() * .6, p = add(1.35, 0, 2.6, 2.6, (k - 1.5) * 3.55 + (rnd() - .5) * .5, { kind: 'glass', th: .16, ok: k == ok || g ? 1 : 0, off: q < show.length - 1 ? 1 : 0, main: k == ok ? 1 : 0, row: i }), u = (rnd() - .5) * .9;
      p.w = w; p.d = d; p.x += p.c * u; p.z += p.n * u; p.x0 = p.x; p.z0 = p.z; if (k == ok) glass.push(p); else if (g && !extra) extra = p;
    });
  }
  gem(extra || glass[Math.min(5, GR - 2)]);
  gem(glass[Math.min(5, GR - 2)]);
  };
  let D3 = null, top;

  if (lv) {
    const { g, w, k, n } = lv, z3 = i => (i % 2 ? 1 : -1), last = () => P[cps[cps.length - 1]];
    const run = {
      blocks() { for (let i = 0; i < n; i++) { const p = add(g, .35, w, w, z3(i) * 1.2); if (i == 2) gem(p); } },
      round() { for (let i = 0; i < n; i++) { const p = add(g, .4, w * .85, w * .85, Math.sin(i * 1.4 + lv.i) * 1.6, { round: 1 }); if (i == 1) gem(p); } },
      lines() { for (let i = 0; i < 2; i++) { const p = add(g, .2, 11, 3.8, 0, { haz: [{ k: 'line', u: -3.4 }, { k: 'line', u: 3.4 }] }); if (i) gem(p, 0, 0, 1); } },
      movers() { for (let i = 0; i < 3; i++) { const p = add(g + (i == 1 ? 1.4 : 0), .3, w, w, 0, { mv: { a: i == 1 ? 'u' : 'v', amp: i == 1 ? 1.4 : 2, s: 1.1 * k, ph: i * 2 } }); if (i == 1) gem(p); } add(g + (n > 4 ? 1 : .4), .2, w, w); },
      spring() { add(1.4, .2, 3, 3, 0, { kind: 'spring', round: 1 }); gem(add(1.8, 5, 4.4, 4.4)); add(g, .2, w, w, 1); if (n > 4) { add(1.4, 0, 3, 3, 0, { kind: 'spring', round: 1 }); add(1.8, 5, 4.2, 4.2); } },
      clock() { for (let i = 0; i < (n > 4 ? 2 : 1); i++) { const p = add(1.6, .3, 11, 11, 0, { round: 1, hub: 1 }); spin(p, i || k > 1 ? [{ len: 4.9, s: (i ? -.95 : 1.05) * k, ph: i, two: 1 }] : [{ len: 4.9, s: 1.3 * k, ph: 0 }]); if (!i) gem(p, 0, 4.2); } },
      bigclock() { const L = []; for (let i = 0; i < 7; i++) L.push(add(1.6, .1, 3, 3, z3(i) * .7)); const m = L[3], q = { x: m.x - m.n * 4.6, y: m.y, z: m.z + m.c * 4.6 }; spin(q, [{ len: 14, s: .7 * k, ph: 0, two: 1 }]).big = 1; gem(L[4]); },
      props() { const p = add(1.6, .2, 24, 3.6, 0, { haz: (n > 4 ? [-7, 0, 7] : [-5, 5]).map((u, i) => ({ k: 'prop', u, s: (i % 2 ? -1.8 : 1.6) * k, ph: i })) }); gem(p, 3.5); },
      gates() { const p = add(1.6, .2, 24, 4, 0, { haz: (n > 4 ? [-8, -2.7, 2.7, 8] : [-6, 0, 6]).map((u, i) => ({ k: 'gate', u, s: .26 * k, ph: i * .37 })) }); gem(p, n > 4 ? 0 : 3); },
      bounce() { for (let i = 0; i < 3; i++) add(i ? 3.4 : 1.4, i ? 1.6 : .2, 3.2, 3.2, z3(i) * 1.1, { kind: 'spring', round: 1 }); gem(add(2, 3, 5, 5)); add(g, -.6, w, w); },
      climb() { climb(4, .75); climb(4.2, 3.4, { net: 1, zap: [[-1.6, 2.2]] }); gem(climb(4, .75), 1); add(1.6, -.2, w, w); },
      ladder() { climb(5, .75); add(1.6, .3, w, w, 1); gem(climb(n > 4 ? 6 : 4.5, .75), 1); },
      net() { climb(7, 3.4, { net: 1, zap: [[-1.4, 2.4], [1.5, 4.6]] }); gem(add(1.6, .3, w, w, -1)); if (n > 5) climb(8, 4.4, { net: 1, zap: [[-2.6, 2], [0, 3.8], [2.6, 5.6], [-2.6, 6]] }); },
      vanish() { for (let i = 0; i < n + 3; i++) { const p = van(g * .72, 3, 0); if (i == 3) gem(p); } },
      vanishz() { for (let i = 0; i < n + 4; i++) { const p = van(g * .72, 2.9, Math.sin(i * .9) * 2.2, .1); if (i == 5) gem(p); } },
      doors() { D3 = doors(40, [-12, 0, 12]); },
      glass() { glasses(6 + (lv.i > 14 ? 4 : 0)); },
      slide() { ride([[2.6, 0, 0], [6, -.3, 0], [13, -2.8, 0], [21, -6, 0], [28, -7.8, 0], [34, -8, 0]], 0); },
      spiral() { const t = [[3.4, 0, 0], [7.4, -.4, 0]]; for (let i = 0; i <= 8; i++) t.push([15.4 + Math.sin(i * PI / 4) * 8.5, -1.4 - i * .92, 8 - Math.cos(i * PI / 4) * 8.5]); t.push([22, -9.8, 0], [28, -10.3, 0], [33, -10.4, 0]); ride(t, 1); },
      beam() { beam(10); add(.4, 0, 3.6, 3.6); gem(beam(12, 0, { haz: [{ k: 'swing', u: 1, s: 1.5 * k, ph: 0 }] }), 4); add(.4, 0, 3.6, 3.6); },
      balls() { for (let i = 0; i < n; i++) { const p = ball(g * .9, 2.8, Math.sin(i * 1.3) * 1.2, .15); if (i == 2) gem(p); } },
      ballmove() { for (let i = 0; i < 4; i++) { const p = ball(1.8, 2.7, 0, .1, { mv: { a: i % 2 ? 'y' : 'v', amp: i % 2 ? .8 : 1.5, s: k, ph: i } }); if (i == 2) gem(p); } },
      swing() { const p = add(1.5, .1, 20, 5, 0, { haz: (n > 5 ? [-6, 0, 6] : [-5, 4]).map((u, i) => ({ k: 'swing', u, s: (1.4 + i * .15) * k, ph: i * 1.5 })) }); gem(p, 8); },
      end() { },
    };
    // Пързалка от последния чекпойнт: точките са [напред, нагоре, надясно]
    const ride = (pt, tube) => { const p = last(), X = p.x, Y = p.y, Z = p.z, c = Math.cos(h), s = Math.sin(h), q = pt.map(([f, u, v]) => [X + c * f - s * v, Y + u, Z + s * f + c * v]), e = pt[pt.length - 1]; p.sl = slides.length; slides.push(curve(q, tube)); const m = slides[p.sl].pos(slides[p.sl].len * .5); gems.push({ i: gems.length, x: m[0], y: m[1] + 1, z: m[2] }); at(X + c * (e[0] - 2), Y + e[1] - 1, Z + s * (e[0] - 2), h); cp(0, 0, null, 9); };
    at(-78, 17 + lv.plan.reduce((a, s) => a + (s == 'slide' ? 9 : s == 'spiral' ? 12 : 0), 0), -2, 0); zone = SEC[lv.plan[0]][0]; cp(0, 0, 0, 8).sign = `${lv.i + 1}. ${lv.name}`;
    let row = 0; lv.plan.concat('end').forEach((s, j) => {
      if (SEC[s]) zone = SEC[s][0];
      const all = [P, gems, spins, slides, cps], save = () => [all.map(a => a.length), x, y, z, h], from = save();
      run[s](); if (s != 'end' && s != 'slide' && s != 'spiral') cp(1.5, .2);
      // Ако трасето излиза от залата, първо завива на нов ред
      if (P.slice(from[0][0]).some(p => p.x < -86 || p.x > 119)) {
        const [q, a, b, c, d] = from; all.forEach((o, i) => o.length = q[i]); x = a; y = b; z = c; h = d; delete last().sl; glass.length = 0;
        const p = last(), r = p.w / 2; h = PI / 2; p.dir = h; x = p.x; z = p.z + r; for (let i = 0; i < 3; i++) add(1.5, .5, 3.4, 3.4); row++; cp(1.5, .5, row % 2 ? PI : 0);
        run[s](); if (s != 'end' && s != 'slide' && s != 'spiral') cp(1.5, .2);
      }
      for (const p of P.slice(from[0][0])) if (p.kind == 'cp') p.zone = zone; if (SEC[s]) { const c = cps.slice(from[0][4]), f = c.length > 1 ? P[c[0]] : P[cps[cps.length - 1 - c.length]]; f.tip = SEC[s][1]; } 
    });
    const q = P[cps[1]]; if (q.sl == null && q.dir == null) secret(q, 1);
  } else {
  // 1. Блокчетата
  at(-78, 13, -50, 0); const c0 = cp(0, 0, 0, 8);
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
  for (let i = 0; i < 3; i++) { const p = add(1.6, .3, 11, 11, 0, { round: 1, hub: 1 }); spin(p, i < 1 ? [{ len: 4.9, s: 1.3, ph: 0 }] : i < 2 ? [{ len: 4.9, s: -.95, ph: 1, two: 1 }] : [{ len: 4.9, s: 1.15, ph: 0, two: 1 }]); gem(p, 0, 4.2); }
  secret(cp(), 1);
  { const L = []; for (let i = 0; i < 8; i++) L.push(add(1.6, .1, 2.9, 2.9, (i % 2 ? 1 : -1) * .7)); const m = L[4], q = { x: m.x - m.c * 2.2 - m.n * 4.6, y: L[4].y, z: m.z - m.n * 2.2 + m.c * 4.6 }; const s = spin(q, [{ len: 19, s: .62, ph: 0, two: 1 }, { len: 12, s: -.95, ph: 1.4 }]); s.big = 1; gem(L[5]); }
  add(1.6, .2, 24, 3.6, 0, { haz: [{ k: 'prop', u: -7, s: 1.5, ph: 0 }, { k: 'prop', u: 0, s: -1.8, ph: 1 }, { k: 'prop', u: 7, s: 2.1, ph: 2 }] });
  add(1.8, .2, 3.4, 3.4, 1); add(1.8, .2, 3.4, 3.4, -1); add(1.8, .2, 3.4, 3.4, 1);
  cp(1.6, .3, PI / 2); corner(0);

  // 3. Стълби и решетки
  zone = 2; P[cps[cps.length - 1]].zone = 2;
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
  for (let i = 0; i < 9; i++) van(1.1, 3, 0);
  { const p = cp(1.4); secret(p, 1, 4, .3); }
  for (let i = 0; i < 10; i++) { const p = van(1.3, 2.9, Math.sin(i * .9) * 2.4, .1); if (i == 5) gem(p); }
  secret(cp(1.4), -1);
  for (let i = 0; i < 12; i++) { const p = van(i % 4 == 3 ? 2.2 : 1.4, 2.7, (i % 2 ? 1 : -1) * 1.3, .1); if (i == 7) gem(p); }
  cp(1.5, .2, PI / 2); corner(0, 0);

  // 5. Врати и стъкла: другите играчи знаят пътя
  zone = 4; P[cps[cps.length - 1]].zone = 4;
  D3 = doors(40, [-12, 0, 12]); secret(cp(1.2), 1);
  glasses(12); cp(1.4, 0);
  for (let i = 0; i < 2; i++) add(1.7, 0, 3.4, 3.4, i % 2 ? 1 : -1);
  const s0 = cp(1.6, .3, PI / 2);

  // 6. Пързалките: стъпваш в началото и летиш до следващия чекпойнт
  zone = 5; s0.zone = 5; s0.sl = 0;
  const X = s0.x, Y = s0.y, Z = s0.z;
  slides.push(curve([[X, Y, Z + 2.6], [X, Y - .3, Z + 6], [X - 4, Y - 2, Z + 14], [X - 16, Y - 6, Z + 20], [X - 32, Y - 11.5, Z + 17], [X - 48, Y - 17, Z + 19], [X - 60, Y - 20.6, Z + 20], [X - 65, Y - 21.4, Z + 20], [X - 70, Y - 21.6, Z + 20]], 0));
  at(X - 68, Y - 22.6, Z + 20, PI); const s1 = cp(0, 0, PI, 9); s1.sl = 1;
  { const a = s1.x - 3.4, b = s1.y, c = s1.z, pt = [[a, b, c], [a - 4, b - .4, c]]; for (let i = 0; i <= 8; i++) { const q = -PI / 2 + i * PI / 4, R = 8.5; pt.push([a - 12 - Math.sin(q + PI / 2) * R, b - 1.4 - i * .92, c - 8 + Math.cos(q + PI / 2) * R]); } const l = pt[pt.length - 1]; pt.length -= 0; pt.push([l[0] - 8, l[1] - 1.2, l[2] + 2], [a - 32, l[1] - 2.8, c + 8], [a - 40, l[1] - 3.4, c + 9], [a - 46, l[1] - 3.6, c + 9]); slides.push(curve(pt, 1)); const e = pt[pt.length - 1]; at(e[0] + 2.5, e[1] - 1, e[2], PI); }
  for (const [s, t] of [[0, .3], [0, .62], [1, .3], [1, .75]]) { const q = slides[s].pos(t * slides[s].len); gems.push({ i: gems.length, x: q[0], y: q[1] + 1, z: q[2] }); }
  cp(0, 0, PI / 2, 9); add(1.5, 0, 3.4, 3.4); add(1.5, 0, 3.4, 3.4);
  // 7. Греди и топки
  zone = 6; cp(1.5, 0, 0);
  beam(12); add(.4, 0, 3.6, 3.6); { const p = beam(13, 0, { haz: [{ k: 'swing', u: -2.5, s: 1.5, ph: 0, d: 5 }, { k: 'swing', u: 3.5, s: 1.7, ph: 2, d: 5 }] }); gem(p, .5, 0, 1.2); }
  secret(cp(.4), 1);
  for (let i = 0; i < 6; i++) { const p = ball(1.7, 3 - i * .08, Math.sin(i * 1.3) * 1.4, .15); if (i == 3) gem(p); }
  cp(1.6);
  for (let i = 0; i < 3; i++) ball(1.9, 2.6, 0, .1, { mv: { a: i % 2 ? 'y' : 'v', amp: i % 2 ? .8 : 1.6, s: 1.1, ph: i } });
  beam(9, 0); { add(.4, 0, 3.4, 3.4); beam(8, 0); }
  for (let i = 0; i < 5; i++) { const p = ball(1.9, 2.5, (i % 2 ? 1 : -1) * 1.2, .1); if (i == 2) gem(p); }
  cp(1.6);
  }

  // Краят: златният кръг те изстрелва високо, а оттам дълга пързалка се вие надолу до звездата
  const fin = starSlide(P[cps[cps.length - 1]], P, slides, curve); zone = 5;
  { const l = P[cps[cps.length - 1]]; l.tip = 'Застани в златния кръг!\nОтиваш на звездната пързалка'; at(fin.x - Math.cos(fin.h) * 3, fin.y, fin.z - Math.sin(fin.h) * 3, fin.h); const q = add(0, 0, 6, 6, 0, { kind: 'launch', th: 1 }); q.sl = slides.length; slides.push(fin.c); fin.c.fin = 1; fin.p = q; at(fin.C[0] - 7.5, fin.C[1], fin.C[2], 0); top = add(0, 0, 15, 15, 0, { kind: 'top', round: 1, th: 1.4 }); }

  // Долният парк: на пода на залата. Слиза се от синия кръг в началото на всяка зона, а стълбите връщат горе
  zone = LOW; at(-66, 1.3, -22.5, 0); const L0 = P.length, low = (...a) => { const p = add(...a); p.main = 0; return p; }, sq = { th: 1 };
  const base = low(0, 0, 14, 13, 0, { kind: 'base', ...sq });
  const lad = (p, v) => { const q = low(0, 0, 5.5, 5, 0, { kind: 'up', lad: 9, cw: .9, off: 1 }); q.h = p.h - Math.PI / 2; q.c = Math.cos(q.h); q.n = Math.sin(q.h); q.x = q.x0 = p.x + q.c * (6.5 + 2.75 + .75) - q.n * v; q.z = q.z0 = p.z + q.n * (6.5 + 2.75 + .75) + q.c * v; q.y = q.y0 = p.y + 9; return q; };
  lad(base, 0);
  const l1 = low(1.2, 0, 30, 9, 0, { ...sq, haz: [-10.5, -3.5, 3.5, 10.5].map(u => ({ k: 'line', u })) });
  low(1.4, 0, 3, 3, 0, { kind: 'spring', round: 1 }); const l2 = low(1.6, 5, 6, 6); low(1.6, 0, 3, 3, 0, { kind: 'spring', round: 1 }); const l3 = low(1.6, 5, 6, 6);
  low(1.8, -4, 3.6, 3.6, 1.5); low(1.8, -5, 4, 4);
  const l4 = low(1.4, -1, 11, 11, 0, { round: 1, hub: 1 }); spin(l4, [{ len: 4.9, s: 1.2, ph: 0 }]);
  const l5 = low(1.4, 0, 22, 6, 0, { ...sq, haz: [{ k: 'swing', u: -6, s: 1.5, ph: 0 }, { k: 'prop', u: 1, s: 1.7, ph: 0 }, { k: 'swing', u: 7.5, s: 1.8, ph: 1 }] });
  for (let i = 0; i < 4; i++) low(1.6, i ? .1 : .3, 2.8, 2.8, Math.sin(i * 1.6) * 1.3, { kind: 'ball', round: 1 });
  const lend = low(1.5, -.6, 14, 13, 0, { kind: 'base', ...sq, prize: 1 }); lad(lend, 0);
  [base, l1, l2, l3, l4, l5].forEach((p, i) => p.tk = i);   // редът, в който се минава трасето до подаръка
  gem(l1, 0, -3); gem(l1, 7, 3); gem(l2); gem(l3, 0, 0, 1.4); gem(l4, 0, 4.2); gem(l5, -2.5, 0); for (const v of [-2.5, 0, 2.5]) gem(lend, 1.5, v);
  // Синият кръг стои в задния ъгъл на първия чекпойнт на всяка зона
  const lowP = P.slice(L0), arenas = {}, pads = [], pad = (p, u, v, o) => pads.push({ p, x: p.x + p.c * u - p.n * v, y: p.y, z: p.z + p.n * u + p.c * v, ...o });
  {
    const spots = { orbs: [-44, -56], rope: [14, -56] };
    for (const k in spots) {
      const q = spots[k]; zone = LOW; at(q[0] - 15.5, 3, q[1], 0);
      const deck = low(0, 0, 8, 9, 0, { kind: 'base', free: 1, th: 1, title: GAMES[k][0], hue: GAMES[k][1] }), A = arenas[k] = { k, deck, x: q[0] + 4.5, y: 3, z: q[1], tiles: [] };
      if (k == 'tiles') for (let i = 0; i < 25; i++) { const t = low(0, 0, 4.4, 4.4, 0, { kind: 'tile', th: .6, off: 1, col: (i + (i / 5 | 0) * 2) % 5 }); t.x = t.x0 = q[0] - 7.5 + 2.2 + i % 5 * 4.4; t.z = t.z0 = q[1] + ((i / 5 | 0) - 2) * 4.4; A.tiles.push(t); }
      else A.p = low(0, 0, k == 'rope' ? 18 : 22, 22, 0, { kind: 'arena', th: 1, round: k == 'rope' ? 1 : 0, post: k == 'rope' ? 1 : 0 });
      if (k == 'rope') { A.x = A.p.x; A.spin = spin(A.p, [{ len: 8.6, s: 0, ph: 0 }]); A.spin.off = 1; A.spin.ang = 0; }
for (let i = 0; i < 6; i++) { at(q[0] - 21.5 + i, .5 + i * .5, q[1], 0); low(0, 0, 1, 7, 0, { th: .5 + i * .5, free: 1, hue: GAMES[k][1] }); }   // стъпала, качваш се пеша
      pad(deck, 1.6, 0, { act: 'play', to: A, hue: '#2fdc6a', name: 'Старт' });
    }
  }
  const PK = park({ P, low, at, haz: 1, pad, arenas, spin, curve, LOW });
  { const l = P[cps[cps.length - 1]]; pad(l, 0, 0, { act: 'star', to: fin.p, hue: '#ffcf1f', name: 'Към звездата' }); }
  const dives = pads, high = P.filter(p => p.zone != LOW), taken = [];
  // Стълба до пода има от началото на нивото, а после само там, където под нея е свободно. Синият кръг е до горния ѝ край
  // Истинските неща долу: за местата, където стълба трябва да има, макар да е вътре в нечия зона
  const rails = [PK.track].flatMap(q => [...Array(160).keys()].map(i => q.pos(i / 159 * q.len)));
  const off = (o, X, Z) => { const a = Math.abs((X - o.x) * o.c + (Z - o.z) * o.n) - o.w / 2, b = Math.abs((Z - o.z) * o.c - (X - o.x) * o.n) - (o.round ? o.w : o.d) / 2; return Math.hypot(Math.max(a, 0), Math.max(b, 0)); };   // разстояние до ръба на площадка
  const clear = (X, Z) => !P.some(o => o.zone == LOW && o.kind != 'floor' && off(o, X, Z) < 2.8) && !rails.some(q => Math.hypot(q[0] - X, q[2] - Z) < 4.5) && !PK.spots.some(q => Math.hypot(q.sx - X, q.sz - Z) < 3);
  const curved = slides.flatMap(c => [...Array(50).keys()].map(i => c.pos(i / 49 * c.len)));
  // Стълба до пода има при всеки чекпойнт. Избира се най-свободното място отстрани, по-близо до началото му.
  // Ако точно отдолу е заето, до стълбата води къс мост
  const ladder = p => {
    const a = p.dir == null ? p.h : p.dir, c = Math.cos(a), n = Math.sin(a), E = p.d / 2, spots = dives.filter(q => q.p.kind == 'floor'); let best = null;
    for (let M = 0; M <= 14 && !best; M += M ? 1 : 3) for (let u = -p.w / 2 + 2; u <= p.w / 2 - 1.9; u += .5) for (const k of [-1, 1, 0]) {
      // отляво, отдясно или зад чекпойнта
      const e = E + M, H = k ? Math.atan2(c * k, -n * k) : a + Math.PI, C = Math.cos(H), N = Math.sin(H), on = v => k ? [p.x + c * u + C * v, p.z + n * u + N * v] : [p.x - n * u + C * v, p.z + c * u + N * v], [X, Z] = on(e + .8), [fx, fz] = on(e + 5), r = on(e - 1.25);
      if (p.cp == cps.length - 1 && Math.abs(u) < 1) continue;   // горе да не стъпиш право в кръга към звездата
      if (X < -88 || X > 122 || Z < -70 || Z > 92 || !clear(X, Z) || spots.some(q => Math.hypot(q.x - X, q.z - Z) < 4.5) || taken.some(q => Math.hypot(q[0] - X, q[1] - Z) < 8)) continue;
      if (dives.some(q => q.p == p && Math.hypot(q.x - r[0], q.z - r[1]) < 2.2) || high.some(o => o != p && o.y < p.y + 3 && off(o, X, Z) < 2.6 + (o.mv ? 3 : 0)) || curved.some(q => q[1] < p.y + 3 && Math.hypot(q[0] - X, q[2] - Z) < 4)) continue;
      if (M && [...Array(M).keys()].some(i => { const [a, b] = on(E + i + .5); return high.some(o => o != p && Math.abs(o.y - p.y) < 5 && off(o, a, b) < 2 + (o.mv ? 3 : 0)) || curved.some(q => Math.abs(q[1] - p.y) < 5 && Math.hypot(q[0] - a, q[2] - b) < 4); })) continue;
      const cost = (k ? (u + p.w / 2) * .3 : 2 + Math.abs(u) * .3) + (freeAt(X, Z, 1.5) ? 0 : 4) + (clear(fx, fz) ? 0 : 6);
      if (!best || cost < best.cost) best = { cost, M, b: on(E), m: on(e), r, X, Z, h: H + Math.PI };
    }
    if (!best) return 0;
    const z0 = zone; let q = p; if (best.M) { zone = p.zone; at(best.b[0], p.y, best.b[1], best.h + Math.PI); q = add(0, 0, best.M, 3, 0, { main: 0, cp: p.cp }); high.push(q); }
    zone = LOW; at(best.m[0], p.y - .03, best.m[1], best.h); const l = low(0, 0, 4, 3, 0, { kind: 'link', lad: p.y - .03, cw: .9, th: .5, free: 1, to: q }); zone = z0;
    taken.push([best.X, best.Z]); dives.push({ p: q, x: best.r[0], y: p.y, z: best.r[1], ladder: l }); return 1;
  };
  for (const i of cps) ladder(P[i]);

  for (const p of P) if (p.main == null) p.main = 1;
  const W = { lv, P, gems, spins, slides, cps, glass, doors: D3, top, seed, dives, base, lend, low: P.filter(p => p.zone == LOW), high: P.filter(p => p.zone != LOW), arenas, park: PK, fin, clear };
  W.route = P.filter(p => p.main); W.route.forEach((p, i) => p.ri = i);
  // Пътят на другите играчи: през верните врати, после по верните стъкла
  const wp = [], L = (p, u, v = 0) => [p.x + p.c * u - p.n * v, p.y, p.z + p.n * u + p.c * v];
  if (D3) { wp.push([...L(D3, -19.5, 0), 0]); for (const w of D3.walls) { const v = (w.ok - 1) * 3.6; wp.push([...L(D3, w.u - 2.2, v), 0], [...L(D3, w.u + 1.6, v), 0]); } wp.push([...L(D3, 18.6), 0]); }
  if (glass.length) { const j = cps.findIndex(i => i > glass[0].i), a = P[cps[j - 1]], b = P[cps[j]], e = a.w / 2 - 3.5; wp.push([...L(a, -2.4 - e), 1], [...L(a, 2.9 + e), 0]); for (const p of glass) wp.push([...L(p, 0), 1]); wp.push([...L(b, -1.6), 1], [...L(b, 2.6), 0]); }
  W.mate = D3 || glass[0] || null; if (!W.mate) return W;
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
export function curve(pt, tube) {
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
// Лазерна врата: 0 изгасена, 1 предупреждава, 2 свети
export const gateAt = (h, t) => { const q = (t * h.s + h.ph) % 1; return q < .5 ? 0 : q < .6 ? 1 : 2; };
export const propAt = (h, t) => t * h.s + h.ph;
const dA = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), turn = (a, b, m) => a + Math.max(-m, Math.min(m, dA(a, b)));
const place = (p, t) => { const m = p.mv, q = Math.sin(t * m.s + m.ph) * m.amp, x = p.x, y = p.y, z = p.z; p.x = p.x0 + (m.a == 'u' ? p.c * q : m.a == 'v' ? -p.n * q : 0); p.z = p.z0 + (m.a == 'u' ? p.n * q : m.a == 'v' ? p.c * q : 0); p.y = p.y0 + (m.a == 'y' ? q : 0); if (m.a == 'o' || m.a == 'w') { const a = t * m.s + m.ph; if (m.a == 'o') { p.x = m.cx + Math.cos(a) * m.r; p.z = m.cz + Math.sin(a) * m.r; p.y = p.y0 + Math.sin(a * 3) * m.amp; } else { p.x = m.cx + Math.cos(a) * m.r; p.y = m.cy + Math.sin(a) * m.r; } } p.dx = p.x - x; p.dy = p.y - y; p.dz = p.z - z; };

export function start(W, cp = 0) {
  const s = { W, t: 0, time: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: null, coyote: 0, buf: 0, cp, yaw: 0, face: 0, ev: [], dead: 0, won: 0, falls: 0, lastY: 0, hold: 1, calm: 0, climb: 0, slide: null, safe: null, from: null, dive: 0, prize: 0, tk: 0, run: -1, game: null, got: new Set(), zone: 0, hi: 0 };
  for (const p of W.P) if (p.mv) place(p, 0); spawn(s); return s;
}
// Връща героя там, откъдето е паднал: на последната платформа, преди капана. В началото и при „Продължи“ е на чекпойнта
export function spawn(s) {
  const c = s.W.P[s.W.cps[s.cp]], o = s.safe || { p: c, u: 0, v: 0 }, p = o.p, h = p.dir == null ? p.h : p.dir, cl = (x, m) => Math.max(-m, Math.min(m, x));
  let u = 0, v = 0;
  if (!s.safe) { const a = h - p.h; u = -Math.cos(a) * .8; v = -Math.sin(a) * .8; }
  else if (p.haz.length || p.hub) { const b = p.haz.filter(q => q.u + 1.2 < o.u).pop(); u = b ? b.u + 1.5 : -p.w / 2 + 1; }
  else if (p.kind != 'ball') { u = cl(o.u, Math.max(0, p.w / 2 - .9)); v = p.kind == 'beam' ? 0 : cl(o.v, Math.max(0, p.d / 2 - .9)); if (p.walls) for (const w of p.walls) if (Math.abs(u - w.u) < 1.4) u = w.u + (o.u < w.u ? -1.4 : 1.4); }
  if (p.kind == 'floor') { u = o.u; v = o.v; }
  Object.assign(s, { x: p.x + p.c * u - p.n * v, y: p.y, z: p.z + p.n * u + p.c * v, vx: 0, vy: 0, vz: 0, g: p, lastY: p.y, dead: 0, buf: 0, climb: 0, hold: 1, calm: 0, slide: null, zone: p.zone, hi: 0, safe: { p, u, v, yaw: o.yaw } });
  s.ride = null; s.fly = 0; s.open = p.free ? 1 : 0; if (!(p.free && s.zone == LOW && o.yaw != null)) s.yaw = s.face = s.want = h; for (const q of s.W.P) if (q.kind == 'vanish') { q.on = 1; q.tt = 0; }
}
// Полет по дъга до друга платформа
function flight(s, p, h, air = 3.2) {
  const a = [s.x, s.y, s.z], b = [p.x, p.y, p.z], m = Math.max(a[1], b[1]) + (air < 2 ? 2 : 5), k = t => a[0] + (b[0] - a[0]) * t, q = t => a[2] + (b[2] - a[2]) * t, d = a[1] > b[1];
  const c = curve([a, [k(.08), a[1] + 4, q(.08)], [k(.45), d ? m - 2 : m * .8 + a[1] * .2, q(.45)], [k(.85), d ? b[1] + (a[1] - b[1]) * .4 + 4 : m, q(.85)], [b[0], b[1] + 3.5, b[2]], b], 0);
  s.slide = { c, s: 0, v: 0, lat: 0, air, h, zone: p.zone == null ? LOW : p.zone }; s.g = null;
}
// Малките игри
const any = n => Math.random() * n | 0;
export function finish(s, ok) { const { A } = s.game; s.res = { k: A.k, score: Math.floor(s.game.score), ok }; s.game = null; if (A.ground) { s.ev.push('gend'); return; } A.deck.on = 1; for (const t of A.tiles) { t.on = 1; t.tt = 0; } if (A.spin) A.spin.off = 1; s.safe = { p: A.deck, u: -1, v: 0 }; s.ev.push('gend'); }
function play(s, dt) {
  const G = s.game, A = G.A; G.t += dt; if (G.t < 0 || s.dead) return;
  if (A.ground) return parkPlay(s, dt, finish);
  if (G.k == 'orbs') {
    while (G.orbs.length < 3) { let x, z; do { x = A.x + (Math.random() - .5) * 19; z = A.z + (Math.random() - .5) * 19; } while (Math.hypot(x - s.x, z - s.z) < 5 || G.orbs.some(o => Math.hypot(o.x - x, o.z - z) < 4)); G.orbs.push({ x, y: A.y + 1, z, gold: ++G.n % 5 == 0 }); }
    G.orbs = G.orbs.filter(o => { if (Math.hypot(o.x - s.x, o.z - s.z) > 1.35 || s.y > A.y + 2.2) return 1; G.score += o.gold ? 3 : 1; s.gem = [o.x, o.y, o.z]; s.ev.push('gorb'); });
    if (G.t > 30) finish(s, 1);
  } else if (G.k == 'rope') {
    const q = A.spin; if (q.off) { q.off = 0; q.ang = Math.atan2(s.z - q.z, s.x - q.x) + .8; }
    { const dx = s.x - q.x, dz = s.z - q.z, r = Math.hypot(dx, dz) || .01; if (r < 1.7) { s.x = q.x + dx / r * 1.7; s.z = q.z + dz / r * 1.7; } }   // в средата има стълб
    q.ang += Math.min(3.6, 1.3 + G.t * .045) * dt; G.score = G.t;
  } else {
    // показва цвят, другите плочки падат, после всичко се разбърква
    if (!G.ph) { G.ph = 1; G.end = G.t + Math.max(1.7, 4.2 - G.score * .25); do G.col = any(TILE.length); while (G.col == G.old); G.old = G.col; s.ev.push('gcall'); }
    else if (G.ph == 1 && G.t > G.end) { G.ph = 2; G.end = G.t + 1.7; for (const t of A.tiles) if (t.col != G.col) { t.on = 0; if (s.g == t) s.g = null; } s.ev.push('drop'); }
    else if (G.ph == 2 && G.t > G.end) { G.score++; G.ph = 0; const c = A.tiles.map(t => t.col); for (let i = 24; i; i--) { const j = any(i + 1); [c[i], c[j]] = [c[j], c[i]]; } A.tiles.forEach((t, i) => { t.on = 1; t.col = c[i]; }); s.ev.push('gorb'); s.gem = [s.x, s.y + 1.5, s.z]; }
  }
}
const die = (s, fell) => { if (s.dead || s.won) return; s.dead = .6; if (s.zone != LOW) s.falls++; if (s.game) finish(s); s.g = null; s.climb = 0; if (!fell) s.vy = 8; s.vx = s.vz = 0; s.ev.push(fell ? 'fall' : 'die'); };

// inp: mx (надясно), my (напред), jump (задържан), tap (натиснат току-що), cam (завъртане на камерата)
// Бутонът „Към пода“: най-близкото свободно място точно отдолу
export function toFloor(s) {
  if (s.zone == LOW || s.dead || s.won) return 0; const F = s.W.park.floor, ok = (x, z) => x > -88 && x < 122 && z > -70 && s.W.clear(x, z) && !s.W.dives.filter(q => q.p == F).some(q => Math.hypot(q.x - x, q.z - z) < 3.5);
  let x = s.x, z = s.z; find: for (let r = 0; r < 90; r += 3) for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI, X = s.x + Math.cos(a) * r, Z = s.z + Math.sin(a) * r; if (ok(X, Z)) { x = X; z = Z; break find; } }
  s.from = P0(s.W, s); const [u, v] = local(F, x, z), y0 = Math.atan2(20 - z, 17 - x); let yaw = y0, bs = -1;
  for (let i = 0; i < 16; i++) { const a = y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, n = [2, 4, 6, 8, 10, -3, -6].filter(d => s.W.clear(x - Math.cos(a) * d, z - Math.sin(a) * d)).length; if (n > bs) { bs = n; yaw = a; } }   // камерата отзад да вижда
  Object.assign(s, { x, z, y: 0, lastY: 0, vx: 0, vy: 0, vz: 0, g: F, zone: LOW, open: 1, slide: null, ride: null, climb: 0, fly: 0, dive: 0, hi: 0, hold: 0, calm: .6, warp: 1, yaw, want: yaw, face: yaw, safe: { p: F, u, v, yaw } }); s.ev.push('pop'); return 1;
}
const P0 = (W, s) => W.P[W.cps[s.cp]];
export function step(s, inp, dt) {
  const W = s.W, P = s.zone == LOW ? W.low : W.high; s.t += dt;
  if (s.down > 0) { s.down -= dt; inp = { ...inp, mx: 0, my: 0, jump: false, tap: false }; if (s.down <= 0) s.hit = 0; }   // уцелен от робота: лежи и не може да мърда
  if (s.hold && !s.dead && (Math.abs(inp.mx) + Math.abs(inp.my) > .15 || inp.jump || inp.tap)) { s.hold = 0; s.calm = 1; if (s.g && s.g.kind == 'vanish') s.g.tt = .001; }
  s.calm = Math.max(0, s.calm - dt); const calm = s.hold || s.calm > 0;
  for (const p of W.P) {
    if (p.mv) place(p, s.t);
    if (p.tt) { p.tt += dt; if (p.on && p.tt > (p.kind == 'glass' ? .05 : .5)) { p.on = 0; s.ev.push(p.kind == 'glass' ? 'break' : 'drop'); if (s.g == p) s.g = null; } if (!p.on && p.kind == 'vanish' && p.tt > 2.8) { p.on = 1; p.tt = 0; } }
  }
  if (s.game) play(s, dt);
  if (s.zone == LOW) parkStep(s, inp, dt);
  const walls = W.doors ? W.doors.walls : []; for (const w of walls) w.hit += dt;
  if (W.doors) for (let k = 0; k < 2; k++) { const n = npc(W, s.t + k * W.walkT / 2), [u, v] = local(W.doors, n.x, n.z); for (const w of W.doors.walls) { const near = Math.abs(u - w.u) < 1.3 && Math.abs(n.y - W.doors.y) < 2; if (near) w.open = 1; } }
  for (const w of walls) w.open = Math.max(0, w.open - dt * 1.1);
  if (s.dead) { s.dead -= dt; s.vy -= G * dt; s.y += s.vy * dt; if (s.dead <= 0) { spawn(s); s.ev.push('spawn'); } return; }
  if (s.won) s.won += dt; else if (s.zone != LOW) s.time += dt;   // долу времето на нивото спира

  // Кристалите
  if (!s.won) for (const g of W.gems) if (!s.got.has(g.i)) { const o = g.p ? [g.p.x - g.p.x0, g.p.y - g.p.y0, g.p.z - g.p.z0] : [0, 0, 0]; if (Math.hypot(g.x + o[0] - s.x, (g.y + o[1] - s.y - .8) * .8, g.z + o[2] - s.z) < 1.25) { s.got.add(g.i); s.ev.push('gem'); s.gem = [g.x, g.y, g.z]; } }

  if (s.ride) return parkRide(s, inp, dt);
  // Пързалка: води сама, с пръст се накланяш наляво и надясно
  if (s.slide) {
    const o = s.slide, c = o.c; if (o.air) o.v = c.len / o.air * (.35 + 1.3 * Math.sin(Math.PI * Math.min(1, o.s / c.len + .02))); else o.v = Math.min(19, o.v + 16 * dt); o.s += o.v * dt; o.lat += (inp.mx * 1.15 - o.lat) * Math.min(1, dt * 5);
    const q = c.pos(o.s), d = c.dir(o.s), l = Math.hypot(d[0], d[2]) || 1, rx = -d[2] / l, rz = d[0] / l;
    if (o.air) o.lat = 0;
    s.x = q[0] + rx * o.lat; s.z = q[2] + rz * o.lat; s.y = q[1] + .12 + o.lat * o.lat * .3; s.face = Math.atan2(d[2], d[0]); s.yaw = turn(s.yaw, s.face, 5 * dt); s.lastY = s.y; s.g = null; s.pitch = Math.asin(d[1]);
    if (o.s >= c.len && o.air) { s.slide = null; s.zone = o.zone; s.open = 0; s.vx = s.vz = 0; s.vy = -1; s.y += .25; s.lastY = s.y; s.calm = 1; s.want = s.yaw = s.face = o.h; s.ev.push('jump'); return; }
    if (o.s >= c.len && c.fin) { s.slide = null; s.g = W.top; s.y = s.lastY = W.top.y; s.zone = W.top.zone; s.vx = s.vz = 0; s.won = .001; s.ev.push('win'); return; }
    if (o.s >= c.len) { s.slide = null; s.vx = d[0] * 9; s.vz = d[2] * 9; s.vy = 2.5; s.ev.push('jump'); }
    return;
  }
  if (s.g) { s.x += s.g.dx; s.y = s.g.y; s.z += s.g.dz; }
  if (s.g) { s.open = s.g.free ? 1 : 0; s.fly = 0; }
  const next = s.g && (s.g.dir == null ? s.g.h : s.g.dir); if (s.g) { s.want = next; s.hi = s.g.hi || s.zone == LOW && s.hi2 ? 1 : 0; s.zone = s.g.zone; }
  if (s.open) { if (Math.hypot(inp.mx, inp.my) > .2) s.yaw += inp.mx * (inp.my < -.3 ? .9 : 1.5) * dt; s.want = s.yaw; } else s.yaw = turn(s.yaw, s.want, 2.2 * dt);
  const a = s.yaw + (inp.cam || 0), fx = Math.cos(a), fz = Math.sin(a); let wx = 0, wz = 0;
  if (!s.won) { wx = (fx * inp.my - fz * inp.mx) * SPEED; wz = (fz * inp.my + fx * inp.mx) * SPEED; }
  const acc = (s.fly ? 0 : s.g ? 70 : 42) * dt, ex = wx - s.vx, ez = wz - s.vz, el = Math.hypot(ex, ez);
  if (el > acc) { s.vx += ex / el * acc; s.vz += ez / el * acc; } else { s.vx = wx; s.vz = wz; }
  if (Math.hypot(wx, wz) > .5) s.face = turn(s.face, Math.atan2(wz, wx), 14 * dt);

  // Катерене: залепваш се за стълбата и държиш напред
  s.climb = 0;
  for (const p of P) if (p.lad && s.y < p.y - .02 && s.y > p.y - p.lad - .6) {
    const [u, v] = local(p, s.x, s.z), e = -p.w / 2; if (Math.abs(v) > p.cw + .5 || u < e - .95 || u > e + .5) continue;
    const push = wx * p.c + wz * p.n, lat = wz * p.c - wx * p.n; if (s.g && push < 1) break;
    if (p.to) continue;   // по стълбите от чекпойнтите само се слиза, а долу те не се виждат
    if (p.zap && !calm) for (const [zv, zy] of p.zap) if (Math.abs(v - zv) < .95 && s.y + .8 > p.y - p.lad + zy - .75 && s.y + .8 < p.y - p.lad + zy + .75) return die(s);
    s.climb = push > 1 ? 1 : push < -1 ? -1 : .01; s.g = null; s.vy = 0; s.coyote = 0; s.y += (push > 1 ? 5.4 : push < -1 ? -4 : 0) * dt; s.lastY = s.y;
    const back = u - (e - .5), l = p.net ? lat * .55 : -v * 4; s.x -= p.c * back; s.z -= p.n * back; s.vx = -p.n * l; s.vz = p.c * l;
    if (p.net && Math.abs(v) > p.cw && Math.sign(l) == Math.sign(v)) s.vx = s.vz = 0;
    s.face = turn(s.face, p.h, 14 * dt); if (s.open) s.yaw = turn(s.yaw, p.h, 2.5 * dt);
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
      else if (q.k == 'gate') { if (near < .3 && gateAt(q, s.t) == 2 && s.y < p.y + 3 && s.y > p.y - .3) return die(s); }
      else if (q.k == 'swing') { if (near < .75 && Math.abs(v - ballAt(q, s.t)) < .8 && Math.abs(s.y - p.y) < 1.6) return die(s); }
      else if (q.k == 'prop' && near < .32 && s.y > p.y - .5) { const an = propAt(q, s.t); for (let b = 0; b < 2; b++) { const w = an + b * Math.PI, by = p.y + 3.4 - s.y - .8, dx = Math.sin(w), dy = -Math.cos(w), k = v * dx + -by * dy; if (k > 0 && k < 3.5 && Math.abs(v * dy - -by * dx) < .62) return die(s); } }
    }
    if (!inside(p, u, v, p.kind == 'beam' ? .22 : .28)) continue;
    if (s.g == p) { g = p; break; }
    if (!s.g && s.vy <= 0 && prev >= p.y - Math.max(0, p.dy) - .4 && s.y <= p.y) g = p;
  }
  // Стрелките на часовника
  if (!calm && !s.won) for (const q of W.spins) if (!q.off && (q.zone == LOW) == (s.zone == LOW) && s.y < q.y + .22 && s.y + PH > q.y) { const dx = s.x - q.x, dz = s.z - q.z, r = Math.hypot(dx, dz); for (const b of q.hands) if (r < b.len + .2 && (r > .4 || q.ang != null)) { const w = q.ang == null ? s.t * b.s + b.ph : q.ang, k = dx * Math.cos(w) + dz * Math.sin(w), o = Math.abs(dz * Math.cos(w) - dx * Math.sin(w)); if (o < .42 && (b.two || k > 0)) return die(s); } }
  if (g && g != s.g) {
    s.y = g.y; s.lastY = g.y;
    if (g.kind == 'spring') { s.vy = g.pow || SPRING; s.g = null; s.coyote = 0; g.hit = s.t; s.ev.push('spring'); }
    else {
      s.ev.push(s.vy < -8 ? 'land' : 'soft'); s.vy = 0; s.g = g;
      if ((g.kind == 'vanish' || g.kind == 'glass' && !g.ok) && !g.tt) g.tt = .001; if (g.kind == 'glass' && g.ok) g.lit = 1;
      if (g.cp > s.cp) { s.cp = g.cp; s.ev.push('cp'); }
    }
  } else if (!g && s.g) { s.g = null; s.vy = 0; }
  if (s.g && !(s.g.kind == 'glass' && !s.g.ok)) { const [u, v] = local(s.g, s.x, s.z); s.safe = { p: s.g, u, v, yaw: s.yaw }; }
  if (s.g && s.g.sl != null && (s.g.cp == s.cp || s.g.kind == 'launch')) { const c = W.slides[s.g.sl], q = c.pos(0); if (Math.hypot(q[0] - s.x, q[2] - s.z) < (s.g.kind == 'launch' ? 3 : 1.5)) { const d = c.dir(1); s.slide = { c, s: 0, v: 7, lat: 0 }; if (s.g.kind != 'launch') s.zone = 5; s.ev.push('slide'); s.g = null; return; } }
  // Долният парк: надолу през синия кръг, нагоре през „Нагоре“
  const pd = s.g && !s.game && W.dives.find(d => d.p == s.g && Math.hypot(d.x - s.x, d.z - s.z) < .85); s.pad = pd || null; s.dive = pd ? s.dive + dt : 0;
  if (s.dive > .75) {
    s.dive = 0; s.pad = null; const A = pd.to, D = A && A.deck;
    if (pd.act == 'star') { flight(s, pd.to, pd.to.h, 2.6); s.ev.push('dive'); }
    else if (pd.act == 'up') { const p = s.from || P0(W, s); flight(s, p, p.dir == null ? p.h : p.dir); s.ev.push('back'); }
    else if (pd.act == 'play' && A.ground) { s.game = { A, k: A.k, t: -3.3, score: 0, orbs: [], n: 0 }; s.ev.push('gstart'); }
    else if (!pd.act) { s.from = s.g.cp == null ? s.g : W.P[W.cps[s.g.cp]]; s.ride = { k: 'ladder', p: pd.ladder }; s.zone = LOW; s.g = null; s.ev.push('ladder'); }
    else { flight(s, A.spin ? { x: A.x - 5, y: A.y, z: A.z } : A, 0, 1.3); s.game = { A, k: A.k, t: -3.3, score: 0, orbs: [], n: 0 }; D.on = 0; for (const t of A.tiles) t.on = 1; s.ev.push('gstart'); }
  }
  if (s.g && s.g.kind == 'link') { const l = s.g, p = l.to; s.x = l.x + l.c; s.z = l.z + l.n; s.vx = s.vz = 0; s.g = p; s.zone = p.zone; s.open = 0; s.y = s.lastY = p.y; s.want = p.h; s.safe = null; }
  if (s.g && s.g.kind == 'up') { const p = s.from || P0(W, s); flight(s, p, p.dir == null ? p.h : p.dir); s.ev.push('back'); }
  if (s.g && s.g.prize && !s.prize && Math.abs(s.x - s.g.x) + Math.abs(s.z - s.g.z) < 9) { s.prize = 1; s.ev.push('prize'); }
  if (s.g && s.g.kind == 'top' && !s.won && Math.hypot(s.x - s.g.x, s.z - s.g.z) < 2.6) { s.won = .001; s.ev.push('win'); }
  if (!s.won && (s.zone == LOW ? s.game && !s.game.A.ground && s.game.t > 0 && s.g && s.g.kind == 'floor' : s.y < s.lastY - FALL || s.y < .4)) die(s, 1);
}
