// Сладкият парк: рисуване на атракционите на пода
import * as T from '../varh/three.js';
import { at, glow, flat, boxes, ring, WHITE, HALO, RED, slideMesh, sign, HUE } from './draw.js';
import { MEMO, SWEET } from './park.js';

const M = (g, m, x = 0, y = 0, z = 0) => at(new T.Mesh(g, m), x, y, z), cyl = (r, R, h, n = 20) => new T.CylinderGeometry(r, R, h, n), ball = (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b);
// Тръба по крива
function tube(c, r, m, off = 0, step = 1.2) {
  const N = Math.ceil(c.len / step), n = 6, v = [], ix = []; for (let i = 0; i <= N; i++) { const s = i / N * c.len, p = c.pos(s), d = c.dir(s), l = Math.hypot(d[0], d[2]) || 1, R = [-d[2] / l, 0, d[0] / l], U = [-d[1] * d[0] / l, l, -d[1] * d[2] / l]; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, x = Math.cos(a) * r + off, y = Math.sin(a) * r; v.push(p[0] + R[0] * x + U[0] * y, p[1] + U[1] * y, p[2] + R[2] * x + U[2] * y); if (i < N && k < n) { const b = i * (n + 1) + k; ix.push(b, b + n + 1, b + 1, b + 1, b + n + 1, b + n + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return new T.Mesh(g, m);
}
const lolly = (c, k = 1) => { const g = new T.Group(), a = M(ball(1.15, 24, 16), glow(c, .35), 0, 3.6, 0), w = M(new T.TorusGeometry(.62, .13, 8, 28), WHITE, 0, 3.6, 0), q = M(new T.TorusGeometry(1.15, .07, 8, 34), WHITE, 0, 3.6, 0); a.scale.z = .36; w.scale.z = 3.2; g.add(M(cyl(.12, .12, 2.7, 8), WHITE, 0, 1.35, 0), a, w, q); g.scale.setScalar(k); return g; };
const cane = (c, k = 1) => { const g = new T.Group(), L = []; for (let i = 0; i < 9; i++) L.push([0, .2 + i * .38, 0]); for (let i = 0; i <= 7; i++) { const a = Math.PI - i / 7 * 3.4; L.push([.7 + Math.cos(a) * .7, 3.3 + Math.sin(a) * .7, 0]); } L.forEach((p, i) => { const m = M(ball(.27, 12, 8), i % 2 ? WHITE : glow(c, .4), ...p); g.add(m); }); g.scale.setScalar(k); return g; };
const cone = (c, k = 1) => { const g = new T.Group(); g.add(M(new T.ConeGeometry(1, 2.6, 20).rotateX(Math.PI), glow('#f0a860', .25), 0, 1.3, 0), M(ball(1.1), glow(c, .35), 0, 3, 0), M(ball(.8), glow('#fff6e0', .35), 0, 4.1, 0), M(ball(.28, 12, 8), glow('#ff2d55', .5), 0, 5, 0)); g.scale.setScalar(k); return g; };
function gingerman() { const g = new T.Group(), b = glow('#c97a3a', .3); g.add(M(ball(.5), b, 0, 1.9, 0)); const t = M(ball(.52), b, 0, 1.05, 0); t.scale.set(1, 1.15, .8); g.add(t); for (const s of [-1, 1]) { const a = M(new T.CapsuleGeometry(.17, .5, 4, 10), b, s * .62, 1.35, 0); a.rotation.z = s * 1.1; g.add(a, M(ball(.08, 8, 6), flat('#2b1608'), s * .18, 2, .45)); } g.add(M(new T.TorusGeometry(.2, .035, 6, 16, 3.14).rotateZ(Math.PI), WHITE, 0, 1.85, .47), M(ball(.09, 8, 6), RED, 0, 1.25, .44), M(ball(.09, 8, 6), flat('#2fdc6a'), 0, .95, .42)); return g; }

export function parkDraw(W) {
  const K = W.park, g = new T.Group(), parts = [], face = [], put = (x, z, r, fn) => { const o = new T.Group(); at(o, x, 0, z); o.add(...[].concat(fn)); g.add(o); parts.push([o, x, z, r]); return o; };
  // Табели, обърнати към теб
  for (const q of K.spots) { const b = M(new T.PlaneGeometry(9, 2.25), flat('#ffffff', { map: sign([[q.n, 150, 128]], q.hue), transparent: true, depthWrite: false, side: 2 }), 0, 4.7, 0), o = put(q.sx, q.sz, 95, [b, M(cyl(.09, .09, 3.8, 8), WHITE, 0, 1.9, 0), M(ball(.22, 12, 8), glow(q.hue, .7), 0, 3.8, 0)]); face.push([b, q.sx, q.sz]);
    put(q.x, q.z, 80, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]); }
  // Неонови пързалки
  for (const c of K.sl) { g.add(slideMesh(c)); const p = c.pos(0); put(p[0], p[2], 70, [M(ring(1.1, .07), WHITE, 0, p[1] + .1, 0), M(ring(1.1, .25), HALO, 0, p[1] + .1, 0)]); }
  // Подпори на планината, тройната пързалка и тортата
  const post = (x, z, h, c) => put(x, z, 110, [M(cyl(.2, .26, h, 10), glow(c, .4), 0, h / 2, 0), M(cyl(.3, .3, .3, 10), WHITE, 0, h * .5, 0)]);
  for (const p of W.low) if (p.lad && p.free) for (const u of [-1, 1]) for (const v of [-1, 1]) post(p.x + u * (p.w / 2 - .3), p.z + v * (p.d / 2 - .3), p.y - .5, p.hue);
  { const s = cone('#ff9fe0', 1.5); s.position.y = 15; put(-61, 38.2, 120, s); }
  put(78, 82, 100, [M(cyl(.22, .22, 1.7, 12), glow('#7fd0ff', .4), 0, 6.3, 0), M(new T.ConeGeometry(.24, .7, 12), flat('#ffb000'), 0, 7.5, 0), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => M(ball(.42, 12, 9), glow('#fff6e8', .4), Math.cos(i / 12 * 6.283) * 8.2, 1.75, Math.sin(i / 12 * 6.283) * 8.2))]);
  // Люлки
  const sw = K.swings.map(q => { const s = at(new T.Group(), 0, q.y, 0); s.add(...[-.55, .55].map(z => M(cyl(.04, .04, q.L, 6), WHITE, 0, -q.L / 2, z)), M(new T.RoundedBoxGeometry(.8, .16, 1.5, 2, .06), glow('#ff5fd2', .5), 0, -q.L - .08, 0)); const f = [s, M(cyl(.12, .12, 3, 10).rotateX(Math.PI / 2), glow('#ffe14a', .5), 0, q.y, 0)]; for (const z of [-1.5, 1.5]) for (const k of [-1, 1]) { const l = M(cyl(.11, .11, 7.7, 8), glow('#45c8ff', .5), k * 1.35, q.y / 2, z); l.rotation.z = k * .37; f.push(l); } put(q.x, q.z, 90, f); return [q, s]; });
  for (let m = 4; m <= 20; m += 4) put(K.swings[0].x + m, 3, 60, [M(boxes([[0, .03, 0, .16, .03, 18]]), WHITE), Object.assign(M(new T.PlaneGeometry(2.2, 1.1).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), flat('#ffffff', { map: sign([[m + ' м', 170, 128]], '#7fd0ff', 512), transparent: true, depthWrite: false }), .9, .06, 8))]);
  // Футбол
  const B = K.ball, bm = new T.Group(), dots = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]; bm.add(M(ball(B.r, 28, 20), glow('#ff6fcf', .35)), ...dots.map(([x, y, z], i) => M(ball(.34, 14, 10), glow(['#ffe14a', '#5affea', '#ffffff'][i % 3], .4), x * .76, y * .76, z * .76))); g.add(bm);
  { const w = B.x2 - B.x1, d = B.z2 - B.z1, cx = (B.x1 + B.x2) / 2, L = [[0, .25, -d / 2, w, .5, .25], [0, .25, d / 2, w, .5, .25]]; for (const s of [-1, 1]) for (const k of [-1, 1]) L.push([s * w / 2, .25, k * (d / 4 + 1.6), .25, .5, d / 2 - 3.2]); const goal = s => { const o = new T.Group(); o.add(M(boxes([[0, 1.5, -3.2, .22, 3, .22], [0, 1.5, 3.2, .22, 3, .22], [0, 3, 0, .22, .22, 6.6]]), WHITE)); const n = []; for (let i = -3; i <= 3; i++) n.push([s * 1.5, 1.4, i, .05, 2.8, .05]); for (let i = 0; i < 4; i++) n.push([s * 1.5, i * .9 + .1, 0, .05, .05, 6]); o.add(M(boxes(n), flat('#ffffff', { transparent: true, opacity: .55 }))); return at(o, s * w / 2, 0, 0); };
    put(cx, (B.z1 + B.z2) / 2, 95, [M(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), flat('#12804a'), 0, .02, 0), M(boxes(L), glow('#4dff9d', .5)), M(boxes([[0, .04, 0, .14, .02, d]]), WHITE), M(ring(2.6, .07), WHITE, 0, .04, 0), goal(-1), goal(1)]); }
  // Повтори светлините
  const mm = K.memo.map((p, i) => { const m = glow(MEMO[i], .15), o = put(p.x, p.z, 80, [M(cyl(2.1, 2.1, .3, 40), m, 0, .15, 0), M(ring(2.1, .08), WHITE, 0, .28, 0)]); return m; });
  // Въртележка
  const top = new T.Group(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; top.add(M(new T.ConeGeometry(1.3, 2, 4), glow(SWEET[i], .4), Math.cos(a) * 6, 7.4, Math.sin(a) * 6)); } top.add(M(new T.ConeGeometry(9, 2.8, 24, 1, true), glow('#ff5fd2', .35), 0, 8.4, 0), M(ring(9, .12), WHITE, 0, 7, 0)); top.children[6].material.side = 2; const rods = new T.Group(); for (let i = 0; i < 6; i++) rods.add(M(cyl(.07, .07, 6, 8), WHITE, Math.cos(i / 6 * 6.283) * 7, 4, Math.sin(i / 6 * 6.283) * 7));
  put(K.carousel.x, K.carousel.z, 110, [M(cyl(.7, 1, 7.4, 20), glow('#ffe14a', .35), 0, 3.7, 0), top, rods]);
  // Виенско колело
  const wh = at(new T.Group(), 0, K.wheel.y, 0); for (const z of [-2, 2]) { wh.add(M(new T.TorusGeometry(K.wheel.r, .13, 8, 60), flat('#5affea'), 0, 0, z), M(new T.TorusGeometry(K.wheel.r, .36, 8, 60), HALO, 0, 0, z)); for (let i = 0; i < 4; i++) { const b = M(cyl(.07, .07, K.wheel.r * 2, 6), WHITE, 0, 0, z); b.rotation.z = i * Math.PI / 4; wh.add(b); } } wh.add(M(cyl(.6, .6, 4.4, 20).rotateX(Math.PI / 2), glow('#ff5fd2', .5)));
  { const f = [wh]; for (const z of [-2.5, 2.5]) for (const k of [-1, 1]) { const l = M(cyl(.18, .22, 9.4, 10), glow('#b07bff', .4), k * 2.2, 4.2, z); l.rotation.z = k * .5; f.push(l); } put(K.wheel.x, K.wheel.z, 120, f); }
  // Лабиринт
  { const L = K.walls; g.add(M(boxes(L.map(w => [w.x, w.h / 2, w.z, w.w, w.h, w.d])), glow('#ff6fb5', .3)), M(boxes(L.map(w => [w.x, w.h, w.z, w.w + .06, .12, w.d + .06])), WHITE), M(boxes(L.map(w => [w.x, w.h * .5, w.z, w.w + .04, .22, w.d + .04])), glow('#fff0c9', .3))); }
  // Влакче: релси, подпори и вагончета
  const rail = flat('#ffffff'), C = K.track; g.add(tube(C, .1, rail, -.7), tube(C, .1, rail, .7), tube(C, .24, glow('#7a4326', .35), 0));
  { const L = []; for (let s = 0; s < C.len; s += 14) { const p = C.pos(s); if (p[1] > 2.5) put(p[0], p[2], 120, [M(cyl(.18, .24, p[1], 8), glow('#8a4fd0', .4), 0, p[1] / 2, 0)]); } }
  const cars = [0, 1, 2].map(i => { const o = new T.Group(); o.add(M(new T.RoundedBoxGeometry(2.1, .9, 1.7, 2, .2), glow(['#7a4326', '#ff5fd2', '#45c8ff'][i], .4), 0, .15, 0), M(boxes([[0, .62, .8, 2.15, .1, .12], [0, .62, -.8, 2.15, .1, .12], [-1, .62, 0, .12, .1, 1.7]]), WHITE)); if (!i) o.add(M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, .45), M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, -.45)); g.add(o); return o; });
  put(K.station.x, K.station.z, 90, [M(cyl(1.4, 1.4, .06, 34), glow('#ff9d2e', .6), 0, .04, 0), M(ring(1.4, .08), WHITE, 0, .08, 0)]);
  // Люкове
  const ho = K.hatches.map((h, i) => { const c = SWEET[i % 6], a = at(new T.Group(), -.95, .12, 0), b = at(new T.Group(), .95, .12, 0); const L = M(new T.CylinderGeometry(.95, .95, .1, 24, 1, false, Math.PI, Math.PI), glow(c, .5), .95, 0, 0), R = M(new T.CylinderGeometry(.95, .95, .1, 24, 1, false, 0, Math.PI), glow(c, .5), -.95, 0, 0); a.add(L); b.add(R); const o = put(h.x, h.z, 85, [M(new T.CircleGeometry(.95, 28).rotateX(-Math.PI / 2), flat('#05030f'), 0, .05, 0), M(new T.TorusGeometry(1.1, .17, 10, 34).rotateX(Math.PI / 2), WHITE, 0, .1, 0), M(ring(1.1, .36), HALO, 0, .1, 0), a, b]); return [h, a, b]; });
  // Дупки за курабийките, падащи бонбони
  for (const [x, z] of K.holes) put(x, z, 70, [M(cyl(1.05, 1.05, .06, 30), flat('#1a0b2e'), 0, .03, 0), M(new T.TorusGeometry(1.05, .13, 8, 30).rotateX(Math.PI / 2), glow('#ffb060', .5), 0, .08, 0)]);
  const gm = gingerman(); gm.visible = false; g.add(gm);
  const drops = [...Array(22)].map(() => { const o = new T.Group(), c = M(ball(.42, 16, 12), glow('#ffffff', .5)), wr = [-1, 1].map(s => M(new T.ConeGeometry(.3, .4, 10).rotateZ(s * Math.PI / 2), WHITE, s * .58, 0, 0)), ch = new T.Group(); ch.add(Object.assign(M(new T.ConeGeometry(.3, 1.2, 12).rotateX(Math.PI), RED)), M(cyl(.06, .06, .4, 6), flat('#2fdc6a'), 0, .75, 0)); o.add(c, ...wr, ch); o.visible = false; g.add(o); return [o, c, wr, ch]; }), shade = drops.map(() => { const m = M(new T.CircleGeometry(.8, 20).rotateX(-Math.PI / 2), flat('#ffffff', { transparent: true, opacity: .35, depthWrite: false })); m.visible = false; g.add(m); return m; });
  // Бонбони за събиране
  const n = K.candy.length, im = [new T.InstancedMesh(ball(.34, 14, 10), new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#555555' }), n), new T.InstancedMesh(new T.ConeGeometry(.24, .34, 8).rotateZ(Math.PI / 2), WHITE, n), new T.InstancedMesh(new T.ConeGeometry(.24, .34, 8).rotateZ(-Math.PI / 2), WHITE, n)], ob = new T.Object3D(), co = new T.Color(); im.forEach(m => { m.frustumCulled = false; g.add(m); }); K.candy.forEach((c, i) => im[0].setColorAt(i, co.set(SWEET[i % 6])));
  // Украса
  [[-88, -14], [-64, -10], [-52, -9], [-22, 12], [-14, -10], [22, -9], [58, 9], [62, -10], [90, -8], [120, -8], [-86, 26], [-46, 24], [-16, 27], [-14, 48], [20, 26], [26, 52], [60, 28], [78, 26], [80, 48], [118, 50], [-88, 88], [-34, 64], [-20, 74], [22, 90], [50, 88], [62, 90], [96, 74], [112, 86], [-86, 70], [-44, 90], [52, -34], [82, -34], [108, -42], [118, -66], [40, -66]].forEach(([x, z], i) => { const k = 1 + i % 3 * .35, c = SWEET[i * 5 % 6], o = i % 3 == 0 ? lolly(c, k * 1.15) : i % 3 == 1 ? cane(i % 2 ? '#ff3b5e' : c, k * 1.1) : cone(c, k * .9); o.rotation.y = i * 1.7; put(x, z, 85, o); });

  g.userData.tick = (t, ti, S, eye) => {
    g.visible = eye.y < 62; if (!g.visible) return;
    const far = S && S.zone == 7 ? 1 : .6;   // отгоре се рисува само близкото, за да върви леко
    for (const [o, x, z, r] of parts) o.visible = Math.hypot(x - eye.x, z - eye.z) < r * far;
    for (const [b, x, z] of face) b.rotation.y = Math.atan2(eye.x - x, eye.z - z);
    for (const [q, s] of sw) s.rotation.z = q.a;
    bm.position.set(B.x, B.y, B.z); bm.rotation.set(B.rx, 0, B.rz);
    const G = S && S.game; mm.forEach((m, i) => { const on = G && G.k == 'memo' && G.lit == i; m.emissiveIntensity = on ? 1.1 : G && G.k == 'memo' ? .1 : .3 + .15 * Math.sin(t * 2 + i); });
    const ca = -ti * .45; top.rotation.y = rods.rotation.y = ca; wh.rotation.z = ti * K.wheel.s;
    const R = S && S.ride && S.ride.k == 'train' ? S.ride.s : 0; cars.forEach((o, i) => { let s = R + 1.2 - i * 2.35; if (s < 0) s = R ? 0 : s; const p = C.pos(Math.max(0, s)), d = C.dir(Math.max(.5, s)); o.position.set(p[0] + (s < 0 ? s : 0), p[1] + .45, p[2]); o.rotation.order = 'YZX'; o.rotation.y = -Math.atan2(d[2], d[0]); o.rotation.z = Math.asin(d[1]); });
    for (const [h, a, b] of ho) { const k = Math.min(1, h.open) * 1.75; a.rotation.z = k; b.rotation.z = -k; }
    const u = G && G.k == 'ginger' && G.up; gm.visible = !!u; if (u) { const k = Math.min(1, (G.t - u.t0) * 5, (G.off - G.t) * 5); gm.position.set(u.x, (k - 1) * 2.4, u.z); gm.rotation.y = Math.atan2(eye.x - u.x, eye.z - u.z) + Math.sin(t * 9) * .15; }
    const O = G && G.k == 'rain' ? G.orbs : []; drops.forEach(([o, c, wr, ch], i) => { const q = O[i]; o.visible = shade[i].visible = !!q; if (!q) return; o.position.set(q.x, q.y, q.z); o.rotation.set(t * 2 + i, t * 3, 0); c.visible = wr[0].visible = wr[1].visible = !q.bad; ch.visible = q.bad; if (q.bad) o.rotation.set(0, t * 3, .3); else c.material.color.set(SWEET[q.c]), c.material.emissive.set(SWEET[q.c]); shade[i].position.set(q.x, .07, q.z); shade[i].material.color.set(q.bad ? '#ff2040' : '#ffffff'); shade[i].scale.setScalar(1.3 - q.y * .05); });
    K.candy.forEach((c, i) => { const on = c.t <= 0 && Math.hypot(c.x - eye.x, c.z - eye.z) < 85, y = c.y + Math.sin(t * 2.4 + i) * .12, a = t * 1.6 + i; for (let k = 0; k < 3; k++) { const s = k ? (k == 1 ? 1 : -1) * .47 : 0; ob.position.set(c.x + Math.cos(a) * s, y, c.z - Math.sin(a) * s); ob.rotation.set(0, a, 0); ob.scale.setScalar(on ? 1 : 0); ob.updateMatrix(); im[k].setMatrixAt(i, ob.matrix); } }); im.forEach(m => m.instanceMatrix.needsUpdate = true);
  };
  return g;
}
