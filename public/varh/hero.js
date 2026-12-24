// Героят: части за обличане и движение
import * as T from './three.js';

export const SKIN = ['#ffe0c4', '#f3bf95', '#cf8f5f', '#8d5636', '#8fd694', '#a8c8ff'];
export const HAIR = ['#3a2418', '#8a4b22', '#f2c14e', '#e8743b', '#ff86b6', '#6b5bd6'];
export const WEAR = ['#ff5d8f', '#8b5cf6', '#2f8df0', '#22b07d', '#ffb52e', '#ff7a3d', '#ffffff', '#34406e'];
export const STR = ['', '#2f8df0', '#9b4dff', '#f0283c', '#ff6fb5', '#22c58b'];
export const EYE = ['#1c2a55', '#2f8df0', '#22a565', '#8a4b22', '#9b4dff', '#ff4f8b'];
export const PARTS = {
  who: ['Герой', ['Момиче', 'Момче', 'Робот']],
  skin: ['Цвят на кожата', SKIN],
  ey: ['Очи', ['Кръгли', 'Големи', 'Засмени', 'Намигване', 'Сънливи', 'Смели']], eyc: ['Цвят на очите', EYE],
  mo: ['Уста', ['Усмивка', 'Широка усмивка', 'Изплезен език', 'Котешка', 'Учудена', 'Хитра']], chk: ['Бузи', ['Розови', 'Лунички', 'Звездички', 'Без нищо']], hair: ['Коса', ['Къса', 'Дълга', 'Опашки', 'Кок', 'Къдрава', 'Щръкнала', 'Плитки', 'Висока опашка', 'Каре']], hc: ['Цвят на косата', HAIR], str: ['Кичури', ['Без кичури', 'Сини', 'Лилави', 'Червени', 'Розови', 'Зелени']],
  hat: ['На главата', ['Нищо', 'Заешки уши', 'Котешки уши', 'Коледна шапка', 'Шапка с козирка', 'Корона']],
  eyes: ['Очила', ['Без очила', 'Слънчеви', 'Кръгли', 'Звезди']],
  low: ['Дрехи', ['Панталон', 'Къси панталони', 'Пола', 'Рокля', 'Гащеризон']], shirt: ['Цвят отгоре', WEAR], pants: ['Цвят отдолу', WEAR],
  pat: ['Шарка', ['Без шарка', 'Райе', 'Сърце', 'Звезда', 'Точки']], shoe: ['Обувки', ['Маратонки', 'Ботуши', 'Светещи', 'Боси крака']], shc: ['Цвят на обувките', WEAR], extra: ['На гърба', ['Нищо', 'Наметало', 'Раница', 'Крила', 'Дъга']],
  pet: ['Животно, което тича след теб', ['Без животно', 'Коте', 'Кученце', 'Зайче', 'Пиленце', 'Дракон']], petc: ['Цвят на животното', ['#f6a04d', '#ffffff', '#5b5f73', '#a9683b', '#ff9fcf', '#7ed0a0']],
  bg: ['Фон', ['Пътешествие до звездите', 'Синьо небе', 'Залез', 'Звездна нощ', 'Захарен памук', 'Северно сияние']],
};
export const TABS = { 'Герой': ['who', 'skin', 'hat', 'extra'], 'Лице': ['ey', 'eyc', 'mo', 'chk', 'eyes'], 'Коса': ['hair', 'hc', 'str'], 'Дрехи': ['low', 'shirt', 'pants', 'pat', 'shoe', 'shc'], 'Животно': ['pet', 'petc'], 'Фон': ['bg'] };
// Награди: коя част чака коя кула
export const LOCK = { hat: { 5: 'malka' }, extra: { 3: 'goliama', 4: 'zvezdi' } };

const mat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const box = (w, h, d, r, m, x, y, z) => mesh(new T.RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);

