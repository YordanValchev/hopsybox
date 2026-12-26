// Сладкият парк: рисуване на атракционите на пода
import * as T from '../varh/three.js';
import { at, glow, flat, boxes, ring, WHITE, HALO, RED, sign, HUE } from './draw.js';
import { HALL } from './hall.js';
import { MEMO, SWEET, FOOD, freeAt } from './park.js';

const M = (g, m, x = 0, y = 0, z = 0) => at(new T.Mesh(g, m), x, y, z), cyl = (r, R, h, n = 20) => new T.CylinderGeometry(r, R, h, n), ball = (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b);
// Тръба по крива
function tube(c, r, m, off = 0, step = 1.2) {
  const N = Math.ceil(c.len / step), n = 6, v = [], ix = []; for (let i = 0; i <= N; i++) { const s = i / N * c.len, p = c.pos(s), d = c.dir(s), l = Math.hypot(d[0], d[2]) || 1, R = [-d[2] / l, 0, d[0] / l], U = [-d[1] * d[0] / l, l, -d[1] * d[2] / l]; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, x = Math.cos(a) * r + off, y = Math.sin(a) * r; v.push(p[0] + R[0] * x + U[0] * y, p[1] + U[1] * y, p[2] + R[2] * x + U[2] * y); if (i < N && k < n) { const b = i * (n + 1) + k; ix.push(b, b + n + 1, b + 1, b + 1, b + n + 1, b + n + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return new T.Mesh(g, m);
}
const lolly = (c, k = 1) => { const g = new T.Group(), a = M(ball(1.15, 24, 16), glow(c, .35), 0, 3.6, 0), w = M(new T.TorusGeometry(.62, .13, 8, 28), WHITE, 0, 3.6, 0), q = M(new T.TorusGeometry(1.15, .07, 8, 34), WHITE, 0, 3.6, 0); a.scale.z = .36; w.scale.z = 3.2; g.add(M(cyl(.12, .12, 2.7, 8), WHITE, 0, 1.35, 0), a, w, q); g.scale.setScalar(k); return g; };
const cane = (c, k = 1) => { const g = new T.Group(), L = []; for (let i = 0; i < 9; i++) L.push([0, .2 + i * .38, 0]); for (let i = 0; i <= 7; i++) { const a = Math.PI - i / 7 * 3.4; L.push([.7 + Math.cos(a) * .7, 3.3 + Math.sin(a) * .7, 0]); } L.forEach((p, i) => { const m = M(ball(.27, 12, 8), i % 2 ? WHITE : glow(c, .4), ...p); g.add(m); }); g.scale.setScalar(k); return g; };
const cone = (c, k = 1) => { const g = new T.Group(); g.add(M(new T.ConeGeometry(1, 2.6, 20).rotateX(Math.PI), glow('#f0a860', .25), 0, 1.3, 0), M(ball(1.1), glow(c, .35), 0, 3, 0), M(ball(.8), glow('#fff6e0', .35), 0, 4.1, 0), M(ball(.28, 12, 8), glow('#ff2d55', .5), 0, 5, 0)); g.scale.setScalar(k); return g; };

const WALL = HALL.cz + HALL.z;
export function parkDraw(W) {
  const K = W.park, g = new T.Group(), parts = [], face = [], put = (x, z, r, fn) => { const o = new T.Group(); at(o, x, 0, z); o.add(...[].concat(fn)); g.add(o); parts.push([o, x, z, r]); return o; };
  // Табели, обърнати към теб
  for (const q of K.spots) { if (q.pic) continue; const b = M(new T.PlaneGeometry(9, 2.25), flat('#ffffff', { map: sign([[q.n, 150, 128]], q.hue), transparent: true, depthWrite: false, side: 2 }), 0, 4.7, 0), o = put(q.sx, q.sz, 95, [b, M(cyl(.09, .09, 3.8, 8), WHITE, 0, 1.9, 0), M(ball(.22, 12, 8), glow(q.hue, .7), 0, 3.8, 0)]); face.push([b, q.sx, q.sz]);
    put(q.x, q.z, 80, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]); }
  // Долу на всяка стълба от чекпойнт: табела, че качването е забранено
  { const pic = flat('#ffffff', { map: sign([['Забранено', 200, 190, '#ff5a6e'], ['Не се качвай по стълбата!', 100, 375], ['Тук само се слиза', 84, 480]], '#ff2d55', 1024, 560), transparent: true, depthWrite: false }), back = flat('#1b1440');
    for (const p of W.low) if (p.kind == 'link') { const b = new T.Group(); b.add(M(new T.BoxGeometry(3.9, 2.3, .1), RED), M(new T.BoxGeometry(3.7, 2.1, .14), back), M(new T.PlaneGeometry(3.6, 1.97), pic, 0, 0, .09)); b.position.set(-p.c * (p.w / 2 + .3), 2.7, -p.n * (p.w / 2 + .3)); b.rotation.y = Math.atan2(-p.c, -p.n); put(p.x, p.z, 80, b); } }
  // Повтори светлините
  const mm = K.memo.map((p, i) => { const m = glow(MEMO[i], .15), o = put(p.x, p.z, 80, [M(cyl(2.1, 2.1, .3, 40), m, 0, .15, 0), M(ring(2.1, .08), WHITE, 0, .28, 0)]); return m; });
  // Игрите до дясната стена: картина на стената и кръг на пода
  for (const q of K.spots) if (q.pic) {
    const k = document.createElement('canvas'); k.width = 768; k.height = 480; const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { k.getContext('2d').drawImage(im, 0, 0, 768, 480); x.needsUpdate = true; }; im.src = `/covers/steni/${q.pic}.jpg`;
    const pic = M(new T.PlaneGeometry(16, 10), flat('#ffffff', { map: x }), 0, 9.2, 0); pic.rotation.y = Math.PI; const fr = M(new T.BoxGeometry(16.8, 10.8, .3), glow(q.hue, .7), 0, 9.2, .2); const o = put(q.x, WALL - .7, 130, [fr, pic]); o.far = 1;
    put(q.x, q.z, 90, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]);
  }
  // Лавата
  const lv = K.lava.map(p => { const m = glow('#5b6188', .25); put(p.x, p.z, 90, [M(new T.RoundedBoxGeometry(p.w, 1.2, p.d, 2, .15), m, 0, .6, 0), M(boxes([[0, 1.21, -1.3, 2.7, .03, .1], [0, 1.21, 1.3, 2.7, .03, .1], [-1.3, 1.21, 0, .1, .03, 2.7], [1.3, 1.21, 0, .1, .03, 2.7]]), WHITE)]); return m; }), lx = K.spots.find(q => q.pic == 'lava'), lava = M(cyl(10, 10, .5, 48), glow('#ff5a1f', .8), lx.x, -.3, lx.z); g.add(lava);
  // Криеница: робот с голямо око и стени, които потъват
  const hx = K.spots.find(q => q.pic == 'hide'), hw = K.hide.map((q, i) => { const o = put(q.x, q.z, 90, [M(new T.RoundedBoxGeometry(.6, 3, 3.6, 2, .15), glow(SWEET[i], .35), 0, 1.5, 0), M(boxes([[0, 3.02, 0, .5, .06, 3.3]]), WHITE)]); o.rotation.y = -q.a; return o; });
  const bot = put(hx.x, hx.z, 90, [M(cyl(.9, 1.2, 1.6, 24), glow('#4aa8ff', .3), 0, .8, 0)]), head = new T.Group(), iris = glow('#7dffb0', .9), lid = M(new T.RoundedBoxGeometry(1.9, .5, .5, 2, .1), glow('#4aa8ff', .3), .75, 2.5, 0); lid.rotation.y = Math.PI / 2; head.add(M(ball(1.15, 24, 18), glow('#e8ecff', .2), 0, 2.4, 0), M(ball(.55), iris, .8, 2.4, 0), M(ball(.22), flat('#15122b'), 1.28, 2.4, 0), M(cyl(.05, .05, .7, 6), WHITE, 0, 3.8, 0), M(ball(.18), glow('#ff2d55', .8), 0, 4.2, 0), lid); bot.add(head);
  // Пицария: пица по средата и шест продукта около нея
  const px = K.spots.find(q => q.pic == 'pizza'), FC = ['#ff3b3b', '#ffe07a', '#f2e6d8', '#4a3a78', '#38c95a', '#ffd21f'], food = i => i == 0 ? [M(ball(.75), glow(FC[0], .3), 0, .8, 0), M(new T.ConeGeometry(.35, .25, 6), glow('#38c95a', .3), 0, 1.55, 0)] : i == 1 ? [M(cyl(.95, .95, .7, 3), glow(FC[1], .3), 0, .6, 0)] : i == 2 ? [M(cyl(.25, .32, .8, 14), glow(FC[2], .3), 0, .5, 0), Object.assign(M(ball(.75), glow('#d9825a', .3), 0, 1, 0))] : i == 3 ? [M(ball(.45), glow(FC[3], .3), -.35, .55, 0), M(ball(.45), glow(FC[3], .3), .4, .55, .2), M(ball(.45), glow('#5f9b3a', .3), 0, 1.05, .1)] : i == 4 ? [M(ball(.6), glow(FC[4], .3), -.25, .75, 0), M(ball(.6), glow(FC[4], .3), .25, .75, 0), M(cyl(.09, .09, .5, 8), glow('#1f7a3a', .3), 0, 1.45, 0)] : [M(new T.CapsuleGeometry(.42, .9, 6, 14), glow(FC[5], .35), 0, .95, 0), M(new T.ConeGeometry(.55, .7, 8).rotateX(Math.PI), glow('#38c95a', .3), 0, .45, 0)];
  const fd = K.food.map((q, i) => { const r = M(ring(1.5, .12), flat('#ffffff'), 0, .06, 0), r2 = M(ring(1.5, .5), HALO, 0, .07, 0), it = new T.Group(); it.add(...food(i)); const b = M(new T.PlaneGeometry(3.6, .9), flat('#ffffff', { map: sign([[FOOD[i], 170, 128]], FC[i]), transparent: true, depthWrite: false, side: 2 }), 0, 2.4, 0); put(q.x, q.z, 90, [r, r2, it, b]); face.push([b, q.x, q.z]); return [it, r2]; });
  const tops = [...Array(7)].map((_, i) => { const m = M(ball(.32, 12, 9), glow('#ffffff', .3), Math.cos(i * 2.4) * (.5 + i * .22), .62, Math.sin(i * 2.4) * (.5 + i * .22)); m.scale.y = .5; m.visible = false; return m; }); put(px.x, px.z, 90, [M(cyl(2.7, 2.7, .3, 40), glow('#d98a3a', .3), 0, .2, 0), M(cyl(2.35, 2.35, .3, 40), glow('#ffcf4a', .35), 0, .32, 0), ...tops]);
  // Кулата: стълб по средата и купа на върха
  put(K.goal.x, K.goal.z, 130, [M(cyl(1.1, 1.4, 12.6, 20), glow('#4a3aa8', .5), 0, 6.3, 0), ...[2, 5, 8, 11].map(y => M(cyl(1.5, 1.5, .25, 24), WHITE, 0, y, 0)), M(cyl(.7, .35, .9, 18), glow('#ffcf1f', .6), 0, 14.9, 0), M(cyl(.12, .4, .6, 12), glow('#ffcf1f', .6), 0, 14.2, 0), M(cyl(.55, .6, .25, 16), glow('#7a4326', .3), 0, 13.8, 0)]);
  // Влакче: релси, подпори и вагончета
  const rail = flat('#ffffff'), C = K.track; g.add(tube(C, .1, rail, -.7), tube(C, .1, rail, .7), tube(C, .24, glow('#7a4326', .35), 0));
  { const L = []; for (let s = 0; s < C.len; s += 14) { const p = C.pos(s); if (p[1] > 2.5) put(p[0], p[2], 120, [M(cyl(.18, .24, p[1], 8), glow('#8a4fd0', .4), 0, p[1] / 2, 0)]); } }
  const cars = [0, 1, 2].map(i => { const o = new T.Group(); o.add(M(new T.RoundedBoxGeometry(2.1, .9, 1.7, 2, .2), glow(['#7a4326', '#ff5fd2', '#45c8ff'][i], .4), 0, .15, 0), M(boxes([[0, .62, .8, 2.15, .1, .12], [0, .62, -.8, 2.15, .1, .12], [-1, .62, 0, .12, .1, 1.7]]), WHITE)); if (!i) o.add(M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, .45), M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, -.45)); g.add(o); return o; });
  put(K.station.x, K.station.z, 90, [M(cyl(1.4, 1.4, .06, 34), glow('#ff9d2e', .6), 0, .04, 0), M(ring(1.4, .08), WHITE, 0, .08, 0)]);
  // Падащи бонбони
  const drops = [...Array(22)].map(() => { const o = new T.Group(), c = M(ball(.42, 16, 12), glow('#ffffff', .5)), wr = [-1, 1].map(s => M(new T.ConeGeometry(.3, .4, 10).rotateZ(s * Math.PI / 2), WHITE, s * .58, 0, 0)), ch = new T.Group(); ch.add(Object.assign(M(new T.ConeGeometry(.3, 1.2, 12).rotateX(Math.PI), RED)), M(cyl(.06, .06, .4, 6), flat('#2fdc6a'), 0, .75, 0)); o.add(c, ...wr, ch); o.visible = false; g.add(o); return [o, c, wr, ch]; }), shade = drops.map(() => { const m = M(new T.CircleGeometry(.8, 20).rotateX(-Math.PI / 2), flat('#ffffff', { transparent: true, opacity: .35, depthWrite: false })); m.visible = false; g.add(m); return m; });
  // Украса
  [[-88, 12], [-70, 1], [-52, 5], [-52, -9], [20, 12], [-8, 13], [22, -9], [58, -11], [98, 10], [97, -9], [118, 10], [120, -10], [-88, 44], [-84, -40], [36, -46], [48, -66], [118, -66], [118, -44], [94, -36], [106, -30], [-18, -42], [-6, 38], [12, 37], [30, 39], [66, 38], [84, 37], [102, 39]].filter(([x, z]) => freeAt(x, z, 1.5) || z > 34 && z < 42 && x > -12 && x < 105).forEach(([x, z], i) => { const k = 1 + i % 3 * .35, c = SWEET[i * 5 % 6], o = i % 3 == 0 ? lolly(c, k * 1.15) : i % 3 == 1 ? cane(i % 2 ? '#ff3b5e' : c, k * 1.1) : cone(c, k * .9); o.rotation.y = i * 1.7; put(x, z, 85, o).near = 4.5; });

  g.userData.tick = (t, ti, S, eye) => {
    g.visible = eye.y < 62; if (!g.visible) return;
    const far = S && S.zone == 7 ? 1 : .6;   // отгоре се рисува само близкото, за да върви леко
    for (const [o, x, z, r] of parts) { const q = Math.hypot(x - eye.x, z - eye.z); o.visible = q < r * far && !(q < o.near && eye.y < 9); }
    for (const [b, x, z] of face) b.rotation.y = Math.atan2(eye.x - x, eye.z - z);
    const G = S && S.game; mm.forEach((m, i) => { const on = G && G.k == 'memo' && G.lit == i; m.emissiveIntensity = on ? 1.1 : G && G.k == 'memo' ? .1 : .3 + .15 * Math.sin(t * 2 + i); });
    const R = S && S.ride && S.ride.k == 'train' ? S.ride.s : 0; cars.forEach((o, i) => { let s = R + 1.2 - i * 2.35; if (s < 0) s = R ? 0 : s; const p = C.pos(Math.max(0, s)), d = C.dir(Math.max(.5, s)); o.position.set(p[0] + (s < 0 ? s : 0), p[1] + .45, p[2]); o.rotation.order = 'YZX'; o.rotation.y = -Math.atan2(d[2], d[0]); o.rotation.z = Math.asin(d[1]); });
    { const L = G && G.k == 'lava' && G.t > 0 ? G : null; lava.position.y += ((L && L.ph == 2 ? .3 : -.3) - lava.position.y) * Math.min(1, .16); lava.visible = lava.position.y > -.24; lv.forEach((m, i) => { const ok = L && L.ok && L.ok.includes(i); m.color.set(ok ? '#2fdc6a' : '#5b6188'); m.emissive.copy(m.color); m.emissiveIntensity = ok ? .6 + .3 * Math.sin(t * 9) : .25; }); }
    { const H = G && G.k == 'hide' && G.t > 0 ? G : null, look = H && H.ph == 2; hw.forEach((o, i) => { const y = K.hide[i].on ? 0 : -3.2; o.position.y += (y - o.position.y) * .14; if (o.position.y < -3.1) o.visible = false; }); lid.visible = !look; iris.color.set(look ? '#ff2d55' : '#7dffb0'); iris.emissive.copy(iris.color); head.rotation.y = look ? -t * 9 : Math.sin(t * .8) * .5 + Math.PI / 2; }
    { const Q = G && G.k == 'pizza' && G.t > 0 ? G : null; fd.forEach(([it, r], i) => { const on = Q && Q.want == i; it.rotation.y = t * (on ? 3 : .8); it.position.y = on ? .3 + Math.abs(Math.sin(t * 5)) * .5 : 0; r.visible = !!on; }); tops.forEach((m, i) => { const f = Q && Q.put && Q.put[i]; m.visible = f != null && !!Q; if (m.visible) { m.material.color.set(FC[f]); m.material.emissive.set(FC[f]); } }); }
    const O = G && G.k == 'rain' ? G.orbs : []; drops.forEach(([o, c, wr, ch], i) => { const q = O[i]; o.visible = shade[i].visible = !!q; if (!q) return; o.position.set(q.x, q.y, q.z); o.rotation.set(t * 2 + i, t * 3, 0); c.visible = wr[0].visible = wr[1].visible = !q.bad; ch.visible = q.bad; if (q.bad) o.rotation.set(0, t * 3, .3); else c.material.color.set(SWEET[q.c]), c.material.emissive.set(SWEET[q.c]); shade[i].position.set(q.x, .07, q.z); shade[i].material.color.set(q.bad ? '#ff2040' : '#ffffff'); shade[i].scale.setScalar(1.3 - q.y * .05); });
  };
  return g;
}
