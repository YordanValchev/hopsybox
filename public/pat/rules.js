// Пресечи пътя: правила. Редът r е напред, колоната c е наляво-надясно. Всичко по пътя зависи само от времето
export const W = 4, L = 46, HOP = .14;   // колони от -4 до 4, дължина на лентата, време за скок
export const CARS = { car: 1.9, van: 2.5, tractor: 2.1, bus: 4.4, truck: 4.8 };
export const MODES = { calm: { lives: 3, v: .72, gap: 1.35 }, fast: { lives: 1, v: 1.08, gap: 1 } };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function build(seed, mode) {
  const R = rng(seed), M = MODES[mode], rows = [], pick = a => a[R() * a.length | 0]; let open = new Set([0]), last = 0;
  const free = Array.from({ length: 2 * W + 1 }, (_, i) => i - W);
  // Трева: дървета, но винаги остава път напред
  const grass = (r, clean) => {
    let trees; for (;;) { trees = free.filter(c => !(clean && Math.abs(c) < 3) && R() < (clean ? .5 : .24)); const ok = free.filter(c => !trees.includes(c)), next = new Set([...open].filter(c => ok.includes(c)));
      for (let n = 0; n < 9; n++) for (const c of ok) if (next.has(c - 1) || next.has(c + 1)) next.add(c);
      if (next.size > 2) { open = next; break; } }
    const ok = [...open]; rows[r] = { k: 'grass', trees: trees.map(c => [c, R() * 3 | 0]), star: r > 2 && R() < .3 ? pick(ok) : null };
  };
  const lane = r => {
    const hard = Math.min(1, r / 90); let dir = R() < .5 ? -1 : 1; if (last && R() < .6) dir = -last; last = dir;
    const x = R(), slow = x < .14, kinds = slow ? ['tractor'] : x < .42 ? ['truck', 'bus', 'truck'] : ['car', 'car', 'van', 'car'];
    const v = M.v * (slow ? 1.5 : 2 + R() * 1.7 + hard * 1.9), min = Math.max(3.1, v * 1.15) * M.gap, cars = []; let o = 0;
    for (;;) { const k = pick(kinds), n = CARS[k], g = min + R() * R() * (9 - hard * 4); if (o + n + g > L) break; cars.push({ k, n, o: o + n / 2, hue: R() * 7 | 0 }); o += n + g; }
    const sh = R() * L; for (const q of cars) q.o += sh; open = new Set(free);
    rows[r] = { k: 'road', dir, v, cars, star: R() < .16 ? pick(free) : null };
  };
  const more = () => { const r = rows.length, n = Math.min(5, 1 + (R() * (1.6 + r / 22) | 0)), g = 1 + (R() * 2.4 | 0); for (let i = 0; i < n; i++) lane(rows.length); last = 0; for (let i = 0; i < g; i++) grass(rows.length); };
  for (let r = 0; r < 3; r++) grass(r, 1);
  return { mode, seed, row(r) { if (r < 0) return { k: 'grass', trees: free.concat([-5, 5]).map(c => [c, (c * 7 + r * 5 + 99) % 3]), star: null }; while (rows.length <= r) more(); return rows[r]; } };
}
export const carX = (row, q, t) => ((q.o + row.dir * row.v * t) % L + L) % L - L / 2;
export const blocked = (w, r, c) => Math.abs(c) > W || w.row(r).k == 'grass' && w.row(r).trees.some(q => q[0] == c);
export const start = w => ({ w, t: 0, r: 0, c: 0, x: 0, z: 0, y: 0, face: 0, hop: null, q: [], best: 0, stars: 0, got: new Set(), lives: MODES[w.mode].lives, down: 0, safe: 0, over: 0, ev: [] });
const DIR = { U: [1, 0, 0], D: [-1, 0, Math.PI], L: [0, -1, Math.PI / 2], R: [0, 1, -Math.PI / 2] };
export const push = (s, a) => { if (!s.down && !s.over && s.q.length < 2) s.q.push(a); };
const near = (s, r, x, m = .26) => { const row = s.w.row(r); return row.k == 'road' && row.cars.find(q => Math.abs(carX(row, q, s.t) - x) < q.n / 2 + m); };

export function step(s, dt) {
  s.t += dt; if (s.over) return; s.safe = Math.max(0, s.safe - dt);
  if (s.down) {
    s.down -= dt; if (s.down > 0) return; s.down = 0;
    if (!s.lives) { s.over = 1; s.ev.push('over'); return; }
    const { r, c } = s.to; Object.assign(s, { r, c, x: c, z: r, y: 0, face: 0, safe: 1.2 }); s.ev.push('back'); return;
  }
  if (!s.hop && s.q.length) {
    const [dr, dc, f] = DIR[s.q.shift()], r = s.r + dr, c = s.c + dc; s.face = f;
    if (r < 0 || r < s.best - 7 || blocked(s.w, r, c)) s.ev.push('bump'); else { s.hop = { r0: s.r, c0: s.c, p: 0 }; s.r = r; s.c = c; s.ev.push('hop'); }
  }
  if (s.hop) {
    const h = s.hop; h.p = Math.min(1, h.p + dt / HOP); s.x = h.c0 + (s.c - h.c0) * h.p; s.z = h.r0 + (s.r - h.r0) * h.p; s.y = Math.sin(h.p * Math.PI) * .5;
    if (h.p == 1) { s.hop = null; s.x = s.c; s.z = s.r; s.y = 0; if (s.r > s.best) { s.best = s.r; s.ev.push('row'); } const row = s.w.row(s.r); if (row.star == s.c && !s.got.has(s.r)) { s.got.add(s.r); s.stars++; s.ev.push('star'); } }
  }
  const q = !s.safe && near(s, Math.round(s.z), s.x);
  if (q) { const row = s.w.row(Math.round(s.z)); s.hitDir = row.dir; s.hitK = q.k; s.lives--; s.down = 1.25; s.hop = null; s.q = []; s.y = 0;
    // Отхвърча обратно на последната трева
    let r = Math.round(s.z); while (s.w.row(r).k != 'grass') r--; s.to = { r, c: [...Array(17).keys()].map(i => s.c + (i % 2 ? 1 : -1) * Math.ceil(i / 2)).find(c => !blocked(s.w, r, c)), x0: s.x, z0: s.z }; s.ev.push('hit'); }
}
