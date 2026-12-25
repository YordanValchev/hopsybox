// Звездната пързалка: вие се много пъти надолу и накрая стига до звездата. Обща за Кулата и Неоновата зала
export const DROP = 27, TURNS = 4.5;
export function spiral(C, a0, curve, R = 12) {
  const pt = [], K = Math.round(TURNS * 8), end = .84; let h = a0 + Math.PI / 2;
  const p = t => { const a = a0 + t * TURNS * 2 * Math.PI, q = Math.max(0, (t - end) / (1 - end)), r = (R + Math.sin(t * 21) * 1.7 * Math.min(1, t * 6)) * (1 - q) + 2.1 * q; return [C[0] + Math.cos(a) * r, C[1] + .15 + DROP * Math.pow(1 - t, 1.06), C[2] + Math.sin(a) * r]; };
  for (let i = 0; i <= K; i++) pt.push(p(i / K));
  const s = pt[0], c = curve(pt, 0);
  return { C, c, h, x: s[0] - Math.cos(h) * 2.4, y: s[1], z: s[2] - Math.sin(h) * 2.4 };
}
// Търси свободно място близо до последния чекпойнт
export function starSlide(l, P, slides, curve) {
  const h = l.dir == null ? l.h : l.dir, c = Math.cos(h), n = Math.sin(h), pts = slides.flatMap(q => [...Array(80).keys()].map(i => q.pos(i / 79 * q.len))); let best = null;
  for (const dy of [.3, 6]) for (const f of [27, 34, 42, 18, 0, -14, -28]) for (const v of [0, 14, -14, 26, -26, 36, -36, 48, -48]) {
    const x = l.x + c * f - n * v, z = l.z + n * f + c * v, y = l.y + dy; if (Math.hypot(f, v) < 25 || x < -74 || x > 107 || z < -56 || z > 78 || y + DROP > 77) continue;
    const hit = P.filter(p => p.y > y - 5 && p.y < y + DROP + 3 && Math.hypot(p.x - x, p.z - z) < 16 + Math.max(p.w, p.d) / 2).length + pts.filter(q => q[1] > y - 4 && Math.hypot(q[0] - x, q[2] - z) < 18).length, cost = hit * 100 + Math.hypot(f, v) + dy;
    if (!best || cost < best.cost) best = { cost, hit, C: [x, y, z] };
  }
  const o = spiral(best.C, Math.atan2(l.z - best.C[2], l.x - best.C[0]), curve); o.hit = best.hit; return o;
}
