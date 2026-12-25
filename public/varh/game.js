// Кулата: рисуване, управление, екрани
import * as T from './three.js';
import { TOWERS, WORLDS, STAGE, COL, R, build, start, step, local, inside, spike, ballAt, rollAt, crushAt, laserAt } from './world.js';
import { boxes, frame as rimBox, ring, laser, pulse, flat, WHITE as LIT, HALO, RHALO, HOT, slideMesh } from '../zala/draw.js';
import { PARTS, TABS, LOCK, REW, WEAR, makeHero, makePet } from './hero.js';

// Пуска площадката и връща функция, която я спира
export function run() {
const off = new AbortController(), on = (o, t, f) => o.addEventListener(t, f, { signal: off.signal }); let dead = 0;
const $ = i => document.getElementById(i), KEY = 'varh-1';
const D = { a: { who: 0, ey: 0, eyc: 1, mo: 0, chk: 0, skin: 0, hair: 1, hc: 1, str: 2, hat: 0, eyes: 0, low: 3, shirt: 0, pants: 1, pat: 2, shoe: 0, shc: 1, extra: 0, pet: 1, petc: 0, bg: 0 }, best: {}, at: {}, st: {}, snd: 1, seen: 0, day: 0 };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(D, o, { a: { ...D.a, ...o.a } }); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } };
const clock = s => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0');

