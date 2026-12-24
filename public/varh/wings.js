// Крилата: ангелски от пера на пластове и пеперудени с рисувани жилки
import * as T from './three.js';
const lerp = (a, b, t) => a + (b - a) * t;

// Едно перо в обща геометрия: A е основата, an посоката, L дължина, w ширина
function feather(o, A, an, L, w, z, bend, c0, c1) {
  const N = 12, M = 6, st = o.v.length / 3, q = new T.Color();
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = an - bend * t * t, x = A[0] + Math.cos(an - bend * t * t * .5) * L * t, y = A[1] + Math.sin(an - bend * t * t * .5) * L * t;
    const wd = w * (t < .7 ? lerp(.35, 1, Math.sin(t / .7 * 1.5708)) : Math.sqrt(Math.max(0, 1 - Math.pow((t - .7) / .3, 2.2))));
    for (let k = 0; k <= M; k++) {
      const u = k / M * 2 - 1; o.v.push(x - Math.sin(a) * wd * u, y + Math.cos(a) * wd * u, z - (1 - u * u) * .014 - t * t * .035);
      q.set(c0).lerp(new T.Color(c1), Math.pow(t, 1.6)).multiplyScalar((k == M / 2 ? .86 : 1) * (1 - .1 * Math.pow(Math.abs(u), 4)) * lerp(.86, 1, Math.min(1, t * 2.5))); o.c.push(q.r, q.g, q.b);
      if (i < N && k < M) { const p = st + i * (M + 1) + k; o.ix.push(p, p + 1, p + M + 1, p + 1, p + M + 2, p + M + 1); }
    }
  }
}
export function angelWing(s) {
  const o = { v: [], c: [], ix: [] }, B = (a, b, c, t) => [0, 1].map(i => (1 - t) * (1 - t) * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]);
  // Ръбът на крилото: от гърба нагоре и после навън
  const arm = t => B([0, -.04], [.16, .5], [.62, .43], t);
  for (let i = 0; i < 9; i++) { const k = i / 8; feather(o, arm(lerp(.5, 1, k)), lerp(-1.42, .3, Math.pow(k, 1.1)), lerp(.62, .5, k) + Math.sin(k * 3.14) * .12, .066, -.004 * i, .3, '#ffffff', '#bcd2ff'); }   // дълги
  for (let i = 0; i < 7; i++) { const k = i / 6; feather(o, arm(lerp(.06, .52, k)), lerp(-1.75, -1.42, k), lerp(.34, .6, k), .062, .006 - .003 * i, .15, '#ffffff', '#c9daff'); }
  for (const f of [1, -1]) {   // къси и пух, отпред и отзад
    for (let i = 0; i < 13; i++) { const k = i / 12; feather(o, arm(lerp(.05, .98, k)), lerp(-1.7, .12, Math.pow(k, 1.5)), lerp(.24, .33, Math.sin(k * 2.6)), .052, f * .028 - .012, .2, '#ffffff', '#e2e9ff'); }
    for (let i = 0; i < 15; i++) { const k = i / 14; feather(o, arm(lerp(.02, .97, k)), lerp(-1.6, .1, Math.pow(k, 1.5)), .15, .044, f * .05 - .01, .1, '#ffffff', '#f4f0ff'); }
  }
  const R = 10, N = 22, st = o.v.length / 3;   // мек заоблен ръб
  for (let i = 0; i <= N; i++) { const t = i / N, p = arm(t), r = .048 * Math.pow(Math.sin(Math.min(1, t * .93 + .07) * 3.1416), .45), d = arm(Math.min(1, t + .02)), e = arm(Math.max(0, t - .02)), a = Math.atan2(d[1] - e[1], d[0] - e[0]);
    for (let k = 0; k <= R; k++) { const q = k / R * 6.2832, n = Math.cos(q) * r; o.v.push(p[0] - Math.sin(a) * n, p[1] + Math.cos(a) * n, Math.sin(q) * r * 1.25 - .01); o.c.push(1, 1, 1); if (i < N && k < R) { const j = st + i * (R + 1) + k; o.ix.push(j, j + 1, j + R + 1, j + 1, j + R + 2, j + R + 1); } } }
  if (s < 0) for (let i = 0; i < o.v.length; i += 3) o.v[i] *= -1;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(o.v), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(o.c), 3)); g.setIndex(o.ix); g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#4d5a86', shininess: 20, specular: '#333344' }));
}
export function butterflyWing(s, paint) {
  const W = 1, H = 1.1, tex = paint(640, 704, g => {
    g.scale(640, 640); g.translate(.02, .56); g.lineJoin = g.lineCap = 'round';   // корен на крилото вляво
    const up = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.12, -.3, .42, -.56, .78, -.51); g.bezierCurveTo(1.0, -.47, .93, -.27, .84, -.15); g.bezierCurveTo(.76, -.03, .55, .06, .32, .07); g.bezierCurveTo(.2, .075, .08, .05, 0, 0); g.closePath(); };
    const low = () => { g.beginPath(); g.moveTo(0, .01); g.bezierCurveTo(.16, .03, .42, .02, .56, .1); g.bezierCurveTo(.7, .2, .58, .38, .45, .41); g.bezierCurveTo(.41, .42, .4, .5, .35, .52); g.bezierCurveTo(.29, .53, .3, .43, .25, .38); g.bezierCurveTo(.13, .28, .04, .15, 0, .01); g.closePath(); };
    const wing = (path, C, vein, dots) => {
      path(); g.fillStyle = '#35185f'; g.fill(); g.lineWidth = .02; g.strokeStyle = '#35185f'; g.stroke();
      g.save(); path(); g.clip();
      const r = g.createRadialGradient(0, 0, .03, 0, 0, C.r); C.c.forEach((c, i) => r.addColorStop(i / (C.c.length - 1), c));
      // Полетата между жилките
      g.fillStyle = r; g.save(); g.translate(C.x, C.y); g.scale(.86, .84); g.translate(-C.x, -C.y); path(); g.fill(); g.restore();
      g.strokeStyle = '#35185f'; for (const [a, b, c, d, w] of vein) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(a, b, c, d); g.lineWidth = w; g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(C.x * .8, C.y * 1.25, C.r * .3, C.r * .085, C.y < 0 ? -.6 : .6, 0, 7); g.fill();
      for (const [x, y, q, c] of dots) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fillStyle = c || '#ffffff'; g.fill(); }
      g.restore();
    };
    wing(low, { r: .56, x: .33, y: .2, c: ['#fff1a8', '#ff9ad0', '#ff4fa3', '#a045f0'] }, [[.2, .04, .54, .16, .011], [.2, .1, .52, .3, .011], [.16, .14, .4, .39, .011], [.1, .15, .3, .36, .009]], [[.575, .165, .015], [.59, .225, .017], [.565, .285, .016], [.515, .345, .015], [.35, .47, .014], [.41, .23, .036, '#35185f'], [.41, .23, .025, '#7ee8ff'], [.402, .222, .009]]);
    wing(up, { r: .95, x: .45, y: -.2, c: ['#fff1a8', '#ffc23f', '#ff7a3d', '#ff4f9b', '#b14df5'] }, [[.2, -.3, .72, -.47, .014], [.3, -.24, .85, -.36, .013], [.3, -.16, .85, -.24, .012], [.3, -.08, .77, -.09, .012], [.2, -.02, .58, .02, .011]], [[.8, -.475, .018], [.865, -.43, .021], [.89, -.365, .019], [.873, -.295, .018], [.84, -.225, .017], [.795, -.16, .015], [.735, -.1, .014], [.66, -.05, .012], [.7, -.475, .013], [.63, -.3, .05, '#35185f'], [.63, -.3, .037, '#7ee8ff'], [.618, -.313, .013]]);
  });
  const g = new T.PlaneGeometry(W, H, 14, 14), p = g.attributes.position;
  g.translate(W / 2 - .02, .01, 0);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, -.1 * Math.sin(Math.min(1, x) * 2.2) + p.getY(i) * .03); if (s < 0) p.setX(i, -x); }
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .25, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .18 }));
}
// Драконово крило: кости и ципа с меки дъги по ръба
export function dragonWing(s, paint, c, c1, c2) {
  const tex = paint(640, 640, g => {
    g.scale(640, 640); g.translate(.03, .52); g.lineJoin = g.lineCap = 'round'; const W = [.24, -.42], F = [[.94, -.36], [.88, .02], [.62, .3], [.3, .4]];
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.06, -.3, ...W); g.quadraticCurveTo(.6, -.52, ...F[0]); g.quadraticCurveTo(.76, -.16, ...F[1]); g.quadraticCurveTo(.66, .06, ...F[2]); g.quadraticCurveTo(.42, .18, ...F[3]); g.quadraticCurveTo(.16, .14, 0, .08); g.closePath();
    const G = g.createRadialGradient(W[0], W[1], .05, W[0], W[1], .95); G.addColorStop(0, c2); G.addColorStop(.6, c1); G.addColorStop(1, c); g.fillStyle = G; g.fill(); g.lineWidth = .018; g.strokeStyle = c; g.stroke();
    const bone = (w, a, b, d) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...d); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    bone(.034, W, [.62, -.5], F[0]); bone(.026, W, [.62, -.3], F[1]); bone(.024, W, [.48, -.06], F[2]); bone(.022, W, [.26, .02], F[3]); bone(.062, [0, .03], [.05, -.28], W);
    g.fillStyle = '#fff3d0'; g.beginPath(); g.moveTo(.2, -.44); g.quadraticCurveTo(.2, -.5, .25, -.515); g.quadraticCurveTo(.285, -.46, .27, -.42); g.fill();
  });
  const g = new T.PlaneGeometry(1, 1, 14, 14), p = g.attributes.position; g.translate(.47, .02, 0);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, -.12 * Math.sin(Math.max(0, x) * 3)); if (s < 0) p.setX(i, -x); }
  g.computeVertexNormals(); return new T.Mesh(g, new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .25, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .15 }));
}
