// Животните: гладки тела, нарисувани муцунки, козина на петна и ивици. Мигат, махат с опашка и тичат
import * as T from './three.js';
const lerp = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new T.Vector3(x, y, z);
const mix = (c, d, k) => '#' + new T.Color(c).lerp(new T.Color(d), k).getHexString();
const bez = (...p) => t => { const a = p.map(q => q.clone()); for (let n = a.length - 1; n > 0; n--) for (let i = 0; i < n; i++) a[i].lerp(a[i + 1], t); return a[0]; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const lam = (c, k = .1) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k });
const gloss = (c, s = 80) => new T.MeshPhongMaterial({ color: c, shininess: s, specular: '#777788' });
const ball = (r, m, x, y, z, a = 1, b = 1, c = 1) => { const o = mesh(new T.SphereGeometry(r, 24, 18), m, x, y, z); o.scale.set(a, b, c); return o; };
// Тръба по крива с плавна дебелина; fl я сплесква
function tube(m, P, rad, { N = 18, M = 14, fl = 1, up = [0, 0, 1] } = {}) {
  const v = [], ix = [], uv = [], U = V(...up);
  for (let i = 0; i <= N; i++) { const t = i / N, p = P(t), d = P(Math.min(1, t + .02)).sub(P(Math.max(0, t - .02))).normalize(), b = d.clone().cross(U).normalize(), o = b.clone().cross(d), r = rad(t);
    for (let k = 0; k <= M; k++) { const a = k / M * 6.2832, x = p.clone().addScaledVector(b, Math.cos(a) * r).addScaledVector(o, Math.sin(a) * r * fl); v.push(x.x, x.y, x.z); uv.push(k / M, t); if (i < N && k < M) { const q = i * (M + 1) + k; ix.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.computeVertexNormals(); m.side = T.DoubleSide; return new T.Mesh(g, m);
}
const round = (r, a = .35, b = .35) => t => r * (t < a ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / a, 2))) : t > 1 - b ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 1 + b) / b, 2))) : 1);
// Кълбо с рисунка: координатите са в градуси, (0, 0) е право напред, y е нагоре
function painted(r, base, draw, sx, sy, sz, warp) {
  const tex = f => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), k = 1024 / 360; g.fillStyle = base; g.fillRect(0, 0, 1024, 512); g.translate(256, 256); g.scale(k, -k); g.lineCap = g.lineJoin = 'round'; draw(g, f); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const geo = new T.SphereGeometry(r, 40, 28), p = geo.attributes.position;
  if (warp) for (let i = 0; i < p.count; i++) { const q = warp(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); p.setXYZ(i, q[0] * r, q[1] * r, q[2] * r); }
  geo.scale(sx, sy, sz); geo.computeVertexNormals();
  const a = tex(0), m = new T.MeshLambertMaterial({ map: a, emissive: '#ffffff', emissiveMap: a, emissiveIntensity: .12 }), o = new T.Mesh(geo, m);
  o.tex = [a, tex(1)]; return o;
}
const el = (g, x, y, a, b, c, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = c; g.fill(); };
const line = (g, w, c, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const INK = '#2a1b30';
function eyes(g, shut, { x = 27, y = 2, rx = 10.5, ry = 13.5, c = '#7a4a1e', lash = 0 } = {}) {
  for (const s of [-1, 1]) { g.save(); g.translate(s * x, y);
    if (shut) line(g, 2.6, INK, -rx * .9, 1, 0, -ry * .55, rx * .9, 1);
    else {
      el(g, 0, 0, rx + 1.4, ry + 1.4, INK); const G = g.createLinearGradient(0, ry, 0, -ry); G.addColorStop(0, mix(c, '#0c0a20', .75)); G.addColorStop(.55, c); G.addColorStop(1, mix(c, '#ffffff', .5)); el(g, 0, 0, rx, ry, G);
      el(g, 0, 0, rx * .55, ry * .62, '#150f24'); el(g, -rx * .3, ry * .4, rx * .36, ry * .3, '#ffffff'); el(g, rx * .36, -ry * .42, rx * .18, ry * .15, '#ffffff');
    }
    if (lash) for (const k of [0, 1]) line(g, 1.7, INK, s * rx * (1 - k * .15), ry * (.45 + k * .35), s * (rx + 2.5), ry * (.6 + k * .4), s * (rx + 5 - k), ry * (.9 + k * .4));
    g.restore(); }
}
const blush = (g, x, y, c = 'rgba(255,90,125,.42)') => { for (const s of [-1, 1]) el(g, s * x, y, 6.5, 4.2, c); };

// k: 1 коте, 2 кученце, 3 зайче, 4 пиленце, 6 еднорог, 7 лисиче, 8 панда
export function makeAnimal(k, col, RAIN) {
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const lite = new T.Color(col).getHSL ? mix(col, '#ffffff', .72) : '#ffffff', isW = col == '#ffffff', dark = isW ? '#e9d5c3' : mix(col, '#3a1a10', .42), cream = isW ? '#fff3e6' : lite;
  const m = lam(col), mL = lam(cream), mD = lam(dark), pink = lam('#ff9db5'), nose = gloss(k == 2 || k == 7 || k == 8 ? '#231a26' : '#ff7f9c', 100), legs = [], ears = []; let head, tail, wings = [], hop = 0;
  const collar = (c, y, z, r, rx) => { const t = mesh(new T.TorusGeometry(r, .024, 10, 30), lam(c, .2), 0, y, z); t.rotation.x = rx; b.add(t); };
  const leg = (x, y, z, r, l, mt, paw, toes = 1) => { const p = new T.Group(); p.position.set(x, y, z); p.add(tube(mt, bez(V(0, .05, 0), V(0, -l * .5, .012), V(0, -l, 0)), t => r * lerp(1.18, .86, t), { N: 8 }), ball(r * 1.12, paw, 0, -l, r * .32, 1, .72, 1.3)); if (toes) for (const s of [-1, 1]) p.add(ball(r * .13, lam(INK), s * r * .36, -l + r * .02, r * 1.68, .5, 1.5, .5)); b.add(p); legs.push(p); };
  const setHead = (y, z, o) => { head = new T.Group(); head.position.set(0, y, z); head.add(o); head.face = o; b.add(head); };
  // Ухо: листо от крива, с розова вътрешност
  const ear = (P, r, mt, inn, up, fl = .32) => { const e = new T.Group(); e.add(tube(mt, P, r, { fl, up })); if (inn) { const q = tube(inn, P, t => r(t) * .62, { fl: fl * .9, up }); q.position.set(up[0] * .016, up[1] * .016, up[2] * .016 + .014); e.add(q); } return e; };

  if (k == 4) {   // пиленце
    const or = lam('#ff8c2e', .15);
    setHead(.42, 0, painted(.29, col, (q, f) => { el(q, 0, -38, 48, 34, mix(col, '#ffffff', .55)); eyes(q, f, { x: 24, y: 13, rx: 8, ry: 10.5, c: '#3a2a4a' }); blush(q, 38, -2, 'rgba(255,110,90,.55)'); }, 1, 1.06, .98, (x, y, z) => { const w = 1 + .12 * Math.max(0, -y); return [x * w, y, z * w]; }));
    const up = tube(or, bez(V(0, 0, 0), V(0, .015, .07), V(0, -.02, .125)), t => .06 * Math.pow(1 - t, .7), { fl: .6, up: [0, 1, 0] }), lo = tube(lam('#e86f1a', .15), bez(V(0, -.015, 0), V(0, -.03, .05), V(0, -.045, .085)), t => .045 * Math.pow(1 - t, .7), { fl: .5, up: [0, 1, 0] }); up.position.set(0, .02, .265); lo.position.set(0, .015, .262); head.add(up, lo);
    for (const [x, y, z, h] of [[0, .3, .0, .16], [-.03, .3, -.03, .12], [.035, .3, -.03, .13]]) head.add(tube(m, bez(V(x * .4, y - .03, z), V(x * 2, y + h * .7, z - .01), V(x * 4.2, y + h, z - .06)), round(.032, .3, .5), { N: 10 }));
    for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(s * .27, .02, -.01); for (let i = 0; i < 3; i++) w.add(tube(i ? m : lam(mix(col, '#c86a10', .18)), bez(V(0, .07, .03 - i * .03), V(s * .06, -.02, -.02 - i * .04), V(s * .03, -.15 + i * .025, -.09 - i * .05)), round(.062, .3, .6), { fl: .45, up: [s, 0, 0], N: 12 })); head.add(w); wings.push([w, s]); }
    tail = new T.Group(); tail.position.set(0, -.06, -.27); for (const s of [-1, 0, 1]) tail.add(tube(m, bez(V(0, 0, 0), V(s * .04, .04, -.08), V(s * .08, .12, -.12)), round(.04, .3, .6), { N: 8 })); head.add(tail);
    for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * .1, .18, .01); p.add(tube(or, bez(V(0, .05, 0), V(0, -.05, 0), V(0, -.15, 0)), () => .024, { N: 5, M: 8 })); for (const a of [-.55, 0, .55]) p.add(tube(or, bez(V(0, -.15, 0), V(Math.sin(a) * .06, -.145, .05), V(Math.sin(a) * .1, -.165, .11)), round(.022, .1, .4), { N: 6, M: 8 })); b.add(p); legs.push(p); }
  } else if (k == 6) {   // еднорог
    const w = lam(isW ? '#ffffff' : col), hoof = gloss('#ffc94a', 60), rb = RAIN.map(c => gloss(mix(c, '#ffffff', .18), 40));
    b.add(tube(w, bez(V(0, .47, -.27), V(0, .53, -.08), V(0, .46, .06), V(0, .5, .22)), round(.165, .4, .4), { fl: 1.02, up: [1, 0, 0], N: 22, M: 20 }), tube(w, bez(V(0, .48, .1), V(0, .62, .22), V(0, .82, .2)), t => lerp(.135, .1, t), { up: [1, 0, 0] }));
    for (const [x, z] of [[-.09, .13], [.09, .13], [-.095, -.2], [.095, -.2]]) { leg(x, .42, z, .05, .33, w, w, 0); const p = legs[legs.length - 1]; p.add(mesh(new T.CylinderGeometry(.052, .066, .07, 18), hoof, 0, -.345, .006)); }
    setHead(.86, .24, painted(.185, isW ? '#ffffff' : col, (q, f) => { eyes(q, f, { x: 40, y: 8, rx: 11, ry: 15, c: '#8b4dff', lash: 1 }); blush(q, 46, -18); }, .95, .98, 1.02));
    const sn = isW ? '#ffd9e6' : mix(col, '#ffffff', .6); head.add(tube(w, bez(V(0, .0, .06), V(0, -.03, .17), V(0, -.075, .3)), round(.115, .05, .35), { up: [1, 0, 0], M: 18 }), ball(.093, lam(sn), 0, -.068, .235, 1.02, .88, .85)); for (const s of [-1, 1]) head.add(ball(.013, lam('#c86a86'), s * .036, -.045, .312, .8, 1.3, .6)); head.add(tube(lam('#c86a86'), bez(V(-.04, -.108, .285), V(0, -.128, .315), V(.04, -.108, .285)), () => .006, { N: 8, M: 6, up: [0, 1, 0] }));
    for (const s of [-1, 1]) { const e = ear(bez(V(0, 0, 0), V(s * .025, .07, 0), V(s * .03, .16, .01)), round(.045, .4, .75), w, pink, [0, 0, 1], .4); e.position.set(s * .1, .14, -.02); head.add(e); ears.push([e, s, .2]); }
    const horn = new T.Group(); horn.position.set(0, .165, .085); horn.rotation.x = .42; horn.add(mesh(new T.ConeGeometry(.04, .3, 20).translate(0, .15, 0), gloss('#ffd23f', 100))); horn.add(tube(gloss('#fff0a8', 100), t => { const a = t * 22, r = .04 * (1 - t) + .002; return V(Math.cos(a) * r, t * .29, Math.sin(a) * r); }, t => .009 * (1.1 - t), { N: 70, M: 6, up: [0, 1, .01] })); head.add(horn);
    // Грива и опашка на вълни
    rb.forEach((q, i) => { const y = .17 - i * .055, z = -.07 - Math.sin(i * .5) * .05; for (const s of [-1, 1]) head.add(tube(q, bez(V(0, y + .02, z + .03), V(s * .13, y + .02, z - .07), V(s * .1, y - .16, z - .12), V(s * .17, y - .25, z - .05)), round(.045, .2, .75), { fl: .7, N: 16 })); });
    [0, 2, 4].forEach((c, i) => head.add(tube(rb[c], bez(V((i - 1) * .02, .18, .03), V((i - 1) * .07, .23, .13), V((i - 1) * .1 + .02, .11, .185)), round(.036, .2, .7), { fl: .7, N: 12 })));
    tail = new T.Group(); tail.position.set(0, .54, -.4); rb.forEach((q, i) => { const a = (i - 2.5) * .045; tail.add(tube(q, bez(V(0, 0, .03), V(a, .12, -.16), V(a * 2.2, -.12, -.24), V(a * 2, -.36 + Math.abs(a) * .8, -.12 - i % 2 * .05)), round(.05, .25, .7), { N: 18 })); }); b.add(tail);
  } else {   // коте, кученце, зайче, лисиче, панда
    const cat = k == 1, dog = k == 2, bun = k == 3, fox = k == 7, pan = k == 8, F = fox ? '#f0752e' : pan ? '#ffffff' : col, mm = fox || pan ? lam(F) : m, blk = lam('#2b2533'), lm = fox ? blk : pan ? blk : mm, paw = dog || cat ? mL : bun ? mL : blk, R = bun ? .155 : pan ? .19 : .15;
    // Тяло: гърди отпред, бедра отзад
    b.add(tube(mm, bez(V(0, .3, -.27), V(0, .4, -.14), V(0, .33, .05), V(0, .4, .17)), t => round(R, .42, .42)(t) * (1 + .08 * Math.cos(t * 6.283)), { up: [1, 0, 0], N: 22, M: 20 }), ball(R * .82, fox ? lam('#ffffff') : pan ? blk : mL, 0, pan ? .37 : .33, .12, .95, 1.08, .78));
    const L = bun ? .15 : .2; for (const [x, z] of [[-.085, .13], [.085, .13], [-.095, -.17], [.095, -.17]]) leg(x, bun ? .2 : .25, z, z < 0 ? .06 : .052, L, lm, paw);
    if (bun || cat || dog) for (const s of [-1, 1]) b.add(ball(.098, mm, s * .085, .27, -.16, .8, 1.1, 1.15));
    // Главата с нарисувано лице
    const hw = cat ? 1.1 : bun ? 1.0 : 1.06;
    setHead(pan ? .67 : .65, .2, painted(pan ? .245 : .225, F, (q, f) => {
      if (cat) { el(q, 0, -34, 36, 26, cream); for (const s of [-1, 1]) { line(q, 5, dark, s * 11, 66, s * 10, 54, s * 8, 42); for (const y of [2, -10]) line(q, 4.5, dark, s * 84, y + 4, s * 72, y, s * 60, y - 1); } line(q, 5, dark, 0, 68, 0, 54, 0, 38); for (const y of [30, 0]) line(q, 7, dark, 150, y, 180, y + 6, 210, y); el(q, 0, -2, 7, 22, cream); }
      if (dog) { el(q, 0, -30, 38, 30, cream); q.beginPath(); q.moveTo(-7, -10); q.quadraticCurveTo(-3, 30, -13, 74); q.lineTo(13, 74); q.quadraticCurveTo(3, 30, 7, -10); q.fillStyle = cream; q.fill(); el(q, 32, 8, 23, 27, dark, -.2); for (const s of [-1, 1]) el(q, s * 24, 26, 5.5, 3.2, s > 0 ? mix(dark, '#ffffff', .5) : mix(col, '#3a1a10', .5), s * -.3); }
      if (bun) { el(q, 0, -34, 34, 25, cream); el(q, 0, 20, 7, 34, cream); }
      if (fox) { for (const s of [-1, 1]) { q.beginPath(); q.moveTo(0, -4); q.quadraticCurveTo(s * 20, -16, s * 40, 0); q.quadraticCurveTo(s * 70, 16, s * 84, -14); q.lineTo(s * 70, -80); q.lineTo(0, -80); q.fillStyle = '#ffffff'; q.fill(); el(q, s * 21, 25, 5, 3, '#ffffff', s * -.4); } }
      if (pan) for (const s of [-1, 1]) el(q, s * 29, 0, 16.5, 21, '#2b2533', s * .45);
      eyes(q, f, { x: pan ? 27 : cat ? 29 : 28, y: 3, rx: pan ? 8.5 : 10.5, ry: pan ? 11 : cat ? 13 : 14, c: cat ? '#3fae58' : fox ? '#d98a1e' : bun ? '#5a4fd0' : pan ? '#4a3a5a' : '#7a4a1e', lash: bun });
      if (f && pan) for (const s of [-1, 1]) line(q, 2.6, '#ffffff', s * 27 - 8, 4, s * 27, -4, s * 27 + 8, 4);
      blush(q, pan ? 45 : 47, -20);
    }, hw, pan ? .95 : .94, .96, (x, y, z) => { const c = 1 + .1 * Math.max(0, -y + .1) * (fox ? .4 : 1), f = fox && z > 0 ? 1 - .3 * z * Math.max(0, .5 - Math.abs(y)) : 1; return [x * c * f, y, z]; }));
    // Муцунка
    const lineM = lam('#5a3340'), mouth = (y, z, w) => { for (const s of [-1, 1]) head.add(tube(lineM, bez(V(0, y, z), V(s * w * .3, y - .035, z + .002), V(s * w, y - .012, z - .018)), () => .0065, { N: 8, M: 6, up: [0, 0, 1] })); };
    if (dog) { head.add(ball(.105, mL, 0, -.075, .175, 1.12, .8, 1), ball(.04, nose, 0, -.025, .275, 1.25, .85, .8)); mouth(-.075, .278, .05); const tg = tube(lam('#ff6f8f', .2), bez(V(0, -.1, .25), V(0, -.125, .29), V(0, -.19, .285)), round(.034, .15, .45), { fl: .3, up: [0, 0, 1], N: 10 }); head.add(tg); }
    else if (fox) { head.add(tube(lam('#ffffff'), bez(V(0, -.06, .1), V(0, -.06, .2), V(0, -.055, .32)), t => .085 * (1 - t * .62) * (t > .85 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - .85) / .15, 2))) : 1), { up: [1, 0, 0] }), tube(mm, bez(V(0, -.02, .1), V(0, -.022, .2), V(0, -.03, .3)), t => .062 * (1 - t * .6), { up: [1, 0, 0] }), ball(.03, nose, 0, -.035, .322, 1.1, .9, .9)); mouth(-.085, .285, .036); }
    else { const w = pan ? .06 : .052; for (const s of [-1, 1]) head.add(ball(w, pan ? mm : mL, s * w * .72, -.078, pan ? .21 : .188, 1.05, .82, .8)); head.add(ball(.024, nose, 0, -.047, pan ? .262 : .234, 1.35, .9, .7)); mouth(-.07, pan ? .262 : .235, .04); if (bun) for (const s of [-1, 1]) head.add(mesh(new T.RoundedBoxGeometry(.024, .036, .012, 2, .005), lam('#ffffff', .3), s * .0125, -.118, .222)); }
    if (cat || bun) for (const s of [-1, 1]) for (const y of [0, 1]) head.add(tube(lam(isW ? '#b9a8b5' : '#ffffff', .3), bez(V(s * .075, -.07 - y * .025, .2), V(s * .19, -.055 - y * .035, .2), V(s * .29, -.07 - y * .055, .15)), t => .0042 * (1.1 - t), { N: 8, M: 5 }));
    // Уши
    for (const s of [-1, 1]) { let e;
      if (cat || fox) { e = new T.Group(); const mk = (q, w, h, z) => { const o = mesh(new T.ConeGeometry(w, h, 28).translate(0, h / 2, 0), q, 0, 0, z); o.scale.z = .42; return o; }; e.add(mk(mm, .092, fox ? .22 : .18, 0), mk(fox ? lam('#ffffff') : pink, .058, fox ? .15 : .12, .022)); if (fox) e.add(ball(.026, blk, 0, .2, 0, .8, 1.5, .5)); e.position.set(s * .135, .125, -.01); e.rotation.z = -s * .32; }
      if (dog) { e = ear(bez(V(0, 0, 0), V(s * .13, .05, 0), V(s * .15, -.1, .03), V(s * .1, -.25, .05)), t => .075 * (t < .55 ? lerp(.5, 1, Math.sin(t / .55 * 1.57)) : Math.sqrt(Math.max(0, 1 - Math.pow((t - .55) / .45, 2.4)))), mD, 0, [s * .5, .1, .8], .3); e.position.set(s * .155, .135, -.01); }
      if (bun) { e = ear(s < 0 ? bez(V(0, 0, 0), V(-.06, .2, -.02), V(-.05, .42, 0)) : bez(V(0, 0, 0), V(.05, .3, -.03), V(.13, .38, .04), V(.17, .2, .1)), round(.06, .35, .5), mm, pink, [0, 0, 1], .35); e.position.set(s * .08, .165, -.02); }
      if (pan) { e = ball(.082, blk, 0, 0, 0, 1, 1, .6); e.position.set(s * .165, .175, -.02); }
      head.add(e); ears.push([e, s, dog ? .5 : .2, e.rotation.z]); }
    // Опашка
    tail = new T.Group(); tail.position.set(0, bun || pan ? .32 : .38, -.27); b.add(tail);
    if (cat) { const P = bez(V(0, 0, .03), V(0, .02, -.22), V(0, .3, -.26), V(0, .42, -.12), V(0, .5, -.24)), c = document.createElement('canvas'); c.width = 8; c.height = 256; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, 8, 256); q.fillStyle = dark; for (const y of [30, 72, 114]) q.fillRect(0, y, 8, 18); q.fillStyle = cream; q.fillRect(0, 0, 8, 26); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; tail.add(tube(new T.MeshLambertMaterial({ map: t }), P, round(.045, .1, .12), { up: [1, 0, 0], N: 30 })); }
    if (dog) tail.add(tube(mm, bez(V(0, 0, .03), V(0, .08, -.12), V(0, .28, -.12), V(0, .28, .02)), t => lerp(.052, .02, t) * (t > .9 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - .9) / .1, 2))) : 1), { up: [1, 0, 0], N: 20 }));
    if (fox) { const P = bez(V(0, 0, .03), V(0, -.04, -.2), V(0, .18, -.36), V(0, .36, -.3)), r = t => .1 * Math.pow(Math.sin(Math.min(1, t * .9 + .1) * 3.1416), .7); tail.add(tube(mm, t => P(t * .74), t => r(t * .74), { up: [1, 0, 0] }), tube(lam('#ffffff'), t => P(.72 + t * .28), t => r(.72 + t * .28) * 1.02, { up: [1, 0, 0] })); }
    if (bun) for (const [x, y, z, r] of [[0, .02, -.03, .075], [.03, .05, -.04, .05], [-.03, .05, -.04, .05], [0, -.01, -.07, .05], [0, .06, -.065, .045]]) tail.add(ball(r, mL, x, y, z));
    if (pan) tail.add(ball(.06, mm, 0, .02, -.03));
    if (cat || dog) { collar(cat ? '#ff4f8b' : '#2f8df0', .49, .16, .118, 1.25); b.add(ball(.032, gloss('#ffd23f', 100), 0, .435, .285)); }
    if (fox) collar('#22b07d', .49, .16, .112, 1.25); if (bun) { const bw = lam('#8b5cf6', .2); for (const s of [-1, 1]) { const o = ball(.045, bw, s * .045, .455, .262, 1.25, .85, .5); o.rotation.z = s * .4; b.add(o); } b.add(ball(.02, bw, 0, .455, .278)); }
    if (pan) { b.add(tube(lam('#57b36a', .15), bez(V(.1, .3, .28), V(.15, .42, .3), V(.21, .55, .29)), () => .017, { N: 8, M: 8 })); for (const s of [-1, 1]) b.add(tube(lam('#7fd08a', .15), bez(V(.2, .52, .29), V(.2 + s * .05, .58, .3), V(.2 + s * .09, .6, .31)), round(.02, .3, .6), { fl: .3, N: 8, M: 8 })); }
    hop = bun ? 1 : 0;
  }
  let ph = 0, bl = 2; const hy = head.position.y, S = k == 6 ? 1.02 : k == 8 ? 1.12 : 1.1; b.scale.setScalar(S);
  g.userData.move = (dt, run, air, t) => {
    ph += dt * run * (hop ? 12 : 17); const s = Math.sin(ph), f = head.face;
    bl -= dt; if (bl < 0) bl = 2.2 + Math.random() * 2.5; const q = f.tex[bl < .13 ? 1 : 0]; if (f.material.map != q) { f.material.map = f.material.emissiveMap = q; }
    if (hop) { const h = Math.max(0, s) * run; legs.forEach((l, i) => l.rotation.x = air ? (i < 2 ? -.8 : 1) : i < 2 ? -h * .9 : h * 1.1); b.position.y = air ? 0 : h * .2; b.rotation.x = air ? -.1 : -Math.cos(ph) * .14 * run; }
    else { legs.forEach((l, i) => l.rotation.x = air ? (i < legs.length / 2 ? -.95 : .95) : (legs.length == 2 ? (i ? -s : s) : (i % 3 ? -s : s)) * .85 * run); b.position.y = air ? 0 : Math.abs(s) * .06 * run + (run ? 0 : Math.sin(t * 2.6) * .006); b.rotation.z = k == 4 || k == 8 ? s * .1 * run : 0; }
    head.position.y = hy + (run ? Math.cos(ph * 2) * .012 * run : Math.sin(t * 2.6 + .5) * .008); if (k != 4) { head.rotation.z = run ? 0 : Math.sin(t * 1.1) * .1; head.rotation.y = run ? 0 : Math.sin(t * .7) * .16; }
    for (const [e, sd, w, r0 = 0] of ears) e.rotation.z = r0 + sd * (air ? w * .9 : Math.abs(s) * w * .5 * run) + (run ? 0 : Math.max(0, Math.sin(t * 1.9 + sd) - .93) * 3 * sd);
    if (tail) { if (k == 2) tail.rotation.z = Math.sin(t * 15) * .5; else if (k == 6) tail.rotation.x = -run * .5 + Math.sin(t * 3) * .08; else tail.rotation.z = Math.sin(t * 2.6) * .28; if (k == 1 || k == 7) tail.rotation.x = -run * .35; }
    for (const [w, sd] of wings) w.rotation.z = sd * (air || run ? Math.abs(Math.sin(t * 24)) * 1.1 : Math.max(0, Math.sin(t * 1.6) - .8) * 2.2);
  };
  return g;
}