// ---------- Звук ----------
let ac;
const wake = () => { if (!D.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state != 'running') ac.resume(); } catch (e) { } };
function tone(f, f2, d, v = .12, type = 'triangle', at = 0) {
  if (!D.snd || !ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const SND = {
  jump: () => tone(330, 640, .16, .09), land: () => tone(170, 90, .09, .12), soft: () => { }, spring: () => tone(260, 1200, .35, .14), cannon: () => { tone(140, 45, .4, .2, 'square'); tone(300, 1300, .6, .1, 'triangle', .05); },
  die: () => tone(420, 90, .4, .13, 'sawtooth'), drop: () => tone(200, 70, .25, .08, 'square'), dive: () => tone(260, 1200, .7, .14), slide: () => tone(700, 160, .9, .1, 'sine'), spawn: () => tone(400, 600, .12, .07),
  cp: () => [523, 659, 784].forEach((f, i) => tone(f, f, .18, .13, 'triangle', i * .09)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, .3, .15, 'triangle', i * .14)),
};

// ---------- Сцена ----------
const cv = $('cv'); let gl;
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('home').firstElementChild.innerHTML = '<p>Този браузър не може да покаже 3D игри. Опитайте с по-нов браузър или друго устройство.</p><a href="/">Всички игри</a>'; throw e; }
const sc = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 400);
sc.fog = new T.Fog('#ffffff', 40, 150);
const hemi = new T.HemisphereLight('#ffffff', '#9fb6d8', 2.1), sun = new T.DirectionalLight('#fff3d8', 2.1);
sun.position.set(.5, 1, .35); sc.add(hemi, sun);
const DAY = [['#3fa9ea', '#d9f3ff'], ['#4a9fe8', '#ffe9c2'], ['#5b8fe6', '#ffd0b0'], ['#6a6fd8', '#ffb38a'], ['#4a45b0', '#e487b4']].map(p => p.map(c => new T.Color(c)));
const SKY = [['#3a2f9c', '#ff9ec4'], ['#33298f', '#f58ac0'], ['#2a2280', '#b06ad8'], ['#1d1a66', '#7a58d0'], ['#0e1040', '#4a3fa6']].map(p => p.map(c => new T.Color(c)));
// Избран фон: горе, долу, колко е нощ. Първият се сменя с височината
const BG = [null, ['#3fa9ea', '#d9f3ff', 0], ['#7a5fc9', '#ffb070', .15], ['#0d1240', '#4a3f9c', 1], ['#ff9fd6', '#c9ecff', 0], ['#0d2350', '#2fc79a', .9]].map(b => b && [new T.Color(b[0]), new T.Color(b[1]), b[2]]);
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() } };
const sky = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.1,.6,h)),1.);\n#include <colorspace_fragment>\n}' }));
sky.renderOrder = -1; sc.add(sky);
const sg = new T.BufferGeometry(), sp = new Float32Array(900);
for (let i = 0; i < 300; i++) { const a = Math.random() * 6.283, h = Math.random() * 1.1 - .1, q = Math.sqrt(1 - Math.min(1, h * h)); sp.set([Math.cos(a) * q * 260, h * 260, Math.sin(a) * q * 260], i * 3); }
sg.setAttribute('position', new T.BufferAttribute(sp, 3));
const stars = new T.Points(sg, new T.PointsMaterial({ color: '#fff', size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); sc.add(stars);

const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
// Цвят за всяко трасе; червеното е само за опасното
const TINT = ['#7ed957', '#ffd23f', '#5ac8fa', '#c49bff', '#ff9fcf', '#4fdcc0', '#ffb161', '#9fb4ff'];
const RED = lam('#ff1230', { emissive: '#ff0018', emissiveIntensity: .7 }), WHITE = lam('#ffffff');

function arcGeo(p) {
  const n = Math.ceil(p.w / .8), v = [], a0 = -p.w / 2 / p.r, da = p.w / p.r / n, P = (i, o, y) => { const a = a0 + da * i + p.th, r = p.r + (o ? .5 : -.5) * p.d; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const q = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < n; i++) {
    q(P(i, 0, 0), P(i + 1, 0, 0), P(i + 1, 1, 0), P(i, 1, 0)); q(P(i, 0, -p.h), P(i, 1, -p.h), P(i + 1, 1, -p.h), P(i + 1, 0, -p.h));
    q(P(i, 1, 0), P(i + 1, 1, 0), P(i + 1, 1, -p.h), P(i, 1, -p.h)); q(P(i, 0, 0), P(i, 0, -p.h), P(i + 1, 0, -p.h), P(i + 1, 0, 0));
  }
  for (const i of [0, n]) q(P(i, 0, 0), P(i, 1, 0), P(i, 1, -p.h), P(i, 0, -p.h));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g;
}
// Светещ бял ръб около всяка платформа
function rims(p, g) {
  const add = (o, y = -.03) => g.add(at(o, 0, y, 0));
  if (p.arc) for (const [t, m] of [[.13, LIT], [.5, HALO]]) { for (const s of [-1, 1]) { const r = p.r + s * p.d / 2; add(new T.Mesh(arcGeo({ ...p, r, w: p.w * r / p.r, d: t, h: t }), m), t / 2 - .02); } for (const s of [-1, 1]) { const a = p.th + s * p.w / 2 / p.r, b = new T.Mesh(boxes([[0, 0, 0, t, t, p.d]]), m); b.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); at(b, Math.cos(a) * p.r, -.02, Math.sin(a) * p.r); g.add(b); } }
  else if (p.ball || p.round) { const r = p.w / 2 * (p.ball ? 1.13 : 1), y = p.ball ? -.78 : -.03; add(new T.Mesh(ring(r, .075), LIT), y); add(new T.Mesh(ring(r, .25), HALO), y); }
  else { add(new T.Mesh(rimBox(p.w, p.d, .12, .12), LIT), -.05); add(new T.Mesh(rimBox(p.w, p.d, .46, .4), HALO), -.05); }
}
function starGeo(R1, R2, d) {
  const v = [], pt = i => { const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? R2 : R1; return [Math.cos(a) * r, Math.sin(a) * r, 0]; };
  for (let i = 0; i < 10; i++) { v.push(0, 0, d, ...pt(i), ...pt(i + 1)); v.push(0, 0, -d, ...pt(i + 1), ...pt(i)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g;
}
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

const yawOf = th => Math.atan2(-Math.cos(th), -Math.sin(th));
let W, world, S, views = [], flags = [], trophy;
function scene(tw) {
  if (world) { sc.remove(world); world.traverse(o => { o.geometry && o.geometry.dispose(); }); }
  W = build(tw); world = new T.Group(); sc.add(world); views = []; flags = [];
  const yaw = th => Math.atan2(-Math.cos(th), -Math.sin(th));
  for (const p of W.P) {
    const g = new T.Group(), tint = TINT[p.stage % TINT.length]; let m;
    if (p.kind != 'top') g.rotation.y = p.arc ? 0 : yaw(p.th);
    // Всяка плочка е със следващия цвят от дъгата, без червено, защото то значи опасно
    const rain = new T.Color('hsl(' + (28 + p.i * 17 % 300) + ',88%,62%)');
    const col = { cp: D.day ? '#dfe6ff' : '#3b2f86', crumble: '#e8c79a', spring: '#ffffff', top: '#fff3c4', launch: '#ffcf3d', ice: '#bfe9ff', cannon: '#34406e', fan: '#ffffff' }[p.kind] || rain;
    const ma = lam(col, { emissive: col, emissiveIntensity: D.day ? .05 : .28, ...(p.kind == 'blink' ? { transparent: true } : {}) });
    if (p.arc) m = new T.Mesh(arcGeo(p), ma);
    else if (p.ball) { m = at(new T.Mesh(new T.SphereGeometry(1, 24, 16), ma), 0, -.78, 0); m.scale.set(p.w / 2 * 1.12, .8, p.w / 2 * 1.12); }
    else if (p.round) m = at(new T.Mesh(new T.CylinderGeometry(p.w / 2, p.w / 2 * (p.kind == 'plain' ? .8 : .94), p.h, p.w > 6 ? 40 : 22), ma), 0, -p.h / 2, 0);
    else m = at(new T.Mesh(new T.RoundedBoxGeometry(p.w, p.h, p.d, 2, .14), ma), 0, -p.h / 2, 0);
    g.add(m); rims(p, g);
    if (p.lad) {   // решетка за катерене
      const ye = LIT, L = p.lad + .1, x = -p.w / 2 - .16;
      for (const z of [-.6, .6]) g.add(at(new T.Mesh(new T.BoxGeometry(.18, L, .18), flat(tint)), x, -L / 2 + .05, z), at(new T.Mesh(new T.BoxGeometry(.5, L, .5), HALO), x, -L / 2 + .05, z));
      for (let k = .3; k < L; k += .6) g.add(at(new T.Mesh(new T.BoxGeometry(.1, .1, 1.1), ye), x, -k, 0));
      m.scale.y = 1; g.add(at(new T.Mesh(new T.BoxGeometry(.3, L - .5, 1.6), lam('#33287a', { emissive: '#33287a', emissiveIntensity: .4 })), x + .3, -L / 2 - .2, 0));
    }
    if (p.kind == 'turn') m.add(at(new T.Mesh(new T.CylinderGeometry(.5, .5, .04, 24), WHITE), 0, p.h / 2, 0));
    const v = { p, g, m, ma };
    if (p.kind == 'cp') {
      const c = lam('#b9c6dd'), pole = at(new T.Mesh(new T.CylinderGeometry(.06, .06, 2.4, 8), WHITE), -1.95, 1.2, -1.95);
      const fl = at(new T.Mesh(new T.RoundedBoxGeometry(1.1, .66, .07, 1, .03), c), -1.37, 2, -1.95);
      g.add(at(new T.Mesh(ring(1.35, .06), LIT), 0, .05, 0), at(new T.Mesh(ring(1.35, .2), HALO), 0, .05, 0), pole, fl, at(new T.Mesh(new T.CylinderGeometry(1.35, 1.35, .04, 28), c), 0, .02, 0)); flags[p.cp] = { c, fl, tint };
    }
    if (p.star) { v.star = [0, 1, 2].map(() => { const o = new T.Mesh(ring(1.35, .06), flat('#ffcf1f')); g.add(o); return o; }); g.add(at(new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 3, 28, 1, true), flat('#ffcf1f', { transparent: true, opacity: .3, blending: 2, depthWrite: false, side: 2 })), 0, 1.5, 0)); }
    if (p.kind == 'spring') { v.pad = at(new T.Mesh(new T.CylinderGeometry(1.05, 1.05, .22, 24), lam('#ff5fa8')), 0, .06, 0); g.add(v.pad); }
    if (p.kind == 'bridge') {   // дъски, парапет и цветни лампички
      const wd = lam('#e8b277'), n = 9; for (let i = 0; i < n; i++) g.add(at(new T.Mesh(new T.RoundedBoxGeometry(p.w - .1, .07, p.d / n - .09, 1, .03), wd), 0, -.015, (i - (n - 1) / 2) * p.d / n));
      for (const s of [-1, 1]) { g.add(at(new T.Mesh(new T.CylinderGeometry(.06, .06, p.d - .3, 10).rotateX(Math.PI / 2), WHITE), s * p.w / 2, .95, 0));
        for (let i = 0; i < 5; i++) { const z = (i / 4 - .5) * (p.d - .4), c = TINT[(i * 2 + (s > 0)) % 8]; g.add(at(new T.Mesh(new T.CylinderGeometry(.07, .08, 1.05, 10), WHITE), s * p.w / 2, .45, z), at(new T.Mesh(new T.SphereGeometry(.15, 14, 10), lam(c, { emissive: c, emissiveIntensity: .45 })), s * p.w / 2, 1.1, z)); } }
    }
    if (p.kind == 'ice') g.add(...[0, 1, 2, 3].map(i => { const a = p.th + (i - 1.5) * 1.5 / p.r, o = at(new T.Mesh(new T.CircleGeometry(.5, 20).rotateX(-Math.PI / 2), lam('#ffffff', { transparent: true, opacity: .75 })), Math.cos(a) * (p.r + (i % 2 ? .7 : -.6)), .012, Math.sin(a) * (p.r + (i % 2 ? .7 : -.6))); o.scale.set(1.2, 1, .5); o.rotation.y = -a; return o; }));
    if (p.kind == 'cannon') { const q = new T.Group(); q.add(at(new T.Mesh(new T.CylinderGeometry(1.02, 1.12, 1.1, 28, 1, true), lam('#5a68a8', { side: 2 })), 0, .5, 0), at(new T.Mesh(new T.TorusGeometry(1.04, .13, 10, 30).rotateX(Math.PI / 2), lam('#ffd23f')), 0, 1.05, 0), at(new T.Mesh(new T.TorusGeometry(1.12, .1, 10, 30).rotateX(Math.PI / 2), lam('#ff5fa8')), 0, .2, 0)); g.add(q); v.gun = q; }
    if (p.fan) { v.fan = new T.Group(); for (let i = 0; i < 4; i++) { const b = at(new T.Mesh(new T.SphereGeometry(.5, 14, 8), lam(['#ff5fa8', '#3fa9f5'][i % 2])), Math.cos(i * 1.571) * .75, .06, Math.sin(i * 1.571) * .75); b.scale.set(1.35, .09, .55); b.rotation.y = -i * 1.571; v.fan.add(b); } g.add(v.fan, at(new T.Mesh(new T.TorusGeometry(p.w / 2 - .08, .12, 10, 36).rotateX(Math.PI / 2), lam('#3fa9f5')), 0, .04, 0)); v.air = [0, 1, 2, 3, 4].map(i => { const o = new T.Mesh(new T.TorusGeometry(p.w / 2 - .5, .045, 6, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false })); g.add(o); return o; }); }
    if (p.kind == 'crumble') for (const x of [-.25, .25]) g.add(at(new T.Mesh(new T.BoxGeometry(.09, .02, p.d * .8), lam('#a87b45')), x * p.w, .005, 0));
    if (p.kind == 'move') g.add(at(new T.Mesh(new T.RoundedBoxGeometry(p.w * .5, .05, p.d * .5, 1, .02), WHITE), 0, .01, 0));
    if (p.spin) {
      v.bar = at(laser(p.spin.len * 2, 1.5), 0, .36, 0); v.ls = [v.bar];
      g.add(v.bar, at(new T.Mesh(new T.CylinderGeometry(.42, .5, .62, 18), WHITE), 0, .31, 0));
    }
    v.tr = [];
    for (const h of p.haz) {
      const a = p.th + h.u / p.r, b = new T.Group(); b.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r); b.rotation.y = yaw(a); g.add(b);
      if (h.k == 'roll') { const s = new T.Group(); s.add(new T.Mesh(new T.CylinderGeometry(.62, .62, p.d - .3, 26).rotateX(Math.PI / 2), RED)); for (const z of [-1.1, 0, 1.1]) { s.add(at(new T.Mesh(new T.CylinderGeometry(.645, .645, .28, 26).rotateX(Math.PI / 2), WHITE), 0, 0, z)); } for (let i = 0; i < 6; i++) for (const z of [-.55, .55]) { const q = i * 1.047, c = at(new T.Mesh(new T.ConeGeometry(.12, .24, 8), RED), Math.cos(q) * .68, Math.sin(q) * .68, z); c.rotation.z = q - Math.PI / 2; s.add(c); } b.add(s); s.position.y = .72; v.tr.push([h, s, b]); }
      else if (h.k == 'crush') {
        for (const z of [-1, 1]) b.add(at(new T.Mesh(new T.BoxGeometry(.3, 5, .3), WHITE), 0, 2.5, z * (p.d / 2 + .2)));
        b.add(at(new T.Mesh(new T.RoundedBoxGeometry(h.w + .3, .5, p.d + 1, 2, .1), lam('#5a68a8')), 0, 5, 0), at(new T.Mesh(new T.BoxGeometry(h.w, .03, h.d - .1), lam('#3b4468')), 0, .005, 0));
        const s = new T.Group(); s.add(at(new T.Mesh(new T.RoundedBoxGeometry(h.w, 1.1, h.d, 2, .14), RED), 0, .55, 0), at(new T.Mesh(new T.CylinderGeometry(.22, .22, 3, 14), WHITE), 0, 2.4, 0)); for (const x of [-.6, 0, .6]) { const c = at(new T.Mesh(new T.BoxGeometry(.28, 1.12, h.d + .02), WHITE), x, .55, 0); c.rotation.x = 0; c.scale.y = .28; s.add(c); } b.add(s); v.tr.push([h, s]);
      } else if (h.k == 'laser') {
        const on = new T.Group(), em = lam('#3b4468', { emissive: '#ff2040', emissiveIntensity: 0 }); for (const z of [-1, 1]) b.add(at(new T.Mesh(new T.RoundedBoxGeometry(.4, 1.9, .4, 2, .08), em), 0, .95, z * (p.d / 2 + .05)));
        for (const y of [.4, .95, 1.5]) { const l = at(laser(p.d, .8), 0, y, 0); l.rotation.y = Math.PI / 2; on.add(l); (v.ls = v.ls || []).push(l); }
        b.add(on, at(new T.Mesh(new T.BoxGeometry(.24, .02, p.d - .1), lam('#3b4468')), 0, .005, 0)); v.tr.push([h, on, em]);
      } else if (h.k == 'spike') {
        b.add(at(new T.Mesh(new T.BoxGeometry(h.w + .25, .03, h.d - .1), lam('#3b4468')), 0, .005, 0));
        const up = new T.Group(); for (let i = 0; i < 12; i++) up.add(at(new T.Mesh(new T.ConeGeometry(.17, h.h, 8), RED), i % 2 ? .27 : -.27, h.h / 2, ((i >> 1) - 2.5) * h.d / 6.3)); b.add(up); v.tr.push([h, up]);
      } else if (h.k == 'swing') {
        for (const z of [-1, 1]) b.add(at(new T.Mesh(new T.CylinderGeometry(.11, .13, 5.4, 10), WHITE), 0, 2.4, z * (p.d / 2 + .15)));
        b.add(at(new T.Mesh(new T.CylinderGeometry(.13, .13, p.d + .7, 10).rotateX(Math.PI / 2), WHITE), 0, 5.1, 0));
        const s = at(new T.Group(), 0, 5.1, 0); s.add(at(new T.Mesh(new T.CylinderGeometry(.05, .05, 4, 8), lam('#3b4468')), 0, -2, 0), at(new T.Mesh(new T.SphereGeometry(.62, 20, 14), RED), 0, -4.3, 0), at(new T.Mesh(new T.SphereGeometry(.98, 18, 12), RHALO), 0, -4.3, 0));
        for (let i = 0; i < 6; i++) { const q = i * 1.047, c = at(new T.Mesh(new T.ConeGeometry(.13, .3, 8), RED), Math.cos(q) * .7, -4.3 + Math.sin(q) * .7, 0); c.rotation.z = q - Math.PI / 2; s.add(c); }
        b.add(s); v.tr.push([h, s]);
      } else b.add(at(new T.Mesh(new T.RoundedBoxGeometry(h.w, h.h, h.d, 2, .12), RED), 0, h.h / 2, 0), at(new T.Mesh(boxes([[0, 0, 0, h.w + .5, h.h + .4, h.d + .4]]), RHALO), 0, h.h / 2, 0), at(new T.Mesh(rimBox(h.w, h.d, .07, .07), LIT), 0, h.h, 0));
    }
    if (p.belt) { v.ar = []; const dk = lam('#3b4468'); for (let i = 0; i < 8; i++) { const c = new T.Group(); for (const z of [-1, 1]) { const b = at(new T.Mesh(new T.BoxGeometry(.2, .03, 1.1), dk), 0, .01, z * .36); b.rotation.y = z * .75; c.add(b); } g.add(c); v.ar.push(c); } }
    if (p.kind == 'top') {
      trophy = at(new T.Mesh(starGeo(1.7, .8, .55), lam('#ffcf1f', { emissive: '#ffb000', emissiveIntensity: .55 })), 0, 3.1, 0); for (const [y, r] of [[1.8, 2.5], [3.1, 2.9], [4.4, 2.5]]) g.add(at(new T.Mesh(ring(r, .06), LIT), 0, y, 0), at(new T.Mesh(ring(r, .2), HALO), 0, y, 0));
      g.add(trophy, at(new T.Mesh(new T.CylinderGeometry(.7, 1.1, 1, 24), WHITE), 0, .5, 0));
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.add(at(new T.Mesh(new T.SphereGeometry(.24, 10, 8), lam(TINT[i % 8])), Math.cos(a) * 7.1, .2, Math.sin(a) * 7.1)); }
    }
    world.add(g); views.push(v);
  }
  world.add(slideMesh(W.fin.c));
  // Кулата: етаж за всяко трасе, с прозорци
  const n = W.cps.length - 1, wg = new T.CapsuleGeometry(.42, .7, 4, 10), dk = lam('#fff3b8', { emissive: '#ffd85a', emissiveIntensity: .8 });
  if (D.day) dk.color.set('#2b3b78');
  for (let i = 0; i < n; i++) {
    const y0 = i ? W.P[W.cps[i]].y : -4, y1 = i < n - 1 ? W.P[W.cps[i + 1]].y : W.top - 1, h = y1 - y0;
    const c = new T.Color(TINT[i % 8]).lerp(new T.Color(D.day ? '#ffffff' : '#3a2f9c'), D.day ? .5 : .62), nc = TINT[i % 8];
    world.add(at(new T.Mesh(new T.CylinderGeometry(COL, COL, h, 40, 1), lam(c, { emissive: c, emissiveIntensity: D.day ? .03 : .25 })), 0, y0 + h / 2, 0), at(new T.Mesh(new T.CylinderGeometry(COL + .3, COL + .3, .5, 40), lam(nc, { emissive: nc, emissiveIntensity: D.day ? .1 : .6 })), 0, y1, 0), at(new T.Mesh(ring(COL + .36, .12), LIT), 0, y1 + .3, 0), at(new T.Mesh(ring(COL + .36, .42), HALO), 0, y1 + .3, 0));
    // Неонови ленти нагоре по стената
    { for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * 6.2832 + i * .35, m = new T.Mesh(boxes([[COL + .03, 0, 0, .12, h - 1, .16]]), D.day ? lam(nc) : flat(nc)), q = new T.Mesh(boxes([[COL + .03, 0, 0, .3, h - 1, .55]]), HALO); for (const o of [m, q]) { o.rotation.y = a; world.add(at(o, 0, y0 + h / 2, 0)); } } }
    const rows = Math.max(1, Math.round(h / 5)), im = new T.InstancedMesh(wg, dk, rows * 6), o = new T.Object3D();
    for (let r = 0; r < rows; r++) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + r * .5; o.position.set(Math.cos(a) * (COL - .2), y0 + (r + .5) * h / rows, Math.sin(a) * (COL - .2)); o.updateMatrix(); im.setMatrixAt(r * 6 + k, o.matrix); }
    im.frustumCulled = false; world.add(im);
  }
  // Светещи топки, които се носят около кулата
  { const n = Math.min(70, Math.ceil(W.top / 1.6) + 10), a = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff' }), n), b = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: D.day ? .08 : .3, blending: 2, depthWrite: false }), n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { const q = i * 2.4, r = 20 + i * 7 % 13, k = .3 + i % 4 * .13; o.position.set(Math.cos(q) * r, i / n * (W.top + 6) - 1, Math.sin(q) * r); o.scale.setScalar(k); o.updateMatrix(); a.setMatrixAt(i, o.matrix); o.scale.setScalar(k * 2.3); o.updateMatrix(); b.setMatrixAt(i, o.matrix); c.set(TINT[i % 8]); a.setColorAt(i, c); b.setColorAt(i, c); } a.frustumCulled = b.frustumCulled = false; const g = new T.Group(); g.add(a, b); world.add(g); world.userData.orbs = g; }
  world.add(at(new T.Mesh(ring(25.2, .22), LIT), 0, -4.4, 0), at(new T.Mesh(ring(25.2, .8), HALO), 0, -4.4, 0));
  world.userData.win = dk;
  // Островът и облаците
  const LK = [['#3aa5dd', '#ffe3a3', '#6fcf5b'], ['#e9b96a', '#f6d79a', '#ffcf7d'], ['#8fc4ea', '#cfe6fa', '#ffffff'], ['#3b2f86', '#8f7be0', '#c79bff'], ['#ffa3cf', '#fff0c9', '#a9ecd0'], ['#ff6a1f', '#3a2530', '#5a3a44']][tw.look];
  world.add(at(new T.Mesh(new T.CylinderGeometry(240, 240, 1, 48), lam(LK[0])), 0, -5.6, 0), at(new T.Mesh(new T.CylinderGeometry(25, 27, 1, 48), lam(LK[1])), 0, -5, 0), at(new T.Mesh(new T.CylinderGeometry(22, 23, 1, 48), lam(LK[2])), 0, -4.5, 0));
  const pc = (g, c, x, y, z, k = 1) => { const m = at(new T.Mesh(g, lam(c)), x, y, z); m.scale.setScalar(k); return m; };
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 9.5 + i * 37 % 11, k = .8 + i % 3 * .3, tr = new T.Group(), Cy = (r, h) => new T.CylinderGeometry(r, r * 1.1, h, 10);
    if (tw.look == 0) tr.add(pc(Cy(.27, 1.2), '#9a6236', 0, .6, 0), pc(new T.SphereGeometry(1.2, 14, 10), i % 2 ? '#3fae58' : '#58c264', 0, 2, 0));
    if (tw.look == 1) { const g = i % 2 ? '#3f9d5c' : '#57b36a'; if (i % 4 == 3) tr.add(pc(new T.SphereGeometry(1, 10, 7), '#d99a5b', 0, .3, 0, .9)); else { tr.add(pc(new T.CapsuleGeometry(.34, 2, 5, 12), g, 0, 1.2, 0)); for (const s of [-1, 1]) tr.add(pc(new T.CapsuleGeometry(.2, .5, 4, 10).rotateZ(1.57), g, s * .5, 1.2 + s * .25, 0), pc(new T.CapsuleGeometry(.2, .5, 4, 10), g, s * .85, 1.6 + s * .25, 0)); } }
    if (tw.look == 2) { tr.add(pc(Cy(.25, .8), '#7a5240', 0, .4, 0)); for (let q = 0; q < 3; q++) tr.add(pc(new T.ConeGeometry(1.25 - q * .3, 1.3, 14), '#3f8f86', 0, 1.3 + q * .75, 0), pc(new T.ConeGeometry(.8 - q * .2, .75, 14), '#ffffff', 0, 1.62 + q * .77, 0)); }
    if (tw.look == 3) tr.add(pc(new T.OctahedronGeometry(1), ['#7af0ff', '#ff9fe0', '#ffe27a'][i % 3], 0, 1.3, 0)), tr.children[0].scale.set(.6, 1.7, .6);
    if (tw.look == 4) { const c = ['#ff5fa8', '#3fa9f5', '#ffd23f', '#9b5de5'][i % 4]; tr.add(pc(Cy(.09, 2.2), '#ffffff', 0, 1.1, 0), pc(new T.SphereGeometry(.85, 20, 14), c, 0, 2.6, 0)); tr.children[1].scale.z = .45; const w = pc(new T.TorusGeometry(.45, .1, 8, 28), '#ffffff', 0, 2.6, 0); w.scale.z = 4; tr.add(w); tr.rotation.y = i; }
    if (tw.look == 5) { tr.add(pc(new T.ConeGeometry(1.1, 2.4, 9), i % 2 ? '#4b323d' : '#3d2833', 0, 1.1, 0)); if (i % 3 == 0) tr.add(at(new T.Mesh(new T.SphereGeometry(.34, 12, 9), lam('#ff7a1f', { emissive: '#ff5a00', emissiveIntensity: .9 })), 0, 2.25, 0)); }
    tr.scale.setScalar(k); world.add(at(tr, Math.cos(a) * r, -4, Math.sin(a) * r)); }
  const N = Math.ceil(W.top / 5) + 8, cl = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), lam('#ffffff', { emissive: '#8f9fc4' }), N * 4), o = new T.Object3D();
  for (let i = 0; i < N; i++) { const a = i * 2.39, r = 32 + i * 13 % 30, y = 4 + i / N * (W.top + 10); for (let j = 0; j < 4; j++) { const k = [2.6, 3.6, 2.9, 1.9][j]; o.position.set(Math.cos(a) * r - Math.sin(a) * (j - 1.5) * 2.9, y + (j == 1 ? .7 : 0), Math.sin(a) * r + Math.cos(a) * (j - 1.5) * 2.9); o.scale.set(k, k * .62, k); o.updateMatrix(); cl.setMatrixAt(i * 4 + j, o.matrix); } }
  cl.frustumCulled = false; world.add(cl);
}
const flag = i => { const f = flags[i]; if (f) { f.c.color.set(i ? '#22c55e' : '#ffd23f'); } };

