// Сладкият парк: рисуване на атракционите на пода
import * as T from '../varh/three.js';
import { at, glow, flat, boxes, ring, WHITE, HALO, RED, sign, HUE } from './draw.js';
import { HALL } from './hall.js';
import { MEMO, SWEET } from './park.js';

const M = (g, m, x = 0, y = 0, z = 0) => at(new T.Mesh(g, m), x, y, z), cyl = (r, R, h, n = 20) => new T.CylinderGeometry(r, R, h, n), ball = (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b);
// Тръба по крива
function tube(c, r, m, off = 0, step = 1.2) {
  const N = Math.ceil(c.len / step), n = 6, v = [], ix = []; for (let i = 0; i <= N; i++) { const s = i / N * c.len, p = c.pos(s), d = c.dir(s), l = Math.hypot(d[0], d[2]) || 1, R = [-d[2] / l, 0, d[0] / l], U = [-d[1] * d[0] / l, l, -d[1] * d[2] / l]; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, x = Math.cos(a) * r + off, y = Math.sin(a) * r; v.push(p[0] + R[0] * x + U[0] * y, p[1] + U[1] * y, p[2] + R[2] * x + U[2] * y); if (i < N && k < n) { const b = i * (n + 1) + k; ix.push(b, b + n + 1, b + 1, b + 1, b + n + 1, b + n + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return new T.Mesh(g, m);
}

const WALL = HALL.cz + HALL.z;
export function parkDraw(W) {
  const K = W.park, g = new T.Group(), parts = [], face = [], put = (x, z, r, fn) => { const o = new T.Group(); at(o, x, 0, z); o.add(...[].concat(fn)); g.add(o); parts.push([o, x, z, r]); return o; };
  // Табели, обърнати към теб
  for (const q of K.spots) { if (q.pic) continue; const b = M(new T.PlaneGeometry(9, 2.25), flat('#ffffff', { map: sign([[q.n, 150, 128]], q.hue), transparent: true, depthWrite: false, side: 2 }), 0, 4.7, 0), o = put(q.sx, q.sz, 95, [b, M(cyl(.09, .09, 3.8, 8), WHITE, 0, 1.9, 0), M(ball(.22, 12, 8), glow(q.hue, .7), 0, 3.8, 0)]); face.push([b, q.sx, q.sz]);
    put(q.x, q.z, 80, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]); }
  // Повтори светлините
  const mm = K.memo.map((p, i) => { const m = glow(MEMO[i], .15), o = put(p.x, p.z, 80, [M(cyl(2.1, 2.1, .3, 40), m, 0, .15, 0), M(ring(2.1, .08), WHITE, 0, .28, 0)]); return m; });
  // Игрите до дясната стена: картина на стената и кръг на пода
  for (const q of K.spots) if (q.pic) {
    const k = document.createElement('canvas'); k.width = 768; k.height = 480; const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { k.getContext('2d').drawImage(im, 0, 0, 768, 480); x.needsUpdate = true; }; im.src = `/covers/steni/${q.pic}.jpg?v=2`;
    const pic = M(new T.PlaneGeometry(16, 10), flat('#ffffff', { map: x }), 0, 9.2, 0); pic.rotation.y = Math.PI; const fr = M(new T.BoxGeometry(16.8, 10.8, .3), glow(q.hue, .7), 0, 9.2, .2); const o = put(q.x, WALL - .7, 130, [fr, pic]); o.far = 1;
    put(q.x, q.z, 90, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]);
  }
  // Лавата
  const lv = K.lava.map(p => { const m = glow('#5b6188', .25); put(p.x, p.z, 90, [M(new T.RoundedBoxGeometry(p.w, 1.2, p.d, 2, .15), m, 0, .6, 0), M(boxes([[0, 1.21, -1.3, 2.7, .03, .1], [0, 1.21, 1.3, 2.7, .03, .1], [-1.3, 1.21, 0, .1, .03, 2.7], [1.3, 1.21, 0, .1, .03, 2.7]]), WHITE)]); return m; }), lx = K.spots.find(q => q.pic == 'lava'), lava = M(cyl(10, 10, .5, 48), glow('#ff5a1f', .8), lx.x, -.3, lx.z); g.add(lava);
  // Криеница: робот с голямо око и стени, които потъват
  const hx = K.spots.find(q => q.pic == 'hide'), hw = K.hide.map((q, i) => { const o = put(q.x, q.z, 90, [M(new T.RoundedBoxGeometry(.6, 3, 3.6, 2, .15), glow(SWEET[i], .35), 0, 1.5, 0), M(boxes([[0, 3.02, 0, .5, .06, 3.3]]), WHITE)]); o.rotation.y = -q.a; return o; });
  const bot = put(hx.x, hx.z, 90, [M(cyl(.9, 1.2, 1.6, 24), glow('#4aa8ff', .3), 0, .8, 0)]), head = new T.Group(), iris = glow('#7dffb0', .9), lid = M(new T.RoundedBoxGeometry(1.9, .5, .5, 2, .1), glow('#4aa8ff', .3), .75, 2.5, 0); lid.rotation.y = Math.PI / 2; head.add(M(ball(1.15, 24, 18), glow('#e8ecff', .2), 0, 2.4, 0), M(ball(.55), iris, .8, 2.4, 0), M(ball(.22), flat('#15122b'), 1.28, 2.4, 0), M(cyl(.05, .05, .7, 6), WHITE, 0, 3.8, 0), M(ball(.18), glow('#ff2d55', .8), 0, 4.2, 0), lid); bot.add(head);
  // Стъклена кутия около подаръка, докато трасето не е минато
  const E = W.lend, cage = new T.Group(), gw = E.w + .3, gd = E.d + .3, gh = 5, cm = flat('#ff5a8a', { transparent: true, opacity: .2, depthWrite: false, side: 2 }); { const ed = []; for (const y of [0, gh]) ed.push([0, y, -gd / 2, gw, .14, .14], [0, y, gd / 2, gw, .14, .14], [-gw / 2, y, 0, .14, .14, gd], [gw / 2, y, 0, .14, .14, gd]); for (const a of [-1, 1]) for (const b of [-1, 1]) ed.push([a * gw / 2, gh / 2, b * gd / 2, .14, gh, .14]);
    const sg = flat('#ffffff', { map: sign([['Първо мини трасето!', 130, 128]], '#ff2d55'), transparent: true, depthWrite: false }); cage.add(M(new T.BoxGeometry(gw, gh, gd), cm, 0, gh / 2, 0), M(boxes(ed), WHITE)); for (const [x, z, r] of [[-gw / 2 - .1, 0, -Math.PI / 2], [gw / 2 + .1, 0, Math.PI / 2], [0, gd / 2 + .1, 0], [0, -gd / 2 - .1, Math.PI]]) { const b = M(new T.PlaneGeometry(8, 2), sg, x, 2.9, z); b.rotation.y = r; cage.add(b); } cage.rotation.y = -E.h; at(cage, E.x, E.y, E.z); g.add(cage); }
  const beam = new T.Group(); beam.add(M(cyl(.09, .09, 1, 10).rotateX(Math.PI / 2), flat('#ffffff')), M(cyl(.2, .2, 1, 12).rotateX(Math.PI / 2), flat('#ff2040', { transparent: true, opacity: .75, depthWrite: false })), M(cyl(.45, .45, 1, 14).rotateX(Math.PI / 2), flat('#ff2040', { transparent: true, opacity: .3, blending: 2, depthWrite: false }))); beam.visible = false; g.add(beam);
  // Влакче: релси, подпори и вагончета
  const rail = flat('#ffffff'), C = K.track; g.add(tube(C, .1, rail, -.7), tube(C, .1, rail, .7), tube(C, .24, glow('#7a4326', .35), 0));
  { const L = []; for (let s = 0; s < C.len; s += 14) { const p = C.pos(s); if (p[1] > 2.5) put(p[0], p[2], 120, [M(cyl(.18, .24, p[1], 8), glow('#8a4fd0', .4), 0, p[1] / 2, 0)]); } }
  const cars = [0, 1, 2].map(i => { const o = new T.Group(); o.add(M(new T.RoundedBoxGeometry(2.1, .9, 1.7, 2, .2), glow(['#7a4326', '#ff5fd2', '#45c8ff'][i], .4), 0, .15, 0), M(boxes([[0, .62, .8, 2.15, .1, .12], [0, .62, -.8, 2.15, .1, .12], [-1, .62, 0, .12, .1, 1.7]]), WHITE)); if (!i) o.add(M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, .45), M(ball(.3, 12, 9), flat('#ffe14a'), 1.05, .25, -.45)); g.add(o); return o; });
  put(K.station.x, K.station.z, 90, [M(cyl(1.4, 1.4, .06, 34), glow('#ff9d2e', .6), 0, .04, 0), M(ring(1.4, .08), WHITE, 0, .08, 0)]);

  g.userData.tick = (t, ti, S, eye) => {
    g.visible = eye.y < 62; if (!g.visible) return;
    const far = S && S.zone == 7 ? 1 : .6;   // отгоре се рисува само близкото, за да върви леко
    for (const [o, x, z, r] of parts) { const q = Math.hypot(x - eye.x, z - eye.z); o.visible = q < r * far; }
    for (const [b, x, z] of face) b.rotation.y = Math.atan2(eye.x - x, eye.z - z);
    const G = S && S.game; mm.forEach((m, i) => { const on = G && G.k == 'memo' && G.lit == i; m.emissiveIntensity = on ? 1.1 : G && G.k == 'memo' ? .1 : .3 + .15 * Math.sin(t * 2 + i); });
    cage.visible = !!S && !S.gift && Math.hypot(E.x - eye.x, E.z - eye.z) < 130; cm.opacity = .17 + .06 * Math.sin(t * 2.5);
    const R = S && S.ride && S.ride.k == 'train' ? S.ride.s : 0; cars.forEach((o, i) => { let s = R + 1.2 - i * 2.35; if (s < 0) s = R ? 0 : s; const p = C.pos(Math.max(0, s)), d = C.dir(Math.max(.5, s)); o.position.set(p[0] + (s < 0 ? s : 0), p[1] + .45, p[2]); o.rotation.order = 'YZX'; o.rotation.y = -Math.atan2(d[2], d[0]); o.rotation.z = Math.asin(d[1]); });
    { const L = G && G.k == 'lava' && G.t > 0 ? G : null; lava.position.y += ((L && L.ph == 2 ? .3 : -.3) - lava.position.y) * Math.min(1, .16); lava.visible = lava.position.y > -.24; lv.forEach((m, i) => { const ok = L && L.ok && L.ok.includes(i); m.color.set(ok ? '#2fdc6a' : '#5b6188'); m.emissive.copy(m.color); m.emissiveIntensity = ok ? .6 + .3 * Math.sin(t * 9) : .25; }); }
    { const H = G && G.k == 'hide' && G.t > 0 ? G : null, look = H && H.ph == 2; hw.forEach((o, i) => { const y = K.hide[i].on ? 0 : -3.2; o.position.y += (y - o.position.y) * .14; if (o.position.y < -3.1) o.visible = false; }); lid.visible = !look; iris.color.set(look ? '#ff2d55' : '#7dffb0'); iris.emissive.copy(iris.color); const aim = H && H.ph == 3; if (aim) { iris.color.set('#ff2d55'); iris.emissive.copy(iris.color); lid.visible = false; }
      if (aim) { const w = -Math.atan2(S.z - hx.z, S.x - hx.x); head.rotation.y += Math.atan2(Math.sin(w - head.rotation.y), Math.cos(w - head.rotation.y)) * .3; } else head.rotation.y = look ? -t * 9 : Math.sin(t * .8) * .5 + Math.PI / 2;
      const f = aim && H.shot ? 1 - (H.t - H.shot) / .5 : 0; beam.visible = f > 0; if (beam.visible) { const [tx, ty, tz] = S.gem, dx = tx - hx.x, dz = tz - hx.z, l = Math.hypot(dx, dz) || 1, ax = hx.x + dx / l * 1.2, az = hx.z + dz / l * 1.2; beam.position.set((ax + tx) / 2, (2.4 + ty) / 2, (az + tz) / 2); beam.lookAt(tx, ty, tz); beam.scale.set(f * (.8 + .3 * Math.sin(t * 60)), f, Math.hypot(tx - ax, ty - 2.4, tz - az)); } }
  };
  return g;
}
