// Героят: части за обличане и движение
import * as T from './three.js';
import { addHair } from './hair.js';

export const SKIN = ['#ffe0c4', '#f3bf95', '#cf8f5f', '#8d5636', '#8fd694', '#a8c8ff'];
export const HAIR = ['#3a2418', '#8a4b22', '#f2c14e', '#e8743b', '#ff86b6', '#6b5bd6'];
export const WEAR = ['#ff5d8f', '#8b5cf6', '#2f8df0', '#22b07d', '#ffb52e', '#ff7a3d', '#ffffff', '#34406e'];
export const STR = ['', '#2f8df0', '#9b4dff', '#f0283c', '#ff6fb5', '#22c58b'];
export const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffd23f', '#3ddc84', '#3fa9f5', '#9b5de5'];
export const EYE = ['#1c2a55', '#2f8df0', '#22a565', '#8a4b22', '#9b4dff', '#ff4f8b'];
export const PARTS = {
  who: ['Герой', ['Момиче', 'Момче', 'Робот']],
  skin: ['Цвят на кожата', SKIN],
  ey: ['Очи', ['Кръгли', 'Големи', 'Засмени', 'Намигване', 'Сънливи', 'Смели']], eyc: ['Цвят на очите', EYE],
  mo: ['Уста', ['Усмивка', 'Широка усмивка', 'Изплезен език', 'Котешка', 'Учудена', 'Хитра']], chk: ['Бузи', ['Розови', 'Лунички', 'Звездички', 'Без нищо']], hair: ['Коса', ['Къса', 'Дълга', 'Опашки', 'Кок', 'Къдрава', 'Щръкнала', 'Плитки', 'Висока опашка', 'Каре']], hc: ['Цвят на косата', HAIR], str: ['Кичури', ['Без кичури', 'Сини', 'Лилави', 'Червени', 'Розови', 'Зелени', 'Дъга']],
  hat: ['На главата', ['Нищо', 'Заешки уши', 'Котешки уши', 'Коледна шапка', 'Шапка с козирка', 'Корона', 'Венец от цветя', 'Магьосническа шапка', 'Ореол']],
  eyes: ['Очила', ['Без очила', 'Слънчеви', 'Кръгли', 'Звезди']],
  low: ['Дрехи', ['Панталон', 'Къси панталони', 'Пола', 'Рокля', 'Гащеризон']], shirt: ['Цвят отгоре', WEAR], pants: ['Цвят отдолу', WEAR],
  pat: ['Шарка', ['Без шарка', 'Райе', 'Сърце', 'Звезда', 'Точки', 'Светкавица']], shoe: ['Обувки', ['Маратонки', 'Ботуши', 'Светещи', 'Боси крака', 'Златни']], shc: ['Цвят на обувките', WEAR], extra: ['На гърба', ['Нищо', 'Наметало', 'Раница', 'Крила', 'Дъга', 'Пеперудени крила', 'Ракета']],
  pet: ['Животно, което тича след теб', ['Без животно', 'Коте', 'Кученце', 'Зайче', 'Пиленце', 'Дракон', 'Еднорог']], petc: ['Цвят на животното', ['#f6a04d', '#ffffff', '#5b5f73', '#a9683b', '#ff9fcf', '#7ed0a0']],
  bg: ['Фон', ['Пътешествие до звездите', 'Синьо небе', 'Залез', 'Звездна нощ', 'Захарен памук', 'Северно сияние']],
};
export const TABS = { 'Герой': ['who', 'skin', 'hat', 'extra'], 'Лице': ['ey', 'eyc', 'mo', 'chk', 'eyes'], 'Коса': ['hair', 'hc', 'str'], 'Дрехи': ['low', 'shirt', 'pants', 'pat', 'shoe', 'shc'], 'Животно': ['pet', 'petc'], 'Фон': ['bg'] };
// Награди: какво печелиш от всяко ниво [част, номер, име]
export const REW = {
  l1: ['hat', 6, 'венец от цветя'], l2: ['pat', 5, 'блуза със светкавица'], l3: ['str', 6, 'дъгови кичури'], malka: ['hat', 5, 'златна корона'],
  l5: ['extra', 5, 'пеперудени крила'], l6: ['shoe', 4, 'златни обувки'], l7: ['hat', 7, 'магьосническа шапка'], goliama: ['extra', 3, 'крила от пера'],
  l9: ['pet', 6, 'еднорог, който тича след теб'], l10: ['extra', 6, 'ракета за гърба'], l11: ['hat', 8, 'светещ ореол'], zvezdi: ['extra', 4, 'дъга, която те следва'],
};
export const LOCK = {}; for (const id in REW) (LOCK[REW[id][0]] = LOCK[REW[id][0]] || {})[REW[id][1]] = id;

const mat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const box = (w, h, d, r, m, x, y, z) => mesh(new T.RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);

