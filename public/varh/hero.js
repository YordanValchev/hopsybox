// Героят: части за обличане и движение
import * as T from './three.js';

export const SKIN = ['#ffe0c4', '#f3bf95', '#cf8f5f', '#8d5636', '#8fd694', '#a8c8ff'];
export const HAIR = ['#3a2418', '#8a4b22', '#f2c14e', '#e8743b', '#ff86b6', '#6b5bd6'];
export const WEAR = ['#ff5d8f', '#8b5cf6', '#2f8df0', '#22b07d', '#ffb52e', '#ff7a3d', '#ffffff', '#34406e'];
export const STR = ['', '#2f8df0', '#9b4dff', '#f0283c', '#ff6fb5', '#22c58b'];
export const PARTS = {
  who: ['Герой', ['Момиче', 'Момче', 'Робот']],
  skin: ['Лице', SKIN], hair: ['Коса', ['Къса', 'Дълга', 'Опашки', 'Кок', 'Къдрава', 'Щръкнала']], hc: ['Цвят на косата', HAIR], str: ['Кичури', ['Без кичури', 'Сини', 'Лилави', 'Червени', 'Розови', 'Зелени']],
  hat: ['На главата', ['Нищо', 'Заешки уши', 'Котешки уши', 'Коледна шапка', 'Шапка с козирка', 'Корона']],
  eyes: ['Очила', ['Без очила', 'Слънчеви', 'Кръгли', 'Звезди']],
  low: ['Дрехи', ['Панталон', 'Къси панталони', 'Пола', 'Рокля', 'Гащеризон']], shirt: ['Цвят отгоре', WEAR], pants: ['Цвят отдолу', WEAR],
  pat: ['Шарка', ['Без шарка', 'Райе', 'Сърце', 'Звезда', 'Точки']], shoe: ['Обувки', ['Маратонки', 'Ботуши', 'Светещи', 'Боси крака']], shc: ['Цвят на обувките', WEAR], extra: ['На гърба', ['Нищо', 'Наметало', 'Раница', 'Крила', 'Дъга']],
  pet: ['Животно, което тича след теб', ['Без животно', 'Коте', 'Кученце', 'Зайче', 'Пиленце', 'Дракон']], petc: ['Цвят на животното', ['#f6a04d', '#ffffff', '#5b5f73', '#a9683b', '#ff9fcf', '#7ed0a0']],
  bg: ['Фон', ['Пътешествие до звездите', 'Синьо небе', 'Залез', 'Звездна нощ', 'Захарен памук', 'Северно сияние']],
};
export const TABS = { 'Герой': ['who', 'skin', 'eyes', 'hat', 'extra'], 'Коса': ['hair', 'hc', 'str'], 'Дрехи': ['low', 'shirt', 'pants', 'pat', 'shoe', 'shc'], 'Животно': ['pet', 'petc'], 'Фон': ['bg'] };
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
  if (a.pat == 2 || a.pat == 3) for (const z of [-1, 1]) {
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
  } else for (const s of [-1, 1]) {
    head.add(ball(.062, dark, s * .15, .02, .285, 1, 1.35, .5), ball(.02, white, s * .15 + .02, .055, .318));
    head.add(ball(.05, mat('#ff8fa3'), s * .235, -.1, .262, 1, .65, .4));
  }
  const m = mesh(new T.TorusGeometry(.075, .018, 6, 14, Math.PI), dark, 0, -.09, .288); m.rotation.z = Math.PI; if (!bot) head.add(m);
  const wob = [];
  if (a.who == 0) for (const s of [-1, 1]) for (const k of [0, 1]) { const l = box(.075, .02, .02, .008, dark, s * (.2 + k * .012), .095 - k * .045, .295); l.rotation.z = s * (.65 - k * .35); head.add(l); }
  // Коса; st са кичурите
  const st = a.str ? mat(STR[a.str]) : null, curl = a.hair == 4;
  if (!bot) {
  head.add(ball(.39, hc, 0, .13, -.07, .95, .72, .86));
  if (!curl) head.add(box(.62, .15, .14, .07, hc, 0, .235, .245));
  if (st && !curl) for (const s of [-1, 1]) head.add(ball(.39, st, s * .19, .132, -.06, .13, .7, .84), box(.09, .19, .15, .04, st, s * .19, .225, .252));
  if (a.hair == 1) { head.add(box(.7, .86, .26, .12, hc, 0, -.2, -.24)); for (const s of [-1, 1]) { head.add(box(.13, .74, .2, .06, hc, s * .335, -.16, .04)); if (st) head.add(box(.09, .8, .04, .02, st, s * .19, -.2, -.365), box(.05, .6, .1, .02, st, s * .39, -.18, .06)); } }
  if (a.hair == 2) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .36, .1, -.1); p.add(ball(.075, sh, 0, 0, 0), ball(.14, hc, s * .07, -.2, 0, .85, 1.6, .85)); if (st) p.add(ball(.14, st, s * .1, -.21, .03, .5, 1.5, .8)); head.add(p); wob.push([p, s]); }
  if (a.hair == 3) { head.add(ball(.18, hc, 0, .47, -.12), mesh(new T.TorusGeometry(.12, .035, 8, 16).rotateX(1.4), sh, 0, .37, -.1)); if (st) head.add(mesh(new T.TorusGeometry(.15, .05, 8, 18).rotateX(1.4), st, 0, .47, -.12)); }
  if (curl) { let n = 0; for (const [y, rad, k, r] of [[.36, .16, 6, .13], [.24, .33, 11, .125], [.08, .36, 11, .12], [-.08, .35, 10, .12], ...(a.who == 0 ? [[-.25, .33, 9, .125], [-.41, .27, 7, .12]] : [])]) for (let i = 0; i < k; i++) { const q = (i + (n % 2) * .5) / k * 6.283, z = Math.cos(q); n++; if (z > .45 && y < .2) continue; head.add(ball(r, st && n % 3 == 0 ? st : hc, Math.sin(q) * rad, y, z * rad * .85 - .05)); } }
  if (a.hair == 5) for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * .2, z = ((i / 3 | 0) - 1) * .19 - .04, c = mesh(new T.ConeGeometry(.12, .34, 8), st && i % 2 ? st : hc, x, .43 - Math.abs(x) * .3, z); c.rotation.set(z * 1.6, 0, -x * 2.2); head.add(c); }
  }
  if (a.eyes == 1) { head.add(box(.25, .15, .04, .05, dark, -.15, .03, .325), box(.25, .15, .04, .05, dark, .15, .03, .325), box(.64, .035, .04, .015, dark, 0, .08, .315)); for (const s of [-1, 1]) { const g = box(.09, .025, .01, .004, white, s * .15 - .04, .065, .348); g.rotation.z = .5; head.add(g); } }
  if (a.eyes == 2) { const f = mat('#ff7a3d'); head.add(mesh(new T.TorusGeometry(.12, .02, 8, 22), f, -.15, .02, .33), mesh(new T.TorusGeometry(.12, .02, 8, 22), f, .15, .02, .33), box(.08, .025, .03, .01, f, 0, .04, .335)); }
  if (a.eyes == 3) { const f = mat('#ff5fa8'); for (const s of [-1, 1]) { const g = new T.Group(); for (let i = 0; i < 5; i++) { const q = i * 1.2566, c = mesh(new T.ConeGeometry(.062, .11, 4), f, -Math.sin(q) * .09, Math.cos(q) * .09, 0); c.rotation.z = q; c.scale.z = .4; g.add(c); } g.add(ball(.085, f, 0, 0, 0, 1, 1, .4)); g.position.set(s * .15, .02, .335); head.add(g); } head.add(box(.1, .03, .03, .01, f, 0, .03, .33)); }
  const pink = mat('#ffb3c9');
  if (a.hat == 1) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .15, .32, 0); p.rotation.z = -s * .14; p.add(ball(.1, white, 0, .27, 0, 1, 3, .6), ball(.06, pink, 0, .27, .045, 1, 3.6, .5)); head.add(p); wob.push([p, s * .4]); }
  if (a.hat == 2) for (const s of [-1, 1]) { const c = mesh(new T.ConeGeometry(.15, .28, 4), hc, s * .2, .44, 0); c.rotation.z = -s * .2; const i = mesh(new T.ConeGeometry(.085, .18, 4), pink, s * .2, .43, .065); i.rotation.z = -s * .2; head.add(c, i); }
  if (a.hat == 3) { const r = mat('#e5333f'), c = mesh(new T.ConeGeometry(.33, .56, 18), r, 0, .56, -.04); c.rotation.x = -.22; const t = mesh(new T.TorusGeometry(.325, .085, 10, 22), white, 0, .3, 0); t.rotation.x = Math.PI / 2 - .1; head.add(c, t, ball(.11, white, 0, .85, -.12)); }
  if (a.hat == 4) { head.add(ball(.385, sh, 0, .2, -.02, 1, .75, .95), box(.5, .05, .34, .02, pa, 0, .24, .42), ball(.045, pa, 0, .49, -.02)); }
  if (a.hat == 5) { const go = mat('#ffc91f', { emissive: '#7a4d00' }), r = mesh(new T.CylinderGeometry(.29, .26, .17, 20, 1, true), go, 0, .41, 0); go.side = T.DoubleSide; head.add(r); for (let i = 0; i < 6; i++) { const q = i / 6 * 6.283; head.add(mesh(new T.ConeGeometry(.075, .17, 4), go, Math.sin(q) * .28, .56, Math.cos(q) * .28), ball(.035, mat(i % 2 ? '#ff5d8f' : '#2f8df0'), Math.sin(q) * .29, .42, Math.cos(q) * .29)); } }
  let cape, wings = [];
  if (a.extra == 1) { cape = new T.Group(); cape.position.set(0, .98, -.2); const c = mesh(new T.RoundedBoxGeometry(.62, .8, .05, 2, .02), mat(WEAR[(a.shirt + 4) % 8]), 0, -.38, -.03); cape.add(c); up.add(cape); }
  if (a.extra == 2) up.add(box(.44, .5, .24, .1, mat('#ffb52e'), 0, .8, -.3), box(.3, .2, .1, .04, mat('#ff7a3d'), 0, .7, -.43));
  if (a.extra == 3) for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .08, .92, -.22); const f = mat('#ffffff', { emissive: '#5a6a90' }); for (let i = 0; i < 3; i++) { const b = ball(.17, f, s * (.38 - i * .07), .16 - i * .2, 0, 2 - i * .35, .62, .25); b.rotation.z = s * (.5 - i * .4); p.add(b); } up.add(p); wings.push([p, s]); }
  let ph = 0;
  g.userData.move = (dt, { run = 0, air = 0, vy = 0, cheer = 0, t = 0 }) => {
    ph += dt * (run ? 13 : 0);
    const k = Math.min(1, dt * 16), to = (o, v) => o.rotation.x += (v - o.rotation.x) * k;
    const sw = air ? 0 : Math.sin(ph) * run;
    to(lL, air ? -.7 : sw * .95); to(lR, air ? .5 : -sw * .95);
    const up = cheer ? -2.9 + Math.sin(t * 9) * .25 : 0;
    to(aL, up || (air ? -2.2 : -sw * .9)); to(aR, up || (air ? -2.2 : sw * .9));
    aL.rotation.z = -.04 - (air || cheer ? .3 : 0); aR.rotation.z = -aL.rotation.z;
    body.rotation.x += ((run && !air ? .13 : 0) - body.rotation.x) * k;
    body.position.y = air ? 0 : run ? Math.abs(Math.sin(ph)) * .07 : cheer ? Math.abs(Math.sin(t * 7)) * .35 : Math.sin(t * 2.4) * .012;
    head.rotation.z = run ? 0 : Math.sin(t * 1.3) * .05;
    for (const [o, s] of wob) o.rotation.x = Math.sin(ph) * .25 * run - Math.max(-.6, Math.min(.6, vy * .05));
    if (cape) to(cape, .12 + run * .7 + (air ? Math.max(0, -vy) * .06 : 0));
    for (const [o, s] of wings) o.rotation.y = s * (.25 + Math.sin(t * (air ? 22 : 4)) * (air ? .6 : .15));
  };
  return g;
}

// Животното, което тича отзад
export function makePet(k, c) {
  const g = new T.Group(), b = new T.Group(); g.add(b); if (!k) return g;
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