export function makeHero(a) {
  const g = new T.Group(), body = new T.Group(), up = new T.Group(); g.add(body); up.position.y = .16; body.add(up);
  const bot = a.who == 2, skin = bot ? mat('#c3cfe6') : mat(SKIN[a.skin]), hc = mat(HAIR[a.hc]), sh = mat(WEAR[a.shirt]), pa = mat(WEAR[a.pants]), dark = mat('#1c2a55'), white = mat('#ffffff');
  // Кубчести ръце и крака: горната част е дреха, долната кожа
  const limb = (to, x, y, parts, end) => { const p = new T.Group(); p.position.set(x, y, 0); for (const [m, w, len, d, cy] of parts) p.add(box(w, len, d, .035, m, 0, cy, 0)); if (end) end(p); to.add(p); return p; };
  const shoe = p => {
    const c = mat(WEAR[a.shc], a.shoe == 2 ? { emissive: WEAR[a.shc], emissiveIntensity: .7 } : {});
    if (a.shoe == 3) return;
    p.add(box(.3, .15, .4, .035, c, 0, -.55, .045), box(.31, .06, .42, .02, white, 0, -.63, .045));
    if (a.shoe == 1) p.add(box(.31, .24, .32, .03, c, 0, -.38, 0), box(.33, .06, .34, .02, white, 0, -.26, 0));
  };
  const leg = a.low && a.low < 4 ? skin : pa, lp = [[leg, .28, .66, .29, -.33]];
  if (a.low == 1) lp.push([pa, .3, .3, .31, -.13]);
  const lL = limb(body, -.147, .66, lp, shoe), lR = limb(body, .147, .66, lp, shoe);
  up.add(box(.6, .58, .33, .05, sh, 0, .77, 0), box(.605, .12, .335, .03, pa, 0, .54, 0));
  if (a.low == 2 || a.low == 3) up.add(mesh(new T.CylinderGeometry(.42, .62, .34, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .72), a.low == 3 ? sh : pa, 0, .46, 0));
  if (a.low == 3) up.add(mesh(new T.CylinderGeometry(.615, .64, .06, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .72), pa, 0, .3, 0), box(.615, .08, .345, .02, pa, 0, .64, 0));
  if (a.low == 4) { up.add(box(.42, .32, .05, .02, pa, 0, .74, .165)); for (const s of [-1, 1]) up.add(box(.07, .3, .05, .02, pa, s * .16, .9, .165), box(.07, .42, .05, .02, pa, s * .16, .82, -.165), ball(.035, mat('#ffd23f'), s * .16, .85, .195)); }
  // Шарка отпред и отзад
  const pc = a.shirt == 6 ? mat('#ff5d8f') : white;
  if (a.pat == 1) for (const y of [.7, .82, .94]) up.add(box(.612, .05, .342, .015, pc, 0, y, 0));
  if (a.pat == 4) for (const z of [-1, 1]) for (let i = 0; i < 6; i++) up.add(ball(.045, pc, (i % 3 - 1) * .18, .72 + (i / 3 | 0) * .18, z * .165, 1, 1, .3));
  if (a.pat == 2 || a.pat == 3) for (const z of a.low == 4 ? [-1] : [-1, 1]) {
    const g = new T.Group(); g.position.set(0, .82, z * .168);
    if (a.pat == 2) { const c = mesh(new T.ConeGeometry(.125, .17, 4), pc, 0, -.055, 0); c.rotation.z = Math.PI; c.scale.z = .25; g.add(ball(.075, pc, -.058, .05, 0, 1, 1, .4), ball(.075, pc, .058, .05, 0, 1, 1, .4), c); }
    else { for (let i = 0; i < 5; i++) { const q = i * 1.2566, c = mesh(new T.ConeGeometry(.062, .12, 4), pc, -Math.sin(q) * .09, Math.cos(q) * .09, 0); c.rotation.z = q; c.scale.z = .35; g.add(c); } g.add(ball(.08, pc, 0, 0, 0, 1, 1, .3)); }
    up.add(g);
  }
  const ap = [[skin, .2, .62, .22, -.24], [sh, .225, .38, .245, -.11]], aL = limb(up, -.42, .95, ap), aR = limb(up, .42, .95, ap);
  const head = new T.Group(); head.position.y = 1.32; head.scale.setScalar(.86); up.add(head);
  head.add(box(.66, .6, .58, .11, skin, 0, 0, 0));
  if (bot) {
    const li = mat('#7af0ff', { emissive: '#36c9e8' }), an = ball(.08, mat(WEAR[a.shirt], { emissive: WEAR[a.shirt], emissiveIntensity: .5 }), 0, .58, 0);
    head.add(box(.54, .4, .06, .1, dark, 0, 0, .275), mesh(new T.CylinderGeometry(.025, .025, .25, 8), skin, 0, .42, 0), an);
    for (const s of [-1, 1]) head.add(ball(.065, li, s * .13, .04, .31, 1, 1.3, .3), mesh(new T.CylinderGeometry(.1, .1, .08, 14).rotateZ(Math.PI / 2), mat(WEAR[a.shirt]), s * .36, 0, 0));
    head.add(box(.2, .035, .02, .01, li, 0, -.11, .31));
  } else {
    const ic = mat(EYE[a.eyc]), brow = mat(HAIR[a.hc]), Z = .285, girl = a.who == 0;
    const arc = (x, y, R, w, m, flip, len = Math.PI) => { const o = mesh(new T.TorusGeometry(R, w, 6, 14, len), m, x, y, Z + .008); o.rotation.z = (flip ? Math.PI : 0) + (Math.PI - len) / 2; return o; };
    for (const s of [-1, 1]) {
      const x = s * .15, shut = a.ey == 2 || a.ey == 3 && s == 1;
      if (shut) head.add(arc(x, -.01, .065, .018, dark));
      else {
        const big = a.ey == 1 ? 1.28 : 1;
        head.add(ball(.085 * big, white, x, .015, Z - .005, 1, 1.2, .3), ball(.06 * big, ic, x, .008, Z + .016, 1, 1.25, .28), ball(.034 * big, dark, x, .005, Z + .031, 1, 1.25, .25), ball(.02 * big, white, x + .024, .045, Z + .038, 1, 1, .4));
        if (a.ey == 1) head.add(ball(.013, white, x - .025, -.03, Z + .04, 1, 1, .4));
        if (a.ey == 4) head.add(box(.2, .1, .05, .02, skin, x, .085, Z + .025), box(.19, .018, .02, .006, dark, x, .035, Z + .05));
      }
      const by = a.ey == 1 ? .155 : .135, bw = box(.13, .028, .025, .01, brow, x, by, Z + .012); bw.rotation.z = a.ey == 5 ? s * .38 : -s * .12; head.add(bw);
      if (girl) for (const k of [0, 1]) { const l = box(.06, .018, .018, .006, dark, s * (.235 + k * .008 + (a.ey == 1 ? .02 : 0)), .085 - k * .045, Z + .01); l.rotation.z = s * (.7 - k * .4); head.add(l); }
      const cx = s * .245, cy = -.12;
      if (a.chk == 0) head.add(ball(.05, mat('#ff8fa3'), cx, cy, Z - .01, 1, .65, .35));
      if (a.chk == 1) for (const [u, v] of [[-.03, .01], [.02, .025], [.005, -.02]]) head.add(ball(.012, mat('#a8623a'), cx * .9 + u, cy + v, Z + .004, 1, 1, .4));
      if (a.chk == 2) { const m = mat('#ffb52e'); for (let i = 0; i < 5; i++) { const q = i * 1.2566, c = mesh(new T.ConeGeometry(.018, .05, 4), m, cx * .95 - Math.sin(q) * .022, cy + Math.cos(q) * .022, Z + .006); c.rotation.z = q; c.scale.z = .3; head.add(c); } }
    }
    const my = -.13, red = mat('#b3263e'), pk = mat('#ff7f95');
    if (a.mo == 0) head.add(arc(0, my + .035, .08, .017, dark, 1));
    if (a.mo == 1 || a.mo == 2) { const m = mesh(new T.CylinderGeometry(.1, .1, .02, 22, 1, false, Math.PI, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), red, 0, my + .03, Z + .008); m.rotation.z = 0; const g = new T.Group(); g.add(ball(.1, red, 0, my, Z, 1, .68, .16)); if (a.mo == 1) g.add(box(.15, .034, .02, .008, white, 0, my + .037, Z + .014)); else g.add(ball(.05, pk, .015, my - .055, Z + .014, 1, 1.25, .35)); head.add(g); }
    if (a.mo == 3) head.add(arc(-.042, my + .02, .042, .015, dark, 1), arc(.042, my + .02, .042, .015, dark, 1), ball(.024, pk, 0, my + .045, Z + .01, 1.2, .8, .5));
    if (a.mo == 4) head.add(ball(.045, red, 0, my, Z, 1, 1.25, .3));
    if (a.mo == 5) { const o = arc(.03, my + .05, .1, .017, dark, 1, 1.7); o.rotation.z += .35; head.add(o); }
  }
  const wob = [];
  if (a.who == 0) for (const s of [-1, 1]) for (const k of [0, 1]) { const l = box(.075, .02, .02, .008, dark, s * (.2 + k * .012), .095 - k * .045, .295); l.rotation.z = s * (.65 - k * .35); head.add(l); }
  // Коса от отделни кичури; st са цветните
  const st = a.str ? mat(STR[a.str]) : hc, H = a.hair, cover = a.hat == 3 || a.hat == 4;
  // Кичур: заоблена, стеснена форма. r дебелина, l дължина, rx наклон напред, rz встрани
  const lock = (to, m, x, y, z, r, l, rx = 0, rz = 0) => { const o = ball(r, m, x, y, z, 1, l / r / 2, .72); o.rotation.set(rx, 0, rz); to.add(o); return o; };
  if (!bot) {
    head.add(box(.74, .25, .68, .11, hc, 0, .275, -.02), box(.74, .52, .3, .12, hc, 0, .1, -.2));
    if (H != 4) {
      // Бретон: у момчето наметнат настрани, у момичето разделен
      const F = a.who == 1 ? [-.27, -.14, -.01, .12, .25].map((x, i) => [x, .2 - i * .008, .105, .27, .75]) : [[-.29, .12, .09, .36, .16], [-.19, .19, .1, .27, .5], [-.06, .225, .095, .22, .75], [.1, .215, .1, .24, -.75], [.21, .18, .1, .29, -.45], [.3, .11, .085, .36, -.14]];
      F.forEach(([x, y, q, l, z], i) => lock(head, i == 1 || i == 3 ? st : hc, x, y, .3, q, l, -.08, z));
      for (const x of [-.24, -.08, .08, .24]) lock(head, Math.abs(x) > .2 ? st : hc, x, .375, -.02, .1, .56, Math.PI / 2, 0);
    }
    if (H == 0) for (const s of [-1, 1]) { lock(head, hc, s * .355, .04, .08, .075, .3); lock(head, hc, s * .355, .02, -.1, .085, .4); }
    if (H == 0 && !cover) for (const [x, z, q] of [[-.12, .06, .5], [.05, 0, -.3], [.18, .08, -.7]]) lock(head, hc, x, .42, z, .08, .24, .5, q);
    if (H == 1) {
      const p = new T.Group(); p.position.set(0, .1, -.3); head.add(p); wob.push([p, .5, 1]);
      p.add(box(.7, .82, .16, .08, hc, 0, -.34, .02));
      [-.32, -.19, -.065, .065, .19, .32].forEach((x, i) => { lock(p, i == 1 || i == 4 ? st : hc, x, -.36, -.045, .115, .98, .04, x * .12); lock(p, i % 2 ? hc : i == 2 ? st : hc, x * 1.06, -.76, -.03, .1, .32, .2, x * .7); });
      for (const s of [-1, 1]) { lock(head, hc, s * .36, -.12, .08, .09, .68, 0, s * .05); lock(head, st, s * .37, -.2, .17, .06, .6, -.05, s * .1); lock(head, hc, s * .385, -.44, .12, .07, .24, -.2, s * .5); }
    }
    if (H == 2) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .39, .2, -.08); p.rotation.z = s * .3; head.add(p); wob.push([p, 1]);
      p.add(mesh(new T.TorusGeometry(.075, .035, 8, 16).rotateY(Math.PI / 2), sh, 0, 0, 0)); lock(p, hc, s * .1, -.13, 0, .13, .34, 0, s * .5); lock(p, hc, s * .15, -.32, -.03, .115, .42, 0, -s * .05); lock(p, st, s * .19, -.28, .05, .07, .44, 0, 0); lock(p, hc, s * .13, -.52, 0, .07, .24, 0, -s * .45); }
    if (H == 3) { const y = cover ? .12 : .5, z = cover ? -.42 : -.12, p = new T.Group(); p.position.set(0, y, z); head.add(p);
      p.add(ball(.19, hc, 0, .05, 0, 1.05, .9, 1), mesh(new T.TorusGeometry(.13, .06, 10, 20).rotateX(1.5), st, 0, .06, 0), ball(.09, hc, 0, .17, 0, 1, .7, 1), mesh(new T.TorusGeometry(.15, .032, 8, 20).rotateX(1.57), sh, 0, -.07, 0));
      for (const s of [-1, 1]) lock(head, s < 0 ? st : hc, s * .355, -.07, .16, .05, .44, 0, s * .14); }
    if (H == 4) { let n = 0; for (const [y, rad, k, q] of [[.44, .13, 5, .135], [.33, .3, 10, .135], [.17, .38, 12, .13], [0, .39, 12, .125], [-.15, .37, 11, .12], ...(a.who == 0 ? [[-.31, .36, 10, .125], [-.46, .31, 8, .12]] : [])]) for (let i = 0; i < k; i++) { const e = (i + (n % 2) * .5) / k * 6.283, z = Math.cos(e); n++; if (z > .5 && y < .25 || cover && y > .4) continue; head.add(ball(q * (.9 + n % 3 * .08), n % 4 == 0 ? st : hc, Math.sin(e) * rad, y, z * rad * .88 - .03)); } }
    if (H == 5 && !cover) for (const [x, z, l, rx, rz] of [[0, .2, .44, .55, 0], [-.18, .16, .38, .45, .35], [.18, .16, .38, .45, -.35], [-.27, -.02, .36, 0, .75], [.27, -.02, .36, 0, -.75], [0, -.02, .5, .1, 0], [-.14, -.14, .42, -.4, .25], [.14, -.14, .42, -.4, -.25], [0, -.28, .4, -.9, 0]]) { const c = mesh(new T.ConeGeometry(.125, l, 10), Math.abs(x) == .18 || z == -.28 ? st : hc, x - Math.sin(rz) * l * .3, .36 + l * .26, z + Math.sin(rx) * l * .3); c.rotation.set(rx, 0, rz); head.add(c); }
    if (H == 5) for (const s of [-1, 1]) lock(head, hc, s * .355, .03, 0, .08, .34);
    if (H == 6) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .36, -.04, .02); p.rotation.z = s * .1; head.add(p); wob.push([p, .7]);
      for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { const o = ball(.082 - i * .006, (i + (e > 0)) % 3 == 0 ? st : hc, e * .038, -i * .115, 0, .85, 1.1, .85); o.rotation.z = e * .55; p.add(o); }
      p.add(mesh(new T.TorusGeometry(.045, .025, 8, 14).rotateX(1.57), sh, 0, -.56, 0)); lock(p, hc, 0, -.65, 0, .05, .17); }
    if (H == 7) { const p = new T.Group(); p.position.set(0, cover ? .15 : .4, -.3); head.add(p); wob.push([p, .8, 1]);
      p.add(mesh(new T.TorusGeometry(.095, .042, 8, 18).rotateX(.9), sh, 0, .02, 0)); lock(p, hc, 0, .1, -.13, .14, .36, -1.15); lock(p, hc, 0, -.13, -.25, .15, .56, -.1); lock(p, st, -.1, -.17, -.25, .075, .56, -.1, .08); lock(p, st, .1, -.17, -.25, .075, .56, -.1, -.08); lock(p, hc, 0, -.46, -.23, .1, .36, .25);
      for (const s of [-1, 1]) lock(head, hc, s * .355, -.08, .15, .05, .4, 0, s * .12); }
    if (H == 8) { head.add(box(.76, .5, .4, .14, hc, 0, -.08, -.15)); for (const s of [-1, 1]) { lock(head, hc, s * .36, -.08, .05, .1, .56); lock(head, st, s * .375, -.1, .15, .07, .5, -.1, -s * .08); lock(head, hc, s * .34, -.29, .13, .08, .2, -.5, -s * .5); } for (const x of [-.25, 0, .25]) lock(head, x ? hc : st, x, -.12, -.34, .11, .5, .12); }
  }
  if (a.eyes == 1) { head.add(box(.25, .15, .04, .05, dark, -.15, .03, .345), box(.25, .15, .04, .05, dark, .15, .03, .345), box(.64, .035, .04, .015, dark, 0, .08, .335)); for (const s of [-1, 1]) { const g = box(.09, .025, .01, .004, white, s * .15 - .04, .065, .368); g.rotation.z = .5; head.add(g); } }
  if (a.eyes == 2) { const f = mat('#ff7a3d'); head.add(mesh(new T.TorusGeometry(.12, .02, 8, 22), f, -.15, .02, .33), mesh(new T.TorusGeometry(.12, .02, 8, 22), f, .15, .02, .33), box(.08, .025, .03, .01, f, 0, .04, .335)); }
  if (a.eyes == 3) { const f = mat('#ff5fa8'); for (const s of [-1, 1]) { const g = new T.Group(); for (let i = 0; i < 5; i++) { const q = i * 1.2566, c = mesh(new T.ConeGeometry(.062, .11, 4), f, -Math.sin(q) * .09, Math.cos(q) * .09, 0); c.rotation.z = q; c.scale.z = .4; g.add(c); } g.add(ball(.085, f, 0, 0, 0, 1, 1, .4)); g.position.set(s * .15, .02, .35); head.add(g); } head.add(box(.1, .03, .03, .01, f, 0, .03, .345)); }
  const pink = mat('#ffb3c9');
  if (a.hat == 1) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .15, .32, 0); p.rotation.z = -s * .14; p.add(ball(.1, white, 0, .27, 0, 1, 3, .6), ball(.06, pink, 0, .27, .045, 1, 3.6, .5)); head.add(p); wob.push([p, s * .4]); }
  if (a.hat == 2) for (const s of [-1, 1]) { const c = mesh(new T.ConeGeometry(.15, .28, 4), hc, s * .2, .44, 0); c.rotation.z = -s * .2; const i = mesh(new T.ConeGeometry(.085, .18, 4), pink, s * .2, .43, .065); i.rotation.z = -s * .2; head.add(c, i); }
  if (a.hat == 3) { const r = mat('#e5333f'), c = mesh(new T.ConeGeometry(.38, .58, 20), r, 0, .66, -.04); c.rotation.x = -.18; const t = mesh(new T.TorusGeometry(.37, .09, 10, 24), white, 0, .39, 0); t.rotation.x = Math.PI / 2 - .1; head.add(c, t, ball(.11, white, 0, .96, -.11)); }
  if (a.hat == 4) { head.add(ball(.43, sh, 0, .2, -.02, 1, .74, .95), box(.54, .05, .36, .02, pa, 0, .27, .46), ball(.045, pa, 0, .52, -.02)); }
  if (a.hat == 5) { const go = mat('#ffc91f', { emissive: '#7a4d00' }), r = mesh(new T.CylinderGeometry(.29, .26, .17, 20, 1, true), go, 0, .41, 0); go.side = T.DoubleSide; head.add(r); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.283; head.add(mesh(new T.ConeGeometry(.075, .17, 4), go, Math.sin(q) * .28, .56, Math.cos(q) * .28), ball(.035, mat(i % 2 ? '#ff5d8f' : '#2f8df0'), Math.sin(q) * .29, .42, Math.cos(q) * .29)); } }
  let cape, wings = [];
  if (a.extra == 1) { cape = new T.Group(); cape.position.set(0, .98, -.2); const c = mesh(new T.RoundedBoxGeometry(.62, .8, .05, 2, .02), mat(WEAR[(a.shirt + 4) % 8]), 0, -.38, -.03); cape.add(c); up.add(cape); }
  if (a.extra == 2) up.add(box(.44, .5, .24, .1, mat('#ffb52e'), 0, .8, -.3), box(.3, .2, .1, .04, mat('#ff7a3d'), 0, .7, -.43));
  if (a.extra == 3) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .08, .92, -.22); const f = mat('#ffffff', { emissive: '#5a6a90' }); for (let i = 0; i < 3; i++) { const b = ball(.17, f, s * (.38 - i * .07), .16 - i * .2, 0, 2 - i * .35, .62, .25); b.rotation.z = s * (.5 - i * .4); p.add(b); } up.add(p); wings.push([p, s]); }
  let ph = 0;
  g.userData.move = (dt, { run = 0, air = 0, vy = 0, cheer = 0, t = 0, climb = 0 }) => {
    ph += dt * (run ? 13 : 0);
    const k = Math.min(1, dt * 16), to = (o, v) => o.rotation.x += (v - o.rotation.x) * k;
    const sw = air ? 0 : Math.sin(ph) * run;
    to(lL, air ? -.7 : sw * .95); to(lR, air ? .5 : -sw * .95);
    if (climb) { const c = Math.sin(t * 13) * (Math.abs(climb) > .5 ? 1 : 0); lL.rotation.x = -.5 + c * .4; lR.rotation.x = -.5 - c * .4; aL.rotation.x = -2.4 - c * .45; aR.rotation.x = -2.4 + c * .45; body.position.y = 0; body.rotation.x = 0; return; }
    const up = cheer ? -2.9 + Math.sin(t * 9) * .25 : 0;
    to(aL, up || (air ? -2.2 : -sw * .9)); to(aR, up || (air ? -2.2 : sw * .9));
    aL.rotation.z = -.04 - (air || cheer ? .3 : 0); aR.rotation.z = -aL.rotation.z;
    body.rotation.x += ((run && !air ? .13 : 0) - body.rotation.x) * k;
    body.position.y = air ? 0 : run ? Math.abs(Math.sin(ph)) * .07 : cheer ? Math.abs(Math.sin(t * 7)) * .35 : Math.sin(t * 2.4) * .012;
    head.rotation.z = run ? 0 : Math.sin(t * 1.3) * .05;
    for (const [o, s, back] of wob) { const q = Math.sin(ph) * .2 * run - Math.max(-.6, Math.min(.6, vy * .05)) * s; o.rotation.x = back ? Math.max(0, q) + run * .12 : q; }
    if (cape) to(cape, .12 + run * .7 + (air ? Math.max(0, -vy) * .06 : 0));
    for (const [o, s] of wings) o.rotation.y = s * (.25 + Math.sin(t * (air ? 22 : 4)) * (air ? .6 : .15));
  };
  return g;
}

