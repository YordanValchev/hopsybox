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
    const k = document.createElement('canvas'); k.width = 768; k.height = 480; const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { k.getContext('2d').drawImage(im, 0, 0, 768, 480); x.needsUpdate = true; }; im.src = `/covers/steni/${q.pic}.jpg?v=${q.pic == 'lava' ? 3 : 2}`;
    const pic = M(new T.PlaneGeometry(16, 10), flat('#ffffff', { map: x }), 0, 9.2, 0); pic.rotation.y = Math.PI; const fr = M(new T.BoxGeometry(16.8, 10.8, .3), glow(q.hue, .7), 0, 9.2, .2); const o = put(q.x, WALL - .7, 130, [fr, pic]); o.far = 1;
    put(q.x, q.z, 90, [M(ring(q.r, .06), flat(q.hue), 0, .04, 0), M(ring(q.r, .22), HALO, 0, .04, 0)]);
  }
  // Лавата
  const lo = [], lv = K.lava.map(p => { const m = glow('#5b6188', .25); lo.push(put(p.x, p.z, 90, [M(new T.RoundedBoxGeometry(p.w, 1.2, p.d, 2, .15), m, 0, .6, 0), M(boxes([[0, 1.21, -1.3, 2.7, .03, .1], [0, 1.21, 1.3, 2.7, .03, .1], [-1.3, 1.21, 0, .1, .03, 2.7], [1.3, 1.21, 0, .1, .03, 2.7]]), WHITE)])); return m; }), lx = K.spots.find(q => q.pic == 'lava'), LU = { t: { value: 0 }, heat: { value: 0 } }, lava = M(new T.CircleGeometry(10, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: false, uniforms: LU,
    vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // Тъмна кора, която плава, а между парчетата свети разтопеното. heat: 0 е застинала, 1 е гореща
    fragmentShader: `varying vec2 p; uniform float t, heat;
      vec2 h2(vec2 a){ return fract(sin(vec2(dot(a, vec2(127.1, 311.7)), dot(a, vec2(269.5, 183.3)))) * 43758.5453); }
      float n(vec2 a){ vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); float A = h2(i).x, B = h2(i + vec2(1, 0)).x, C = h2(i + vec2(0, 1)).x, D = h2(i + vec2(1, 1)).x; return mix(mix(A, B, f.x), mix(C, D, f.x), f.y); }
      float fb(vec2 a){ return n(a) * .5 + n(a * 2.1 + 7.) * .3 + n(a * 4.3 + 3.) * .2; }
      float cell(vec2 a){ vec2 i = floor(a), f = fract(a); float d1 = 9., d2 = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + .42 * sin(t * .5 + 6.28 * h2(i + g)); float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return d2 - d1; }
      void main(){
        vec2 q = p * .42 + vec2(t * .05, t * .03); q += .55 * vec2(fb(q * 1.3 + t * .12), fb(q * 1.3 + 9. - t * .1));
        float e = cell(q), f = fb(p * .9 - t * .18), w = mix(.09, .42, heat), m = 1. - smoothstep(0., w + f * .22 * (.4 + heat), e);
        vec3 crust = mix(vec3(.10, .03, .03), vec3(.36, .06, .02), f * (.5 + heat)), hot = mix(vec3(.88, .13, .0), vec3(1., .62, .05), smoothstep(.25, .8, m * .6 + f * .55)); hot = mix(hot, vec3(1., .95, .55), smoothstep(.82, 1.1, m * .7 + f * .5) * (.4 + .6 * heat));
        vec3 c = mix(crust, hot, m * (.75 + .25 * heat)); c += vec3(.5, .1, 0.) * pow(max(0., 1. - e * 2.), 3.) * .35; float r = length(p); c = mix(c, vec3(1., .45, .05), smoothstep(9.5, 9.95, r)); gl_FragColor = vec4(c, 1.); }` }), lx.x, .05, lx.z); g.add(lava);
  // Лавата блика: капки, които излитат на струи, и мехури, които се надуват и пукат
  const hotM = [glow('#ff4208', .8), glow('#ff7a10', .85), glow('#ffb52a', .9)], drop = [...Array(80)].map((_, i) => { const m = M(ball(.09 + i % 4 * .045, 10, 8), hotM[i % 3]); g.add(m); return { m, l: 0, d: i * .02 }; }), bub = [...Array(12)].map((_, i) => { const m = M(ball(.6, 20, 12), hotM[i % 2]); g.add(m); return { m, l: i / 12, x: 0, z: 0 }; }), jets = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, e: 0 }));
  const lp = () => { let x, z, k = 0; do { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 9; x = Math.cos(a) * r; z = Math.sin(a) * r; } while (K.lava.some(p => p.on && Math.abs(p.x - lx.x - x) < 2.1 && Math.abs(p.z - lx.z - z) < 2.1) && k++ < 20); return [lx.x + x, lx.z + z]; };
  const shard = [...Array(9)].map((_, i) => { const m = M(new T.RoundedBoxGeometry(.8 + i % 3 * .2, .45, .85, 1, .06), glow('#5b6188', .25)); m.visible = false; g.add(m); return m; }); let lt = 0;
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
    { const L = G && G.k == 'lava' && G.t > 0 ? G : null, dl = Math.min(.05, Math.max(0, t - lt)), nr = Math.hypot(lx.x - eye.x, lx.z - eye.z) < 75, boil = L && L.ph >= 2 ? 1 : L ? .3 : .12; lt = t; LU.t.value = t; LU.heat.value += (boil - LU.heat.value) * Math.min(1, dl * 7); lava.position.y += ((L && L.ph == 2 ? .42 : .05) - lava.position.y) * Math.min(1, dl * 9); lava.visible = nr;
      for (const j of jets) if ((j.e -= dl) < 0) { [j.x, j.z] = lp(); j.e = .7 + Math.random() * 1.1; j.v = 5 + Math.random() * 4; }
      drop.forEach((d, i) => { if (d.l <= 0) { d.m.visible = false; if ((d.d -= dl) > 0 || !nr) return; d.d = (.05 + Math.random() * .5) / (.15 + LU.heat.value); const j = jets[i % 4], a = Math.random() * 6.283, v = (boil > .9 ? j.v : j.v * .55); d.x = j.x; d.z = j.z; d.y = lava.position.y; d.vx = Math.cos(a) * 1.1; d.vz = Math.sin(a) * 1.1; d.vy = v * (.7 + Math.random() * .5); d.l = 1; } d.vy -= 14 * dl; d.x += d.vx * dl; d.y += d.vy * dl; d.z += d.vz * dl; if (d.y < lava.position.y) d.l = 0; d.m.visible = d.l > 0 && nr; d.m.position.set(d.x, d.y, d.z); const k = Math.min(1.5, Math.abs(d.vy) * .12); d.m.scale.set(1 - k * .15, 1 + k * .5, 1 - k * .15); });
      bub.forEach(b => { b.l += dl * (.5 + LU.heat.value); if (b.l > 1) { b.l = 0; [b.x, b.z] = lp(); } const k = b.l < .85 ? Math.sin(b.l / .85 * 1.57) : 1 - (b.l - .85) / .15; b.m.visible = nr && b.x != 0; b.m.position.set(b.x, lava.position.y - .12, b.z); b.m.scale.set(k, k * .75, k); });
      const br = K.lava.find(p => p.br); shard.forEach((m, i) => { m.visible = !!br; if (!br) return; const k = Math.max(0, S.t - br.br), u = i % 3 - 1, v = (i / 3 | 0) - 1; m.position.set(br.x + u * (.95 + k * .8), 1 + k * 1.2 - 9 * k * k * (.8 + i % 4 * .12), br.z + v * (.95 + k * .8)); m.rotation.set(v * k * 5, i, -u * k * 5); if (m.position.y < -.8) m.visible = false; });
      lv.forEach((m, i) => { const ok = L && L.ok && L.ok.includes(i); m.color.set(ok ? '#2fdc6a' : '#5b6188'); m.emissive.copy(m.color); m.emissiveIntensity = ok ? .6 + .3 * Math.sin(t * 9) : .25; if (!K.lava[i].on) lo[i].visible = false; }); }
    { const H = G && G.k == 'hide' && G.t > 0 ? G : null, look = H && H.ph == 2; hw.forEach((o, i) => { const y = K.hide[i].on ? 0 : -3.2; o.position.y += (y - o.position.y) * .14; if (o.position.y < -3.1) o.visible = false; }); lid.visible = !look; iris.color.set(look ? '#ff2d55' : '#7dffb0'); iris.emissive.copy(iris.color); const aim = H && H.ph == 3; if (aim) { iris.color.set('#ff2d55'); iris.emissive.copy(iris.color); lid.visible = false; }
      if (aim) { const w = -Math.atan2(S.z - hx.z, S.x - hx.x); head.rotation.y += Math.atan2(Math.sin(w - head.rotation.y), Math.cos(w - head.rotation.y)) * .3; } else head.rotation.y = look ? -t * 9 : Math.sin(t * .8) * .5 + Math.PI / 2;
      const f = aim && H.shot ? 1 - (H.t - H.shot) / .5 : 0; beam.visible = f > 0; if (beam.visible) { const [tx, ty, tz] = S.gem, dx = tx - hx.x, dz = tz - hx.z, l = Math.hypot(dx, dz) || 1, ax = hx.x + dx / l * 1.2, az = hx.z + dz / l * 1.2; beam.position.set((ax + tx) / 2, (2.4 + ty) / 2, (az + tz) / 2); beam.lookAt(tx, ty, tz); beam.scale.set(f * (.8 + .3 * Math.sin(t * 60)), f, Math.hypot(tx - ax, ty - 2.4, tz - az)); } }
  };
  return g;
}