// Петно под героя: показва къде ще кацне
const blob = new T.Mesh(new T.CircleGeometry(.46, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#10183a', transparent: true, opacity: .4, depthWrite: false })); sc.add(blob);
// Конфети и дъга
const NP = 160, bits = new T.InstancedMesh(new T.BoxGeometry(.16, .16, .05), new T.MeshLambertMaterial({ emissive: '#444' }), NP), bp = [], bo = new T.Object3D(); let bi = 0;
bits.frustumCulled = false; sc.add(bits);
for (let i = 0; i < NP; i++) { bp.push({ l: 0 }); bits.setColorAt(i, new T.Color(TINT[i % 8])); }
const RAIN = ['#ff4d6d', '#ff9f1c', '#ffd23f', '#3ddc84', '#3fa9f5', '#9b5de5'].map(c => new T.Color(c));
function puff(x, y, z, n, v, l = 1, c) { while (n--) { const p = bp[bi], a = Math.random() * 6.283, q = Math.random(); Object.assign(p, { x, y, z, vx: Math.cos(a) * v * q, vy: v * (.4 + Math.random()), vz: Math.sin(a) * v * q, l, m: l, r: Math.random() * 6, g: 1 }); if (c) { bits.setColorAt(bi, c); bits.instanceColor.needsUpdate = true; } bi = (bi + 1) % NP; } }
function drawBits(dt) { for (let i = 0; i < NP; i++) { const p = bp[i]; if (p.l > 0) { p.l -= dt; p.vy -= 9 * dt * p.g; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += dt * 6 * p.g; } bo.position.set(p.x || 0, p.y || 0, p.z || 0); bo.rotation.set(p.r || 0, p.r || 0, 0); bo.scale.setScalar(p.l > 0 ? Math.min(1, p.l / p.m * 1.6) * (p.k || 1) : 0); bo.updateMatrix(); bits.setMatrixAt(i, bo.matrix); } bits.instanceMatrix.needsUpdate = true; }

let hero; const dress = () => { for (const o of [hero, pet]) if (o) o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } }); if (hero) sc.remove(hero); hero = makeHero(D.a); sc.add(hero); if (pet) sc.remove(pet); pet = makePet(D.a.pet, D.a.petc); sc.add(pet); };
// Животното върви по следите на героя. Стъпките помнят платформата си, защото тя може да се движи
let pet, trail = [], pr = 0; const pp = new T.Vector3(), pt = new T.Vector3();
const spot = (o, v) => o.p ? v.set(o.p.x + o.x, o.p.py + o.y, o.p.z + o.z) : v.set(o.x, o.y, o.z);
function petMove(dt, t) {
  if (!D.a.pet) return;
  const mark = () => S.g ? { p: S.g, x: S.x - S.g.x, y: S.y - S.g.py, z: S.z - S.g.z } : { x: S.x, y: S.y, z: S.z };
  if (!trail.length) { const f = S.face, m = mark(); trail.push({ ...m, x: m.x - Math.cos(f) * .9 + Math.sin(f) * .7, z: m.z - Math.sin(f) * .9 - Math.cos(f) * .7 }, m); spot(trail[0], pp); pr = f; }
  if (!S.dead) { spot(trail[trail.length - 1], pt); if (Math.hypot(pt.x - S.x, pt.y - S.y, pt.z - S.z) > .1) trail.push(mark()); }
  let i = trail.length - 1, len = 0, a = spot(trail[i], new T.Vector3()), b = new T.Vector3();
  while (i > 0 && len < 1.25) { i--; spot(trail[i], b); len += a.distanceTo(b); a.copy(b); }
  while (i < trail.length - 1 && (trail[i].p ? !trail[i].p.on : S.g)) i++;   // не чака във въздуха
  if (i > 60) { trail.splice(0, i - 30); i = 30; }
  spot(trail[i], pt); const ox = pp.x, oz = pp.z; pp.lerp(pt, 1 - Math.exp(-dt * 16));
  const sp = Math.hypot(pp.x - ox, pp.z - oz) / dt; if (sp > .8) pr += Math.atan2(Math.sin(Math.atan2(pp.z - oz, pp.x - ox) - pr), Math.cos(Math.atan2(pp.z - oz, pp.x - ox) - pr)) * Math.min(1, dt * 14);
  pet.visible = hero.visible; pet.position.copy(pp); pet.rotation.y = Math.PI / 2 - pr; pet.userData.move(dt, Math.min(1, sp / 5), !trail[i].p, t);
}