// Животното, което тича отзад
export function makePet(k, c) {
  const g = new T.Group(), b = new T.Group(); g.add(b); if (!k) return g; if (k == 5) return makeDragon(c);
  const m = mat(PARTS.petc[1][c]), w = mat(c == 1 ? '#ffd9e6' : '#ffffff'), dk = mat('#1c2a55'), or = mat('#ff8c2e'), pk = mat('#ff8fb0'), legs = [], bird = k == 4, dra = k == 5;
  if (bird) b.add(ball(.26, m, 0, .3, 0, 1, 1, 1.05)); else b.add(box(.32, .28, .5, .13, m, 0, .32, -.04), box(.2, .06, .34, .03, w, 0, .19, -.02));
  const h = new T.Group(); h.position.set(0, bird ? .6 : .56, bird ? .06 : .24); b.add(h);
  h.add(ball(bird ? .2 : .23, m, 0, 0, 0, 1.08, .95, .95));
  for (const s of [-1, 1]) {
    h.add(ball(.04, dk, s * .095, .03, bird ? .175 : .2, 1, 1.35, .6), ball(.013, w, s * .095 + .012, .05, bird ? .2 : .225));
    if (k == 1) { const e = mesh(new T.ConeGeometry(.095, .17, 4), m, s * .13, .22, 0), i = mesh(new T.ConeGeometry(.05, .1, 4), pk, s * .13, .215, .045); e.rotation.z = i.rotation.z = -s * .2; h.add(e, i); for (const y of [-.03, -.07]) h.add(box(.13, .012, .012, .004, dk, s * .2, y, .15)); }
    if (k == 2) { const e = ball(.09, mat('#7a4a2b'), s * .23, .02, 0, .5, 1.6, .9); e.rotation.z = s * .2; h.add(e); }
    if (k == 3) { const e = ball(.055, m, s * .08, .33, -.02, 1, 3.2, .6), i = ball(.03, pk, s * .08, .33, .015, 1, 4, .5); e.rotation.z = i.rotation.z = -s * .12; h.add(e, i); }
    if (dra) { const e = mesh(new T.ConeGeometry(.045, .16, 8), w, s * .1, .24, -.03); e.rotation.x = -.4; h.add(e); }
  }
  if (bird) { const q = mesh(new T.ConeGeometry(.06, .13, 8).rotateX(Math.PI / 2), or, 0, -.03, .24); h.add(q); for (let i = -1; i < 2; i++) h.add(ball(.03, or, i * .03, .2, 0, 1, 1.8, 1)); }
  else h.add(ball(.1, dra ? m : w, 0, -.07, .17, 1.1, .75, .8), ball(.032, dra ? dk : k == 2 ? dk : pk, 0, -.03, .255, 1.2, .8, .7));
  for (const [x, z] of bird ? [[-.09, 0], [.09, 0]] : [[-.1, .13], [.1, .13], [-.1, -.2], [.1, -.2]]) { const p = new T.Group(); p.position.set(x, .2, z); p.add(mesh(new T.CapsuleGeometry(bird ? .025 : .055, .1, 4, 8), bird ? or : m, 0, -.09, 0), ball(.05, bird ? or : w, 0, -.16, .03, 1, .6, 1.3)); b.add(p); legs.push(p); }
  const tail = new T.Group(); tail.position.set(0, .4, bird ? -.22 : -.28); b.add(tail);
  if (k == 1) { const t = mesh(new T.CapsuleGeometry(.04, .32, 4, 8), m, 0, .16, -.05); t.rotation.x = -.35; tail.add(t, ball(.05, w, 0, .34, -.12)); }
  if (k == 2) { const t = mesh(new T.CapsuleGeometry(.045, .16, 4, 8), m, 0, .09, -.04); t.rotation.x = -.5; tail.add(t); }
  if (k == 3) tail.add(ball(.09, w, 0, 0, 0)); if (bird) tail.add(ball(.08, m, 0, .02, 0, .7, 1.1, .8));
  if (dra) { const t = mesh(new T.ConeGeometry(.09, .4, 8).rotateX(-Math.PI / 2), m, 0, -.06, -.14); tail.add(t); for (let i = 0; i < 4; i++) b.add(mesh(new T.ConeGeometry(.05, .12, 4), or, 0, .5, .1 - i * .12)); }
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
  const fire = new T.Group(); fire.position.set(0, -.09, .32); h.add(fire);
  const fl = [['#ff5a1f', .11, .46], ['#ffb300', .075, .34], ['#fff3a0', .04, .2]].map(([c, q, l]) => { const o = mesh(new T.ConeGeometry(q, l, 12).rotateX(-Math.PI / 2).translate(0, 0, l / 2), new T.MeshBasicMaterial({ color: c })); fire.add(o); return o; });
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