// Нарисувано лице върху заоблената глава
const HB = .2, HX = .31, HY = .28, HZ = .27;   // заобляне и половин размери на главата
const faceZ = (x, y) => { const a = Math.max(0, Math.abs(x) - HX + HB), b = Math.max(0, Math.abs(y) - HY + HB); return HZ - HB + Math.sqrt(Math.max(.0006, HB * HB - a * a - b * b)); };
function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const mix = (c, d, k) => '#' + new T.Color(c).lerp(new T.Color(d), k).getHexString();
function face(a) {
  const S = 1900, W = .54, H = .48, girl = a.who == 0, ink = '#2a1b30', brow = mix(HAIR[a.hc], '#2a1b20', .35), skin = SKIN[a.skin];
  const tex = paint(1026, 912, g => {
    g.scale(S, S); g.translate(W / 2, H / 2); g.lineCap = g.lineJoin = 'round';
    const el = (x, y, rx, ry, f, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fillStyle = f; g.fill(); };
    const ln = (w, c, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    if (a.chk == 0 || a.chk == 2 || girl) for (const s of [-1, 1]) { const r = g.createRadialGradient(s * .185, .095, 0, s * .185, .095, .052); r.addColorStop(0, a.chk == 0 ? 'rgba(255,95,125,.62)' : 'rgba(255,95,125,.25)'); r.addColorStop(1, 'rgba(255,95,125,0)'); g.fillStyle = r; g.fillRect(s * .185 - .06, .03, .12, .13); }
    if (a.chk == 1) for (const s of [-1, 1]) for (const [x, y] of [[.15, .075], [.175, .09], [.2, .072], [.165, .108], [.192, .11]]) el(s * x, y, .0052, .0052, mix(skin, '#8a3d1a', .55));
    if (a.chk == 2) for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * .6283 - 1.5708, r = i % 2 ? .012 : .027; g[i ? 'lineTo' : 'moveTo'](s * .19 + Math.cos(q) * r, .1 + Math.sin(q) * r); } g.closePath(); g.fillStyle = '#ffb52e'; g.fill(); }
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * .122, .012); g.scale(s, 1);   // навън е надясно
      const big = a.ey == 1 ? 1.16 : 1, rx = .054 * big, ry = (girl ? .071 : .064) * big;
      if (a.ey == 2 || a.ey == 3 && s == 1) { ln(.014, ink, -rx, .015, 0, -.05, rx, .015); if (girl) { ln(.009, ink, rx * .85, .002, rx + .012, -.002, rx + .024, -.016); } }
      else {
        g.save(); el(0, 0, rx, ry, '#fff'); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.clip();
        const c = EYE[a.eyc], ix = rx * .8, iy = ry * .86, G = g.createLinearGradient(0, -iy, 0, iy); G.addColorStop(0, mix(c, '#0c0a20', .72)); G.addColorStop(.5, c); G.addColorStop(1, mix(c, '#ffffff', .55));
        el(-.004, .006, ix, iy, mix(c, '#0c0a20', .75)); el(-.004, .006, ix * .9, iy * .92, G); el(-.004, .004, ix * .45, iy * .5, '#120d22');
        el(-.004, iy * .62, ix * .55, iy * .2, 'rgba(255,255,255,.35)');
        g.fillStyle = 'rgba(30,20,60,.22)'; g.beginPath(); g.ellipse(0, -ry * 1.05, rx * 1.2, ry * .55, 0, 0, 7); g.fill();
        if (a.ey == 4) { g.fillStyle = mix(skin, '#c86a5a', .12); g.fillRect(-.1, -.1, .2, .1 - ry * .12); }
        if (a.ey == 5) { g.fillStyle = skin; g.beginPath(); g.moveTo(-.1, -.1); g.lineTo(.1, -.1); g.lineTo(.1, -ry * .98); g.lineTo(-.1, -ry * .28); g.fill(); }
        g.restore();
        const hx = -s * .018; el(hx, -ry * .36, rx * .27, ry * .23, '#fff'); el(-hx * 1.1, ry * .34, rx * .13, ry * .11, '#fff');
        if (a.ey == 4) ln(.013, ink, -rx * 1.02, -ry * .1, 0, -ry * .2, rx * 1.12, -ry * .08);
        else if (a.ey == 5) ln(.014, ink, -rx * .95, -ry * .3, 0, -ry * .78, rx * 1.08, -ry * .72);
        else { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 3.3, 6.2); g.lineWidth = girl ? .015 : .012; g.strokeStyle = ink; g.stroke(); }
        if (girl) { const y = a.ey == 4 ? ry * .35 : 0; ln(.0095, ink, rx * .93, -ry * .42 + y, rx + .014, -ry * .5 + y, rx + .026, -ry * .82 + y); ln(.0085, ink, rx * .99, -ry * .18 + y, rx + .016, -ry * .2 + y, rx + .03, -ry * .42 + y); }
        g.beginPath(); g.ellipse(0, 0, rx, ry, 0, .7, 2.4); g.lineWidth = .004; g.strokeStyle = 'rgba(42,27,48,.45)'; g.stroke();
      }
      const by = -ry - .034; if (a.ey == 5) ln(girl ? .011 : .015, brow, -.045, by + .024, .0, by + .004, .05, by - .008); else ln(girl ? .01 : .014, brow, -.042, by + .008, .005, by - .012, .05, by + .008);
      g.restore();
    }
    ln(.006, mix(skin, '#a03c2a', .42), -.007, .082, 0, .089, .007, .082);   // носле
    const my = .135, lip = '#8e2440';
    const open = (w, h) => { g.beginPath(); g.moveTo(-w, my - .012); g.quadraticCurveTo(0, my + .002, w, my - .012); g.bezierCurveTo(w * .9, my + h, -w * .9, my + h, -w, my - .012); g.closePath(); g.fillStyle = lip; g.fill(); g.save(); g.clip(); el(0, my + h * .8, w * .62, h * .42, '#ff7f95'); g.fillStyle = '#fff'; g.fillRect(-w, my - .02, w * 2, .023); g.restore(); g.lineWidth = .005; g.strokeStyle = ink; g.stroke(); };
    if (a.mo == 0) { ln(.0095, ink, -.045, my - .008, 0, my + .034, .045, my - .008); if (girl) ln(.007, 'rgba(255,110,135,.8)', -.014, my + .03, 0, my + .034, .014, my + .03); }
    if (a.mo == 1) open(.058, .06);
    if (a.mo == 2) { open(.05, .045); el(.012, my + .034, .021, .027, '#ff7f95'); ln(.004, '#d9536e', .012, my + .018, .012, my + .03, .012, my + .042); }
    if (a.mo == 3) { ln(.009, ink, -.046, my - .004, -.024, my + .03, 0, my, .024, my + .03, .046, my - .004); }
    if (a.mo == 4) { el(0, my + .008, .02, .027, ink); el(0, my + .01, .0155, .0215, lip); }
    if (a.mo == 5) ln(.0095, ink, -.032, my + .012, .02, my + .024, .05, my - .016);
  });
  const N = 16, v = [], uv = [], ix = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k <= N; k++) { const x = (k / N - .5) * W, y = (.5 - i / N) * H; v.push(x, y, faceZ(x, y) + .004); uv.push(k / N, 1 - i / N); if (i < N && k < N) { const q = i * (N + 1) + k; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix);
  return new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
}
// Кичур: плавно извита, стеснена към върха форма през три точки
function strand(m, A, B, C, r, flat = .55, tip = 1) {
  const N = 12, M = 10, v = [], ix = [], P = t => A.map((q, i) => (1 - t) * (1 - t) * q + 2 * t * (1 - t) * B[i] + t * t * C[i]);
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], no = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); };
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = P(t), p2 = P(Math.min(1, t + .02)), p1 = P(Math.max(0, t - .02)), d = no(p2.map((q, k) => q - p1[k]));
    let o = [p[0], p[1] * .35, p[2] + .02]; const dot = o[0] * d[0] + o[1] * d[1] + o[2] * d[2]; o = no(o.map((q, k) => q - dot * d[k])); const b = cr(d, o);
    const w = r * Math.min(1, .5 + t * 1.6) * Math.pow(Math.max(0, 1 - Math.pow(t, 3)), .75 * tip) * (i ? 1 : .3);
    for (let k = 0; k < M; k++) { const q = k / M * 6.2832, c = Math.cos(q) * w, s = Math.sin(q) * w * flat; v.push(p[0] + b[0] * c + o[0] * s, p[1] + b[1] * c + o[1] * s, p[2] + b[2] * c + o[2] * s); }
    if (i < N) for (let k = 0; k < M; k++) { const q = i * M + k, n = i * M + (k + 1) % M; ix.push(q, n, q + M, n, n + M, q + M); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return new T.Mesh(g, m);
}
// Къдрица: спирала, която виси надолу
function curl(m, x, y, z, len, turns, R, r, ph, out) {
  const N = Math.ceil(turns * 11), M = 7, v = [], ix = [], l = Math.hypot(x, z) || 1;
  const P = t => { const q = ph + t * turns * 6.2832, k = R * (.75 + .45 * Math.sin(Math.min(1, t * 1.15) * Math.PI)); return new T.Vector3(x + x / l * out * Math.sin(t * 2.2) + Math.cos(q) * k, y - t * len, z + z / l * out * Math.sin(t * 2.2) + Math.sin(q) * k); };
  for (let i = 0; i <= N; i++) { const t = i / N, p = P(t), d = P(t + .01).sub(P(t - .01)).normalize(), b = new T.Vector3(0, 1, 0).cross(d).normalize(), o = d.clone().cross(b), w = r * (i ? Math.pow(1 - Math.pow(t, 6), .6) : .5);
    for (let k = 0; k < M; k++) { const q = k / M * 6.2832; v.push(...p.clone().addScaledVector(b, Math.cos(q) * w).addScaledVector(o, Math.sin(q) * w).toArray()); }
    if (i < N) for (let k = 0; k < M; k++) { const q = i * M + k, n = i * M + (k + 1) % M; ix.push(q, n, q + M, n, n + M, q + M); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return new T.Mesh(g, m);
}
const soft = (w, h, d, r, m, x, y, z, f) => { const g = new T.RoundedBoxGeometry(w, h, d, 6, r), p = g.attributes.position; if (f) { for (let i = 0; i < p.count; i++) { const k = f(p.getY(i) / h + .5); p.setX(i, p.getX(i) * k); } g.computeVertexNormals(); } return mesh(g, m, x, y, z); };

export function makeHero(a) {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const bot = a.who == 2, girl = a.who == 0, sc = bot ? '#c3cfe6' : SKIN[a.skin];
  const skin = mat(sc, { emissive: sc, emissiveIntensity: .1 }), dark = mat('#1c2a55'), white = mat('#ffffff');
  const shine = (c, k = 45) => new T.MeshPhongMaterial({ color: c, shininess: k, specular: '#4a4a55', side: T.DoubleSide }), cloth = c => mat(c, { emissive: c, emissiveIntensity: .07 });
  const hc = shine(HAIR[a.hc]), S1 = WEAR[a.shirt], S2 = WEAR[a.pants], sh = cloth(S1), pa = cloth(S2), shD = cloth(mix(S1, '#1c1440', .22)), paD = cloth(mix(S2, '#1c1440', .25)), gold = shine('#ffc91f', 80);
  const add = (...o) => body.add(...o);
  // Крака и обувки
  const shoe = p => {
    if (a.shoe == 3) return p.add(soft(.17, .1, .27, .045, skin, 0, -.57, .035));
    const c = a.shoe == 4 ? new T.MeshPhongMaterial({ color: '#ffc91f', emissive: '#6a4300', shininess: 90, specular: '#fff2b0' }) : mat(WEAR[a.shc], a.shoe == 2 ? { emissive: WEAR[a.shc], emissiveIntensity: .75 } : { emissive: WEAR[a.shc], emissiveIntensity: .07 });
    p.add(soft(.205, .15, .32, .07, c, 0, -.545, .045), soft(.22, .055, .34, .025, white, 0, -.6, .045), soft(.17, .07, .1, .034, white, 0, -.565, .165));
    if (a.shoe == 1) p.add(soft(.21, .26, .235, .06, c, 0, -.4, 0), soft(.235, .07, .26, .033, white, 0, -.28, 0));
    else for (const y of [-.5, -.475]) p.add(box(.1, .014, .02, .006, white, 0, y, .13 - (y + .5) * 1.4));
  };
  const legM = a.low == 0 || a.low == 4 ? pa : skin;
  const legs = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .118, .63, 0); p.add(soft(.2, .6, .225, .07, legM, 0, -.27, 0, t => .86 + t * .16)); if (a.low == 1) p.add(soft(.232, .29, .255, .05, pa, 0, -.1, 0, t => 1.05 - t * .05), soft(.24, .035, .262, .015, paD, 0, -.235, 0)); if (legM == pa) p.add(soft(.196, .04, .225, .018, paD, 0, -.5, 0)); shoe(p); add(p); return p; });
  const [lL, lR] = legs;
  // Тяло с талия
  const waist = t => girl ? 1 - .2 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * .75 - (t < .5 ? 0 : 0) : .94 + t * .08, TW = .47;
  add(soft(TW, .52, .28, .085, sh, 0, .84, 0, waist));
  if (a.low != 3) add(soft(TW * .97, .13, .285, .05, pa, 0, .615, 0), soft(TW * .93, .035, .288, .015, paD, 0, .672, 0));
  add(mesh(new T.CylinderGeometry(.075, .085, .1, 16), skin, 0, 1.1, 0));
  const col = mesh(new T.TorusGeometry(.1, .024, 10, 24).rotateX(Math.PI / 2), shD, 0, 1.085, 0); add(col);
  // Пола на вълни
  if (a.low == 2 || a.low == 3) {
    const wave = (r0, r1, h, y, m) => { const q = new T.CylinderGeometry(r0, r1, h, 60, 4, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = .5 - p.getY(i) / h, k = 1 + .075 * t * Math.cos(Math.atan2(z, x) * 11); p.setX(i, x * k); p.setZ(i, z * k * .82); } q.computeVertexNormals(); m = m.clone(); m.side = T.DoubleSide; return mesh(q, m, 0, y, 0); };
    const M = a.low == 3 ? sh : pa, M2 = a.low == 3 ? pa : paD; add(wave(.2, .39, .33, .565, M), wave(.375, .4, .05, .39, M2));
    if (a.low == 3) { add(wave(.2, .33, .17, .645, shD), soft(TW * .91, .055, .292, .026, pa, 0, .73, 0)); for (const s of [-1, 1]) add(ball(.055, pa, s * .055, .735, -.155, 1.1, .75, .5)); }
  }
  if (a.low == 4) { add(soft(.3, .25, .05, .024, pa, 0, .82, .135), soft(.15, .1, .03, .014, paD, 0, .8, .16)); for (const s of [-1, 1]) { add(box(.055, .22, .035, .014, pa, s * .13, .97, .137), box(.055, .4, .035, .014, pa, s * .12, .88, -.142), ball(.026, gold, s * .13, .92, .16, 1, 1, .5)); } }
  // Рисунка на блузата
  if (a.pat) {
    const lt = a.shirt == 6 ? '#ff5d8f' : '#ffffff', tx = paint(256, 256, q => {
      q.translate(128, 128); q.fillStyle = lt; q.strokeStyle = 'rgba(28,20,64,.18)'; q.lineWidth = 6; q.lineJoin = 'round';
      if (a.pat == 1) for (const y of [-78, -14, 50]) { q.fillRect(-128, y, 256, 26); }
      if (a.pat == 2) { q.beginPath(); q.moveTo(0, 62); q.bezierCurveTo(-120, -20, -62, -92, 0, -36); q.bezierCurveTo(62, -92, 120, -20, 0, 62); q.stroke(); q.fill(); }
      if (a.pat == 3) { q.beginPath(); for (let i = 0; i < 10; i++) { const e = i * .6283 - 1.5708, r = i % 2 ? 34 : 78; q[i ? 'lineTo' : 'moveTo'](Math.cos(e) * r, Math.sin(e) * r); } q.closePath(); q.stroke(); q.fill(); }
      if (a.pat == 5) { q.fillStyle = a.shirt == 4 ? '#ffffff' : '#ffd23f'; q.beginPath(); q.moveTo(22, -92); q.lineTo(-48, 14); q.lineTo(-6, 14); q.lineTo(-24, 92); q.lineTo(52, -22); q.lineTo(8, -22); q.closePath(); q.stroke(); q.fill(); }
      if (a.pat == 4) for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) { q.beginPath(); q.arc((i - 2) * 50 + (k % 2 ? 12 : -12), (k - 2) * 48, 11, 0, 7); q.fill(); }
    }), pm = new T.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false });
    for (const z of a.low == 4 ? [-1] : [1, -1]) { const w = a.pat == 1 || a.pat == 4 ? .31 : .25, o = mesh(new T.PlaneGeometry(w, w), pm, 0, .895, z * .1435); if (z < 0) o.rotation.y = Math.PI; add(o); }
  }
  // Ръце
  const [aL, aR] = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * (girl ? .292 : .312), 1.02, 0);
    p.add(soft(.135, .46, .15, .062, skin, 0, -.2, 0), ball(.078, skin, 0, -.44, .005, .95, 1.05, 1)); p.add(ball(.034, skin, -s * .055, -.42, .05, 1, 1.5, 1));
    if (girl && a.low == 3) p.add(ball(.115, sh, 0, -.03, 0, 1, .92, 1.05), mesh(new T.TorusGeometry(.076, .017, 8, 20).rotateX(Math.PI / 2), pa, 0, -.12, 0)); else p.add(soft(.165, .25, .18, .07, sh, 0, -.08, 0), soft(.168, .032, .183, .014, shD, 0, -.19, 0));
    add(p); return p; });
  const head = new T.Group(); head.position.y = 1.4; add(head);
  if (bot) {
    const li = mat('#7af0ff', { emissive: '#36c9e8' }); head.add(soft(.62, .54, .52, .14, shine('#c3cfe6', 70), 0, 0, 0), soft(.5, .36, .06, .028, shine('#17224a', 90), 0, 0, .25), mesh(new T.CylinderGeometry(.018, .018, .2, 8), skin, 0, .35, 0), ball(.055, mat(S1, { emissive: S1, emissiveIntensity: .6 }), 0, .47, 0));
    for (const s of [-1, 1]) head.add(ball(.055, li, s * .115, .035, .282, 1, 1.35, .25), mesh(new T.CylinderGeometry(.085, .1, .07, 20).rotateZ(Math.PI / 2 * -s), sh, s * .335, 0, 0), ball(.03, mat('#ff8fb0', { emissive: '#ff5f8f' }), s * .17, -.07, .28, 1.3, .7, .2));
    const m = mesh(new T.TorusGeometry(.055, .012, 8, 20, Math.PI), li, 0, -.075, .285); m.rotation.z = Math.PI; head.add(m);
  } else {
    head.add(soft(HX * 2, HY * 2, HZ * 2, HB, skin, 0, 0, 0), face(a)); if (![1, 4, 8].includes(a.hair) && !(girl && a.hair == 0)) for (const s of [-1, 1]) head.add(ball(.06, skin, s * .315, -.03, .02, .55, 1, .85));
  }
  const wob = [], cover = a.hat == 3 || a.hat == 4 || a.hat == 7, spiky = a.hat < 3, sway = { value: new T.Vector3() };
  if (!bot) {
    const bow = (to, x, y, z, k = 1) => { const m = a.shirt == a.hc ? white : sh, b = new T.Group(); b.position.set(x, y, z); b.scale.setScalar(k); for (const s of [-1, 1]) { const w = ball(.075, m, s * .075, .015, 0, 1.25, .85, .45); w.rotation.z = s * .4; b.add(w, strand(m, [s * .01, 0, 0], [s * .05, -.07, .02], [s * .07, -.16, .01], .032)); } b.add(ball(.034, shD, 0, 0, .015)); to.add(b); };
    addHair(head, { k: a.hair, girl, hc: HAIR[a.hc], st: a.str == 6 ? RAINBOW : a.str ? [STR[a.str]] : [], cover, spiky, bow, wob, sway });
  }
  if (a.eyes == 1) { const d = shine('#181a2c', 120); head.add(soft(.215, .135, .035, .016, d, -.125, .0, .295), soft(.215, .135, .035, .016, d, .125, 0, .295), box(.56, .028, .035, .012, d, 0, .05, .285)); for (const s of [-1, 1]) { const q = box(.08, .02, .008, .003, white, s * .125 - .035, .03, .316); q.rotation.z = .55; head.add(q, box(.02, .025, .28, .008, d, s * .325, .045, .15)); } }
  if (a.eyes == 2) { const f = gold; for (const s of [-1, 1]) head.add(mesh(new T.TorusGeometry(.098, .011, 10, 32), f, s * .125, -.012, .3), box(.014, .016, .26, .006, f, s * .325, 0, .16)); head.add(box(.06, .014, .014, .006, f, 0, 0, .305)); }
  if (a.eyes == 3) { const f = shine('#ff5fa8', 90); for (const s of [-1, 1]) { const g = new T.Group(); for (let i = 0; i < 5; i++) { const q = i * 1.2566, c = mesh(new T.ConeGeometry(.055, .1, 4), f, -Math.sin(q) * .078, Math.cos(q) * .078, 0); c.rotation.z = q; c.scale.z = .3; g.add(c); } g.add(ball(.072, f, 0, 0, 0, 1, 1, .3)); g.position.set(s * .125, -.005, .305); head.add(g); } head.add(box(.07, .02, .02, .008, f, 0, 0, .3)); }
  const pink = mat('#ffb3c9');
  if (a.hat == 1) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .14, .33, -.02); p.rotation.z = -s * .16; p.add(ball(.09, white, 0, .24, 0, 1, 3, .6), ball(.055, pink, 0, .24, .04, 1, 3.7, .5)); head.add(p); wob.push([p, s * .4]); }
  if (a.hat == 2) for (const s of [-1, 1]) { const m = bot ? skin : hc, c = mesh(new T.ConeGeometry(.13, .24, 24), m, s * .2, .42, -.02), i = mesh(new T.ConeGeometry(.08, .16, 24), pink, s * .2, .405, .025); c.scale.z = i.scale.z = .55; c.rotation.z = i.rotation.z = -s * .26; head.add(c, i); }
  if (a.hat == 3) { const r = cloth('#e5333f'), t = mesh(new T.TorusGeometry(.325, .075, 12, 32), white, 0, .27, -.02); t.rotation.x = Math.PI / 2 - .12; t.scale.y = .9; head.add(t, ball(.33, r, 0, .28, -.03, 1, .75, .92), strand(r, [0, .36, -.03], [.05, .85, -.06], [.36, .66, -.02], .27, .95, .7), ball(.08, white, .37, .64, -.02)); }
  if (a.hat == 4) { head.add((o => { o.scale.set(.98, .82, .96); return o; })(mesh(new T.SphereGeometry(.4, 32, 16, 0, 6.2832, 0, 1.62), sh, 0, .15, -.015)), ball(.03, pa, 0, .475, -.015)); const v = mesh(new T.CylinderGeometry(.29, .29, .03, 36), pa, 0, .205, .37); v.scale.z = .85; v.rotation.x = .12; head.add(v); }
  if (a.hat == 5) { const go = new T.MeshPhongMaterial({ color: '#ffc91f', emissive: '#6a4300', shininess: 90, specular: '#fff2b0', side: T.DoubleSide }); head.add(mesh(new T.CylinderGeometry(.25, .225, .12, 32, 1, true), go, 0, .4, -.02), mesh(new T.TorusGeometry(.228, .02, 8, 32).rotateX(Math.PI / 2), go, 0, .345, -.02)); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283; const c = mesh(new T.ConeGeometry(.075, .16, 4), go, Math.sin(q) * .24, .52, Math.cos(q) * .24 - .02); c.rotation.y = q; c.scale.z = .4; head.add(c, ball(.022, gold, Math.sin(q) * .24, .61, Math.cos(q) * .24 - .02), ball(.026, shine(['#ff3d7f', '#2f8df0'][i % 2], 120), Math.sin(q) * .243, .405, Math.cos(q) * .243 - .02)); } }
  if (a.hat == 6) { const w = new T.Group(); w.position.set(0, .262, -.012); w.rotation.x = -.1; w.add(mesh(new T.TorusGeometry(.33, .022, 8, 40).rotateX(Math.PI / 2), mat('#3fae58'), 0, 0, 0)); w.children[0].scale.z = .9;
    for (let i = 0; i < 11; i++) { const q = i / 11 * 6.283, f = new T.Group(), c = mat(['#ff7fb2', '#ffffff', '#b58cff', '#ffb52e'][i % 4]); f.position.set(Math.sin(q) * .345, .012, Math.cos(q) * .312); f.rotation.y = q; for (let k = 0; k < 5; k++) { const e = k * 1.2566; f.add(ball(.034, c, Math.sin(e) * .037, Math.cos(e) * .037, .01, 1, 1, .55)); } f.add(ball(.022, gold, 0, 0, .026)); f.scale.setScalar(i % 2 ? .95 : 1.2); w.add(f); } head.add(w); }
  if (a.hat == 7) { const c = cloth('#4b36b5'), w = new T.Group(); w.position.set(0, .235, -.02); w.rotation.x = -.1; w.add(mesh(new T.CylinderGeometry(.55, .57, .03, 40), c, 0, 0, 0), mesh(new T.CylinderGeometry(.2, .365, .34, 32), c, 0, .18, 0), mesh(new T.CylinderGeometry(.352, .372, .07, 32), gold, 0, .05, 0)); const t = mesh(new T.ConeGeometry(.203, .5, 32), c, .045, .56, -.04); t.rotation.z = -.2; t.rotation.x = -.14; w.add(t, ball(.045, gold, .1, .8, -.075)); for (const [e, y] of [[.3, .2], [-.6, .26], [1.4, .17], [2.5, .24], [-1.7, .16], [-2.7, .27]]) { const R = .365 - y * .43; for (const z of [0, .785]) { const k = mesh(new T.OctahedronGeometry(.042), gold, Math.sin(e) * R, y, Math.cos(e) * R); k.scale.z = .35; k.rotation.set(0, e, z); w.add(k); } } head.add(w); }
  const halo = a.hat == 8 && mesh(new T.TorusGeometry(.21, .03, 12, 40).rotateX(Math.PI / 2), mat('#ffe27a', { emissive: '#ffb300', emissiveIntensity: .8 }), 0, .6, -.02); if (halo) head.add(halo);
  let cape, wings = [], fire;
  if (a.extra == 1) { cape = new T.Group(); cape.position.set(0, 1.06, -.15); const C = cloth(WEAR[(a.shirt + 4) % 8]); C.side = T.DoubleSide; const q = new T.PlaneGeometry(.6, .82, 16, 10), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i) / .82, x = p.getX(i); p.setX(i, x * (.62 + t * .55)); p.setZ(i, Math.cos(x * 26) * .022 * (t + .2) - .02); } q.computeVertexNormals(); cape.add(mesh(q, C, 0, -.4, -.02)); add(cape, ball(.035, gold, -.13, 1.05, .13), ball(.035, gold, .13, 1.05, .13)); }
  if (a.extra == 2) { const o = cloth('#ffb52e'), o2 = cloth('#ff7a3d'); add(soft(.36, .42, .2, .08, o, 0, .86, -.24), soft(.26, .17, .09, .04, o2, 0, .77, -.35), soft(.37, .13, .21, .055, o2, 0, 1.02, -.24)); for (const s of [-1, 1]) add(box(.05, .36, .025, .01, o2, s * .15, .92, .142)); }
  if (a.extra == 3) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .06, .95, -.16); const f = new T.MeshPhongMaterial({ color: '#ffffff', emissive: '#59679a', shininess: 30, side: T.DoubleSide }); [[.75, .42, .11], [.78, .2, .1], [.7, 0, .095], [.56, -.18, .085], [.38, -.3, .075]].forEach(([x, y, r]) => p.add(strand(f, [0, 0, 0], [s * x * .45, y + .26, -.05], [s * x, y, -.08], r * .3, 3.4))); add(p); wings.push([p, s]); }
  if (a.extra == 5) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .05, .92, -.17); for (const [x, y, w, h, z, c, d] of [[.36, .24, .36, .27, .5, '#ff7a3d', '#ffd23f'], [.27, -.17, .26, .21, -.5, '#ff4f9b', '#ffc2de']]) { const e = new T.Group(); e.position.set(s * x, y, 0); e.rotation.z = s * z; e.add(ball(1, cloth('#33205e'), 0, 0, 0, w, h, .012), ball(1, cloth(c), 0, 0, 0, w * .86, h * .84, .02), ball(1, cloth(d), -s * w * .2, 0, 0, w * .5, h * .5, .028), ball(.035, white, s * w * .66, h * .2, 0, 1, 1, 1), ball(.026, white, s * w * .62, -h * .3, 0, 1, 1, 1.2)); p.add(e); } add(p); wings.push([p, s]); }
  if (a.extra == 6) { const R1 = shine('#eef3ff', 80), R2 = shine('#f0283c', 60); fire = []; add(soft(.3, .3, .08, .03, dark, 0, .88, -.18)); for (const s of [-1, 1]) { add(mesh(new T.CylinderGeometry(.095, .095, .4, 20), R1, s * .115, .88, -.27), mesh(new T.ConeGeometry(.098, .17, 20), R2, s * .115, 1.165, -.27), mesh(new T.CylinderGeometry(.06, .1, .08, 20), dark, s * .115, .645, -.27), mesh(new T.TorusGeometry(.097, .014, 8, 24).rotateX(Math.PI / 2), R2, s * .115, .8, -.27)); const fin = mesh(new T.ConeGeometry(.09, .22, 4), R2, s * .22, .76, -.27); fin.scale.z = .25; add(fin); for (const [c, w, l] of [['#ff7a1f', .075, .36], ['#ffe27a', .042, .22]]) { const f = mesh(new T.ConeGeometry(w, l, 12).rotateX(Math.PI).translate(0, -l / 2, 0), new T.MeshBasicMaterial({ color: c }), s * .115, .61, -.27); f.scale.y = .01; add(f); fire.push(f); } add(box(.045, .36, .025, .01, dark, s * .15, .92, .142)); } }
  let ph = 0;
  g.userData.move = (dt, { run = 0, air = 0, vy = 0, cheer = 0, t = 0, climb = 0 }) => {
    ph += dt * (run ? 13 : 0);
    const k = Math.min(1, dt * 16), to = (o, v) => o.rotation.x += (v - o.rotation.x) * k;
    if (climb) { const c = Math.sin(t * 13) * (Math.abs(climb) > .5 ? 1 : 0); lL.rotation.x = -.5 + c * .4; lR.rotation.x = -.5 - c * .4; aL.rotation.x = -2.4 - c * .45; aR.rotation.x = -2.4 + c * .45; body.position.y = 0; body.rotation.x = 0; return; }
    const sw = air ? 0 : Math.sin(ph) * run;
    to(lL, air ? -.7 : sw * .95); to(lR, air ? .5 : -sw * .95);
    const up = cheer ? -2.9 + Math.sin(t * 9) * .25 : 0;
    to(aL, up || (air ? -2.2 : -sw * .9)); to(aR, up || (air ? -2.2 : sw * .9));
    aL.rotation.z = -.1 - (air || cheer ? .25 : 0) - (run ? 0 : Math.sin(t * 2.4) * .02); aR.rotation.z = -aL.rotation.z;
    body.rotation.x += ((run && !air ? .13 : 0) - body.rotation.x) * k;
    body.position.y = air ? 0 : run ? Math.abs(Math.sin(ph)) * .07 : cheer ? Math.abs(Math.sin(t * 7)) * .35 : Math.sin(t * 2.4) * .01;
    head.rotation.z = run ? 0 : Math.sin(t * 1.3) * .045;
    const sz = -.22 * run + Math.sin(ph) * .05 * run + (air ? -.1 : 0), sy = air ? Math.max(-.1, Math.min(.35, -vy * .03)) : 0, k2 = Math.min(1, dt * 9), v = sway.value;
    v.z += (sz - v.z) * k2; v.y += (sy - v.y) * k2; v.x += (Math.sin(run ? ph * .5 : t * 1.3) * (run ? .06 : .025) - v.x) * k2;
    for (const [o, s, back] of wob) { const q = Math.sin(ph) * .2 * run - Math.max(-.6, Math.min(.6, vy * .05)) * s; o.rotation.x = back ? Math.max(0, q) + run * .12 : q; }
    if (fire) for (const f of fire) f.scale.y += ((climb || cheer || air && vy > -4 ? .85 + Math.sin(t * 50) * .2 : run ? .3 + Math.sin(t * 40) * .06 : .01) - f.scale.y) * k; if (halo) halo.position.y = .6 + Math.sin(t * 2.2) * .02;
    if (cape) to(cape, .1 + run * .7 + (air ? Math.max(0, -vy) * .06 : 0));
    for (const [o, s] of wings) o.rotation.y = s * (.25 + Math.sin(t * (air ? 22 : 4)) * (air ? .6 : .15));
  };
  return g;
}