// ---------- Управление ----------
const inp = { mx: 0, my: 0, jump: false, tap: false, cam: 0 }, keys = {}; let pit = 0, joy = null, look = null, idle = 0;
const playing = () => document.body.dataset.v == 'play' && $('end').hidden;
const KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j' };
on(window, 'keydown', e => {
  if (e.code == 'Escape' && document.body.dataset.v == 'play' && !S.won) return $('end').hidden ? pause() : resume();
  const k = KM[e.code]; if (!k || !playing()) return; e.preventDefault(); document.body.dataset.k = 1; if (k == 'j' && !keys.j) inp.tap = true; keys[k] = 1;
});
on(window, 'keyup', e => { const k = KM[e.code]; if (k) keys[k] = 0; });
const jel = $('joy'), nub = jel.firstElementChild;
const home = () => { jel.style.left = 'calc(92px + env(safe-area-inset-left))'; jel.style.top = 'calc(100% - 92px - env(safe-area-inset-bottom))'; nub.style.transform = ''; };
home();
cv.addEventListener('pointerdown', e => {
  if (!playing()) return; e.preventDefault();
  if (e.pointerType != 'mouse') delete document.body.dataset.k;
  try { cv.setPointerCapture(e.pointerId); } catch (x) { }
  if (e.pointerType != 'mouse' && e.clientX < innerWidth * .52 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; jel.style.left = e.clientX + 'px'; jel.style.top = e.clientY + 'px'; }
  else look = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
cv.addEventListener('pointermove', e => {
  if (joy && e.pointerId == joy.id) {
    let x = e.clientX - joy.x, y = e.clientY - joy.y; const l = Math.hypot(x, y), m = 46;
    if (l > m) { x *= m / l; y *= m / l; }
    nub.style.transform = `translate(${x}px,${y}px)`; const f = l < 7 ? 0 : 1;
    joy.mx = x / m * f; joy.my = -y / m * f;
  }
  if (look && e.pointerId == look.id) { inp.cam += (e.clientX - look.x) * .006; pit = Math.max(-.5, Math.min(.7, pit + (e.clientY - look.y) * .004)); look.x = e.clientX; look.y = e.clientY; idle = 0; }
});
const up = e => { if (joy && e.pointerId == joy.id) { joy = null; home(); } if (look && e.pointerId == look.id) look = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, up);
const jb = $('jmp'); let jd = 0;
jb.addEventListener('pointerdown', e => { e.preventDefault(); try { jb.setPointerCapture(e.pointerId); } catch (x) { } jd = 1; inp.tap = true; jb.classList.add('on'); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) jb.addEventListener(t, () => { jd = 0; jb.classList.remove('on'); });
for (const el of [cv, jb]) for (const t of ['touchstart', 'touchmove', 'contextmenu']) el.addEventListener(t, e => { if (document.body.dataset.v == 'play') e.preventDefault(); }, { passive: false });
const release = () => { for (const k in keys) keys[k] = 0; joy = look = null; jd = 0; jb.classList.remove('on'); home(); };

// ---------- Екрани ----------
const old = t => D.at[t.id] && D.at[t.id].n == t.plan.length ? D.at[t.id] : null;   // запазеното важи само за същата кула
let tw = TOWERS[0], tipT = 0;
const view = v => { document.body.dataset.v = v; scrollTo(0, 0); for (const i of ['home', 'hero']) $(i).scrollTop = 0; size(); };
const tip = (t, s = 2.6) => { $('tip').textContent = t; $('tip').style.opacity = 1; tipT = s; };
function play(t, cp) {
  wake(); tw = t; scene(t); S = start(W, cp); const o = old(t);
  if (cp && o) { S.time = o.t; S.falls = o.f; } else delete D.at[t.id];
  for (let i = 0; i <= cp; i++) flag(i);
  inp.cam = 0; pit = 0; trail = []; release(); $('end').hidden = true; view('play'); snap = 1;
  const touch = matchMedia('(pointer:coarse)').matches; if (!touch) document.body.dataset.k = 1; else delete document.body.dataset.k;
  if (!D.seen) { tip(touch ? 'Плъзни вляво, за да тичаш.\nНатисни стрелката, за да скочиш!' : 'Тичай със стрелките.\nСкачай с интервал!', 6); D.seen = 1; } else stageTip();
  save();
}
const stageTip = () => { const i = Math.min(S.cp, tw.plan.length); tip(i < tw.plan.length ? STAGE[tw.plan[i]] : 'Застани в златния кръг!\nЧака те звездната пързалка'); };
function card(h, p, a, fa, b, fb) { release(); $('es').hidden = true; $('eh').textContent = h; $('ep').textContent = p; $('e1').textContent = a; $('e1').onclick = fa; $('e2').textContent = b; $('e2').onclick = fb; $('end').hidden = false; }
const resume = () => { wake(); $('end').hidden = true; last = 0; };
const pause = () => card('Пауза', `${tw.name}, трасе ${Math.min(S.cp + 1, tw.plan.length)} от ${tw.plan.length}`, 'Продължи', resume, 'Отначало', () => play(tw, 0));
$('pz').onclick = pause; $('e3').onclick = () => { menu(); };
on(document, 'visibilitychange', () => { if (document.hidden && playing() && !S.won) pause(); });
const starsOf = id => D.st[id] || (D.best[id] ? 1 : 0);
// Ниво се отключва, щом минеш предишното. Каквото вече е играно, остава отворено
const open = i => !i || D.best[TOWERS[i - 1].id] || TOWERS.slice(i).some(t => D.best[t.id] || D.at[t.id]);
const word = (n, a, b) => n + ' ' + (n == 1 ? a : b);
function won() {
  const first = !D.best[tw.id], n = S.falls ? S.falls <= 5 ? 2 : 1 : 3, rec = first || S.time < D.best[tw.id]; if (rec) D.best[tw.id] = S.time; D.st[tw.id] = Math.max(starsOf(tw.id), n); delete D.at[tw.id]; save();
  const i = TOWERS.indexOf(tw), next = TOWERS[i + 1], goal = n == 3 ? 'Без нито едно падане!' : n == 2 ? 'Мини без падане за 3 звезди.' : 'Мини с най-много 5 падания за 2 звезди.';
  card(next ? 'Ниво ' + (i + 1) + ' е минато!' : 'Стигна звездата!', `Време ${clock(S.time)}${S.falls ? ', ' + word(S.falls, 'падане', 'падания') : ''}. ${goal}${first ? ` Награда: ${REW[tw.id][2]}!` : rec ? ' Нов рекорд!' : ''}`,
    first ? 'Сложи си наградата' : next ? 'Следващо ниво' : 'Пак!', () => first ? prize() : play(next || tw, 0), first && next ? 'Следващо ниво' : 'Изкачи я пак', () => play(first && next || tw, 0));
  $('es').innerHTML = starRow(n); $('es').hidden = false;
}
const starRow = n => `<span class="st" role="img" aria-label="${n} от 3 звезди">` + [0, 1, 2].map(k => `<svg viewBox="-15 -15 30 30"><path fill="${k < n ? '#ffd23f' : '#ffffff'}" stroke="#1c2a55" stroke-width="2.500" stroke-linejoin="round" d="m0-13 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/></svg>`).join('') + '</span>';
function prize() { const [k, i] = REW[tw.id]; D.a[k] = i; tab = Object.keys(TABS).find(t => TABS[t].includes(k)); if (D.a.who == 2 && tab == 'Коса') D.a.who = 0; save(); dress(); menu(); opts(); view('hero'); const b = $(`o-${k}-${i}`); if (b) b.scrollIntoView({ block: 'center' }); }
function menu() {
  S = null; $('end').hidden = true; const cur = Math.max(0, TOWERS.findIndex((t, i) => open(i) && !D.best[t.id])); tw = TOWERS[cur]; scene(tw); flag(0); view('home');
  const sum = TOWERS.reduce((a, t) => a + starsOf(t.id), 0);
  $('tw').innerHTML = `<p id="sum">Звезди: <b>${sum} от ${TOWERS.length * 3}</b></p>` + TOWERS.map((t, i) => {
    const o = old(t), ok = open(i), won = D.best[t.id];
    return `${!i || TOWERS[i - 1].look != t.look ? `<h2>${WORLDS[t.look]}</h2>` : ''}<div class="tw w${t.look}${ok ? '' : ' no'}${i == cur ? ' cur' : ''}"><span class="num">${i + 1}</span>
<div><b>${t.name}</b><small>${o ? `Стигна до трасе ${Math.min(o.c + 1, t.plan.length)} от ${t.plan.length}` : t.plan.length + ' трасета'}${won ? ', рекорд ' + clock(won) : ''}</small><small>${won ? 'Спечелено' : 'Награда'}: ${REW[t.id][2]}</small>${won ? starRow(starsOf(t.id)) : ''}</div>
<button class="${ok ? 'big' : 'soft'}" id="go-${t.id}" ${ok ? '' : 'disabled'}>${ok ? o ? 'Продължи' : won ? 'Пак' : 'Нагоре!' : 'Заключено'}</button>${o ? `<button class="soft re" id="re-${t.id}">Започни отначало</button>` : ''}</div>`;
  }).join('');
  TOWERS.forEach(t => { const o = old(t); $('go-' + t.id).onclick = () => play(t, o ? Math.min(o.c, t.plan.length) : 0); if (o) $('re-' + t.id).onclick = () => play(t, 0); });
}
const COLS = ['skin', 'eyc', 'hc', 'shirt', 'pants', 'shc', 'petc'];
const locked = (k, i) => LOCK[k] && LOCK[k][i] && !D.best[LOCK[k][i]] && TOWERS.find(t => t.id == LOCK[k][i]);
let tab = 'Герой';
function opts() {
  const rob = D.a.who == 2, skip = k => rob && k == 'skin' || k == 'eyc' && D.a.ey == 2 || k == 'petc' && !D.a.pet || k == 'shc' && D.a.shoe > 2 || k == 'pants' && D.a.low == 3 && 0;
  if (rob && (tab == 'Коса' || tab == 'Лице')) tab = 'Герой';
  $('tabs').innerHTML = Object.keys(TABS).filter(n => !(rob && (n == 'Коса' || n == 'Лице'))).map((n, i) => `<button id="t-${i}" data-t="${n}" aria-pressed="${n == tab}">${n}</button>`).join('');
  $('opt').innerHTML = TABS[tab].filter(k => !skip(k)).map(k => { const [n, l] = PARTS[k]; return `<div><h2>${n}</h2><div class="ch">${l.map((v, i) => {
    const lk = locked(k, i), at = `data-k="${k}" data-i="${i}" id="o-${k}-${i}" aria-pressed="${D.a[k] == i}"`;
    return COLS.includes(k) ? `<button class="sw" style="background:${v}" aria-label="${n} ${i + 1}" ${at}></button>` : `<button class="tx" ${at} ${lk ? 'disabled' : ''}>${v}${lk ? `: награда от ниво ${TOWERS.indexOf(lk) + 1}` : ''}</button>`; }).join('')}</div></div>`; }).join('');
}
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; opts(); } };
$('opt').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const k = b.dataset.k; const i = +b.dataset.i;
  if (k == 'who' && D.a.who != i) { Object.assign(D.a, i == 1 ? { hair: 5, str: 1, low: 0, shirt: 2, pants: 7, pat: 3 } : { hair: 1, str: 2, low: 3, shirt: 0, pants: 1, pat: 2 }, { who: i }); save(); opts(); dress(); hop = 1; wake(); SND.jump(); return; }
  D.a[k] = i; opts(); const n = $(b.id); if (n) n.focus({ preventScroll: true }); save(); dress(); hop = 1; wake(); SND.jump(); };
