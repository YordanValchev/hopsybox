// Правилата на шаха. Полетата са 0..63, 0 е a8, 63 е h1. Белите са главни букви, черните са малки.
export const START = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR';
export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const side = c => c === '.' ? '' : c < 'a' ? 'w' : 'b';
export const kind = c => c.toLowerCase();
export const other = t => t === 'w' ? 'b' : 'w';
const LINES = [[0, 1], [0, -1], [1, 0], [-1, 0]], DIAGS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
export const DIRS = { r: LINES, b: DIAGS, q: [...LINES, ...DIAGS], k: [...LINES, ...DIAGS], n: JUMPS };
const step = (s, [dr, dc]) => { const r = (s >> 3) + dr, c = (s & 7) + dc; return r < 0 || r > 7 || c < 0 || c > 7 ? -1 : r * 8 + c; };

export const start = () => ({ b: [...START], turn: 'w', castle: 'KQkq', ep: -1, half: 0 });

/** Всички полета, от които цветът by напада полето s. */
export function attackers(b, s, by) {
  const out = [], mine = k => by === 'w' ? k.toUpperCase() : k;
  for (const d of JUMPS) { const t = step(s, d); if (t >= 0 && b[t] === mine('n')) out.push(t); }
  for (const d of DIRS.q) {
    const slide = d[0] && d[1] ? 'b' : 'r';
    for (let t = step(s, d), n = 1; t >= 0; t = step(t, d), n++) {
      if (b[t] === '.') continue;
      if (b[t] === mine('q') || b[t] === mine(slide) || n === 1 && b[t] === mine('k')) out.push(t);
      break;
    }
  }
  const back = by === 'w' ? 1 : -1;
  for (const dc of [-1, 1]) { const t = step(s, [back, dc]); if (t >= 0 && b[t] === mine('p')) out.push(t); }
  return out;
}
export const kingAt = (b, t) => b.indexOf(t === 'w' ? 'K' : 'k');
export const inCheck = (g, t = g.turn) => attackers(g.b, kingAt(g.b, t), other(t)).length > 0;

/** Ходове по движението на фигурата, без проверка дали царят остава в шах. */
export function pseudo(g, from) {
  const { b } = g, p = b[from], t = side(p), k = kind(p), out = [];
  const add = (to, x = {}) => out.push({ from, to, ...x });
  if (k === 'p') {
    const f = t === 'w' ? -1 : 1, home = t === 'w' ? 6 : 1, last = t === 'w' ? 0 : 7;
    const put = (to, x) => { if (to >> 3 === last) for (const promo of 'qrbn') add(to, { ...x, promo }); else add(to, x); };
    const one = step(from, [f, 0]);
    if (one >= 0 && b[one] === '.') { put(one); const two = from + 16 * f; if (from >> 3 === home && b[two] === '.') add(two, { two: 1 }); }
    for (const dc of [-1, 1]) {
      const to = step(from, [f, dc]);
      if (to < 0) continue;
      if (b[to] !== '.' && side(b[to]) !== t) put(to);
      else if (to === g.ep && t === g.turn) add(to, { ep: from + dc });
    }
    return out;
  }
  for (const d of DIRS[k]) for (let to = step(from, d); to >= 0; to = step(to, d)) {
    if (side(b[to]) !== t) add(to);
    if (b[to] !== '.' || k === 'n' || k === 'k') break;
  }
  if (k === 'k') for (const wing of 'kq') if (castleBlock(g, t, wing) === '') add(wing === 'k' ? from + 2 : from - 2, { castle: wing });
  return out;
}

/** Защо рокадата не може: '' ако може, иначе 'moved' | 'between' | 'check' | 'through'. */
export function castleBlock(g, t, wing) {
  if (!g.castle.includes(t === 'w' ? wing.toUpperCase() : wing)) return 'moved';
  const k = kingAt(g.b, t), foe = other(t);
  if ((wing === 'k' ? [1, 2] : [-1, -2, -3]).some(d => g.b[k + d] !== '.')) return 'between';
  if (attackers(g.b, k, foe).length) return 'check';
  return (wing === 'k' ? [1, 2] : [-1, -2]).some(d => attackers(g.b, k + d, foe).length) ? 'through' : '';
}