// Животното, което тича отзад
export function makePet(k, c) {
  const g = new T.Group(), b = new T.Group(); g.add(b); if (!k) return g; if (k == 5) return makeDragon(c);
  const uni = k == 6, m = mat(PARTS.petc[1][c]), w = mat(c == 1 ? '#ffd9e6' : '#ffffff'), dk = mat('#1c2a55'), or = mat('#ff8c2e'), pk = mat('#ff8fb0'), legs = [], bird = k == 4, dra = k == 5;
  if (bird) b.add(ball(.26, m, 0, .3, 0, 1, 1, 1.05)); else b.add(box(.32, .28, .5, .13, m, 0, .32, -.04), box(.2, .06, .34, .03, w, 0, .19, -.02));
  const h = new T.Group(); h.position.set(0, bird ? .6 : .56, bird ? .06 : .24); b.add(h);
  h.add(ball(bird ? .2 : .23, m, 0, 0, 0, 1.08, .95, .95));
  for (const s of [-1, 1]) {
    h.add(ball(.04, dk, s * .095, .03, bird ? .175 : .2, 1, 1.35, .6), ball(.013, w, s * .095 + .012, .05, bird ? .2 : .225));
    if (k == 1) { const e = mesh(new T.ConeGeometry(.095, .17, 4), m, s * .13, .22, 0), i = mesh(new T.ConeGeometry(.05, .1, 4), pk, s * .13, .215, .045); e.rotation.z = i.rotation.z = -s * .2; h.add(e, i); for (const y of [-.03, -.07]) h.add(box(.13, .012, .012, .004, dk, s * .2, y, .15)); }
    if (k == 2) { const e = ball(.09, mat('#7a4a2b'), s * .23, .02, 0, .5, 1.6, .9); e.rotation.z = s * .2; h.add(e); }
    if (k == 3) { const e = ball(.055, m, s * .08, .33, -.02, 1, 3.2, .6), i = ball(.03, pk, s * .08, .33, .015, 1, 4, .5); e.rotation.z = i.rotation.z = -s * .12; h.add(e, i); }
    if (uni) { const e = mesh(new T.ConeGeometry(.055, .15, 12), m, s * .13, .23, -.03), i = mesh(new T.ConeGeometry(.03, .1, 10), pk, s * .13, .22, .0); e.rotation.z = i.rotation.z = -s * .25; h.add(e, i); }
    if (dra) { const e = mesh(new T.ConeGeometry(.045, .16, 8), w, s * .1, .24, -.03); e.rotation.x = -.4; h.add(e); }
  }
  if (bird) { const q = mesh(new T.ConeGeometry(.06, .13, 8).rotateX(Math.PI / 2), or, 0, -.03, .24); h.add(q); for (let i = -1; i < 2; i++) h.add(ball(.03, or, i * .03, .2, 0, 1, 1.8, 1)); }
  else h.add(ball(.1, dra ? m : w, 0, -.07, .17, 1.1, .75, .8), ball(.032, dra ? dk : k == 2 ? dk : pk, 0, -.03, uni ? .325 : .255, 1.2, .8, .7));
  for (const [x, z] of bird ? [[-.09, 0], [.09, 0]] : [[-.1, .13], [.1, .13], [-.1, -.2], [.1, -.2]]) { const p = new T.Group(); p.position.set(x, .2, z); p.add(mesh(new T.CapsuleGeometry(bird ? .025 : .055, .1, 4, 8), bird ? or : m, 0, -.09, 0), ball(.05, bird ? or : w, 0, -.16, .03, 1, .6, 1.3)); b.add(p); legs.push(p); }
  const tail = new T.Group(); tail.position.set(0, .4, bird ? -.22 : -.28); b.add(tail);
  if (k == 1) { const t = mesh(new T.CapsuleGeometry(.04, .32, 4, 8), m, 0, .16, -.05); t.rotation.x = -.35; tail.add(t, ball(.05, w, 0, .34, -.12)); }
  if (k == 2) { const t = mesh(new T.CapsuleGeometry(.045, .16, 4, 8), m, 0, .09, -.04); t.rotation.x = -.5; tail.add(t); }
  if (k == 3) tail.add(ball(.09, w, 0, 0, 0)); if (bird) tail.add(ball(.08, m, 0, .02, 0, .7, 1.1, .8));
  if (dra) { const t = mesh(new T.ConeGeometry(.09, .4, 8).rotateX(-Math.PI / 2), m, 0, -.06, -.14); tail.add(t); for (let i = 0; i < 4; i++) b.add(mesh(new T.ConeGeometry(.05, .12, 4), or, 0, .5, .1 - i * .12)); }
  if (uni) { const rb = RAINBOW.map(q => mat(q)); h.add(ball(.115, m, 0, -.06, .19, 1, .85, 1.25)); for (const [x, y, i] of [[-.07, .2, 0], [.07, .2, 4], [-.03, .16, 2], [.04, .15, 5]]) h.add(ball(.055, rb[i], x, y, .15, .9, 1.25, .8)); h.add(mesh(new T.ConeGeometry(.045, .26, 14).rotateX(.3), new T.MeshPhongMaterial({ color: '#ffd23f', emissive: '#7a4a00', shininess: 90 }), 0, .32, .1)); rb.forEach((q, i) => { h.add(ball(.075, q, Math.sin(i * 2) * .02, .22 - i * .075, -.09 - Math.sin(i * .55) * .11, .8, 1, 1)); tail.add(ball(.075 - i * .004, q, Math.sin(i * 1.4) * .03, .04 - i * .045, -.05 - Math.sin(i * .6) * .09, .85, 1.1, 1)); }); }
  const wg = []; if (bird || dra) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * (bird ? .22 : .15), bird ? .34 : .44, -.03); p.add(bird ? ball(.14, m, s * .03, -.03, -.02, .4, .8, 1.1) : box(.42, .03, .26, .012, or, s * .22, .02, 0)); b.add(p); wg.push([p, s]); }
  let ph = 0;
  g.userData.move = (dt, run, air, t) => {
    ph += dt * run * 17; const s = Math.sin(ph);
    legs.forEach((l, i) => l.rotation.x = air ? (i < legs.length / 2 ? -.9 : .9) : (i % 3 ? -s : s) * .8 * run);
    b.position.y = air ? 0 : Math.abs(s) * .07 * run + (dra ? .12 + Math.sin(t * 5) * .04 : 0);
    tail.rotation.z = Math.sin(t * (k == 2 ? 14 : 3)) * (k == 2 ? .5 : .22); h.rotation.z = run ? 0 : Math.sin(t * 1.7) * .1;
    for (const [p, q] of wg) p.rotation.z = q * (dra ? Math.sin(t * 13) * .5 + .15 : air || run ? Math.abs(Math.sin(t * 24)) * .9 : 0);
  };
  return g;
}