// Драконче: лети, маха с крила и от време на време духа огън
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export function makeDragon(i, PETC, dragonWing) {
  const col = PETC[i], ac = ['#e5333f', '#3fa9ea', '#ff5fa8', '#ffb52e', '#8b5cf6', '#ff8c2e'][i], me = ['#ffd23f', '#9fd8ff', '#ff9fcf', '#ffdf9e', '#d9b8ff', '#ffe27a'][i], g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(1.15);
  const m = lam(col), belly = lam(i == 1 ? '#ffd9a0' : '#fff0c2'), horn = gloss('#fff3d6', 40), sp = lam(ac), P = bez(V(0, .3, -.3), V(0, .22, -.08), V(0, .38, .12), V(0, .62, .14));
  b.add(tube(m, P, t => lerp(.15, .1, t) * (t < .4 ? Math.sqrt(.25 + .75 * Math.min(1, t / .4)) * 1.12 : lerp(1.12, 1, (t - .4) / .6)), { up: [1, 0, 0], N: 24, M: 20 }));
  for (let k = 0; k < 6; k++) { const t = .32 + k * .115, p = P(t), d = P(t + .01).sub(P(t - .01)).normalize(), o = ball(lerp(.125, .085, k / 5), belly, 0, p.y - d.z * .055, p.z + d.y * .055, .92, .55, .9); o.rotation.x = Math.atan2(d.z, d.y); b.add(o); }
  const head = new T.Group(), hy = .74; head.position.set(0, hy, .18); b.add(head);
  const hd = painted(.2, col, (q, f) => { eyes(q, f, { x: 34, y: 10, rx: 12, ry: 15.5, c: '#ff9d00' }); blush(q, 52, -14); for (const s of [-1, 1]) for (const [x, y] of [[70, 30], [80, 14], [74, -2]]) el(q, s * x, y, 3.6, 3, mix(col, '#1c1440', .18)); }, 1.08, .96, 1); head.add(hd);
  head.add(tube(m, bez(V(0, -.03, .08), V(0, -.045, .2), V(0, -.06, .33)), round(.125, .05, .45), { up: [1, 0, 0], fl: 1, M: 20 }), tube(belly, bez(V(0, -.09, .08), V(0, -.115, .19), V(0, -.11, .29)), round(.09, .1, .5), { up: [1, 0, 0] }));
  for (const s of [-1, 1]) {
    head.add(ball(.016, lam(INK), s * .045, -.015, .31, 1, 1, .7), tube(horn, bez(V(s * .09, .15, -.04), V(s * .13, .27, -.07), V(s * .1, .36, -.2)), t => .036 * Math.pow(1 - t, .7), { N: 12 }));
    for (const [y, l] of [[.03, .17], [-.05, .13]]) head.add(tube(sp, bez(V(s * .17, y, -.02), V(s * .24, y + .05, -.05), V(s * (.2 + l * .6), y + .06, -.1 - l * .3)), t => .045 * Math.pow(1 - t, .75), { fl: .35, N: 8 }));
    head.add(mesh(new T.ConeGeometry(.014, .04, 10).rotateX(Math.PI), horn, s * .055, -.128, .27));
  }
  head.add(tube(lam('#5a3340'), bez(V(-.085, -.075, .24), V(0, -.13, .36), V(.085, -.075, .24)), () => .006, { N: 12, M: 6, up: [0, 1, 0] }));
  const spine = (to, y, z, r, rx) => { const o = mesh(new T.ConeGeometry(r * .62, r * 1.7, 16), sp, 0, y, z); o.scale.x = .42; o.rotation.x = rx; to.add(o); };
  spine(head, .2, -.05, .06, -.4); spine(head, .13, -.16, .07, -1);
  for (const t of [.12, .32, .52, .74, .9]) { const p = P(t), d = P(t + .01).sub(P(t - .01)).normalize(), r = lerp(.15, .1, t) + .035; spine(b, p.y + d.z * r, p.z - d.y * r, .068, Math.atan2(-d.y, d.z) * .9); }
  const tail = []; let to = b; for (let k = 0; k < 6; k++) { const p = new T.Group(), r = .118 * (1 - k * .15), r2 = .118 * (1 - (k + 1) * .15); p.position.set(0, k ? 0 : .3, k ? -.12 : -.25); p.add(tube(m, bez(V(0, 0, .03), V(0, 0, -.06), V(0, 0, -.15)), t => lerp(r, r2, t), { up: [1, 0, 0], N: 4 }), ball(r2, m, 0, 0, -.13)); if (k < 5) spine(p, r + .012, -.06, .05, -.35); to.add(p); to = p; tail.push(p); }
  to.add(tube(sp, bez(V(0, 0, -.1), V(0, 0, -.2), V(0, 0, -.34)), t => .1 * Math.pow(Math.sin(Math.pow(t, .6) * 3.1416), .8), { fl: .35, up: [0, 1, 0] }));
  const legs = [-1, 1].flatMap(s => [[.13, .3, .13, .04, .1], [.12, .24, -.14, .062, .14]].map(([x, y, z, r, l]) => { const p = new T.Group(); p.position.set(s * x, y, z); p.add(tube(m, bez(V(-s * .03, .05, 0), V(s * .03, -l * .5, .03), V(0, -l, 0)), t => r * lerp(1.4, .9, t), { N: 8 }), ball(r * 1.15, m, 0, -l, r * .5, 1, .7, 1.4)); for (const k of [-1, 0, 1]) p.add(ball(r * .26, horn, k * r * .6, -l - .005, r * 1.95, 1, 1, 1.5)); b.add(p); return p; }));
  const wings = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .1, .45, -.04); const w = dragonWing(s, canvasTex, mix(col, '#1c1440', .25), me, mix(me, '#ffffff', .4)); w.scale.setScalar(.85); p.add(w); b.add(p); return [p, s]; });
  const fire = new T.Group(); fire.rotation.x = .25; fire.position.set(0, -.09, .34); head.add(fire);
  const fl = [['#ff5a1f', .09, .7], ['#ffb300', .06, .5], ['#fff3a0', .032, .3]].map(([c, r, l]) => { const o = tube(new T.MeshBasicMaterial({ color: c }), bez(V(0, 0, 0), V(0, 0, l * .5), V(0, 0, l)), t => r * Math.pow(Math.sin(Math.pow(t, .8) * 3.1416), .7), { up: [0, 1, 0] }); fire.add(o); return o; });
  let bl = 2;
  g.userData.move = (dt, run, air, t) => {
    bl -= dt; if (bl < 0) bl = 2.2 + Math.random() * 2.5; const q0 = hd.tex[bl < .13 ? 1 : 0]; if (hd.material.map != q0) hd.material.map = hd.material.emissiveMap = q0;
    const f = Math.sin(t * (run || air ? 15 : 8));
    b.position.y = .3 - f * .05 + Math.sin(t * 2) * .03; b.rotation.x += ((run ? .22 : 0) - b.rotation.x) * Math.min(1, dt * 8);
    for (const [p, s] of wings) { p.rotation.z = s * (f * .55 + .1); p.rotation.y = s * (.35 + Math.cos(t * 8) * .12); }
    tail.forEach((p, k) => { p.rotation.y = Math.sin(t * 3 - k * .6) * .22; p.rotation.x = k ? .1 : -.25; });
    legs.forEach((l, k) => l.rotation.x = .5 + Math.sin(t * 4 + k) * .15); head.rotation.z = Math.sin(t * 1.4) * .08;
    const q = t % 4.5; fire.visible = q < 1; if (q < 1) { const k = Math.sin(q * Math.PI); fl.forEach((o, n) => o.scale.set(1, 1, Math.max(.01, k * (.8 + Math.sin(t * 40 + n * 2) * .25)))); fire.scale.setScalar(.5 + k * .5); }
  };
  return g;
}