const RIGHTS = { 0: 'q', 4: 'kq', 7: 'k', 56: 'Q', 60: 'KQ', 63: 'K' };
export function apply(g, m) {
  const b = g.b.slice(), p = b[m.from], hit = b[m.to] !== '.' || m.ep !== undefined;
  b[m.to] = m.promo ? (side(p) === 'w' ? m.promo.toUpperCase() : m.promo) : p;
  b[m.from] = '.';
  if (m.ep !== undefined) b[m.ep] = '.';
  if (m.castle) { const [a, z] = m.castle === 'k' ? [m.to + 1, m.to - 1] : [m.to - 2, m.to + 1]; b[z] = b[a]; b[a] = '.'; }
  let castle = g.castle;
  for (const s of [m.from, m.to]) for (const c of RIGHTS[s] || '') castle = castle.replace(c, '');
  return { b, turn: other(g.turn), castle, ep: m.two ? (m.from + m.to) / 2 : -1, half: hit || kind(p) === 'p' ? 0 : g.half + 1 };
}
export const taken = (g, m) => m.ep !== undefined ? m.ep : g.b[m.to] !== '.' ? m.to : -1;
export const safe = (g, m) => !inCheck(apply(g, m), g.turn);
export const legalFrom = (g, from) => side(g.b[from]) === g.turn ? pseudo(g, from).filter(m => safe(g, m)) : [];
export function legal(g) { const out = []; for (let s = 0; s < 64; s++) if (side(g.b[s]) === g.turn) out.push(...legalFrom(g, s)); return out; }

/** Еднаква позиция: същите фигури, същият на ход, същите права. */
export const key = g => g.b.join('') + g.turn + g.castle + (g.ep >= 0 && legal(g).some(m => m.ep !== undefined) ? g.ep : '');

/** '' | 'mate' | 'stalemate' | 'material' | 'fifty' | 'repeat' */
export function result(g, keys = []) {
  if (!legal(g).length) return inCheck(g) ? 'mate' : 'stalemate';
  const men = g.b.map((p, s) => [kind(p), (s >> 3) + s & 1]).filter(([k]) => k !== '.' && k !== 'k');
  if (!men.length || men.length === 1 && 'bn'.includes(men[0][0]) || men.every(([k, c]) => k === 'b' && c === men[0][1])) return 'material';
  if (g.half >= 100) return 'fifty';
  return keys.filter(k => k === keys[keys.length - 1]).length >= 3 ? 'repeat' : '';
}

/** Колко точки печели този на ход, ако двамата само взимат фигури (или спрат). */
function gain(g, alpha, beta, depth) {
  if (alpha < 0) alpha = 0;
  if (alpha >= beta || !depth) return alpha;
  for (const m of captures(g)) {
    if (!safe(g, m)) continue;
    const v = worth(g, m) - gain(apply(g, m), worth(g, m) - beta, worth(g, m) - alpha, depth - 1);
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return alpha;
}
const worth = (g, m) => { const s = taken(g, m); return (s < 0 ? 0 : VALUE[kind(g.b[s])]) + (m.promo ? VALUE[m.promo] - 1 : 0); };
function captures(g) {
  const out = [];
  for (let s = 0; s < 64; s++) if (side(g.b[s]) === g.turn) for (const m of pseudo(g, s)) if (taken(g, m) >= 0) out.push(m);
  return out.sort((x, y) => VALUE[kind(g.b[taken(g, y)])] * 10 - VALUE[kind(g.b[y.from])] - VALUE[kind(g.b[taken(g, x)])] * 10 + VALUE[kind(g.b[x.from])]);
}
/** Изгодните взимания за този на ход, най-доброто е първо: { m, victim, v }. */
export function threats(g, min = 1) {
  return captures(g).filter(m => safe(g, m))
    .map(m => ({ m, victim: taken(g, m), v: worth(g, m) - gain(apply(g, m), -99, 99, 5) }))
    .filter(x => x.v >= min).sort((x, y) => y.v - x.v);
}
/** Предупреждение за начинаещи: null, { mate: m } или { m, victim }. */
export function danger(g, m) {
  const after = apply(g, m);
  if (!legal(after).length) return null;
  const mateIn = p => legal(p).find(r => { const n = apply(p, r); return inCheck(n) && !legal(n).length; });
  const mate = mateIn(after);
  // Предупреждаваме само ако има ход, след който няма веднага мат
  if (mate) return legal(g).some(x => !mateIn(apply(g, x))) ? { mate } : null;
  const score = x => { const n = apply(g, x); return worth(g, x) - (threats(n)[0]?.v || 0); };
  const mine = score(m);
  if (mine > -2) return null;
  // Ако и без това нещо ще се загуби, не мърморим
  if (!legal(g).some(x => score(x) >= mine + 2)) return null;
  return threats(after)[0];
}