// Драконът: лети, маха с истински криле и духа огън
function makeDragon(c) {
  const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(1.3);
  const col = PARTS.petc[1][c], m = mat(col), belly = mat(c == 1 ? '#ffd9a0' : '#fff0c2'), horn = mat('#fff7e0'), dk = mat('#1c2a55'), sp = mat(['#e5333f', '#3fa9ea', '#ff5fa8', '#ffb52e', '#8b5cf6', '#ff8c2e'][c]), mem = mat(['#ffd23f', '#9fd8ff', '#ff9fcf', '#ffdf9e', '#d9b8ff', '#ffe27a'][c], { side: T.DoubleSide });
  b.add(ball(.23, m, 0, .34, -.02, .9, .92, 1.25));
  for (let i = 0; i < 4; i++) b.add(ball(.13 - Math.abs(i - 1.5) * .012, belly, 0, .25 + i * .062, .115 + Math.sin(i * .9) * .03, 1, .32, .95));
  b.add(ball(.12, m, 0, .52, .16, .9, 1.35, .9));
  const h = new T.Group(); h.position.set(0, .72, .24); b.add(h);
  h.add(ball(.2, m, 0, 0, 0, 1.1, .95, 1), box(.25, .15, .22, .065, m, 0, -.06, .2), box(.21, .045, .2, .02, belly, 0, -.135, .19));
  for (const s of [-1, 1]) {
    h.add(ball(.075, mat('#ffffff'), s * .115, .055, .135, .8, 1.15, .7), ball(.048, mat('#ffb300', { emissive: '#a35a00' }), s * .125, .055, .175, .75, 1.2, .6), ball(.024, dk, s * .128, .055, .2, .5, 1.6, .5), ball(.013, horn, s * .118, .082, .212));
    const br = box(.12, .035, .06, .012, m, s * .115, .135, .16); br.rotation.z = s * .35; h.add(br, ball(.017, dk, s * .055, -.025, .305));
    const c1 = mesh(new T.CylinderGeometry(.03, .05, .15, 10), horn, s * .11, .21, -.07), c2 = mesh(new T.ConeGeometry(.03, .16, 10), horn, s * .125, .325, -.15); c1.rotation.x = -.5; c2.rotation.x = -.85; h.add(c1, c2);
    const f = mesh(new T.ConeGeometry(.06, .2, 4), sp, s * .25, .02, -.05); f.rotation.z = -s * 1.2; f.scale.z = .35; h.add(f);
    const t = mesh(new T.ConeGeometry(.018, .05, 6), horn, s * .075, -.155, .28); t.rotation.x = Math.PI; h.add(t);
  }
  const spine = (to, y, z, q, rx = -.35) => { const o = mesh(new T.ConeGeometry(q * .6, q * 1.6, 4), sp, 0, y, z); o.scale.x = .4; o.rotation.x = rx; to.add(o); };
  spine(h, .22, -.02, .075); spine(h, .16, -.17, .08, -.9); spine(b, .64, .04, .085, -.7); spine(b, .59, -.08, .09); spine(b, .55, -.2, .08);
  // Опашка от звена, накрая с остър връх
  const tail = []; let to = b; for (let i = 0; i < 5; i++) { const p = new T.Group(); p.position.set(0, i ? 0 : .33, i ? -.13 : -.26); const q = .115 - i * .019; p.add(ball(q, m, 0, 0, -.05, 1, 1, 1.45)); if (i < 4) spine(p, q + .02, -.05, .06); to.add(p); to = p; tail.push(p); }
  const tip = mesh(new T.ConeGeometry(.1, .2, 4).rotateX(-Math.PI / 2), sp, 0, 0, -.2); tip.scale.y = .35; to.add(tip);
  const legs = []; for (const [x, z] of [[-.13, .12], [.13, .12], [-.14, -.16], [.14, -.16]]) { const p = new T.Group(); p.position.set(x, .22, z); p.add(ball(.075, m, 0, -.03, 0, 1, 1.4, 1.1), ball(.06, m, 0, -.12, .03, 1.1, .7, 1.4)); for (const k of [-1, 0, 1]) p.add(ball(.016, horn, k * .03, -.13, .105, 1, 1, 1.6)); b.add(p); legs.push(p); }
  // Крило: кости и назъбена ципа
  const wings = [-1, 1].map(s => {
    const p = new T.Group(); p.position.set(s * .13, .5, -.05); const W = [[0, 0], [.32, .3], [.8, .22], [.62, -.02], [.58, -.2], [.38, -.12], [.27, -.27], [.13, -.12]], v = [];
    for (let i = 1; i < W.length - 1; i++) for (const q of [W[0], W[i], W[i + 1]]) v.push(q[0] * s, q[1], i == 1 ? 0 : -.02);
    const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); gm.computeVertexNormals(); p.add(new T.Mesh(gm, mem));
    const bone = (A, B, w) => { const dx = (B[0] - A[0]) * s, dy = B[1] - A[1], l = Math.hypot(dx, dy), o = mesh(new T.CapsuleGeometry(w, l, 4, 8), m, (A[0] + B[0]) / 2 * s, (A[1] + B[1]) / 2, 0); o.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; p.add(o); };
    bone(W[0], W[1], .032); bone(W[1], W[2], .023); bone(W[1], W[4], .015); bone(W[1], W[6], .015); p.add(ball(.028, horn, .32 * s, .345, 0, .8, 1.7, .8)); b.add(p); return [p, s];
  });
  const fire = new T.Group(); fire.rotation.x = .3; fire.position.set(0, -.09, .32); h.add(fire);
  const fl = [['#ff5a1f', .1, .75], ['#ffb300', .068, .55], ['#fff3a0', .036, .34]].map(([c, q, l]) => { const o = mesh(new T.ConeGeometry(q, l, 12).rotateX(-Math.PI / 2).translate(0, 0, l / 2), new T.MeshBasicMaterial({ color: c })); fire.add(o); return o; });
  g.userData.move = (dt, run, air, t) => {
    const f = Math.sin(t * (run || air ? 15 : 8));
    b.position.y = .3 - f * .05 + Math.sin(t * 2) * .03; b.rotation.x += ((run ? .22 : 0) - b.rotation.x) * Math.min(1, dt * 8);
    for (const [p, s] of wings) { p.rotation.z = s * (f * .6 + .12); p.rotation.y = s * (.35 + Math.cos(t * 8) * .12); }
    tail.forEach((p, i) => { p.rotation.y = Math.sin(t * 3 - i * .7) * .28; p.rotation.x = i ? .13 : -.3; });
    legs.forEach((l, i) => l.rotation.x = .5 + Math.sin(t * 4 + i) * .15); h.rotation.z = Math.sin(t * 1.4) * .08;
    const q = t % 4.5; fire.visible = q < 1; if (q < 1) { const k = Math.sin(q * Math.PI); fl.forEach((o, i) => o.scale.set(1, 1, k * (.8 + Math.sin(t * 40 + i * 2) * .25))); fire.scale.setScalar(.5 + k * .5); }
  };
  return g;
}
