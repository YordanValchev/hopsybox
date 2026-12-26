// Звездната пързалка: едно дълго спускане право до звездата. Обща за Кулата и Неоновата зала
export const DROP = 18;
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// C: къде е звездата, a: от коя посока идва пързалката, L: колко е дълга
export function chute(C, a, curve, L = 56) {
  const pt = [], c = Math.cos(a), n = Math.sin(a);
  for (let i = 0; i <= 14; i++) { const r = L + (2.1 - L) * i / 14; pt.push([C[0] + c * r, C[1] + .15 + DROP * L / 56 * smooth((r - 8) / (L - 12)), C[2] + n * r]); }
  const h = a + Math.PI, s = pt[0];
  return { C, c: curve(pt, 0), h, x: s[0] - Math.cos(h) * 2.4, y: s[1], z: s[2] - Math.sin(h) * 2.4 };
}
// Търси място за звездата и чиста права линия до нея
export function starSlide(l, P, slides, curve) {
  const h = l.dir == null ? l.h : l.dir, c = Math.cos(h), n = Math.sin(h), pts = slides.flatMap(q => [...Array(60).keys()].map(i => q.pos(i / 59 * q.len))), inn = (x, z, m) => x > -91 + m && x < 125 - m && z > -73 + m && z < 95 - m; let best = null;
  for (const dy of [.3, 6]) for (const f of [27, 40, 14, 0, -14, -28]) for (const v of [0, 14, -14, 26, -26, 38, -38]) for (const L of [56, 44]) {
    const x = l.x + c * f - n * v, z = l.z + n * f + c * v, y = l.y + dy; if (Math.hypot(f, v) < 20 || !inn(x, z, 9) || y + DROP > 77) continue;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, X = x + Math.cos(a) * (L + 2.4), Z = z + Math.sin(a) * (L + 2.4); if (!inn(X, Z, 5)) continue;
      let hit = P.filter(p => p.y > y - 6 && p.y < y + 5 && Math.hypot(p.x - x, p.z - z) < 9 + Math.max(p.w, p.d) / 2).length;
      for (let r = 6; r <= L + 5; r += 3) { const q = [x + Math.cos(a) * r, y + DROP * L / 56 * smooth((r - 8) / (L - 12)), z + Math.sin(a) * r]; hit += P.filter(p => p.y > q[1] - 2.5 && p.y < q[1] + 4 && Math.hypot(p.x - q[0], p.z - q[2]) < 2.5 + Math.max(p.w, p.d) / 2).length + pts.filter(o => Math.abs(o[1] - q[1]) < 4 && Math.hypot(o[0] - q[0], o[2] - q[2]) < 4).length; }
      const cost = hit * 100 + Math.hypot(f, v) * .5 + dy + (56 - L) + Math.hypot(X - l.x, Z - l.z) * .15; if (!best || cost < best.cost) best = { cost, hit, C: [x, y, z], a, L };
    }
  }
  const o = chute(best.C, best.a, curve, best.L); o.hit = best.hit; return o;
}
