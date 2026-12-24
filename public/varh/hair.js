// Косите. Всяка прическа е една плътна повърхност, която тръгва от темето и пада на кичури
import * as T from './three.js';

const rnd = k => { const q = Math.sin(k * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
const lerp = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t);
// Дължина според ъгъла: 0 е отпред, π е отзад
const curve = pts => e => { e = Math.abs(e); let i = 0; while (i < pts.length - 2 && e > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return lerp(a[1], b[1], soft(Math.max(0, Math.min(1, (e - a[0]) / (b[0] - a[0]))))); };
const geo = (v, c, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const ringR = (e, a, b, n = 2.7) => Math.pow(Math.pow(Math.abs(Math.sin(e)) / a, n) + Math.pow(Math.abs(Math.cos(e)) / b, n), -1 / n);

export function hairMat(sway) {
  const m = new T.MeshPhongMaterial({ vertexColors: true, shininess: 28, specular: '#3a3038', side: T.DoubleSide });
  if (sway) m.onBeforeCompile = s => {
    s.uniforms.sway = sway;
    s.vertexShader = 'uniform vec3 sway;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hq = max(0., -.08 - position.y); transformed.x += sway.x * hq; transformed.y += sway.y * hq; transformed.z += sway.z * hq;');
  };
  return m;
}
// Основната коса. o: len(ъгъл), bang (докъде е бретонът), puff, wave, tight, top
export function cap(m, col, o) {
  const K = o.K || 26, S = 8, D = 16, H = o.H || 18, C = K * S, v = [], c = [], ix = [], q = new T.Color(), y0 = .02, top = o.top || .385, pw = .82;
  for (let j = 0; j <= C; j++) {
    const k = Math.floor(j / S) % K, u = (j % S) / S, edge = Math.pow(Math.abs(2 * u - 1), 3), e0 = ((j / C) * 2 - 1) * Math.PI + (o.shift || 0), e1 = Math.atan2(Math.sin(e0), Math.cos(e0)), ae = Math.abs(e1);
    const front = Math.max(0, 1 - ae / .95), r1 = rnd(k), tipA = (ae < .85 ? .055 : o.tip == null ? .1 : o.tip);
    let yb = o.len(e1) + tipA * Math.pow(Math.abs(2 * u - 1), 1.7) + (ae < .85 ? (r1 - .5) * .025 : (r1 - .5) * (o.rough == null ? .07 : o.rough));
    yb = Math.min(yb, .24);
    const fe = yb > y0 ? Math.acos(Math.pow((yb - y0) / top, 1 / pw)) : Math.PI / 2, base = col(k);
    for (let i = 0; i <= D + H; i++) {
      const fi = Math.min(1, i / D) * fe, h = i > D && yb < y0 ? (i - D) / H : 0, y = h ? lerp(y0, yb, h) : y0 + top * Math.pow(Math.cos(fi), pw), s = Math.pow(Math.sin(fi), pw);
      const down = Math.max(0, y0 - y), prog = (Math.min(1, i / D) * .5 + h * .5);
      // Бретонът се мята настрани, а кичурите леко се вият
      const e = e1 + (o.sweep || 0) * front * s * s + (o.wave ? Math.sin(down * o.wf + r1 * 6.28) * o.wave * Math.min(1, down * 6) : 0);
      let r = ringR(e, .352 + (o.wide || 0), .305 + (o.wide || 0) * .8 + (ae < 1 ? .012 : 0)) * s;
      const long = Math.min(1, down / .3);
      r += (o.puff || 0) * (.5 - .5 * Math.cos(Math.min(1, down / (o.pl || .45)) * 6.2832)) + (r1 - .5) * .022 * s - edge * (.012 + .016 * long) * s;
      if (o.wave) r += Math.cos(down * o.wf + r1 * 6.28) * o.wave * .3 * Math.min(1, down * 6) * (1 - edge);
      if (o.tight) r -= o.tight * long;
      if (h > .7) r -= (o.curl == null ? .05 : o.curl) * Math.pow((h - .7) / .3, 2);
      v.push(Math.sin(e) * r, y, Math.cos(e) * r - .012);
      const shine = 1 + .3 * Math.exp(-Math.pow((fi - .95) / .16, 2)) * (h ? 0 : 1) * (1 - edge), ao = (1 - .38 * edge * Math.min(1, s * 1.1)) * lerp(.88, 1.1, prog) * (.95 + r1 * .1);
      q.set(base); c.push(Math.min(1, q.r * ao * shine), Math.min(1, q.g * ao * shine), Math.min(1, q.b * ao * shine));
    }
    if (j < C) for (let i = 0; i < D + H; i++) { const a = j * (D + H + 1) + i, b = a + D + H + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  return new T.Mesh(geo(v, c, ix), m);
}
// Опашка: една обемна форма по крива, с бразди и цветни кичури
export function tail(m, col, P, rad, { K = 7, N = 26, flat = 1, turn = 0, up = [0, 0, 1] } = {}) {
  const S = 6, M = K * S, v = [], c = [], ix = [], q = new T.Color(), U = new T.Vector3(...up);
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = P(t), d = P(Math.min(1, t + .02)).sub(P(Math.max(0, t - .02))).normalize(), b = d.clone().cross(U).normalize(), o = b.clone().cross(d);
    for (let k = 0; k <= M; k++) {
      const u = (k % S) / S, L = Math.floor(k / S) % K, edge = Math.pow(Math.abs(2 * u - 1), 3), a = k / M * 6.2832 + t * turn, r = rad(t) * (1 - .15 * edge), x = p.clone().addScaledVector(b, Math.cos(a) * r).addScaledVector(o, Math.sin(a) * r * flat);
      v.push(x.x, x.y, x.z); q.set(col(L)); const ao = (1 - .36 * edge) * lerp(.86, 1.08, t) * (1 + .25 * Math.exp(-Math.pow((t - .22) / .07, 2)) * (1 - edge)); c.push(Math.min(1, q.r * ao), Math.min(1, q.g * ao), Math.min(1, q.b * ao));
    }
    if (i < N) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  return new T.Mesh(geo(v, c, ix), m);
}
const V = (x, y, z) => new T.Vector3(x, y, z);
const bez = (...p) => t => { const a = p.map(q => q.clone()); for (let n = a.length - 1; n > 0; n--) for (let i = 0; i < n; i++) a[i].lerp(a[i + 1], t); return a[0]; };
const drop = (r, r0 = .45, mid = .4) => t => r * (t < mid ? lerp(r0, 1, Math.sin(t / mid * 1.5708)) : Math.pow(Math.max(0, 1 - Math.pow((t - mid) / (1 - mid), 1.9)), .8));

// k: прическа, girl, hc: цвят, st: цветове на кичурите, cover: покрита от шапка. bow(група, x, y, z, размер)
export function addHair(head, { k, girl, hc, st, cover, spiky, bow, wob, sway }) {
  const m = hairMat(sway), m2 = hairMat(), n = st.length, pick = (every, at) => i => n && (n > 1 ? i % (every = 3) == 1 : i % every == at) ? st[Math.floor(i / every) % n] : hc, top = cover ? .31 : .395;
  const B = girl ? [[0, .125], [.32, .112], [.6, .078], [.76, .02]] : [[0, .145], [.35, .13], [.62, .1], [.8, .04]], sweep = girl ? .3 : .42;
  const C = (pts, o = {}) => head.add(cap(m, pick(5, 2), { len: curve([...B, ...pts]), top, sweep, ...o }));
  const up = side => C([...(side ? [[.88, side], [.98, side], [1.16, -.03]] : [[.9, -.06], [1.14, -.03]]), [1.45, -.05], [1.9, -.15], [3.15, -.235]], { tight: .025, tip: .02, rough: .01, curl: .03 });
  if (k == 0) C(girl ? [[.92, -.12], [1.2, -.2], [1.9, -.27], [3.15, -.33]] : [[.95, -.06], [1.2, -.05], [1.6, -.07], [2, -.2], [3.15, -.28]], { tight: .02, puff: girl ? .03 : 0, tip: .07 });
  if (k == 1) C([[.92, -.36], [1.12, -.6], [1.42, -.42], [1.75, -.5], [2.15, -.86], [3.15, -1]], { K: 28, H: 26, puff: .035, pl: .9, tip: .12 });
  if (k == 8) C([[.9, -.26], [1.15, -.36], [3.15, -.35]], { K: 28, puff: .075, pl: .5, tip: .045, rough: .02, curl: .09 });
  if (k == 4) C(girl ? [[.88, -.3], [1.15, -.52], [1.5, -.42], [2, -.66], [3.15, -.76]] : [[.95, -.08], [1.3, -.14], [2, -.26], [3.15, -.32]], { K: 24, H: 44, wave: girl ? .085 : .07, wf: girl ? 26 : 34, puff: girl ? .085 : .05, pl: .8, wide: girl ? .03 : .02, tip: .09, curl: .02 });
  if (k == 2) { up(); for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .325, .16, -.05); head.add(p); wob.push([p, 1]); p.add(tail(m2, pick(3, 1), bez(V(-s * .05, 0, 0), V(s * .2, .16, -.01), V(s * .27, -.16, .02), V(s * .13, -.44, .05), V(s * .22, -.66, .03)), drop(.125), { K: 8, turn: s * .8 })); bow(p, s * .03, .03, .1, .85); } }
  if (k == 7) { up(girl ? -.3 : 0); const p = new T.Group(); p.position.set(0, cover ? .06 : .29, -.25); head.add(p); wob.push([p, .7, 1]); p.add(tail(m2, pick(3, 1), bez(V(0, -.03, .05), V(0, .26, -.2), V(0, -.02, -.44), V(0, -.52, -.14), V(0, -.9, -.24)), drop(.15), { K: 9, turn: .7, up: [1, 0, 0] })); bow(p, 0, .12, .0, .9); }
  if (k == 3) { up(girl ? -.3 : 0); const p = new T.Group(); p.position.set(0, cover ? -.02 : .43, cover ? -.4 : -.1); head.add(p); p.add(tail(m2, pick(3, 1), t => V(0, -.13 + t * .28, 0), t => .165 * Math.pow(Math.sin(Math.min(1, t * .94 + .06) * Math.PI), .55), { K: 8, turn: 2.6, N: 22 })); bow(p, 0, -.08, .13, .8); }
  if (k == 6) { up(); for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .315, -.06, .06); p.rotation.z = s * .1; head.add(p); wob.push([p, .6]);
    // Три преплетени кичура
    for (let j = 0; j < 3; j++) p.add(tail(m2, () => n && j == 1 ? st[s < 0 ? 0 : n - 1] : hc, t => { const a = t * 13 + j * 2.0944; return V(Math.sin(a) * .036 * (1 - t * .35), .04 - t * .58, Math.sin(a * 2) * .02); }, t => .05 * (1 - t * .3) * Math.min(1, .5 + t * 6), { K: 3, N: 54, flat: .85 }));
    p.add(tail(m2, () => hc, bez(V(0, -.54, 0), V(0, -.62, .01), V(0, -.74, 0)), drop(.05, .6), { K: 4, N: 10 })); bow(p, 0, -.545, .045, .6); } }
  if (k == 5) {
    C([[.95, girl ? -.16 : -.05], [1.3, -.08], [1.9, -.2], [3.15, -.3]], { tight: .02, tip: .08 });
    if (spiky) for (const [ring, cnt, el, len] of [[0, 1, 1.45, .17], [1, 6, 1.0, .2], [2, 9, .58, .15]]) for (let i = 0; i < cnt; i++) {
      const a = (i + ring * .5) / cnt * 6.283, ce = Math.cos(el), R = ringR(a, .33, .29), bx = Math.sin(a) * R * ce * .95, bz = Math.cos(a) * R * ce * .95 - .02, by = .02 + .36 * Math.pow(Math.sin(el), .7), id = ring * 5 + i;
      head.add(tail(m2, () => n && id % 3 == 1 ? st[id % n] : hc, bez(V(bx * .6, by - .1, bz * .6), V(bx * 1.12, by + .06, bz * 1.12), V(bx * 1.35 + .03, by + len, bz * 1.35 + .05 - ring * .02)), t => .15 * Math.pow(1 - t, .7), { K: 5, N: 10, flat: .8, up: [Math.sin(a) + .01, .1, Math.cos(a)] }));
    }
  }
}