$('dress').onclick = () => { opts(); view('hero'); }; $('ok').onclick = () => { wake(); D.made = 1; save(); view('home'); };
$('rnd').onclick = () => { for (const k in PARTS) { do D.a[k] = Math.random() * PARTS[k][1].length | 0; while (locked(k, D.a[k])); } save(); dress(); opts(); hop = 1; wake(); SND.spring(); };
$('day').checked = !!D.day; $('day').onchange = e => { D.day = e.target.checked ? 1 : 0; save(); wake(); SND.jump(); menu(); };
$('snd').checked = !!D.snd; $('snd').onchange = e => { D.snd = e.target.checked ? 1 : 0; save(); wake(); SND.cp(); };

// ---------- Кадър ----------
let lean = .2, last = 0, acc = 0, snap = 1, hop = 0, T0 = 0, shake = 0; const cp3 = new T.Vector3(), lk3 = new T.Vector3(), v3 = new T.Vector3(), w3 = new T.Vector3();
let cw = 0, ch = 0;
function size() { const r = $('stage').getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h || w == cw && h == ch) return; cw = w; ch = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (last) gl.render(sc, cam); /* смяната на размера изчиства картината, затова се рисува веднага */ }
const ro = new ResizeObserver(size); ro.observe($('stage'));

function events() {
  for (const e of S.ev) {
    (SND[e] || (() => { }))();
    if (e == 'cp') { flag(S.cp); puff(S.x, S.y + 1, S.z, 26, 5); D.at[tw.id] = { c: S.cp, t: S.time, f: S.falls, n: tw.plan.length }; save(); stageTip(); }
    if (e == 'land') puff(S.x, S.y, S.z, 4, 1.6, .4);
    if (e == 'die') { puff(S.x, S.y + .8, S.z, 14, 4, .8); if (D.at[tw.id]) D.at[tw.id].f = S.falls; }
    if (e == 'spawn') { inp.cam = 0; snap = .5; trail = []; }
    if (e == 'win') { tipT = 0; $('tip').style.opacity = 0; release(); }
  }
  S.ev.length = 0;
}
function draw(t, dt) {
  const y = S ? S.y : 0, q = Math.max(0, Math.min(.999, y / W.top)) * (SKY.length - 1), i = q | 0, f = q - i;
  const B = BG[D.a.bg], ni = B ? B[2] : Math.max(0, q - 2) / 2;
  const F = !B && [0, 0, 0, 0, ['#5a2a9c', '#ff9fd6'], ['#3a1540', '#ff7a4a']][tw.look];
  const SK = D.day ? DAY : SKY; if (F && D.day) { F[0] = tw.look == 4 ? '#ff9fd6' : '#6a3a6a'; F[1] = tw.look == 4 ? '#d9f3ff' : '#ffb07a'; }
  if (F) { skyU.a.value.set(F[0]); skyU.b.value.set(F[1]); }
  else if (B) { skyU.a.value.copy(B[0]); skyU.b.value.copy(B[1]); }
  else { skyU.a.value.lerpColors(SK[i][0], SK[i + 1][0], f); skyU.b.value.lerpColors(SK[i][1], SK[i + 1][1], f); }
  sc.fog.color.copy(skyU.b.value); stars.material.opacity = ni; hemi.intensity = 2.1 - ni * .5; world.userData.win.emissiveIntensity = D.day ? .06 : .75 + .25 * Math.sin(t * 1.4); HALO.opacity = D.day ? .05 : .2; world.userData.orbs.rotation.y = t * .03; world.userData.orbs.position.y = Math.sin(t * .6) * .5; pulse(t, D.day ? .55 : 1);
  for (const v of views) {
    const p = v.p, near = Math.abs(p.py - y) < 46; v.g.visible = near && (p.on || p.kind == 'crumble'); if (!v.g.visible) continue;
    if (p.arc) v.g.position.set(0, p.py, 0); else v.g.position.set(p.x, p.py, p.z);
    if (p.kind == 'crumble') { if (p.on) { if (p.sh) { v.g.position.x += Math.sin(t * 60) * .06 * p.sh; v.g.position.z += Math.cos(t * 53) * .06 * p.sh; } } else { const k = p.tt - W.T.crumble; v.g.position.y -= 14 * k * k; if (k > 1.3) v.g.visible = false; } }
    if (p.kind == 'blink') v.ma.opacity = p.st == 2 ? .35 + .3 * Math.sin(t * 22) + .1 : 1;
    const ti = S ? S.t : t;
    if (v.gun) { const k = S && p.hit ? S.t - p.hit : 9; v.gun.scale.set(1 + (k < .3 ? .22 * (1 - k / .3) : 0), 1 - (k < .3 ? .4 * (1 - k / .3) : 0), 1 + (k < .3 ? .22 * (1 - k / .3) : 0)); if (k < .02) puff(p.x, p.py + 1, p.z, 10, 3, .5); }
    if (v.fan) { v.fan.rotation.y = t * 14; v.air.forEach((o, i) => { const q = (t * .55 + i / 5) % 1; o.position.y = q * p.fan; o.scale.setScalar(.75 + q * .35); o.material.opacity = .65 * Math.sin(q * Math.PI); }); }
    for (const [h, o, x] of v.tr) if (h.k == 'roll') { const u = rollAt(h, ti), a = p.th + u / p.r; x.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r); x.rotation.y = yawOf(a); o.rotation.z = u / .72; const e = Math.min(1, (h.len / 2 - Math.abs(u - h.u)) / 1.2); x.scale.setScalar(Math.max(.01, e)); }
      else if (h.k == 'crush') { const q = (ti * h.s + h.ph) % 1; o.position.y = crushAt(h, ti); o.position.x = q > .4 && q < .6 ? Math.sin(t * 60) * .05 : 0; }
      else if (h.k == 'laser') { const l = laserAt(h, ti); o.visible = l == 2; x.emissiveIntensity = l == 2 ? 1 : l ? .5 + .5 * Math.sin(t * 40) : 0; }
      else if (h.k == 'spike') o.position.y = -h.h * (1 - spike(h, ti)) - .02; else o.rotation.x = Math.asin(ballAt(h, ti) / 4.3);
    if (v.star) v.star.forEach((o, i) => { o.position.y = (t * .8 + i / 3) % 1 * 3; });
    if (v.ar) v.ar.forEach((c, i) => { const u = p.w / 2 - .5 - ((i / 8 + ti * p.belt / (p.w - 1)) % 1) * (p.w - 1), a = p.th + u / p.r; c.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r); c.rotation.y = yawOf(a); });
    if (p.turn) v.m.rotation.y = p.ang || 0;
    if (v.bar) v.bar.rotation.y = p.ang || 0;
    if (v.ls && Math.abs(p.py - y) < 14) for (const l of v.ls) if (l.parent.visible) l.flick();
    if (v.pad) { const k = S && p.hit ? S.t - p.hit : 9; v.pad.position.y = .06 + (k < .4 ? Math.sin(k * 8) * .5 * (1 - k / .4) : 0); }
  }
  if (trophy) { trophy.rotation.y = t * 1.6; trophy.position.y = 3.1 + Math.sin(t * 2) * .2; }
  flags.forEach((o, k) => o.fl.rotation.y = Math.sin(t * 3 + k) * .16);
  let hx, hy, hz;
  if (S) {
    hx = S.x; hy = S.y; hz = S.z; const sp = Math.hypot(S.vx, S.vz), run = S.g ? Math.min(1, sp / 6) : 0;
    hero.visible = !(S.dead && S.dead < .12) && !(S.calm > 0 && Math.sin(t * 40) > .3); hero.position.set(hx, hy, hz); hero.rotation.set(0, Math.PI / 2 - S.face, 0); hero.rotation.order = 'YXZ'; if (S.dead) hero.rotation.z = (.55 - S.dead) * 9; if (S.slide && !S.slide.air) { hero.rotation.x = -.95 - S.pitch; hero.rotation.z = -S.slide.lat * .25; }
    hero.userData.move(dt, { run: run < .1 ? 0 : run, air: !S.g && !S.won && !S.climb, climb: S.climb, vy: S.vy, cheer: S.won, t });
    if (D.a.extra == 4 && sp > 2 && !S.dead) RAIN.forEach((c, k) => { bits.setColorAt(bi, c); bits.instanceColor.needsUpdate = true; Object.assign(bp[bi], { x: hx, y: hy + .35 + k * .13, z: hz, vx: 0, vy: 0, vz: 0, l: .4, m: .4, r: 0, g: 0 }); bi = (bi + 1) % NP; });
    petMove(dt, t);
  } else {
    const hv2 = document.body.dataset.v == 'hero' ? tab : ''; const p = W.P[0]; hop = Math.max(0, hop - dt * 1.9); hx = p.x; hy = p.py + Math.sin(hop * Math.PI) * .9; hz = p.z;
    hero.visible = true; hero.position.set(hx, hy, hz); hero.rotation.set(0, Math.PI / 2 - p.th + Math.sin(t * .6) * .4 * (hv2 == 'Коса' ? 0 : 1) + (hv2 == 'Коса' ? t * .8 : 0) + (1 - Math.cos(hop * Math.PI)) * 3.1416, 0); hero.userData.move(dt, { t, air: hop > .05, vy: 0 });
    if (D.a.pet) { const po = D.a.pet == 5 ? -.45 : .5, pd = D.a.pet == 5 ? 1.3 : .85; pet.visible = hv2 != 'Лице' && hv2 != 'Коса'; pet.position.set(p.x + Math.cos(p.th) * po - Math.sin(p.th) * pd, p.py + Math.sin(hop * Math.PI) * .5, p.z + Math.sin(p.th) * po + Math.cos(p.th) * pd); pet.rotation.y = Math.PI / 2 - p.th + (D.a.pet == 5 ? .12 : .3); pet.userData.move(dt, 0, hop > .05, t); }
  }
  // Петното
  let by = -99; for (const p of W.P) if (p.on && p.py <= hy + .3 && p.py > by && hy - p.py < 16) { const [u, v] = local(p, hx, hz); if (inside(p, u, v, .1)) by = p.py; }
  blob.visible = by > -99 && !(S && (S.dead || S.slide)); blob.position.set(hx, by + .05, hz); blob.scale.setScalar(Math.max(.55, 1 - (hy - by) * .07));
  // Камерата
  const tall = cam.aspect < 1;
  if (S) {
    const fin = S.fin; lean += ((fin ? 0 : tall ? .24 : .12) - lean) * Math.min(1, dt * 4);
    const a = S.yaw + inp.cam + lean, d = (tall ? 8.6 : 7.8) * (S.won ? 1.15 : 1), e = .42 + pit, wa = a;
    const ey = S.g || S.dead ? hy : Math.max(hy, S.lastY - 1.5);
    v3.set(hx - Math.cos(wa) * d * Math.cos(e), ey + 1.5 + d * Math.sin(e), hz - Math.sin(wa) * d * Math.cos(e));
    const r = Math.hypot(v3.x, v3.z), m = COL + 1.2; if (r < m && v3.y < W.top + .5) { v3.x *= m / r; v3.z *= m / r; }
    w3.set(hx + Math.cos(wa) * 2.2, ey + 1.7, hz + Math.sin(wa) * 2.2); if (S.won) w3.set(hx * .5, hy + 1.8, hz * .5);
  } else {
    const p = W.P[0], hv = document.body.dataset.v == 'hero', z = hv && (tab == 'Лице' || tab == 'Коса'), d = z ? 2.35 : hv ? 4.1 : 6.6, c = Math.cos(p.th), n = Math.sin(p.th);
    v3.set(p.x + c * d, z ? 1.75 : hv ? 1.7 : 1.3, p.z + n * d); w3.set(p.x - n * (z ? 0 : .25), z ? 1.62 : hv ? 1.08 : 2.2, p.z + c * (z ? 0 : .25));
  }
  const k = snap ? 1 : 1 - Math.exp(-dt * 11); cp3.lerp(v3, k); lk3.lerp(w3, snap ? 1 : 1 - Math.exp(-dt * 13)); snap = 0;
  cam.position.copy(cp3); cam.fov = S ? (tall ? 66 : 56) + (S.slide ? 9 : 0) : 50; cam.updateProjectionMatrix(); cam.lookAt(lk3);
  sky.position.copy(cp3); stars.position.copy(cp3); drawBits(dt); gl.render(sc, cam);
}
let hud = '', winT = 0;
let frame = ms => {
  if (dead) return;
  requestAnimationFrame(frame); const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; tick(dt);
};
function tick(dt) {
  T0 += dt;
  if (S && playing()) {
    inp.mx = joy ? joy.mx || 0 : (keys.r || 0) - (keys.l || 0); inp.my = joy ? joy.my || 0 : (keys.u || 0) - (keys.d || 0);
    const l = Math.hypot(inp.mx, inp.my); if (l > 1) { inp.mx /= l; inp.my /= l; }
    inp.jump = !!(jd || keys.j);
    if (!look) { idle += dt; if (idle > .9 && l > .2) { const k = Math.exp(-dt * 1.6); inp.cam = Math.atan2(Math.sin(inp.cam), Math.cos(inp.cam)) * k; pit *= k; } }
    for (acc += dt; acc >= 1 / 120; acc -= 1 / 120) { step(S, inp, 1 / 120); inp.tap = false; }
    events();
    if (tipT > 0 && (tipT -= dt) <= 0) $('tip').style.opacity = 0;
    if (S.won) { if (Math.random() < dt * 5) { const a = Math.random() * 6.283; puff(Math.cos(a) * 4, S.y + 3, Math.sin(a) * 4, 14, 6, 1.6); } if (S.won > 2.6) { won(); S.wonShown = 1; } }
    const h = `Трасе ${Math.min(S.cp + 1, tw.plan.length)}/${tw.plan.length}`, c = clock(S.time); if (h + c != hud) { hud = h + c; $('hs').textContent = h; $('ht').textContent = c; }
    const pr = Math.max(0, Math.min(100, S.y / W.top * 100)); $('prog').firstElementChild.style.height = pr + '%'; const b = $('prog').lastElementChild; b.style.bottom = pr + '%'; b.style.background = WEAR[D.a.shirt];
  } else if (!S) for (const p of W.P) { if (p.spin) p.ang = T0 * p.spin.s; if (p.turn) p.ang = T0 * p.turn; }
  draw(T0, dt);
}
dress(); menu(); if (!D.made) { opts(); view('hero'); }
if (location.hash.includes('test')) window.G = { tick, play, TOWERS, get S() { return S; }, get W() { return W; }, set still(v) { frame = () => { }; } };
size(); requestAnimationFrame(frame);
return () => { dead = 1; off.abort(); ro.disconnect(); S = null; gl.dispose(); if (gl.forceContextLoss) gl.forceContextLoss(); if (ac) ac.close().catch(() => { }); };
}
